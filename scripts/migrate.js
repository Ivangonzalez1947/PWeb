const fs = require("node:fs");
const path = require("node:path");
const db = require("../db/database");

try {
    // Leemos las instrucciones SQL del catálogo inicial.
    const seedPath = path.join(__dirname, "../db/seed.sql");
    const sql = fs.readFileSync(seedPath, "utf8");

    // Ejecutamos toda la carga dentro de una transacción.
    // Si falla alguna instrucción, se deshacen sus cambios.
    const migrate = db.transaction(() => {
        db.exec(sql);
    });

    migrate();

    const result = db.prepare(`
        SELECT COUNT(*) AS total FROM products
    `).get();

    console.log(`Productos en la base: ${result.total}`);
    console.log("Carga finalizada.");
} finally {
    db.close();
}