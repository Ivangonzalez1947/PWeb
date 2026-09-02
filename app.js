// Importo express para poder utilizarlo.
const express = require("express");

// Ejecuto la función express() y la guardo en app.
const app = express();

// Permite que el navegador acceda directamente a los archivos que están dentro de assets.
app.use(express.static("assets"));

// Para renderizar una vista, usamos EJS como motor.
app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Ruta Principal (Inicio)
app.get("/", (req, res) => {
  res.render("pages/index");
});

// Ruta de Producto
app.get("/product", (req, res) => {
  const product = typeof products !== "undefined" ? (products.find((p) => p.id === "jack-daniels") || products[0]) : null;
  res.render("pages/product", { product });
});

// Registro
app.get("/register", (req, res) => {
  res.render("pages/register", { error: null });
});

app.post("/register", (req, res) => {
  const email = (req.body.email || "").trim();
  const password = (req.body.password || "").trim();

  if (!email || !password) {
    return res.render("pages/register", { error: "Completá email y contraseña." });
  }

  const username = email.split("@")[0].replace(/[._-]+/g, " ").trim() || "Usuario";
  const user = {
    name: username,
    email,
    password,
    avatar: username
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  };

  if (typeof writeUser === "function") writeUser(res, user);
  return res.redirect("/");
});

// Login
app.get("/login", (req, res) => {
  res.render("pages/login", { error: null });
});

app.post("/login", (req, res) => {
  const username = (req.body.username || req.body.user || "").trim();
  const password = (req.body.password || "").trim();

  if (!username || !password) {
    return res.render("pages/login", { error: "Completá tu usuario y contraseña." });
  }

  const defUser = typeof defaultUser !== "undefined" ? defaultUser : { name: "Usuario", password: "123", email: "user@mail.com" };

  const user = {
    ...defUser,
    name: username || defUser.name,
    avatar: (username || defUser.name)
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "AG",
    password: password || defUser.password,
    email: `${(username || "ana").toLowerCase().replace(/\s+/g, ".")}@mi.ecommerce.com`
  };

  if (typeof writeUser === "function") writeUser(res, user);
  return res.redirect("/");
});

app.post("/logout", (req, res) => {
  if (typeof clearCookie === "function") clearCookie(res, "sessionUser");
  res.redirect("/");
});

app.get("/account", (req, res) => {
  if (!res.locals.currentUser) {
    return res.redirect("/login");
  }

  const defPassword = typeof defaultUser !== "undefined" ? defaultUser.password : "";
  const maskedPassword = (res.locals.currentUser.password || defPassword)
    .split("")
    .map(() => "•")
    .join("");

  res.render("pages/account", { user: res.locals.currentUser, maskedPassword });
});

app.get("/cart", (req, res) => {
  res.render("pages/cart");
});

app.get("/checkout", (req, res) => {
  res.render("pages/checkout");
});

// Iniciamos el servidor en el puerto 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("✅ ⚙️  El servidor está listo  ⚙️  ✅");
});