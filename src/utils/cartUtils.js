const { getCookieValue } = require("./cookiesUtils"); // Importo la función que obtiene una cookie por su nombre.

// Lee el carrito guardado en la cookie.
function readCart(req) {
    try {
        const raw = getCookieValue(req, "cart");

        // Si no existe la cookie, devuelvo un carrito vacío.
        if (!raw) return [];

        // Convierto el texto JSON en un valor de JS.
        const parsed = JSON.parse(raw);

        // Compruebo que el valor sea un arreglo.
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        // Si no puedo interpretar la cookie, uso un carrito vacío.
        return [];
    }
}

// Guardo el carrito mediante la respuesta HTTP.
function writeCart(res, cart) {
    res.append("Set-Cookie", `cart=${encodeURIComponent(JSON.stringify(cart))}; Path=/; HttpOnly`);
}

module.exports = {
    readCart,
    writeCart
}