const { WebSocketServer } = require("ws");

// Colección para guardar todas las conexiones activas
const activeConnections = new Set();

/**
 * Inicializa el servidor WebSocket asociado al servidor HTTP de Express.
 * @param {import('http').Server} server - Instancia del servidor HTTP de Node/Express
 */
function initWebSocketServer(server) {
  // Se crea el servidor WS montado sobre el servidor HTTP existente
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws, req) => {
    // 1. Guardar la nueva conexión en la colección activa
    activeConnections.add(ws);
    console.log(`🔌 Cliente WebSocket conectado. Conexiones activas: ${activeConnections.size}`);

    // 2. Manejar desconexiones limpiando la colección
    ws.on("close", () => {
      activeConnections.delete(ws);
      console.log(`Cliente WebSocket desconectado. Conexiones activas: ${activeConnections.size}`);
    });

    // 3. Manejo de errores por socket
    ws.on("error", (error) => {
      console.error("Error en conexión WebSocket:", error);
    });
  });

  return wss;
}

/**
 * Devuelve la colección de conexiones activas
 */
function getActiveConnections() {
  return activeConnections;
}

module.exports = {
  initWebSocketServer,
  getActiveConnections,
};