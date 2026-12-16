require("dotenv").config();

const authService = require("../src/services/authService");
const db = require("../db/database");

/**
 * Crea la cuenta de administrador a partir de ADMIN_NAME, ADMIN_EMAIL y ADMIN_PASSWORD.
 * Es idempotente: se puede ejecutar en cada arranque (por ejemplo en Render, donde el
 * disco gratuito se borra al reiniciar). No imprime nunca la contraseña.
 */
async function main() {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
        // Sin las tres variables no hay nada que crear: se avisa y el arranque sigue.
        console.log("ensure-admin: faltan ADMIN_NAME, ADMIN_EMAIL o ADMIN_PASSWORD. No se creó ningún administrador.");
        return;
    }

    const result = await authService.ensureAdmin({
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD
    });

    if (result.created) {
        console.log(`ensure-admin: administrador creado (${ADMIN_EMAIL}).`);
    } else if (result.role === "admin") {
        console.log(`ensure-admin: ${ADMIN_EMAIL} ya es administrador. Sin cambios.`);
    } else {
        // Un correo repetido nunca asciende de rol: hay que resolverlo a mano.
        console.log(`ensure-admin: ${ADMIN_EMAIL} ya existe con el rol ${result.role}. Sin cambios.`);
    }
}

main()
    .catch((error) => {
        // Datos inválidos (correo, contraseña de más de 72 bytes...): se muestra el motivo y se corta.
        console.error(`ensure-admin: ${error.message}`);
        process.exitCode = 1;
    })
    .finally(() => db.close());
