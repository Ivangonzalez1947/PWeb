const express = require("express");
const path = require("path");

const app = express();

const products = [
  {
    id: "jack-daniels",
    name: "Whiskey Jack Daniel's Honey",
    subtitle: "750ml · Premium",
    category: "Bebidas",
    price: 19900,
    image: "/img/whisky.png",
    images: ["/img/whisky.png", "/img/JackDaniels2.png", "/img/JackDaniels3.png"],
    description: [
      "Un licor de whiskey Jack Daniel's con una mezcla de especias suaves, miel y el sabor característico de Tennessee.",
      "Presenta aromas de caramelo y roble, con notas de vainilla y un acabado redondeado.",
      "No incluye vasos. Las fotografías son ilustrativas."
    ],
    keywords: ["whisky", "whiskey", "jack", "daniels", "honey", "bebida", "alcohol"]
  },
  {
    id: "combo-hamburguesa",
    name: "Combo Hamburguesa",
    subtitle: "Incluye gaseosa + papas",
    category: "Alimentos",
    price: 5000,
    image: "/img/Sin%20Foto.png",
    images: ["/img/Sin%20Foto.png"],
    description: [
      "Combo de hamburguesa acompañado de papas y gaseosa.",
      "La presentación puede variar según disponibilidad."
    ],
    keywords: ["hamburguesa", "combo", "comida", "alimentos", "papas", "gaseosa", "fast food"]
  },
  {
    id: "coca-cola",
    name: "Coca Cola",
    subtitle: "2 unidades · 600ml",
    category: "Bebidas",
    price: 760,
    image: "/img/cocacola.png",
    images: ["/img/cocacola.png"],
    description: [
      "Pack de dos unidades de Coca Cola de 600ml.",
      "Servir fría. La fotografía es ilustrativa."
    ],
    keywords: ["coca", "cola", "gaseosa", "bebida", "bebidas", "refresco"]
  },
  {
    id: "alitas-bbq",
    name: "Alitas BBQ",
    subtitle: "1kg · Picante",
    category: "Alimentos",
    price: 4200,
    image: "/img/Sin%20Foto.png",
    images: ["/img/Sin%20Foto.png"],
    description: [
      "Porción de alitas de pollo con salsa barbacoa y un toque picante.",
      "Producto preparado para compartir."
    ],
    keywords: ["alitas", "bbq", "pollo", "picante", "comida", "alimentos"]
  },
  {
    id: "helado-vainilla",
    name: "Helado Vainilla",
    subtitle: "500ml · Premium",
    category: "Alimentos",
    price: 2900,
    image: "/img/Sin%20Foto.png",
    images: ["/img/Sin%20Foto.png"],
    description: [
      "Helado cremoso sabor vainilla en presentación de 500ml.",
      "Conservar congelado hasta el momento de consumir."
    ],
    keywords: ["helado", "vainilla", "postre", "dulce", "frio", "alimentos"]
  },
  {
    id: "cafe-especial",
    name: "Café de Especialidad",
    subtitle: "250gr · Intenso",
    category: "Bebidas",
    price: 3400,
    image: "/img/Sin%20Foto.png",
    images: ["/img/Sin%20Foto.png"],
    description: [
      "Café de especialidad de perfil intenso, presentado en un paquete de 250 gramos.",
      "Ideal para espresso, filtro o cafetera italiana."
    ],
    keywords: ["cafe", "café", "especial", "bebida", "bebidas", "cafeina", "espresso"]
  }
];

// Ordena primero los productos de la misma categoría y luego los que
// comparten palabras clave. De esta manera las sugerencias son relevantes.
function getRelatedProducts(selectedProduct, limit = 4) {
  return products
    .filter((product) => product.id !== selectedProduct.id)
    .map((product) => {
      const sharedKeywords = product.keywords.filter((keyword) =>
        selectedProduct.keywords.includes(keyword)
      ).length;

      const sameCategory = product.category === selectedProduct.category ? 10 : 0;

      return {
        product,
        score: sameCategory + sharedKeywords
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.product);
}

// Se utiliza en la pantalla de error para ofrecer productos diferentes.
function getRandomProducts(limit = 4) {
  return [...products]
    .sort(() => Math.random() - 0.5)
    .slice(0, limit);
}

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

const discountCodes = {
  MI10: 10
};

function readDiscountCode(req) {
  const code = (getCookieValue(req, "discountCode") || "").toUpperCase();
  return discountCodes[code] ? code : "";
}

function writeDiscountCode(res, code) {
  res.append("Set-Cookie", `discountCode=${encodeURIComponent(code)}; Path=/; HttpOnly`);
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

function getCartSummary(req) {
  const cartItems = getCartItems(req);
  const subtotal = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
  const couponCode = readDiscountCode(req);
  const discountPercent = couponCode ? discountCodes[couponCode] : 0;
  const discount = Math.round(subtotal * discountPercent / 100);

  return {
    cartItems,
    subtotal,
    couponCode,
    discountPercent,
    discount,
    total: Math.max(0, subtotal - discount)
  };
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

function showProductPage(req, res) {
  const requestedId = (req.params.id || req.query.id || "").trim();

  // Si se visita /product sin un ID, mostramos el producto principal.
  const product = requestedId
    ? products.find((item) => item.id === requestedId)
    : products[0];

  if (!product) {
    return res.status(404).render("pages/product", {
      product: null,
      relatedProducts: getRandomProducts()
    });
  }

  return res.render("pages/product", {
    product,
    relatedProducts: getRelatedProducts(product)
  });
}

// Conservamos la ruta que ya utiliza el proyecto y agregamos la ruta con ID
// solicitada como bonus en el User Story.
app.get("/product", showProductPage);
app.get("/product/:id", showProductPage);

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
  const summary = getCartSummary(req);
  const couponState = req.query.coupon;
  let couponMessage = "";
  let couponStatus = "";

  if (couponState === "applied" && summary.couponCode) {
    couponMessage = `Código ${summary.couponCode} aplicado: ${summary.discountPercent}% de descuento.`;
    couponStatus = "success";
  }

  if (couponState === "invalid") {
    couponMessage = "El código ingresado no es válido.";
    couponStatus = "error";
  }

  res.render("pages/cart", {
    ...summary,
    couponMessage,
    couponStatus
  });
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

app.post("/cart/remove", (req, res) => {
  const productId = req.body.productId;
  const cart = readCart(req).filter((item) => item.id !== productId);

  writeCart(res, cart);
  res.redirect("/cart");
});

app.post("/cart/coupon", (req, res) => {
  const discountCode = (req.body.discountCode || "").trim().toUpperCase();
  const isAlphanumeric = /^[A-Z0-9]+$/.test(discountCode);

  if (!isAlphanumeric || !discountCodes[discountCode]) {
    clearCookie(res, "discountCode");
    return res.redirect("/cart?coupon=invalid");
  }

  writeDiscountCode(res, discountCode);
  return res.redirect("/cart?coupon=applied");
});

app.get("/checkout", (req, res) => {
  const summary = getCartSummary(req);

  if (!summary.cartItems.length) {
    return res.redirect("/cart");
  }

  return res.render("pages/checkout", summary);
});

app.post("/checkout", (req, res) => {
  const cart = readCart(req);
  if (!cart.length) {
    return res.redirect("/cart");
  }

  clearCookie(res, "cart");
  clearCookie(res, "discountCode");
  res.redirect("/order-success");
});

app.get("/order-success", (req, res) => {
  res.render("pages/order-success");
});

app.listen(3000, () => {
  console.log("✅ ⚙️  El servidor está listo  ⚙️  ✅");
});
