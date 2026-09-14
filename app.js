const express = require("express");
const path = require("path");
const homeRoutes = require("./src/routes/homeRoutes");
const productRoutes = require("./src/routes/productRoutes");
const authRoutes = require("./src/routes/authRoutes");
const accountRoutes = require("./src/routes/accountRoutes");
const cartRoutes = require("./src/routes/cartRoutes");
const checkoutRoutes = require("./src/routes/checkoutRoutes");
const viewLocals = require("./src/middleware/viewLocals");
const errorController = require("./src/controllers/errorController");
const createCartSession = require("./src/middleware/cartSession");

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
app.use("/", authRoutes);
app.use("/account", accountRoutes);
app.use("/cart", cartRoutes);
app.use("/", checkoutRoutes);

app.use(errorController.notFound); // Si ninguna ruta respondió, muestro 404.

app.listen(3000, () => {
  console.log("✅ ⚙️  El servidor está listo  ⚙️  ✅");
});