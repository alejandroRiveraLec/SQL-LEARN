# SQL Learn — Instrucciones para Claude Code

## Objetivo del proyecto

Construir una página web interactiva para aprender SQL desde cero, que funcione completamente en el navegador sin backend. El usuario escribe queries SQL reales que se ejecutan contra una base de datos de ejemplo en el browser.

## Stack técnico

- **HTML + CSS + JS vanilla** — sin frameworks, sin npm, sin build step
- **sql.js** (CDN) — SQLite compilado a WebAssembly para ejecutar SQL en el browser
- **CodeMirror** (CDN) — editor con syntax highlighting para SQL
- **localStorage** — para guardar el progreso del usuario entre sesiones
- **GitHub Pages compatible** — solo archivos estáticos, sin servidor

## Estructura de archivos a crear

```
sql-learn/
├── index.html
├── style.css
├── app.js
├── lessons/
│   ├── lessons.js      ← array con todas las lecciones
│   └── schema.js       ← SQL para crear la DB de práctica
├── components/
│   ├── editor.js       ← lógica del editor SQL
│   ├── results.js      ← renderizado de tabla de resultados
│   └── progress.js     ← manejo de progreso con localStorage
└── README.md
```

## Base de datos de práctica

La DB debe simular una **tienda de videojuegos retro**. Crear las siguientes tablas con datos reales:

```sql
-- Tabla de juegos
CREATE TABLE juegos (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL,
  consola TEXT NOT NULL,
  genero TEXT NOT NULL,
  año INTEGER,
  precio REAL,
  stock INTEGER
);

-- Tabla de clientes
CREATE TABLE clientes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL,
  ciudad TEXT,
  fecha_registro TEXT
);

-- Tabla de ventas
CREATE TABLE ventas (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER REFERENCES clientes(id),
  juego_id INTEGER REFERENCES juegos(id),
  fecha TEXT,
  cantidad INTEGER,
  total REAL
);

-- Tabla de consolas
CREATE TABLE consolas (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  fabricante TEXT,
  año_lanzamiento INTEGER
);
```

Insertar al menos **15 juegos** (mezcla de NES, SNES, N64, PlayStation, Mega Drive), **10 clientes** con ciudades de México y **20 ventas** con fechas variadas entre 2022 y 2024. Los datos deben ser coherentes y útiles para practicar JOINs.

## Lecciones a implementar

Crear las siguientes lecciones en `lessons/lessons.js` como un array de objetos con esta estructura:

```javascript
{
  id: 1,
  titulo: "Tu primera consulta",
  modulo: "Fundamentos",
  teoria: `<p>...</p>`,           // HTML con la explicación
  ejemplo: "SELECT * FROM juegos;", // Query de ejemplo ejecutable
  ejercicio: "Muestra todos los juegos de la consola 'SNES'",
  solucion: "SELECT * FROM juegos WHERE consola = 'SNES';",
  validacion: (resultado) => {    // Función que valida si la respuesta es correcta
    return resultado.length > 0 && resultado.every(r => r.consola === 'SNES');
  },
  pista: "Usa WHERE para filtrar por el valor de una columna",
  xp: 100
}
```

### Módulo 1: Fundamentos (lecciones 1-5)
1. `SELECT *` — traer todas las columnas
2. `SELECT columnas` — elegir columnas específicas
3. `WHERE` — filtrar filas con condición simple
4. `AND` / `OR` — combinar condiciones
5. `ORDER BY` — ordenar resultados

### Módulo 2: Filtros y funciones (lecciones 6-10)
6. `LIKE` — búsqueda de texto parcial
7. `IN` / `NOT IN` — filtrar por lista de valores
8. `BETWEEN` — filtrar por rango
9. `IS NULL` / `IS NOT NULL` — valores vacíos
10. `LIMIT` / `OFFSET` — paginación

### Módulo 3: Agrupaciones (lecciones 11-15)
11. `COUNT` — contar filas
12. `SUM` / `AVG` / `MAX` / `MIN` — agregaciones
13. `GROUP BY` — agrupar resultados
14. `HAVING` — filtrar grupos
15. Combinar `GROUP BY` + `ORDER BY` + `LIMIT`

### Módulo 4: JOINs (lecciones 16-20)
16. `INNER JOIN` — filas que coinciden en ambas tablas
17. `LEFT JOIN` — todas las filas de la izquierda
18. `JOIN` con múltiples tablas (3 tablas)
19. Alias de tablas con `AS`
20. JOIN + GROUP BY combinados

### Módulo 5: Avanzado (lecciones 21-25)
21. Subconsultas en `WHERE`
22. Subconsultas en `FROM`
23. CTEs con `WITH`
24. `CASE WHEN` — lógica condicional
25. Proyecto final: consulta compleja combinando todo

## UI / Layout

### Layout general
```
┌─────────────────────────────────────────────────────┐
│  HEADER: Logo + barra de progreso global            │
├──────────────┬──────────────────────────────────────┤
│              │  Panel derecho:                      │
│  Sidebar:    │  ┌─────────────────────────────────┐ │
│              │  │ Título + módulo badge            │ │
│  Lista de    │  │ Teoría (collapsible)             │ │
│  módulos y   │  │ Ejemplo (click para ejecutar)    │ │
│  lecciones   │  ├─────────────────────────────────┤ │
│              │  │ 📝 Ejercicio                     │ │
│  ✅ done     │  │ [Editor SQL]                     │ │
│  ▶ current   │  │ [Ejecutar]  [Pista]              │ │
│  🔒 locked   │  ├─────────────────────────────────┤ │
│              │  │ Tabla de resultados              │ │
│              │  │ (o mensaje de error)             │ │
│              │  └─────────────────────────────────┘ │
└──────────────┴──────────────────────────────────────┘
```

### Comportamiento del editor
- El editor CodeMirror debe tener syntax highlighting para SQL
- Ejecutar la query con `Ctrl+Enter` o botón "Ejecutar ▶"
- Si hay error SQL, mostrar el mensaje de error de sql.js en rojo
- Si la query devuelve resultados, mostrarlos en tabla con headers
- Si la tabla tiene >10 columnas, hacer scroll horizontal
- Botón "Resetear editor" que vuelve a poner el ejemplo de la lección

### Validación de ejercicios
- Al ejecutar una query, llamar a la función `validacion()` de la lección
- Si retorna `true`: mostrar banner verde "¡Correcto! +100 XP" y desbloquear siguiente lección
- Si retorna `false` pero no hay error: mostrar "Resultado incorrecto, intenta de nuevo"
- El botón "Pista" muestra un tooltip con el texto de `pista` sin revelar la solución
- Botón "Ver solución" (aparece tras 3 intentos) muestra la query correcta

### Progreso
- Guardar en `localStorage` qué lecciones están completadas
- La barra de progreso del header muestra `completadas / 25`
- Las lecciones completadas muestran ✅ en el sidebar
- La lección actual tiene un indicador visual distinto

## Diseño visual

### Paleta de colores
```css
:root {
  --bg-primary: #0f1117;       /* fondo oscuro principal */
  --bg-secondary: #1a1d27;     /* paneles y cards */
  --bg-tertiary: #252836;      /* editor, inputs */
  --accent-primary: #00d4aa;   /* teal brillante — acciones principales */
  --accent-secondary: #7c6af7; /* púrpura — módulos avanzados */
  --text-primary: #e8eaf0;     /* texto principal */
  --text-secondary: #8b8fa8;   /* texto secundario, labels */
  --success: #22c55e;          /* correcto */
  --error: #ef4444;            /* error */
  --border: #2e3142;           /* bordes sutiles */
}
```

### Tipografía
- `JetBrains Mono` (Google Fonts) para el código SQL y resultados
- `Inter` (Google Fonts) para el texto de interfaz y teoría
- Tamaños: 14px body, 12px code en editor, 11px en tabla de resultados

### Efectos
- Sidebar tiene scroll independiente del panel principal
- Las lecciones completadas tienen un fondo sutil verde en el sidebar
- El banner de "¡Correcto!" aparece con animación de slide-down
- Hover en botones con transición de 150ms
- La tabla de resultados tiene filas alternas con fondo levemente diferente

## README.md a crear

El README debe incluir:

```markdown
# SQL Learn 🎮

Aprende SQL desde cero con ejercicios interactivos en el navegador.
No necesitas instalar nada — solo abre la página y empieza a escribir queries.

## ¿Qué aprenderás?
- SELECT, WHERE, ORDER BY
- JOINs (INNER, LEFT)
- GROUP BY y agregaciones
- Subconsultas y CTEs
- 25 lecciones progresivas

## Demo
[enlace a GitHub Pages]

## Correr localmente
Clona el repo y abre index.html en tu navegador. No necesita servidor.

## Contribuir
[instrucciones básicas]

## Tech stack
- sql.js (SQLite en WebAssembly)
- CodeMirror (editor)
- Vanilla JS
```

## Notas de implementación importantes

1. **sql.js se carga de forma asíncrona** — usar `initSqlJs({ locateFile: ... })` antes de ejecutar cualquier query. Mostrar "Cargando base de datos..." mientras carga.

2. **La DB se recrea en cada visita** — ejecutar todo el SQL de `schema.js` al inicio para crear tablas e insertar datos. Esto es intencional (la DB es solo para practicar, no persiste datos del usuario).

3. **Validación de queries** — ejecutar primero la query del usuario, capturar el error si hay, y solo si no hay error llamar a la función `validacion()` pasándole los resultados como array de objetos.

4. **Sidebar en mobile** — en pantallas < 768px el sidebar se oculta y se accede con un botón hamburguesa.

5. **No bloquear lecciones** — aunque las lecciones aparecen como "bloqueadas" visualmente, el usuario puede clickear cualquiera. El bloqueo es solo visual/sugerencia de orden.

6. **Módulos en el sidebar** — agrupar las lecciones por módulo con un header colapsable para cada módulo.
