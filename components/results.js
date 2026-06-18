// results.js
// Renderiza el resultado de una query: tabla de datos, mensaje de error en rojo,
// o un aviso cuando no hay filas.

window.Results = (function () {
  // Escapa texto para evitar que valores de la DB rompan el HTML.
  function escapar(valor) {
    if (valor === null || valor === undefined) {
      return '<span class="null">NULL</span>';
    }
    return String(valor)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  return {
    // Dibuja una tabla a partir de las columnas y las filas (array de objetos).
    renderTabla(contenedor, columnas, filas) {
      if (!columnas.length) {
        this.renderVacio(contenedor, 'La consulta se ejecutó pero no devolvió columnas.');
        return;
      }
      if (!filas.length) {
        this.renderVacio(contenedor, 'La consulta no devolvió ninguna fila.');
        return;
      }

      const thead =
        '<thead><tr>' +
        columnas.map((c) => `<th>${escapar(c)}</th>`).join('') +
        '</tr></thead>';

      const tbody =
        '<tbody>' +
        filas
          .map(
            (fila) =>
              '<tr>' +
              columnas.map((c) => `<td>${escapar(fila[c])}</td>`).join('') +
              '</tr>'
          )
          .join('') +
        '</tbody>';

      const scroll = columnas.length > 10 ? ' scroll-x' : '';
      contenedor.innerHTML =
        `<div class="result-meta">${filas.length} fila${filas.length === 1 ? '' : 's'} · ` +
        `${columnas.length} columna${columnas.length === 1 ? '' : 's'}</div>` +
        `<div class="table-wrap${scroll}"><table class="result-table">${thead}${tbody}</table></div>`;
    },

    renderError(contenedor, mensaje) {
      contenedor.innerHTML =
        `<div class="result-error">⛔ <strong>Error de SQL:</strong> ${escapar(mensaje)}</div>`;
    },

    renderVacio(contenedor, mensaje) {
      contenedor.innerHTML = `<div class="result-empty">${escapar(mensaje)}</div>`;
    },

    limpiar(contenedor) {
      contenedor.innerHTML =
        '<div class="result-placeholder">Tus resultados aparecerán aquí. Escribe una consulta y presiona <kbd>Ejecutar</kbd>.</div>';
    },
  };
})();
