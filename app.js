// Importo express para poder utilizarlo.
const express = require("express");

// Ejecuto la función express() y la guardo en app.
const app = express();

const getCurrentUser = (req) => {
  const cookieHeader = req.headers.cookie || "";
  const match = cookieHeader.match(/(?:^|;\s*)sessionUser=([^;]+)/);

  if (!match) return null;

  try {
    return JSON.parse(decodeURIComponent(match[1]));
  } catch (error) {
    return null;
  }
};

app.use(express.urlencoded({ extended: true }));

// Permite que el navegador acceda directamente a los archivos que están dentro de assets.
app.use(express.static("assets"));

app.use((req, res, next) => {
  res.locals.currentUser = getCurrentUser(req);
  next();
});

// Para renderizar una vista, usamos EJS como motor.
app.set("view engine", "ejs");

// Para que las peticiones HTTP de tipo GET a la ruta / ejecuten la función.
app.get("/", (req, res) => {
    res.render("pages/index", { currentUser: getCurrentUser(req) }); // Renderiza el archivo index dentro de pages.
})

app.get("/products", (req, res) => {
    res.render("pages/product", { currentUser: getCurrentUser(req) });
})

app.get("/cart", (req, res) => {
    res.render("pages/cart", { currentUser: getCurrentUser(req) });
})

app.get("/checkout", (req, res) => {
    res.render("pages/checkout", { currentUser: getCurrentUser(req) });
})

app.get("/register", (req, res) => {
    res.render("pages/register", { currentUser: getCurrentUser(req) });
})

app.get("/login", (req, res) => {
    res.render("pages/login", { currentUser: getCurrentUser(req) });
})

app.post("/login", (req, res) => {
  const name = String(req.body.name || "").trim();
  const password = String(req.body.password || "").trim();

  if (!name || !password) {
    return res.status(400).render("pages/login", {
      currentUser: null,
      error: "Ingresá tu nombre de usuario y tu contraseña."
    });
  }

  const user = {
    name: name.replace(/\s+/g, " "),
    avatar: ""
  };

  res.setHeader(
    "Set-Cookie",
    `sessionUser=${encodeURIComponent(JSON.stringify(user))}; Path=/; Max-Age=86400; SameSite=Lax`
  );

  res.redirect("/");
});

app.get("/logout", (req, res) => {
  res.setHeader(
    "Set-Cookie",
    "sessionUser=; Path=/; Max-Age=0; SameSite=Lax"
  );
  res.redirect("/");
});

// Iniciamos el servidor que va a escuchar peticiones en el puerto 3000.
app.listen(3000, () => { console.log("✅ ⚙️  El servidor está listo  ⚙️  ✅")})