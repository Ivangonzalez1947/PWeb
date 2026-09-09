// Usuario predeterminado
const defaultUser = {
    name: "Ana Gómez",
    email: "ana@miecommerce.com",
    password: "123456",
    avatar: "AG"
}

// Para devolver los datos del usuario default
function getDefaultUser() {
    return defaultUser;
}

module.exports = {
    getDefaultUser
}