// Reutilizamos la conexión compartida a SQLite.
const db = require("../../db/database");
const normalizeId = require("../utils/normalizeId");

// Permitimos que SQL use la conversión a minúsculas de JavaScript.
// También funciona con letras como Á, É y Ñ.
db.function("lowercase", { deterministic: true }, (text) => {
    return text.toLowerCase();
});


// Seleccionamos los datos del producto y el nombre de su categoría.
// Reutilizamos este SQL en las dos consultas.
const productSelect = `
    SELECT
        products.id,
        products.name,
        products.subtitle,
        categories.name AS category,
        products.price,
        products.stock,
        products.image,
        products.images,
        products.description,
        products.keywords
    FROM products
    JOIN categories ON products.category_id = categories.id
`;

// Preparamos las consultas una sola vez al cargar el módulo.
const selectAll = db.prepare(`
    ${productSelect}
    ORDER BY products.id
`);

const selectById = db.prepare(`
    ${productSelect}
    WHERE products.id = ?
`);

const insertProduct = db.prepare(`
    INSERT INTO products (
        name, subtitle, category_id, price, stock,
        image, images, description, keywords
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);


const updateProduct = db.prepare(`
    UPDATE products
    SET
        name = ?,
        subtitle = ?,
        category_id = ?,
        price = ?,
        stock = ?,
        image = ?,
        images = ?,
        description = ?,
        keywords = ?
    WHERE id = ?
`);


const deleteProduct = db.prepare(`
    DELETE FROM products
    WHERE id = ?
`);


// Preparamos ambos órdenes usando SQL fijo.
const selectByPriceAsc = db.prepare(`
    ${productSelect}
    ORDER BY products.price ASC, products.id ASC
`);

const selectByPriceDesc = db.prepare(`
    ${productSelect}
    ORDER BY products.price DESC, products.id ASC
`);

// Obtenemos los productos de la categoría indicada.
// El nombre se pasa como parámetro, separado del SQL.
const selectByCategory = db.prepare(`
    ${productSelect}
    WHERE categories.name = ? COLLATE NOCASE
    ORDER BY products.id
`);

// instr() devuelve la posición del texto buscado.
// Si devuelve un número mayor que cero, encontró una coincidencia.
const selectByName = db.prepare(`
    ${productSelect}
    WHERE instr(lowercase(products.name), ?) > 0
    ORDER BY products.id
`);

// Ordenamos al azar y limitamos la cantidad de resultados.
const selectRandom = db.prepare(`
    ${productSelect}
    ORDER BY RANDOM()
    LIMIT ?
`);

// Buscamos otros productos de la categoría del producto actual.
const selectRelated = db.prepare(`
    ${productSelect}
    WHERE products.category_id = (
        SELECT category_id
        FROM products
        WHERE id = :id
    )
    AND products.id != :id
    ORDER BY RANDOM()
    LIMIT :limit
`);

// Buscamos sobre los mismos campos que utilizaba el inicio.
// json_each permite recorrer las palabras clave guardadas en SQLite.
// group_concat las reúne en un texto separado por espacios.
const selectForHome = db.prepare(`
    ${productSelect}
    WHERE
        :search = ''
        OR instr(
            lowercase(
                products.name || ' ' ||
                products.subtitle || ' ' ||
                products.id || ' ' ||
                categories.name || ' ' ||
                COALESCE(
                    (
                        SELECT group_concat(value, ' ')
                        FROM json_each(products.keywords)
                    ),
                    ''
                )
            ),
            :search
        ) > 0
    ORDER BY
        CASE WHEN :sort = 'asc' THEN products.price END ASC,
        CASE WHEN :sort = 'desc' THEN products.price END DESC,
        products.id ASC
`);


/**
 * Convierte los campos almacenados como texto en arreglos.
 * Así conservamos el formato que utilizan las vistas.
 */
function parseProduct(row) {
    if (!row) {
        return undefined;
    }

    return {
        ...row,
        images: JSON.parse(row.images),
        description: JSON.parse(row.description),
        keywords: JSON.parse(row.keywords)
    };
}

/**
 * Obtiene todos los productos desde SQLite.
 */
function getAll() {
    return selectAll.all().map(parseProduct);
}

/**
 * Obtiene un producto por su ID.
 * Devuelve undefined si no existe.
 */
function getById(id) {
    const normalizedId = normalizeId(id);
    const row = selectById.get(normalizedId);

    return parseProduct(row);
}


/**
 * Inserta un producto nuevo en SQLite.
 *
 * @param {Object} data - Datos del producto validados por el servicio.
 * @returns {Object} Producto creado con su ID.
 */
function create(data) {
    const result = insertProduct.run(
        data.name,
        data.subtitle,
        data.category_id,
        data.price,
        data.stock,
        data.image,
        JSON.stringify(data.images),
        JSON.stringify(data.description),
        JSON.stringify(data.keywords)
    );

    return getById(result.lastInsertRowid);
}



/**
 * Actualiza los datos de un producto existente en SQLite.
 *
 * @param {number} id - Identificador del producto.
 * @param {Object} data - Nuevos datos del producto.
 * @returns {Object} Producto actualizado.
 */
function update(id, data) {
    updateProduct.run(
        data.name,
        data.subtitle,
        data.category_id,
        data.price,
        data.stock,
        data.image,
        JSON.stringify(data.images),
        JSON.stringify(data.description),
        JSON.stringify(data.keywords),
        id
    );

    return getById(id);
}


/**
 * Elimina un producto de SQLite mediante su ID.
 *
 * @param {number} id - Identificador del producto.
 * @returns {boolean} true si se eliminó el producto, false si no existía.
 */
function remove(id) {
    const result = deleteProduct.run(id);

    return result.changes > 0;
}


/**
 * Obtiene los productos ordenados por precio desde SQLite.
 */
function getSortedByPrice(direction = "asc") {
    const statement = direction === "desc"
        ? selectByPriceDesc
        : selectByPriceAsc;

    return statement.all().map(parseProduct);
}

/**
 * Obtiene los productos de una categoría desde SQLite.
 */
function getByCategory(categoryName) {
    const rows = selectByCategory.all(categoryName.trim());

    return rows.map(parseProduct);
}

/**
 * Busca coincidencias parciales en el nombre del producto.
 */
function searchByName(query = "") {
    const normalizedQuery = query.trim().toLowerCase();

    // Conservamos el comportamiento anterior para búsquedas vacías.
    if (!normalizedQuery) {
        return [];
    }

    const rows = selectByName.all(normalizedQuery);

    return rows.map(parseProduct);
}

/**
 * Obtiene los productos del inicio aplicando búsqueda y orden.
 */
function getForHome(search = "", sort = "") {
    const rows = selectForHome.all({
        search: search.trim().toLowerCase(),
        sort
    });

    return rows.map(parseProduct);
}

/**
 * Obtiene productos aleatorios sin repetirlos.
 */
function getRandomProducts(limit = 4) {
    // Evitamos límites inválidos o negativos.
    if (!Number.isSafeInteger(limit) || limit < 0) {
        throw new Error("El límite debe ser un entero mayor o igual a cero.");
    }

    const rows = selectRandom.all(limit);

    return rows.map(parseProduct);
}

/**
 * Obtiene otros productos de la misma categoría, seleccionados al azar.
 */
function getRelatedProducts(id, limit = 4) {
    const normalizedId = normalizeId(id);

    if (!Number.isSafeInteger(limit) || limit < 0) {
        throw new Error("El límite debe ser un entero mayor o igual a cero.");
    }

    const rows = selectRelated.all({
        id: normalizedId,
        limit
    });

    return rows.map(parseProduct);
}

module.exports = {
    getAll,
    getById,
    create,
    getSortedByPrice,
    getByCategory,
    searchByName,
    getForHome,
    getRandomProducts,
    getRelatedProducts,
    update,
    remove
};