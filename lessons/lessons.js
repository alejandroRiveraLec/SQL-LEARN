// lessons.js
// Las 25 lecciones, agrupadas en 5 módulos.
// Cada lección incluye una función `validacion(resultado)` que recibe el
// resultado de la query del usuario como un array de objetos (una fila = un
// objeto { columna: valor }) y devuelve true si la respuesta es correcta.
//
// Las validaciones son tolerantes: aceptan distintas formas de escribir la
// misma consulta correcta, pero verifican la esencia del ejercicio.

// --- Helpers de validación -------------------------------------------------

// ¿Está la columna numérica de un resultado de agregación en este valor?
// Útil para COUNT/SUM/AVG donde el nombre de la columna es desconocido.
function primerValor(fila) {
  if (!fila) return undefined;
  return Object.values(fila)[0];
}

// ¿Las filas están ordenadas de forma descendente según `campo`?
function esDescendente(filas, campo) {
  for (let i = 0; i < filas.length - 1; i++) {
    if (filas[i][campo] < filas[i + 1][campo]) return false;
  }
  return true;
}

// Devuelve el primer valor numérico de una fila (para GROUP BY con conteos).
function valorNumerico(fila) {
  const num = Object.values(fila).find((v) => typeof v === 'number');
  return num;
}

window.LESSONS = [
  // ===================================================================
  //  MÓDULO 1: FUNDAMENTOS
  // ===================================================================
  {
    id: 1,
    titulo: 'Tu primera consulta',
    modulo: 'Fundamentos',
    teoria: `
      <p>Una <strong>consulta</strong> (o <em>query</em>) es una pregunta que le
      haces a la base de datos. La instrucción más básica es <code>SELECT</code>,
      que sirve para <strong>traer datos</strong>.</p>
      <p>El asterisco <code>*</code> significa <em>"todas las columnas"</em>.
      Con <code>FROM</code> indicas de qué tabla quieres traerlas.</p>
      <pre>SELECT * FROM tabla;</pre>
      <p>No olvides el punto y coma <code>;</code> al final: marca el fin de la
      instrucción.</p>`,
    ejemplo: 'SELECT * FROM juegos;',
    ejercicio: 'Muestra todas las columnas de todos los clientes de la tienda.',
    solucion: 'SELECT * FROM clientes;',
    validacion: (r) =>
      r.length === 10 && r.every((fila) => 'email' in fila && 'nombre' in fila),
    pista: 'Usa SELECT * FROM seguido del nombre de la tabla de clientes.',
    xp: 100,
  },
  {
    id: 2,
    titulo: 'Elegir columnas',
    modulo: 'Fundamentos',
    teoria: `
      <p>Casi nunca necesitas todas las columnas. En lugar del <code>*</code>,
      puedes escribir los nombres de las columnas que quieres, separadas por
      comas.</p>
      <pre>SELECT titulo, precio FROM juegos;</pre>
      <p>El orden en que las escribes es el orden en que aparecerán.</p>`,
    ejemplo: 'SELECT titulo, precio FROM juegos;',
    ejercicio:
      'Muestra únicamente el título y la consola de cada juego (solo esas dos columnas).',
    solucion: 'SELECT titulo, consola FROM juegos;',
    validacion: (r) =>
      r.length === 20 &&
      r.every(
        (fila) =>
          'titulo' in fila &&
          'consola' in fila &&
          Object.keys(fila).length === 2
      ),
    pista: 'Escribe SELECT titulo, consola FROM ... — sin asterisco.',
    xp: 100,
  },
  {
    id: 3,
    titulo: 'Filtrar con WHERE',
    modulo: 'Fundamentos',
    teoria: `
      <p><code>WHERE</code> te permite quedarte solo con las filas que cumplen
      una condición. Va después del <code>FROM</code>.</p>
      <pre>SELECT * FROM juegos WHERE consola = 'SNES';</pre>
      <p>Para comparar texto usa comillas simples: <code>'SNES'</code>. Para
      números no se usan comillas: <code>precio > 500</code>.</p>`,
    ejemplo: "SELECT * FROM juegos WHERE consola = 'SNES';",
    ejercicio: "Muestra todos los juegos de la consola 'N64'.",
    solucion: "SELECT * FROM juegos WHERE consola = 'N64';",
    validacion: (r) =>
      r.length === 4 && r.every((fila) => fila.consola === 'N64'),
    pista: "Filtra con WHERE consola = 'N64'. Recuerda las comillas simples.",
    xp: 100,
  },
  {
    id: 4,
    titulo: 'Combinar condiciones: AND / OR',
    modulo: 'Fundamentos',
    teoria: `
      <p>Puedes combinar varias condiciones en el <code>WHERE</code>:</p>
      <ul>
        <li><code>AND</code> → deben cumplirse <strong>todas</strong>.</li>
        <li><code>OR</code> → basta con que se cumpla <strong>una</strong>.</li>
      </ul>
      <pre>SELECT * FROM juegos
WHERE consola = 'SNES' AND precio > 600;</pre>`,
    ejemplo: "SELECT * FROM juegos WHERE consola = 'SNES' AND precio > 600;",
    ejercicio:
      'Muestra los juegos de la consola SNES que cuesten más de 600 pesos.',
    solucion: "SELECT * FROM juegos WHERE consola = 'SNES' AND precio > 600;",
    validacion: (r) =>
      r.length === 3 &&
      r.every((fila) => fila.consola === 'SNES' && fila.precio > 600),
    pista: 'Une las dos condiciones con AND: consola = \'SNES\' AND precio > 600.',
    xp: 100,
  },
  {
    id: 5,
    titulo: 'Ordenar con ORDER BY',
    modulo: 'Fundamentos',
    teoria: `
      <p><code>ORDER BY</code> ordena los resultados por una columna.</p>
      <ul>
        <li><code>ASC</code> → ascendente (menor a mayor). Es el valor por defecto.</li>
        <li><code>DESC</code> → descendente (mayor a menor).</li>
      </ul>
      <pre>SELECT titulo, precio FROM juegos
ORDER BY precio DESC;</pre>`,
    ejemplo: 'SELECT titulo, precio FROM juegos ORDER BY precio DESC;',
    ejercicio:
      'Muestra todos los juegos ordenados por precio, del más caro al más barato.',
    solucion: 'SELECT * FROM juegos ORDER BY precio DESC;',
    validacion: (r) =>
      r.length === 20 && esDescendente(r, 'precio'),
    pista: 'Agrega ORDER BY precio DESC al final de la consulta.',
    xp: 100,
  },

  // ===================================================================
  //  MÓDULO 2: FILTROS Y FUNCIONES
  // ===================================================================
  {
    id: 6,
    titulo: 'Búsqueda de texto con LIKE',
    modulo: 'Filtros y funciones',
    teoria: `
      <p><code>LIKE</code> busca coincidencias parciales en texto. El comodín
      <code>%</code> representa <em>"cualquier cosa"</em>.</p>
      <ul>
        <li><code>'Mario%'</code> → empieza con "Mario".</li>
        <li><code>'%64'</code> → termina con "64".</li>
        <li><code>'%Zelda%'</code> → contiene "Zelda" en cualquier parte.</li>
      </ul>
      <pre>SELECT titulo FROM juegos WHERE titulo LIKE '%Mario%';</pre>`,
    ejemplo: "SELECT titulo FROM juegos WHERE titulo LIKE '%Mario%';",
    ejercicio: "Encuentra todos los juegos cuyo título contenga la palabra 'Zelda'.",
    solucion: "SELECT * FROM juegos WHERE titulo LIKE '%Zelda%';",
    validacion: (r) =>
      r.length === 3 && r.every((fila) => /Zelda/.test(fila.titulo)),
    pista: "Usa WHERE titulo LIKE '%Zelda%' con % a ambos lados.",
    xp: 120,
  },
  {
    id: 7,
    titulo: 'Listas de valores: IN',
    modulo: 'Filtros y funciones',
    teoria: `
      <p><code>IN</code> filtra por una lista de valores posibles. Es más corto
      que escribir muchos <code>OR</code>.</p>
      <pre>SELECT * FROM juegos WHERE consola IN ('NES', 'SNES');</pre>
      <p>También existe <code>NOT IN</code> para excluir una lista.</p>`,
    ejemplo: "SELECT * FROM juegos WHERE consola IN ('NES', 'SNES');",
    ejercicio:
      "Muestra los juegos cuyo género sea 'RPG' o 'Pelea' usando IN.",
    solucion: "SELECT * FROM juegos WHERE genero IN ('RPG', 'Pelea');",
    validacion: (r) =>
      r.length === 3 &&
      r.every((fila) => ['RPG', 'Pelea'].includes(fila.genero)),
    pista: "WHERE genero IN ('RPG', 'Pelea') — los valores van entre paréntesis.",
    xp: 120,
  },
  {
    id: 8,
    titulo: 'Rangos con BETWEEN',
    modulo: 'Filtros y funciones',
    teoria: `
      <p><code>BETWEEN</code> filtra por un rango, incluyendo ambos extremos.</p>
      <pre>SELECT * FROM juegos WHERE año BETWEEN 1990 AND 1995;</pre>
      <p>Equivale a <code>año >= 1990 AND año <= 1995</code>, pero se lee mejor.</p>`,
    ejemplo: 'SELECT * FROM juegos WHERE año BETWEEN 1990 AND 1995;',
    ejercicio:
      'Muestra los juegos cuyo precio esté entre 500 y 700 pesos (ambos incluidos).',
    solucion: 'SELECT * FROM juegos WHERE precio BETWEEN 500 AND 700;',
    validacion: (r) =>
      r.length === 8 &&
      r.every((fila) => fila.precio >= 500 && fila.precio <= 700),
    pista: 'WHERE precio BETWEEN 500 AND 700.',
    xp: 120,
  },
  {
    id: 9,
    titulo: 'Valores vacíos: IS NULL',
    modulo: 'Filtros y funciones',
    teoria: `
      <p><code>NULL</code> significa <em>"sin valor"</em>. No es lo mismo que 0
      ni que un texto vacío. Por eso no se compara con <code>=</code>, sino con:</p>
      <ul>
        <li><code>IS NULL</code> → no tiene valor.</li>
        <li><code>IS NOT NULL</code> → sí tiene valor.</li>
      </ul>
      <pre>SELECT * FROM clientes WHERE ciudad IS NULL;</pre>`,
    ejemplo: 'SELECT * FROM clientes WHERE ciudad IS NULL;',
    ejercicio:
      'Muestra los clientes que SÍ tienen una ciudad registrada (ciudad distinta de NULL).',
    solucion: 'SELECT * FROM clientes WHERE ciudad IS NOT NULL;',
    validacion: (r) =>
      r.length === 8 && r.every((fila) => fila.ciudad !== null && fila.ciudad !== undefined),
    pista: 'Usa WHERE ciudad IS NOT NULL.',
    xp: 120,
  },
  {
    id: 10,
    titulo: 'Paginación: LIMIT y OFFSET',
    modulo: 'Filtros y funciones',
    teoria: `
      <p><code>LIMIT</code> restringe cuántas filas se devuelven. Combinado con
      <code>ORDER BY</code> sirve para sacar "los primeros N".</p>
      <pre>SELECT * FROM juegos ORDER BY precio DESC LIMIT 5;</pre>
      <p><code>OFFSET</code> salta filas desde el inicio (útil para paginar).</p>`,
    ejemplo: 'SELECT * FROM juegos LIMIT 5;',
    ejercicio:
      'Muestra los 3 juegos más caros: ordena por precio de mayor a menor y limita el resultado a 3.',
    solucion: 'SELECT * FROM juegos ORDER BY precio DESC LIMIT 3;',
    validacion: (r) =>
      r.length === 3 && esDescendente(r, 'precio') && r[0].precio === 950,
    pista: 'Combina ORDER BY precio DESC con LIMIT 3.',
    xp: 120,
  },

  // ===================================================================
  //  MÓDULO 3: AGRUPACIONES
  // ===================================================================
  {
    id: 11,
    titulo: 'Contar filas con COUNT',
    modulo: 'Agrupaciones',
    teoria: `
      <p>Las <strong>funciones de agregación</strong> calculan un valor a partir
      de muchas filas. <code>COUNT(*)</code> cuenta cuántas filas hay.</p>
      <pre>SELECT COUNT(*) FROM juegos;</pre>
      <p>Puedes combinarla con <code>WHERE</code> para contar solo algunas filas.</p>`,
    ejemplo: 'SELECT COUNT(*) FROM juegos;',
    ejercicio: "Cuenta cuántos juegos hay de la consola 'NES'.",
    solucion: "SELECT COUNT(*) FROM juegos WHERE consola = 'NES';",
    validacion: (r) => r.length === 1 && Number(primerValor(r[0])) === 3,
    pista: "SELECT COUNT(*) FROM juegos WHERE consola = 'NES'.",
    xp: 140,
  },
  {
    id: 12,
    titulo: 'SUM, AVG, MAX y MIN',
    modulo: 'Agrupaciones',
    teoria: `
      <p>Otras funciones de agregación trabajan sobre columnas numéricas:</p>
      <ul>
        <li><code>SUM</code> → suma total.</li>
        <li><code>AVG</code> → promedio.</li>
        <li><code>MAX</code> / <code>MIN</code> → valor máximo / mínimo.</li>
      </ul>
      <pre>SELECT AVG(precio) FROM juegos;</pre>`,
    ejemplo: 'SELECT AVG(precio) FROM juegos;',
    ejercicio: 'Calcula la suma total del stock de todos los juegos.',
    solucion: 'SELECT SUM(stock) FROM juegos;',
    validacion: (r) => r.length === 1 && Number(primerValor(r[0])) === 98,
    pista: 'Usa SUM(stock) sobre la tabla juegos.',
    xp: 140,
  },
  {
    id: 13,
    titulo: 'Agrupar con GROUP BY',
    modulo: 'Agrupaciones',
    teoria: `
      <p><code>GROUP BY</code> junta las filas que comparten un valor y aplica la
      agregación a cada grupo. Así obtienes, por ejemplo, un conteo por categoría.</p>
      <pre>SELECT consola, COUNT(*) FROM juegos
GROUP BY consola;</pre>
      <p>La columna por la que agrupas suele ir también en el <code>SELECT</code>.</p>`,
    ejemplo: 'SELECT consola, COUNT(*) FROM juegos GROUP BY consola;',
    ejercicio: 'Cuenta cuántos juegos hay por cada género.',
    solucion: 'SELECT genero, COUNT(*) FROM juegos GROUP BY genero;',
    validacion: (r) =>
      r.length === 8 && r.every((fila) => 'genero' in fila),
    pista: 'Agrupa por genero: SELECT genero, COUNT(*) FROM juegos GROUP BY genero.',
    xp: 140,
  },
  {
    id: 14,
    titulo: 'Filtrar grupos con HAVING',
    modulo: 'Agrupaciones',
    teoria: `
      <p><code>WHERE</code> filtra filas <em>antes</em> de agrupar.
      <code>HAVING</code> filtra <em>después</em>, sobre el resultado de la
      agregación.</p>
      <pre>SELECT consola, COUNT(*) FROM juegos
GROUP BY consola
HAVING COUNT(*) > 4;</pre>`,
    ejemplo:
      'SELECT consola, COUNT(*) FROM juegos GROUP BY consola HAVING COUNT(*) > 4;',
    ejercicio:
      'Muestra los géneros que tengan más de 3 juegos (agrupa por género y filtra con HAVING).',
    solucion:
      'SELECT genero, COUNT(*) FROM juegos GROUP BY genero HAVING COUNT(*) > 3;',
    validacion: (r) =>
      r.length === 2 &&
      r.every((fila) => {
        const n = valorNumerico(fila);
        return typeof n === 'number' && n > 3;
      }),
    pista: 'Después de GROUP BY genero agrega HAVING COUNT(*) > 3.',
    xp: 140,
  },
  {
    id: 15,
    titulo: 'GROUP BY + ORDER BY + LIMIT',
    modulo: 'Agrupaciones',
    teoria: `
      <p>Estas cláusulas se combinan en un orden fijo:
      <code>GROUP BY</code> → <code>HAVING</code> → <code>ORDER BY</code> →
      <code>LIMIT</code>.</p>
      <p>Con un alias (<code>AS</code>) puedes nombrar la columna calculada y
      ordenar por ella.</p>
      <pre>SELECT consola, COUNT(*) AS total FROM juegos
GROUP BY consola
ORDER BY total DESC;</pre>`,
    ejemplo:
      'SELECT consola, COUNT(*) AS total FROM juegos GROUP BY consola ORDER BY total DESC;',
    ejercicio:
      'Encuentra la consola con más juegos: agrupa por consola, cuenta, ordena de mayor a menor y deja solo la primera.',
    solucion:
      'SELECT consola, COUNT(*) AS total FROM juegos GROUP BY consola ORDER BY total DESC LIMIT 1;',
    validacion: (r) => r.length === 1 && r[0].consola === 'SNES',
    pista: 'Agrupa, usa ORDER BY total DESC y LIMIT 1.',
    xp: 160,
  },

  // ===================================================================
  //  MÓDULO 4: JOINS
  // ===================================================================
  {
    id: 16,
    titulo: 'Unir tablas: INNER JOIN',
    modulo: 'JOINs',
    teoria: `
      <p>Un <code>JOIN</code> combina filas de dos tablas relacionadas. El
      <code>INNER JOIN</code> devuelve solo las filas que coinciden en ambas.</p>
      <p>La relación se define con <code>ON</code>, usando las columnas que
      conectan las tablas (una llave foránea).</p>
      <pre>SELECT ventas.id, clientes.nombre
FROM ventas
INNER JOIN clientes ON ventas.cliente_id = clientes.id;</pre>`,
    ejemplo:
      'SELECT ventas.id, clientes.nombre FROM ventas INNER JOIN clientes ON ventas.cliente_id = clientes.id;',
    ejercicio:
      'Muestra cada venta junto con el nombre del cliente que la realizó (une ventas con clientes).',
    solucion:
      'SELECT ventas.id, clientes.nombre FROM ventas INNER JOIN clientes ON ventas.cliente_id = clientes.id;',
    validacion: (r) =>
      r.length === 20 && r.every((fila) => 'nombre' in fila),
    pista: 'JOIN entre ventas y clientes ON ventas.cliente_id = clientes.id.',
    xp: 160,
  },
  {
    id: 17,
    titulo: 'LEFT JOIN',
    modulo: 'JOINs',
    teoria: `
      <p>El <code>LEFT JOIN</code> devuelve <strong>todas</strong> las filas de la
      tabla de la izquierda, aunque no tengan coincidencia en la derecha. Cuando
      no hay match, las columnas de la derecha quedan en <code>NULL</code>.</p>
      <pre>SELECT juegos.titulo, ventas.id
FROM juegos
LEFT JOIN ventas ON juegos.id = ventas.juego_id;</pre>
      <p>Sirve para ver, por ejemplo, qué juegos <em>nunca</em> se han vendido.</p>`,
    ejemplo:
      'SELECT juegos.titulo, ventas.id FROM juegos LEFT JOIN ventas ON juegos.id = ventas.juego_id;',
    ejercicio:
      'Muestra TODOS los juegos y, si se vendieron, el id de la venta. Usa LEFT JOIN desde juegos hacia ventas.',
    solucion:
      'SELECT juegos.titulo, ventas.id FROM juegos LEFT JOIN ventas ON juegos.id = ventas.juego_id;',
    validacion: (r) =>
      r.length === 22 && r.some((fila) => primerValor(fila) !== null && fila.id === null),
    pista: 'FROM juegos LEFT JOIN ventas ON juegos.id = ventas.juego_id.',
    xp: 160,
  },
  {
    id: 18,
    titulo: 'JOIN de tres tablas',
    modulo: 'JOINs',
    teoria: `
      <p>Puedes encadenar varios <code>JOIN</code> para combinar tres o más
      tablas. Cada uno necesita su propio <code>ON</code>.</p>
      <pre>SELECT ventas.id, clientes.nombre, juegos.titulo
FROM ventas
JOIN clientes ON ventas.cliente_id = clientes.id
JOIN juegos   ON ventas.juego_id  = juegos.id;</pre>`,
    ejemplo:
      'SELECT ventas.id, clientes.nombre, juegos.titulo FROM ventas JOIN clientes ON ventas.cliente_id = clientes.id JOIN juegos ON ventas.juego_id = juegos.id;',
    ejercicio:
      'Muestra cada venta con el nombre del cliente y el título del juego (une las 3 tablas: ventas, clientes y juegos).',
    solucion:
      'SELECT ventas.id, clientes.nombre, juegos.titulo FROM ventas JOIN clientes ON ventas.cliente_id = clientes.id JOIN juegos ON ventas.juego_id = juegos.id;',
    validacion: (r) =>
      r.length === 20 &&
      r.every((fila) => 'nombre' in fila && 'titulo' in fila),
    pista: 'Encadena dos JOIN: ventas→clientes y ventas→juegos.',
    xp: 160,
  },
  {
    id: 19,
    titulo: 'Alias de tablas con AS',
    modulo: 'JOINs',
    teoria: `
      <p>Escribir el nombre completo de cada tabla se vuelve tedioso. Con
      <code>AS</code> le das un <strong>alias</strong> corto.</p>
      <pre>SELECT v.id, c.nombre
FROM ventas AS v
JOIN clientes AS c ON v.cliente_id = c.id;</pre>
      <p>El <code>AS</code> es opcional: <code>ventas v</code> también funciona.</p>`,
    ejemplo:
      'SELECT v.id, c.nombre FROM ventas AS v JOIN clientes AS c ON v.cliente_id = c.id;',
    ejercicio:
      "Une ventas y juegos usando alias: 'v' para ventas y 'j' para juegos. Muestra v.fecha y j.titulo.",
    solucion:
      'SELECT v.fecha, j.titulo FROM ventas AS v JOIN juegos AS j ON v.juego_id = j.id;',
    validacion: (r) =>
      r.length === 20 &&
      r.every((fila) => 'fecha' in fila && 'titulo' in fila),
    pista: 'Define los alias con AS: ventas AS v y juegos AS j.',
    xp: 160,
  },
  {
    id: 20,
    titulo: 'JOIN + GROUP BY',
    modulo: 'JOINs',
    teoria: `
      <p>Los <code>JOIN</code> y las agregaciones se combinan muy bien: primero
      unes las tablas, luego agrupas para obtener totales por categoría.</p>
      <pre>SELECT clientes.nombre, COUNT(*) AS compras
FROM ventas
JOIN clientes ON ventas.cliente_id = clientes.id
GROUP BY clientes.nombre;</pre>`,
    ejemplo:
      'SELECT clientes.nombre, COUNT(*) AS compras FROM ventas JOIN clientes ON ventas.cliente_id = clientes.id GROUP BY clientes.nombre;',
    ejercicio:
      '¿Cuántas veces se ha vendido cada juego? Une ventas con juegos, agrupa por título y cuenta. Muestra el título y el número de ventas.',
    solucion:
      'SELECT juegos.titulo, COUNT(*) AS ventas FROM ventas JOIN juegos ON ventas.juego_id = juegos.id GROUP BY juegos.titulo;',
    validacion: (r) =>
      r.length === 18 && r.every((fila) => 'titulo' in fila),
    pista: 'Une ventas y juegos, luego GROUP BY juegos.titulo con COUNT(*).',
    xp: 180,
  },

  // ===================================================================
  //  MÓDULO 5: AVANZADO
  // ===================================================================
  {
    id: 21,
    titulo: 'Subconsultas en WHERE',
    modulo: 'Avanzado',
    teoria: `
      <p>Una <strong>subconsulta</strong> es una consulta dentro de otra. En el
      <code>WHERE</code> sirve para comparar contra un valor calculado.</p>
      <pre>SELECT * FROM juegos
WHERE precio > (SELECT AVG(precio) FROM juegos);</pre>
      <p>SQL ejecuta primero la subconsulta (entre paréntesis) y usa su resultado
      en la condición.</p>`,
    ejemplo:
      'SELECT * FROM juegos WHERE precio > (SELECT AVG(precio) FROM juegos);',
    ejercicio:
      'Muestra los juegos cuyo precio sea mayor al precio promedio de todos los juegos.',
    solucion:
      'SELECT * FROM juegos WHERE precio > (SELECT AVG(precio) FROM juegos);',
    validacion: (r) =>
      r.length === 10 && r.every((fila) => fila.precio > 627),
    pista: 'Compara precio contra (SELECT AVG(precio) FROM juegos).',
    xp: 200,
  },
  {
    id: 22,
    titulo: 'Subconsultas en FROM',
    modulo: 'Avanzado',
    teoria: `
      <p>Una subconsulta también puede usarse como si fuera una tabla, dentro del
      <code>FROM</code>. Es útil para filtrar sobre un resultado ya agregado.</p>
      <pre>SELECT consola, total
FROM (
  SELECT consola, COUNT(*) AS total
  FROM juegos GROUP BY consola
) AS conteo
WHERE total > 3;</pre>`,
    ejemplo:
      'SELECT consola, total FROM (SELECT consola, COUNT(*) AS total FROM juegos GROUP BY consola) AS conteo WHERE total > 3;',
    ejercicio:
      'Usando una subconsulta en FROM, obtén el número de juegos por consola y muestra solo las consolas con más de 3 juegos.',
    solucion:
      'SELECT consola, total FROM (SELECT consola, COUNT(*) AS total FROM juegos GROUP BY consola) AS conteo WHERE total > 3;',
    validacion: (r) =>
      r.length === 3 &&
      r.every((fila) => {
        const n = valorNumerico(fila);
        return typeof n === 'number' && n > 3;
      }),
    pista: 'Pon el GROUP BY dentro de un FROM (...) AS conteo y filtra WHERE total > 3.',
    xp: 200,
  },
  {
    id: 23,
    titulo: 'CTEs con WITH',
    modulo: 'Avanzado',
    teoria: `
      <p>Un <strong>CTE</strong> (Common Table Expression) es una tabla temporal
      con nombre que defines con <code>WITH</code> antes de tu consulta. Hace el
      SQL mucho más legible que una subconsulta anidada.</p>
      <pre>WITH caros AS (
  SELECT * FROM juegos WHERE precio > 700
)
SELECT titulo, precio FROM caros;</pre>`,
    ejemplo:
      'WITH caros AS (SELECT * FROM juegos WHERE precio > 700) SELECT titulo, precio FROM caros;',
    ejercicio:
      "Crea un CTE llamado 'snes' con los juegos de la consola SNES, y luego selecciona el título y el precio desde ese CTE.",
    solucion:
      "WITH snes AS (SELECT * FROM juegos WHERE consola = 'SNES') SELECT titulo, precio FROM snes;",
    validacion: (r) =>
      r.length === 6 &&
      r.every((fila) => 'titulo' in fila && 'precio' in fila),
    pista: "WITH snes AS (SELECT * FROM juegos WHERE consola = 'SNES') SELECT titulo, precio FROM snes.",
    xp: 200,
  },
  {
    id: 24,
    titulo: 'Lógica condicional: CASE WHEN',
    modulo: 'Avanzado',
    teoria: `
      <p><code>CASE WHEN</code> es como un "if/else" dentro del SELECT: genera una
      columna nueva según condiciones.</p>
      <pre>SELECT titulo,
  CASE
    WHEN precio > 700 THEN 'Caro'
    ELSE 'Accesible'
  END AS categoria
FROM juegos;</pre>`,
    ejemplo:
      "SELECT titulo, CASE WHEN precio > 700 THEN 'Caro' ELSE 'Accesible' END AS categoria FROM juegos;",
    ejercicio:
      "Para cada juego muestra su título y una columna 'categoria' que diga 'Caro' si el precio es mayor a 700, o 'Accesible' en caso contrario.",
    solucion:
      "SELECT titulo, CASE WHEN precio > 700 THEN 'Caro' ELSE 'Accesible' END AS categoria FROM juegos;",
    validacion: (r) =>
      r.length === 20 &&
      r.every(
        (fila) =>
          'categoria' in fila &&
          ['Caro', 'Accesible'].includes(fila.categoria)
      ),
    pista: "Usa CASE WHEN precio > 700 THEN 'Caro' ELSE 'Accesible' END AS categoria.",
    xp: 200,
  },
  {
    id: 25,
    titulo: 'Proyecto final: reporte de clientes',
    modulo: 'Avanzado',
    teoria: `
      <p>¡Hora de combinar todo! Vas a construir un reporte de negocio real:
      cuánto ha gastado cada cliente, ordenado de mayor a menor.</p>
      <p>Necesitarás un <code>JOIN</code> (clientes ↔ ventas), una agregación
      (<code>SUM</code>), <code>GROUP BY</code>, <code>ORDER BY</code> y
      <code>LIMIT</code>. Todo lo que aprendiste, en una sola consulta.</p>
      <pre>SELECT clientes.nombre, SUM(ventas.total) AS total_gastado
FROM clientes
JOIN ventas ON clientes.id = ventas.cliente_id
GROUP BY clientes.nombre
ORDER BY total_gastado DESC
LIMIT 5;</pre>`,
    ejemplo:
      'SELECT clientes.nombre, SUM(ventas.total) AS total_gastado FROM clientes JOIN ventas ON clientes.id = ventas.cliente_id GROUP BY clientes.nombre ORDER BY total_gastado DESC LIMIT 5;',
    ejercicio:
      'Reporte final: muestra el nombre de cada cliente y cuánto dinero ha gastado en total (suma de ventas.total). Ordena de mayor a menor gasto y muestra solo los 5 que más gastaron.',
    solucion:
      'SELECT clientes.nombre, SUM(ventas.total) AS total_gastado FROM clientes JOIN ventas ON clientes.id = ventas.cliente_id GROUP BY clientes.nombre ORDER BY total_gastado DESC LIMIT 5;',
    validacion: (r) => {
      if (r.length !== 5) return false;
      if (!r.every((fila) => 'nombre' in fila)) return false;
      const totales = r.map((fila) => valorNumerico(fila));
      if (totales.some((t) => typeof t !== 'number')) return false;
      for (let i = 0; i < totales.length - 1; i++) {
        if (totales[i] < totales[i + 1]) return false;
      }
      return r[0].nombre === 'Ana López';
    },
    pista: 'Une clientes y ventas, SUM(ventas.total), GROUP BY nombre, ORDER BY ... DESC, LIMIT 5.',
    xp: 300,
  },
];
