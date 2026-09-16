const fs = require("node:fs");
const path = require("node:path");

const dataDirectory = path.join(__dirname, "..", "src", "data");
const productsPath = path.join(dataDirectory, "products.json");
const draftsPath = path.join(dataDirectory, "checkoutDrafts.json");

// Leemos ambos archivos antes de modificar nada.
const productsText = fs.readFileSync(productsPath, "utf8");
const draftsText = fs.readFileSync(draftsPath, "utf8");

const products = JSON.parse(productsText);
const drafts = JSON.parse(draftsText);

if (!Array.isArray(products) || !Array.isArray(drafts)) {
  throw new Error("Los archivos de datos deben contener arreglos.");
}

// Evitamos ejecutar nuevamente la conversión sobre un catálogo migrado.
if (products.every((product) =>
  Number.isSafeInteger(product.id) && product.id > 0
)) {
  console.log("El catálogo ya tiene IDs numéricos. No se realizaron cambios.");
  process.exit(0);
}

// Esta migración está pensada para el catálogo actual con IDs de texto.
if (!products.every((product) =>
  typeof product.id === "string" && product.id.trim() !== ""
)) {
  throw new Error("El catálogo mezcla tipos de IDs. Revisalo antes de migrar.");
}

const idMap = new Map();

products.forEach((product, index) => {
  if (idMap.has(product.id)) {
    throw new Error(`ID repetido: ${product.id}`);
  }

  idMap.set(product.id, index + 1);
});

// Conservamos todos los datos del producto y cambiamos únicamente su ID.
const migratedProducts = products.map((product) => ({
  ...product,
  id: idMap.get(product.id)
}));

// Actualizamos las referencias de los borradores sin cambiar su propio ID.
const migratedDrafts = drafts.map((draft) => ({
  ...draft,
  cart: draft.cart.map((item) => {
    if (!idMap.has(item.productId)) {
      throw new Error(
        `Un borrador referencia un producto desconocido: ${item.productId}`
      );
    }

    return {
      ...item,
      productId: idMap.get(item.productId)
    };
  })
}));

// Guardamos copias de respaldo. "wx" evita sobrescribir respaldos anteriores.
fs.writeFileSync(productsPath + ".before-us17", productsText, {
  flag: "wx"
});

fs.writeFileSync(draftsPath + ".before-us17", draftsText, {
  flag: "wx"
});

// Recién después de validar y respaldar, escribimos los datos convertidos.
fs.writeFileSync(
  productsPath,
  JSON.stringify(migratedProducts, null, 2),
  "utf8"
);

fs.writeFileSync(
  draftsPath,
  JSON.stringify(migratedDrafts, null, 2),
  "utf8"
);

console.log(`Se convirtieron ${migratedProducts.length} productos.`);
console.log("También se actualizaron las referencias de los borradores.");