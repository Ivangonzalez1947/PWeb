-- Categorías del catálogo.
-- UNIQUE impide repetir exactamente el mismo nombre.
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

-- Productos del catálogo.
-- Cada producto pertenece a una categoría existente.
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

    -- Vincula la categoría del producto con su fila en categories.
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Usuarios: dejamos preparada la estructura para el Sprint 4.
-- Por ahora no insertamos usuarios ni implementamos autenticación real.
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'consumer' CHECK (role IN ('consumer', 'admin')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Pedidos: cada fila representará una compra.
-- Esta tabla permanecerá vacía durante este sprint.
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    total REAL NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Detalle de pedidos: cada fila representará un producto comprado.
-- Conservamos el precio unitario que tenía al realizar la compra.
CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,

    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS checkout_drafts (
    id TEXT PRIMARY KEY NOT NULL,
    coupon_code TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS checkout_draft_items (
    draft_id TEXT NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    PRIMARY KEY (draft_id, product_id),
    FOREIGN KEY (draft_id)
        REFERENCES checkout_drafts(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id)
        REFERENCES products(id) ON DELETE CASCADE
);