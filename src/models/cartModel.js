const productModel = require("./productModel") // Para consultar los datos de los productos
const discountModel = require("./discountModel")

// Recibe el arreglo del carrito y devuelve sus productos con los impores.
function getItems(cart) {
    return cart.map((item) => {
        // Busco el producto correspondiente a este elemento del carrito
        const product = productModel.getById(item.productId);

        // Si el producto ya no existe, lo marco para descatarlo.
        if (!product) return null;

        return {
            ...product, // copia las propiedades del producto.
            quantity: item.quantity || 0,
            subtotal: (product.price || 0) * (item.quantity || 0)
        };
    }).filter(Boolean) // elimina los null que devolvimos cuando no encontramos un producto para descartarlo.
}

// Recibe los datos del carrito y el código de descuento.
// Devuelve los productos y los importes del pedido.
function getSummary(cart, couponCode) {
  const cartItems = getItems(cart);

  // Sumamos los subtotales de todos los productos.
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.subtotal,
    0
  );

  // Consultamos el porcentaje y calculamos el descuento.
  const discountPercent = discountModel.getPercentage(couponCode);
  const discount = Math.round(subtotal * discountPercent / 100);

  return {
    cartItems,
    subtotal,
    couponCode,
    discountPercent,
    discount,

    // Evito que el total sea menor que cero.
    total: Math.max(0, subtotal - discount)
  };
}

// Agrega una unidad del producto al carrito.
// Devuelve false si el producto no existe y true si se agregó.
function addItem(cart, productId) {
  // Comprobamos que el producto exista en el catálogo.
  const product = productModel.getById(productId);

  if (!product) {
    return false;
  }

  // Buscamos si el producto ya está en el carrito.
  const existing = cart.find((item) => item.productId === productId);

  if (existing) {
    // Si ya está, aumentamos su cantidad.
    existing.quantity += 1;
  } else {
    // Si no está, lo incorporamos con una unidad.
    cart.push({
      productId,
      quantity: 1
    });
  }

  return true;
}

// Modifica la cantidad de un producto dentro del carrito.
function updateQuantity(cart, productId, action) {
  // Buscamos la posición del producto en el arreglo.
  const index = cart.findIndex((item) => item.productId === productId);

  // Si no está en el carrito, terminamos sin modificarlo.
  if (index === -1) {
    return;
  }

  if (action === "increase") {
    cart[index].quantity += 1;
  }

  if (action === "decrease") {
    cart[index].quantity -= 1;

    // Si la cantidad llega a cero, quitamos el producto.
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
  }
}

// Devuelve un nuevo arreglo sin el producto indicado.
function removeItem(cart, productId) {
  return cart.filter((item) => item.productId !== productId);
}

module.exports = { 
    getItems,
    getSummary,
    addItem,
    updateQuantity,
    removeItem
 }