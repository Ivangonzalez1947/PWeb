// Biblioteca para trabajar con SQLite.
const Database = require("better-sqlite3");

// Módulo de Node.js para construir rutas de archivos.
const path = require("node:path");

// Ubicamos la base dentro de la carpeta db.
const databasePath = path.join(__dirname, "database.db");

// Abrimos la conexión.
// Si el archivo no existe, SQLite lo crea.
const db = new Database(databasePath);

// Activamos el control de las relaciones entre tablas.
// Por ejemplo, impide insertar un producto con una categoría inexistente.
db.pragma("foreign_keys = ON");

// Creamos primero las categorías porque products depende de ellas.
db.prepare(`
    CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL UNIQUE
    )
`).run();

// Productos del catálogo.
// Los IDs actuales se conservarán al migrar los productos.
db.prepare(`
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        category_id INTEGER NOT NULL,
        price REAL NOT NULL,
        stock INTEGER NOT NULL,
        image TEXT NOT NULL,
        images TEXT NOT NULL,
        description TEXT NOT NULL,
        keywords TEXT NOT NULL,

        FOREIGN KEY (category_id) REFERENCES categories(id)
    )
`).run();

// Estructura preparada para la autenticación del Sprint 4.
// Por ahora, la tabla permanece vacía.
db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'consumer' CHECK (role IN ('consumer', 'admin')), 
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
`).run();

// Las bases existentes necesitan una migración porque CREATE TABLE IF NOT EXISTS no las modifica.
const userColumns = db.pragma("table_info(users)");
const hasRoleColumn = userColumns.some(column => column.name === "role");

if (!hasRoleColumn) {
    db.exec(`
        ALTER TABLE users
        ADD COLUMN role TEXT NOT NULL DEFAULT 'consumer'
        CHECK (role IN ('consumer', 'admin'));
    `);
}

// Cada pedido estará relacionado con un usuario.
// Por ahora, la tabla permanece vacía.
db.prepare(`
    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY,
        user_id INTEGER NOT NULL,
        total REAL NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (user_id) REFERENCES users(id)
    )
`).run();

// Detalle de los productos incluidos en cada pedido.
// unit_price conservará el precio al momento de la compra.
db.prepare(`
    CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price REAL NOT NULL,

        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
    )
`).run();

// Borradores identificados por la cookie del navegador.
// Conservamos los IDs de texto qye ya genera randomUUID().
db.prepare(`
    CREATE TABLE IF NOT EXISTS checkout_drafts (
        id TEXT PRIMARY KEY NOT NULL,
        coupon_code TEXT NOT NULL DEFAULT ''
    )
    `).run();


// Productos que integran cada borrador.
// Los precios se consultan desde products al recuperar el carrito.
db.prepare(`
    CREATE TABLE IF NOT EXISTS checkout_draft_items (
        draft_id TEXT NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),

        PRIMARY KEY (draft_id, product_id),

        FOREIGN KEY (draft_id)
            REFERENCES checkout_drafts(id)
            ON DELETE CASCADE,
        
        FOREIGN KEY (product_id)
            REFERENCES products(id)
            ON DELETE CASCADE 
    )
    `).run();

    // ON DELETE CASCADE elimina los elementos asociados cuando se borra el borrador. Si se elimina un producto del catálogo, también desaparece de los borradores.


// Compartimos la conexión con los módulos que necesiten consultar la base.
module.exports = db;