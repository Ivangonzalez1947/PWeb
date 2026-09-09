const products = [
  {
    id: "jack-daniels",
    name: "Whiskey Jack Daniel's Honey",
    subtitle: "750ml · Premium",
    category: "Bebidas",
    price: 19900,
    image: "/img/whisky.png",
    images: ["/img/whisky.png", "/img/JackDaniels2.png", "/img/JackDaniels3.png"],
    description: [
      "Un licor de whiskey Jack Daniel's con una mezcla de especias suaves, miel y el sabor característico de Tennessee.",
      "Presenta aromas de caramelo y roble, con notas de vainilla y un acabado redondeado.",
      "No incluye vasos. Las fotografías son ilustrativas."
    ],
    keywords: ["whisky", "whiskey", "jack", "daniels", "honey", "bebida", "alcohol"]
  },
  {
    id: "combo-hamburguesa",
    name: "Combo Hamburguesa",
    subtitle: "Incluye gaseosa + papas",
    category: "Alimentos",
    price: 5000,
    image: "/img/Sin%20Foto.png",
    images: ["/img/Sin%20Foto.png"],
    description: [
      "Combo de hamburguesa acompañado de papas y gaseosa.",
      "La presentación puede variar según disponibilidad."
    ],
    keywords: ["hamburguesa", "combo", "comida", "alimentos", "papas", "gaseosa", "fast food"]
  },
  {
    id: "coca-cola",
    name: "Coca Cola",
    subtitle: "2 unidades · 600ml",
    category: "Bebidas",
    price: 760,
    image: "/img/cocacola.png",
    images: ["/img/cocacola.png"],
    description: [
      "Pack de dos unidades de Coca Cola de 600ml.",
      "Servir fría. La fotografía es ilustrativa."
    ],
    keywords: ["coca", "cola", "gaseosa", "bebida", "bebidas", "refresco"]
  },
  {
    id: "alitas-bbq",
    name: "Alitas BBQ",
    subtitle: "1kg · Picante",
    category: "Alimentos",
    price: 4200,
    image: "/img/Sin%20Foto.png",
    images: ["/img/Sin%20Foto.png"],
    description: [
      "Porción de alitas de pollo con salsa barbacoa y un toque picante.",
      "Producto preparado para compartir."
    ],
    keywords: ["alitas", "bbq", "pollo", "picante", "comida", "alimentos"]
  },
  {
    id: "helado-vainilla",
    name: "Helado Vainilla",
    subtitle: "500ml · Premium",
    category: "Alimentos",
    price: 2900,
    image: "/img/Sin%20Foto.png",
    images: ["/img/Sin%20Foto.png"],
    description: [
      "Helado cremoso sabor vainilla en presentación de 500ml.",
      "Conservar congelado hasta el momento de consumir."
    ],
    keywords: ["helado", "vainilla", "postre", "dulce", "frio", "alimentos"]
  },
  {
    id: "cafe-especial",
    name: "Café de Especialidad",
    subtitle: "250gr · Intenso",
    category: "Bebidas",
    price: 3400,
    image: "/img/Sin%20Foto.png",
    images: ["/img/Sin%20Foto.png"],
    description: [
      "Café de especialidad de perfil intenso, presentado en un paquete de 250 gramos.",
      "Ideal para espresso, filtro o cafetera italiana."
    ],
    keywords: ["cafe", "café", "especial", "bebida", "bebidas", "cafeina", "espresso"]
  }
];

// Con esta función devuelvo todos los productos.
function getAll() {
  return products;
}

// Busca un producto por su ID, si no encuentra devulve undefined.
function getById(id) {
    return products.find((product) => product.id === id);
}

// Ordena primero los productos de la misma categoría y luego los que
// comparten palabras clave. De esta manera las sugerencias son relevantes.
function getRelatedProducts(selectedProduct, limit = 4) {
  return products
    .filter((product) => product.id !== selectedProduct.id)
    .map((product) => {
      const sharedKeywords = product.keywords.filter((keyword) =>
        selectedProduct.keywords.includes(keyword)
      ).length;

      const sameCategory = product.category === selectedProduct.category ? 10 : 0;

      return {
        product,
        score: sameCategory + sharedKeywords
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.product);
}

// Se utiliza en la pantalla de error para ofrecer productos diferentes.
function getRandomProducts(limit = 4) {
  return [...products]
    .sort(() => Math.random() - 0.5)
    .slice(0, limit);
}

// Exporto las funciones que van a poder utilizar otros archivos.
module.exports = {
  getAll, 
  getRelatedProducts,
  getRandomProducts,
  getById
};