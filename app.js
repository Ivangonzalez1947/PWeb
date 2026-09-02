const express = require("express");
const path = require("path");

const app = express();

const products = [
  { id: "jack-daniels", name: "Jack Daniel's Honey", subtitle: "750ml · Premium", price: 19900, image: "/img/whisky.png", keywords: ["whisky", "jack", "daniels", "honey", "bebida", "alcohol"] },
  { id: "combo-hamburguesa", name: "Combo Hamburguesa", subtitle: "Incluye gaseosa + papas", price: 5000, image: "/img/Sin%20foto.png", keywords: ["hamburguesa", "combo", "comida", "papas", "gaseosa", "fast food"] },
  { id: "coca-cola", name: "Coca Cola", subtitle: "2 unidades · 600ml", price: 760, image: "/img/Sin%20foto.png", keywords: ["coca", "cola", "gaseosa", "bebida", "refresco"] },
  { id: "alitas-bbq", name: "Alitas BBQ", subtitle: "1kg · Picante", price: 4200, image: "/img/Sin%20foto.png", keywords: ["alitas", "bbq", "pollo", "picante", "comida"] },
  { id: "helado-vainilla", name: "Helado Vainilla", subtitle: "500ml · Premium", price: 2900, image: "/img/Sin%20foto.png", keywords: ["helado", "vainilla", "postre", "dulce", "frio"] },
  { id: "cafe-especial", name: "Café de Especialidad", subtitle: "250gr · Intenso", price: 3400, image: "/img/Sin%20foto.png", keywords: ["cafe", "café", "especial", "bebida", "cafeina", "espresso"] }
];

const defaultUser = {
  name: "Ana Gómez",
  email: "ana@mi.ecommerce.com",
  password: "123456",
  avatar: "AG"
};

function parseCookies(req) {
  const raw = req.headers.cookie || "";
  return raw.split(";").reduce((acc, item) => {
    const trimmed = item.trim();
    if (!trimmed) return acc;
    const [key, ...rest] = trimmed.split("=");
    if (!key) return acc;
    acc[key] = decodeURIComponent(rest.join("="));
    return acc;
  }, {});
}

function getCookieValue(req, key) {
  const cookies = parseCookies(req);
  return cookies[key] || null;
}

function readCart(req) {
  try {
    const raw = getCookieValue(req, "cart");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function writeCart(res, cart) {
  res.append("Set-Cookie", `cart=${encodeURIComponent(JSON.stringify(cart))}; Path=/; HttpOnly`);
}

function readUser(req) {
  try {
    const raw = getCookieValue(req, "sessionUser");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.name ? parsed : null;
  } catch (error) {
    return null;
  }
}

function writeUser(res, user) {
  res.append("Set-Cookie", `sessionUser=${encodeURIComponent(JSON.stringify(user))}; Path=/; HttpOnly`);
}

function clearCookie(res, key) {
  res.append("Set-Cookie", `${key}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly`);
}

function getCartItems(req) {
  const cart = readCart(req);
  return cart.map((item) => {
    const product = products.find((p) => p.id === item.id);
    if (!product) return null;
    return {
      ...product,
      quantity: item.quantity || 0,
      subtotal: (product.price || 0) * (item.quantity || 0)
    };
  }).filter(Boolean);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "assets")));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  const user = readUser(req);
  const cart = readCart(req);
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);

  res.locals.currentUser = user;
  res.locals.cartCount = cartCount;
  res.locals.products = products;
  res.locals.formatPrice = (value) => Number(value || 0).toLocaleString("es-AR");
  next();
});

app.get("/", (req, res) => {
  const searchTerm = (req.query.search || "").trim().toLowerCase();
  const visibleProducts = !searchTerm
    ? products
    : products.filter((product) => {
        const haystack = [
          product.name,
          product.subtitle,
          product.id,
          ...(product.keywords || [])
        ].join(" ").toLowerCase();
        return haystack.includes(searchTerm);
      });

  res.render("pages/index", { products: visibleProducts, searchTerm });
});

app.get("/product", (req, res) => {
  const product = products.find((item) => item.id === "jack-daniels") || products[0];
  res.render("pages/product", { product });
});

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

  writeUser(res, user);
  return res.redirect("/");
});

app.get("/login", (req, res) => {
  res.render("pages/login", { error: null });
});

app.post("/login", (req, res) => {
  const username = (req.body.username || req.body.user || "").trim();
  const password = (req.body.password || "").trim();

  if (!username || !password) {
    return res.render("pages/login", { error: "Completá tu usuario y contraseña." });
  }

  const user = {
    ...defaultUser,
    name: username || defaultUser.name,
    avatar: (username || defaultUser.name)
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "AG",
    password: password || defaultUser.password,
    email: `${(username || "ana").toLowerCase().replace(/\s+/g, ".")}@mi.ecommerce.com`
  };

  writeUser(res, user);
  return res.redirect("/");
});

app.post("/logout", (req, res) => {
  clearCookie(res, "sessionUser");
  res.redirect("/");
});

app.get("/account", (req, res) => {
  if (!res.locals.currentUser) {
    return res.redirect("/login");
  }

  const maskedPassword = (res.locals.currentUser.password || defaultUser.password)
    .split("")
    .map(() => "•")
    .join("");

  res.render("pages/account", { user: res.locals.currentUser, maskedPassword });
});

app.get("/cart", (req, res) => {
  const cartItems = getCartItems(req);
  const subtotal = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
  res.render("pages/cart", { cartItems, subtotal, total: subtotal });
});

app.post("/cart/add", (req, res) => {
  const productId = req.body.productId;
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return res.redirect(req.get("Referrer") || "/");
  }

  const cart = readCart(req);
  const existing = cart.find((item) => item.id === productId);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }

  writeCart(res, cart);
  res.redirect(req.get("Referrer") || "/");
});

app.post("/cart/update", (req, res) => {
  const productId = req.body.productId;
  const action = req.body.action;
  const cart = readCart(req);
  const index = cart.findIndex((item) => item.id === productId);

  if (index >= 0) {
    if (action === "increase") {
      cart[index].quantity += 1;
    }

    if (action === "decrease") {
      cart[index].quantity -= 1;
      if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
      }
    }
  }

  writeCart(res, cart);
  res.redirect("/cart");
});

app.post("/checkout", (req, res) => {
  const cart = readCart(req);
  if (!cart.length) {
    return res.redirect("/cart");
  }

  clearCookie(res, "cart");
  res.redirect("/order-success");
});

app.get("/order-success", (req, res) => {
  res.render("pages/order-success");
});

app.listen(3000, () => {
  console.log("✅ ⚙️  El servidor está listo  ⚙️  ✅");
});