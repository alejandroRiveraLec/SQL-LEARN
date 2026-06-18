// schema.js
// SQL que crea las tablas de la tienda de videojuegos retro e inserta los datos
// de práctica. Se ejecuta completo al inicializar la base de datos en el browser.
// La DB vive solo en memoria: se recrea en cada visita (no persiste).

window.SCHEMA_SQL = `
-- =========================================================
--  Tablas
-- =========================================================

CREATE TABLE consolas (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  fabricante TEXT,
  año_lanzamiento INTEGER
);

CREATE TABLE juegos (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL,
  consola TEXT NOT NULL,
  genero TEXT NOT NULL,
  año INTEGER,
  precio REAL,
  stock INTEGER
);

CREATE TABLE clientes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL,
  ciudad TEXT,
  fecha_registro TEXT
);

CREATE TABLE ventas (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER REFERENCES clientes(id),
  juego_id INTEGER REFERENCES juegos(id),
  fecha TEXT,
  cantidad INTEGER,
  total REAL
);

-- =========================================================
--  Consolas
-- =========================================================

INSERT INTO consolas (id, nombre, fabricante, año_lanzamiento) VALUES
  (1, 'NES',         'Nintendo', 1983),
  (2, 'SNES',        'Nintendo', 1990),
  (3, 'N64',         'Nintendo', 1996),
  (4, 'PlayStation', 'Sony',     1994),
  (5, 'Mega Drive',  'Sega',     1988);

-- =========================================================
--  Juegos (20)
-- =========================================================

INSERT INTO juegos (id, titulo, consola, genero, año, precio, stock) VALUES
  (1,  'Super Mario Bros. 3',                    'NES',         'Plataformas', 1988, 450.0, 5),
  (2,  'The Legend of Zelda',                    'NES',         'Aventura',    1986, 520.0, 3),
  (3,  'Mega Man 2',                             'NES',         'Acción',      1988, 380.0, 7),
  (4,  'Super Mario World',                      'SNES',        'Plataformas', 1990, 600.0, 8),
  (5,  'The Legend of Zelda: A Link to the Past','SNES',        'Aventura',    1991, 680.0, 4),
  (6,  'Super Metroid',                          'SNES',        'Acción',      1994, 720.0, 2),
  (7,  'Chrono Trigger',                         'SNES',        'RPG',         1995, 950.0, 3),
  (8,  'Donkey Kong Country',                    'SNES',        'Plataformas', 1994, 540.0, 6),
  (9,  'Street Fighter II',                      'SNES',        'Pelea',       1992, 430.0, 5),
  (10, 'Super Mario 64',                         'N64',         'Plataformas', 1996, 780.0, 9),
  (11, 'The Legend of Zelda: Ocarina of Time',   'N64',         'Aventura',    1998, 890.0, 4),
  (12, 'GoldenEye 007',                          'N64',         'Shooter',     1997, 650.0, 3),
  (13, 'Mario Kart 64',                          'N64',         'Carreras',    1996, 700.0, 7),
  (14, 'Final Fantasy VII',                      'PlayStation', 'RPG',         1997, 850.0, 5),
  (15, 'Metal Gear Solid',                       'PlayStation', 'Acción',      1998, 770.0, 4),
  (16, 'Crash Bandicoot',                        'PlayStation', 'Plataformas', 1996, 480.0, 6),
  (17, 'Resident Evil 2',                        'PlayStation', 'Terror',      1998, 690.0, 3),
  (18, 'Sonic the Hedgehog',                     'Mega Drive',  'Plataformas', 1991, 410.0, 8),
  (19, 'Streets of Rage 2',                      'Mega Drive',  'Acción',      1992, 460.0, 4),
  (20, 'Gunstar Heroes',                         'Mega Drive',  'Acción',      1993, 590.0, 2);

-- =========================================================
--  Clientes (10) — ciudades de México, dos sin ciudad (NULL)
-- =========================================================

INSERT INTO clientes (id, nombre, email, ciudad, fecha_registro) VALUES
  (1,  'Ana López',       'ana.lopez@email.com',       'Ciudad de México', '2022-01-15'),
  (2,  'Carlos Ramírez',  'carlos.ramirez@email.com',  'Guadalajara',      '2022-03-22'),
  (3,  'María González',  'maria.gonzalez@email.com',  'Monterrey',        '2022-05-10'),
  (4,  'José Hernández',  'jose.hernandez@email.com',  'Puebla',           '2022-07-08'),
  (5,  'Laura Martínez',  'laura.martinez@email.com',  'Tijuana',          '2023-01-30'),
  (6,  'Diego Sánchez',   'diego.sanchez@email.com',   'Mérida',           '2023-02-14'),
  (7,  'Sofía Torres',    'sofia.torres@email.com',    NULL,               '2023-04-19'),
  (8,  'Miguel Flores',   'miguel.flores@email.com',   'Querétaro',        '2023-06-25'),
  (9,  'Valentina Cruz',  'valentina.cruz@email.com',  'León',             '2023-09-12'),
  (10, 'Andrés Morales',  'andres.morales@email.com',  NULL,               '2024-01-05');

-- =========================================================
--  Ventas (20) — fechas entre 2022 y 2024
--  total = precio del juego * cantidad
-- =========================================================

INSERT INTO ventas (id, cliente_id, juego_id, fecha, cantidad, total) VALUES
  (1,  1, 4,  '2022-02-10', 1, 600.0),
  (2,  2, 14, '2022-04-05', 1, 850.0),
  (3,  3, 10, '2022-06-18', 1, 780.0),
  (4,  1, 7,  '2022-08-22', 1, 950.0),
  (5,  4, 18, '2022-09-30', 2, 820.0),
  (6,  5, 11, '2023-02-12', 1, 890.0),
  (7,  2, 1,  '2023-03-15', 1, 450.0),
  (8,  6, 16, '2023-04-01', 1, 480.0),
  (9,  3, 5,  '2023-05-20', 1, 680.0),
  (10, 7, 13, '2023-05-28', 1, 700.0),
  (11, 8, 15, '2023-07-04', 1, 770.0),
  (12, 1, 12, '2023-08-11', 2, 1300.0),
  (13, 9, 9,  '2023-09-19', 1, 430.0),
  (14, 5, 6,  '2023-10-23', 1, 720.0),
  (15, 10, 17,'2024-01-10', 1, 690.0),
  (16, 4, 2,  '2024-02-14', 1, 520.0),
  (17, 6, 19, '2024-03-08', 3, 1380.0),
  (18, 2, 10, '2024-04-17', 1, 780.0),
  (19, 8, 8,  '2024-05-02', 2, 1080.0),
  (20, 3, 14, '2024-05-25', 1, 850.0);
`;
