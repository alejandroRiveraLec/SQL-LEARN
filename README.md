# SQL Learn 🎮

Aprende SQL desde cero con ejercicios interactivos en el navegador.
No necesitas instalar nada — solo abre la página y empieza a escribir queries
reales que se ejecutan al instante contra una base de datos de ejemplo.

La base de datos simula una **tienda de videojuegos retro** (NES, SNES, N64,
PlayStation, Mega Drive), con tablas de juegos, clientes, ventas y consolas,
perfectas para practicar desde un `SELECT` simple hasta `JOIN`s y subconsultas.

## ¿Qué aprenderás?

A lo largo de **25 lecciones progresivas** divididas en 5 módulos:

1. **Fundamentos** — `SELECT`, `WHERE`, `AND`/`OR`, `ORDER BY`
2. **Filtros y funciones** — `LIKE`, `IN`, `BETWEEN`, `IS NULL`, `LIMIT`
3. **Agrupaciones** — `COUNT`, `SUM`/`AVG`/`MAX`/`MIN`, `GROUP BY`, `HAVING`
4. **JOINs** — `INNER JOIN`, `LEFT JOIN`, uniones de varias tablas, alias
5. **Avanzado** — subconsultas, CTEs (`WITH`), `CASE WHEN` y un proyecto final

Cada lección incluye teoría, un ejemplo ejecutable, un ejercicio que se valida
automáticamente, pistas y la solución. Tu progreso se guarda en el navegador.

## Demo

🔗 _[Publica el repo en GitHub Pages y pega aquí el enlace]_

## Correr localmente

No necesita servidor ni instalación. Clona el repo y abre `index.html` en tu
navegador:

```bash
git clone https://github.com/<tu-usuario>/sql-learn.git
cd sql-learn
open index.html      # macOS  (en Linux usa: xdg-open index.html)
```

> La primera carga descarga SQLite (vía WebAssembly) y CodeMirror desde un CDN,
> así que necesitas conexión a internet la primera vez.

## ¿Cómo funciona?

- **`sql.js`** compila SQLite a WebAssembly y ejecuta tus queries 100% en el
  navegador, sin backend.
- La base de datos se **recrea en cada visita** a partir de
  [`lessons/schema.js`](lessons/schema.js): es solo para practicar, no persiste
  datos.
- Al ejecutar una consulta, la app captura cualquier error de SQL y, si no hay
  error, llama a la función `validacion()` de la lección para comprobar tu
  respuesta.
- El progreso (lecciones completadas y XP) se guarda en `localStorage`.

## Estructura del proyecto

```
sql-learn/
├── index.html
├── style.css
├── app.js                 # orquesta todo: DB, sidebar, ejecución, validación
├── lessons/
│   ├── lessons.js         # las 25 lecciones y sus validaciones
│   └── schema.js          # SQL que crea e inicializa la DB de práctica
├── components/
│   ├── editor.js          # editor SQL (CodeMirror)
│   ├── results.js         # render de la tabla de resultados / errores
│   └── progress.js        # progreso con localStorage
└── README.md
```

## Publicar en GitHub Pages

1. Sube el proyecto a un repositorio de GitHub.
2. En **Settings → Pages**, elige la rama `main` y la carpeta `/ (root)`.
3. En unos minutos tu sitio estará en
   `https://<tu-usuario>.github.io/sql-learn/`.

## Contribuir

¿Ideas o mejoras? ¡Bienvenidas!

1. Haz un _fork_ del repo.
2. Crea una rama: `git checkout -b mi-mejora`.
3. Para **añadir una lección**, agrega un objeto al array de
   [`lessons/lessons.js`](lessons/lessons.js) siguiendo la estructura existente
   (incluye su función `validacion`).
4. Abre un _Pull Request_ describiendo tu cambio.

## Tech stack

- [sql.js](https://sql.js.org/) — SQLite compilado a WebAssembly
- [CodeMirror](https://codemirror.net/) — editor con resaltado de sintaxis SQL
- HTML, CSS y JavaScript _vanilla_ — sin frameworks, sin build step

---

Hecho con 🎮 y SQL.
