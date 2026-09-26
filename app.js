const express = require("express");
const path = require("path");

// Abrimos la conexión a SQLite y creamos las tablas si todavía no existen.
// Lo hacemos antes de cargar las rutas y los modelos que usarán la base.
require("./db/database");

const homeRoutes = require("./src/routes/homeRoutes");
const productRoutes = require("./src/routes/productRoutes");
const authRoutes = require("./src/routes/authRoutes");
const accountRoutes = require("./src/routes/accountRoutes");
const cartRoutes = require("./src/routes/cartRoutes");
const checkoutRoutes = require("./src/routes/checkoutRoutes");
const searchRoutes = require("./src/routes/searchRoutes");
const viewLocals = require("./src/middleware/viewLocals");
const errorController = require("./src/controllers/errorController");
const createCartSession = require("./src/middleware/cartSession");
const errorHandler = require("./src/middleware/errorHandler");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src", "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

// Habilitamos req.session antes de los manejadores que la van a usar.
app.use(createCartSession());

// Preparo los datos compartidos antes de ejecutar las rutas.
app.use(viewLocals);

app.use("/", homeRoutes);
app.use("/", productRoutes); // Montado en la raíz para permitir /products/:id y /categories/:category
app.use("/", searchRoutes);
app.use("/", authRoutes);
app.use("/account", accountRoutes);
app.use("/cart", cartRoutes);
app.use("/", checkoutRoutes);

// Ruta temporal para probar el manejo de errores.
app.get("/prueba-error", (req, res, next) => {
    const error = new Error("Error de prueba de la US13");

    return next(error);
});

app.use(errorController.notFound); // Si ninguna ruta respondió, muestro 404.

// Maneja los errores recibidos desde los middleware y las rutas.
app.use(errorHandler);

app.listen(3000, () => {
  console.log("✅ ⚙️  El servidor está listo  ⚙️  ✅");
});