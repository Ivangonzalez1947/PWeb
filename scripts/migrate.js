// Módulos de Node.js para leer archivos y construir rutas.
const fs = require("node:fs");
const path = require("node:path");

// Reutilizamos la conexión e inicialización de la base de datos.
const db = require("../db/database");

// Ubicamos el catálogo desde la carpeta scripts.
const productsPath = path.join(
    __dirname,
    "..",
    "src",
    "data",
    "products.json"
);

// Leemos el archivo como texto.
const content = fs.readFileSync(productsPath, "utf8");

// Convertimos el texto JSON en datos de JavaScript.
const products = JSON.parse(content);

// Comprobamos que el catálogo sea un arreglo antes de continuar.
if (!Array.isArray(products)) {
    throw new Error("El catálogo de productos debe ser un arreglo.");
}

// Por ahora, verificamos únicamente la lectura.
console.log(`Productos encontrados: ${products.length}`);


//CONSULTAS

// Preparamos la inserción de una categoría.
// Si el nombre ya existe, UNIQUE e INSERT OR IGNORE evitan duplicarlo.
const insertCategory = db.prepare(`
    INSERT OR IGNORE INTO categories (name)
    VALUES (?)
`);

// Preparamos la búsqueda del ID de una categoría por su nombre.
// Ese ID se utilizará en category_id al insertar cada producto.
const findCategoryByName = db.prepare(`
    SELECT id
    FROM categories
    WHERE name = ?
`);

// Preparamos la inserción de un producto con sus datos originales.
// Si el ID ya existe, INSERT OR IGNORE evita duplicar el producto.
const insertProduct = db.prepare(`
    INSERT OR IGNORE INTO products (
        id,
        name,
        subtitle,
        category_id,
        price,
        stock,
        image,
        images,
        description,
        keywords
    )
    VALUES (
        @id,
        @name,
        @subtitle,
        @category_id,
        @price,
        @stock,
        @image,
        @images,
        @description,
        @keywords
    )
`);

// Agrupamos la migración en una transacción.
// Crear esta función todavía no ejecuta las inserciones.
const migrate = db.transaction(() => {
    let insertedProducts = 0;

    for (const product of products) {
        // Insertamos la categoría si todavía no existe.
        insertCategory.run(product.category);

        // Recuperamos su ID, tanto si es nueva como si ya existía.
        const category = findCategoryByName.get(product.category);

        // Insertamos el producto conservando su ID y sus datos.
        const result = insertProduct.run({
            id: product.id,
            name: product.name,
            subtitle: product.subtitle,
            category_id: category.id,
            price: product.price,
            stock: product.stock,
            image: product.image,

            // Convertimos los arreglos a texto para almacenarlos en SQLite.
            images: JSON.stringify(product.images),
            description: JSON.stringify(product.description),
            keywords: JSON.stringify(product.keywords)
        });

        // changes vale 1 si insertó una fila y 0 si la omitió.
        insertedProducts += result.changes;
    }

    return insertedProducts;
});

// Ejecutamos la migración y cerramos la conexión al terminar.
try {
    const insertedProducts = migrate();

    console.log(`Productos insertados: ${insertedProducts}`);
    console.log("Migración finalizada.");
} finally {
    // Se ejecuta tanto si termina correctamente como si ocurre un error.
    db.close();
}