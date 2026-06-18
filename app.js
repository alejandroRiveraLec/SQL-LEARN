// app.js
// Orquesta toda la aplicación: inicializa la base de datos en el navegador,
// dibuja el sidebar y el panel de cada lección, ejecuta las consultas del
// usuario, valida los ejercicios y actualiza el progreso.

(function () {
  'use strict';

  // ---- Estado global -------------------------------------------------------
  let db = null; // instancia de sql.js
  let cm = null; // instancia actual de CodeMirror
  let lessonActual = null; // objeto lección actualmente abierto
  const intentos = {}; // { idLeccion: nºDeIntentosFallidos }
  const modulosColapsados = {}; // { nombreModulo: true } si está plegado

  // Orden de aparición de los módulos (para badges y agrupación del sidebar).
  const ORDEN_MODULOS = [];
  window.LESSONS.forEach((l) => {
    if (!ORDEN_MODULOS.includes(l.modulo)) ORDEN_MODULOS.push(l.modulo);
  });

  // ---- Referencias del DOM -------------------------------------------------
  const $loading = document.getElementById('loading');
  const $sidebar = document.getElementById('sidebar');
  const $panel = document.getElementById('panel');
  const $overlay = document.getElementById('sidebar-overlay');
  const $progressFill = document.getElementById('progress-fill');
  const $progressLabel = document.getElementById('progress-label');
  const $xpLabel = document.getElementById('xp-label');

  // =========================================================================
  //  Inicialización
  // =========================================================================
  async function init() {
    try {
      const SQL = await initSqlJs({
        locateFile: (file) =>
          `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`,
      });
      db = new SQL.Database();
      db.run(window.SCHEMA_SQL);
    } catch (err) {
      mostrarError(err);
      return;
    }

    $loading.style.display = 'none';
    conectarEventosGlobales();
    renderSidebar();
    actualizarProgreso();
    cargarLeccion(primeraSinCompletar());
  }

  function mostrarError(err) {
    $loading.innerHTML =
      '<div class="loading-card"><p>😞 No se pudo cargar la base de datos.</p>' +
      '<span class="loading-hint">Revisa tu conexión a internet y recarga la página.</span></div>';
    console.error(err);
  }

  // Primera lección que el usuario aún no ha completado (o la 1ª si ya terminó).
  function primeraSinCompletar() {
    const pendiente = window.LESSONS.find((l) => !window.Progress.estaCompletada(l.id));
    return pendiente ? pendiente.id : window.LESSONS[0].id;
  }

  // =========================================================================
  //  Ejecución de SQL
  // =========================================================================
  // Ejecuta SQL y devuelve { columns, rows } de la ÚLTIMA sentencia.
  // Lanza una excepción si hay un error de sintaxis/SQL.
  function ejecutarSQL(sql) {
    const res = db.exec(sql);
    if (!res || res.length === 0) return { columns: [], rows: [] };
    const ultima = res[res.length - 1];
    const rows = ultima.values.map((vals) => {
      const obj = {};
      ultima.columns.forEach((col, i) => {
        obj[col] = vals[i];
      });
      return obj;
    });
    return { columns: ultima.columns, rows: rows };
  }

  // =========================================================================
  //  Sidebar
  // =========================================================================
  function estadoLeccion(leccion, indice) {
    if (window.Progress.estaCompletada(leccion.id)) return 'completada';
    const anterior = window.LESSONS[indice - 1];
    const desbloqueada = indice === 0 || (anterior && window.Progress.estaCompletada(anterior.id));
    return desbloqueada ? 'disponible' : 'bloqueada';
  }

  function iconoEstado(estado, esActual) {
    if (estado === 'completada') return '✅';
    if (esActual) return '▶';
    if (estado === 'bloqueada') return '🔒';
    return '○';
  }

  function renderSidebar() {
    let html = '';

    ORDEN_MODULOS.forEach((modulo, moduloIdx) => {
      const lecciones = window.LESSONS.filter((l) => l.modulo === modulo);
      const completadasMod = lecciones.filter((l) =>
        window.Progress.estaCompletada(l.id)
      ).length;
      const colapsado = modulosColapsados[modulo];

      html += `<div class="modulo-group ${colapsado ? 'colapsado' : ''}">`;
      html +=
        `<button class="modulo-header modulo-${moduloIdx}" data-modulo="${escAttr(modulo)}">` +
        `<span class="modulo-caret">▾</span>` +
        `<span class="modulo-nombre">${escHtml(modulo)}</span>` +
        `<span class="modulo-count">${completadasMod}/${lecciones.length}</span>` +
        `</button>`;

      html += '<ul class="leccion-lista">';
      lecciones.forEach((leccion) => {
        const idx = window.LESSONS.indexOf(leccion);
        const estado = estadoLeccion(leccion, idx);
        const esActual = lessonActual && lessonActual.id === leccion.id;
        html +=
          `<li class="leccion-item ${estado} ${esActual ? 'actual' : ''}" data-id="${leccion.id}">` +
          `<span class="leccion-icono">${iconoEstado(estado, esActual)}</span>` +
          `<span class="leccion-num">${leccion.id}.</span>` +
          `<span class="leccion-titulo">${escHtml(leccion.titulo)}</span>` +
          `</li>`;
      });
      html += '</ul></div>';
    });

    $sidebar.innerHTML = html;

    // Eventos: plegar módulo
    $sidebar.querySelectorAll('.modulo-header').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.getAttribute('data-modulo');
        modulosColapsados[m] = !modulosColapsados[m];
        renderSidebar();
      });
    });

    // Eventos: abrir lección
    $sidebar.querySelectorAll('.leccion-item').forEach((item) => {
      item.addEventListener('click', () => {
        const id = Number(item.getAttribute('data-id'));
        cargarLeccion(id);
        cerrarSidebarMobile();
      });
    });
  }

  // =========================================================================
  //  Panel de la lección
  // =========================================================================
  function cargarLeccion(id) {
    const leccion = window.LESSONS.find((l) => l.id === id);
    if (!leccion) return;
    lessonActual = leccion;

    const moduloIdx = ORDEN_MODULOS.indexOf(leccion.modulo);
    const completada = window.Progress.estaCompletada(leccion.id);
    const idx = window.LESSONS.indexOf(leccion);
    const anterior = window.LESSONS[idx - 1];
    const siguiente = window.LESSONS[idx + 1];

    $panel.innerHTML = `
      <article class="lesson">
        <div class="lesson-head">
          <span class="modulo-badge modulo-${moduloIdx}">
            Módulo ${moduloIdx + 1} · ${escHtml(leccion.modulo)}
          </span>
          <span class="xp-chip ${completada ? 'done' : ''}">
            ${completada ? '✅ Completada' : '⭐ +' + leccion.xp + ' XP'}
          </span>
        </div>
        <h1 class="lesson-title">Lección ${leccion.id}. ${escHtml(leccion.titulo)}</h1>

        <section class="teoria-block">
          <button class="collapse-toggle" id="toggle-teoria">
            <span class="caret">▾</span> Teoría
          </button>
          <div class="teoria" id="teoria-body">${leccion.teoria}</div>
        </section>

        <section class="ejemplo-block">
          <div class="block-label">Ejemplo</div>
          <pre class="ejemplo" id="ejemplo" title="Click para probarlo en el editor">${escHtml(
            leccion.ejemplo
          )}</pre>
          <span class="ejemplo-hint">▶ Click en el ejemplo para cargarlo y ejecutarlo</span>
        </section>

        <section class="ejercicio-block">
          <div class="block-label">📝 Ejercicio</div>
          <p class="ejercicio-text">${escHtml(leccion.ejercicio)}</p>
          <textarea id="sql-editor"></textarea>
          <div class="editor-actions">
            <button id="btn-run" class="primary-btn">Ejecutar ▶</button>
            <button id="btn-hint" class="secondary-btn">Pista 💡</button>
            <button id="btn-reset-editor" class="ghost-btn">Resetear editor</button>
            <button id="btn-solution" class="ghost-btn hidden">Ver solución 👀</button>
          </div>
          <div id="hint-box" class="hint-box hidden"></div>
          <div id="solution-box" class="solution-box hidden"></div>
        </section>

        <div id="banner" class="banner hidden"></div>

        <section class="results-block">
          <div class="block-label">Resultados</div>
          <div id="results"></div>
        </section>

        <nav class="lesson-nav">
          <button id="btn-prev" class="ghost-btn" ${anterior ? '' : 'disabled'}>← Anterior</button>
          <button id="btn-next" class="ghost-btn" ${siguiente ? '' : 'disabled'}>Siguiente →</button>
        </nav>
      </article>
    `;

    // Editor
    const textarea = document.getElementById('sql-editor');
    cm = window.Editor.crear(textarea, ejecutarEjercicio);
    cm.setValue(leccion.ejemplo);

    // Resultados vacíos al iniciar
    window.Results.limpiar(document.getElementById('results'));

    // --- Eventos del panel ---
    document.getElementById('toggle-teoria').addEventListener('click', (e) => {
      e.currentTarget.classList.toggle('colapsado');
      document.getElementById('teoria-body').classList.toggle('oculto');
    });

    document.getElementById('ejemplo').addEventListener('click', () => {
      cm.setValue(leccion.ejemplo);
      ejecutarQuery(leccion.ejemplo, false);
    });

    document.getElementById('btn-run').addEventListener('click', ejecutarEjercicio);

    document.getElementById('btn-hint').addEventListener('click', () => {
      const box = document.getElementById('hint-box');
      box.classList.toggle('hidden');
      box.innerHTML = '💡 ' + escHtml(leccion.pista);
    });

    document.getElementById('btn-reset-editor').addEventListener('click', () => {
      cm.setValue(leccion.ejemplo);
      cm.focus();
    });

    document.getElementById('btn-solution').addEventListener('click', () => {
      const box = document.getElementById('solution-box');
      box.classList.remove('hidden');
      box.innerHTML =
        '<div class="solution-label">Solución</div><code>' +
        escHtml(leccion.solucion) +
        '</code>';
    });

    if (anterior)
      document.getElementById('btn-prev').addEventListener('click', () =>
        cargarLeccion(anterior.id)
      );
    if (siguiente)
      document.getElementById('btn-next').addEventListener('click', () =>
        cargarLeccion(siguiente.id)
      );

    // Mostrar el botón de solución si ya falló 3+ veces antes.
    if ((intentos[leccion.id] || 0) >= 3) {
      document.getElementById('btn-solution').classList.remove('hidden');
    }

    renderSidebar(); // refresca el indicador de "actual"
    cm.refresh();
  }

  // =========================================================================
  //  Ejecutar la consulta del usuario
  // =========================================================================
  // validar = true: corre la función validacion() de la lección.
  function ejecutarQuery(sql, validar) {
    const $results = document.getElementById('results');
    const limpio = (sql || '').trim();
    if (!limpio) {
      window.Results.renderVacio($results, 'Escribe una consulta antes de ejecutar.');
      return;
    }

    let salida;
    try {
      salida = ejecutarSQL(limpio);
    } catch (err) {
      window.Results.renderError($results, err.message || String(err));
      if (validar) registrarIntentoFallido();
      ocultarBanner();
      return;
    }

    window.Results.renderTabla($results, salida.columns, salida.rows);

    if (!validar) {
      ocultarBanner();
      return;
    }

    let correcto = false;
    try {
      correcto = !!lessonActual.validacion(salida.rows);
    } catch (e) {
      correcto = false;
    }

    if (correcto) {
      marcarCorrecto();
    } else {
      registrarIntentoFallido();
      mostrarBanner(
        'error',
        '✗ Resultado incorrecto. Revisa el ejercicio e inténtalo de nuevo.'
      );
    }
  }

  function ejecutarEjercicio() {
    ejecutarQuery(cm.getValue(), true);
  }

  function registrarIntentoFallido() {
    const id = lessonActual.id;
    intentos[id] = (intentos[id] || 0) + 1;
    if (intentos[id] >= 3) {
      const btn = document.getElementById('btn-solution');
      if (btn) btn.classList.remove('hidden');
    }
  }

  function marcarCorrecto() {
    const esNueva = window.Progress.completar(lessonActual.id, lessonActual.xp);
    if (esNueva) {
      mostrarBanner('exito', `🎉 ¡Correcto! +${lessonActual.xp} XP`);
    } else {
      mostrarBanner('exito', '🎉 ¡Correcto de nuevo! Ya tenías esta lección completada.');
    }
    actualizarProgreso();
    renderSidebar();

    // Actualiza el chip de XP del encabezado de la lección a "Completada".
    const chip = document.querySelector('.lesson .xp-chip');
    if (chip) {
      chip.classList.add('done');
      chip.textContent = '✅ Completada';
    }
  }

  function mostrarBanner(tipo, texto) {
    const banner = document.getElementById('banner');
    if (!banner) return;
    banner.className = 'banner banner-' + tipo;
    banner.textContent = texto;
  }

  function ocultarBanner() {
    const banner = document.getElementById('banner');
    if (banner) banner.className = 'banner hidden';
  }

  // =========================================================================
  //  Progreso (header)
  // =========================================================================
  function actualizarProgreso() {
    const total = window.LESSONS.length;
    const hechas = window.Progress.totalCompletadas();
    $progressFill.style.width = (hechas / total) * 100 + '%';
    $progressLabel.textContent = `${hechas} / ${total}`;
    $xpLabel.textContent = `⭐ ${window.Progress.totalXP()} XP`;
  }

  // =========================================================================
  //  Eventos globales (header / mobile)
  // =========================================================================
  function conectarEventosGlobales() {
    document.getElementById('menu-toggle').addEventListener('click', () => {
      $sidebar.classList.toggle('open');
      $overlay.classList.toggle('visible');
    });

    $overlay.addEventListener('click', cerrarSidebarMobile);

    document.getElementById('reset-progress').addEventListener('click', () => {
      if (confirm('¿Borrar todo tu progreso y empezar de cero?')) {
        window.Progress.reset();
        for (const k in intentos) delete intentos[k];
        actualizarProgreso();
        cargarLeccion(window.LESSONS[0].id);
      }
    });
  }

  function cerrarSidebarMobile() {
    $sidebar.classList.remove('open');
    $overlay.classList.remove('visible');
  }

  // =========================================================================
  //  Utilidades de escape
  // =========================================================================
  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
  function escAttr(str) {
    return escHtml(str).replace(/"/g, '&quot;');
  }

  // ---- Arranque ------------------------------------------------------------
  init();
})();
