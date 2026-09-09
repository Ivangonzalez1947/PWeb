// Códigos disponibles y sus porcentajes de descuento.
const discountCodes = {
    MI10: 10,
    OFF50: 50
};

// Devuelve el porcentaje del código recibido, si el código no existe, devuelve 0.
function getPercentage(code) {
    return Object.hasOwn(discountCodes, code) ? discountCodes[code] : 0;
}

module.exports = { getPercentage };