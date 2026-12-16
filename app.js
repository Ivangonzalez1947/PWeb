// Cargo la configuración antes de importar módulos que puedan necesitarla.
require("dotenv").config();
const express = require("express");
const path = require("path");
const http = require("node:http"); // 1. Importamos el módulo HTTP nativo de Node.js
const cors = require("cors");

// Abrimos la conexión a SQLite y creamos las tablas si todavía no existen.
require("./db/database");

// Importamos el servicio de WebSockets que maneja las conexiones activas
const { initWebSocketServer } = require("./src/services/websocketService");

const homeRoutes = require("./src/routes/homeRoutes");
const productRoutes = require("./src/routes/productRoutes");
const authRoutes = require("./src/routes/authRoutes");
const accountRoutes = require("./src/routes/accountRoutes");
const adminRoutes = require("./src/routes/adminRoutes");
const cartRoutes = require("./src/routes/cartRoutes");
const checkoutRoutes = require("./src/routes/checkoutRoutes");
const searchRoutes = require("./src/routes/searchRoutes");
const apiRoutes = require("./src/routes/api");
const viewLocals = require("./src/middleware/viewLocals");
const errorController = require("./src/controllers/errorController");
const createCartSession = require("./src/middleware/cartSession");
const errorHandler = require("./src/middleware/errorHandler");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src", "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

// Permite interpretar los cuerpos de las peticiones en formato JSON.
app.use(express.json());

// Permite solicitudes desde aplicaciones de otros orígenes (por ejemplo, el panel publicado en Netlify).
// CORS_ORIGIN es opcional: con uno o varios orígenes separados por comas solo esos pueden usar la API
// desde un navegador; sin definirla, cualquier origen puede (como en desarrollo local).
// Se quita la barra final porque el navegador envía el origen sin ella.
const allowedOrigins = (process.env.CORS_ORIGIN ?? "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use("/api", cors(allowedOrigins.length > 0 ? { origin: allowedOrigins } : undefined));

// Creamos una única instancia para compartirla con WebSockets.
// guarda el middleware en una variable para que Express y WebSockets puedan utilizar la misma instancia y el mismo almacenamiento de sesiones.
const sessionMiddleware = createCartSession();

app.use(sessionMiddleware);

// Preparo los datos compartidos antes de ejecutar las rutas.
app.use(viewLocals);

app.use("/", homeRoutes);
app.use("/", productRoutes); // Montado en la raíz para permitir /products/:id y /categories/:category
app.use("/", searchRoutes);
app.use("/", authRoutes);
app.use("/account", accountRoutes);
app.use("/admin", adminRoutes);
app.use("/cart", cartRoutes);
app.use("/", checkoutRoutes);
// Agrupa todos los endpoints JSON bajo el prefijo /api.
app.use("/api", apiRoutes);

app.use(errorController.notFound); // Si ninguna ruta respondió, muestro 404.

// Maneja los errores recibidos desde los middleware y las rutas.
app.use(errorHandler);

// --- CONFIGURACIÓN DE WEBSOCKETS (US #1) ---
// 1. Creamos el servidor HTTP envolviendo la aplicación Express
const server = http.createServer(app);

// 2. Inicializamos el servidor de WebSockets montado sobre el servidor HTTP
initWebSocketServer(server, sessionMiddleware); // le pasa el middleware al servicio.

// 3. Escuchamos las conexiones mediante el servidor HTTP (no con app.listen)
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ ⚙️  El servidor HTTP y WebSocket están listos en http://localhost:${PORT}  ⚙️  ✅`);
});