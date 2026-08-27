// Importo express para poder utilizarlo.
const express = require("express");

// Ejecuto la función express() y la guardo en app.
const app = express();

// Permite que el navegador acceda directamente a los archivos que están dentro de assets.
app.use(express.static("assets"));

// Para renderizar una vista, usamos EJS como motor.
app.set("view engine", "ejs")

// Para que las peticiones HTTP de tipo GET a la ruta / ejecuten la función.
app.get("/", (req, res) => {
    res.render("pages/index"); // Renderiza el archivo index dentro de pages.
})

app.get("/products", (req, res) => {
    res.render("pages/product");
})

app.get("/cart", (req, res) => {
    res.render("pages/cart");
})

app.get("/checkout", (req, res) => {
    res.render("pages/checkout");
})

app.get("/register", (req, res) => {
    res.render("pages/register");
})

app.get("/login", (req, res) => {
    res.render("pages/login");
})

// Iniciamos el servidor que va a escuchar peticiones en el puerto 3000.
app.listen(3000, () => { console.log("✅ ⚙️  El servidor está listo  ⚙️  ✅")})