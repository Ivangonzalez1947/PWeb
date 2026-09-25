const { WebSocketServer } = require("ws");

// Colección para almacenar todas las conexiones activas
const clients = new Set();

/**
 * Inicializa el servidor WebSocket integrado con el servidor HTTP
 * @param {import('http').Server} server 
 */
function initWebSocketServer(server) {
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws) => {
    console.log("🔌 Cliente WebSocket conectado");
    clients.add(ws);

    ws.on("close", () => {
      console.log("❌ Cliente WebSocket desconectado");
      clients.delete(ws);
    });

    ws.on("error", (error) => {
      console.error("⚠️ Error en conexión WebSocket:", error);
      clients.delete(ws);
    });
  });

  console.log("⚙️  Servidor WebSocket iniciado correctamente");
}

/**
 * Emite un mensaje en formato JSON a todos los clientes conectados
 * @param {string} type 
 * @param {any} payload 
 */
function broadcast(type, payload) {
  const message = JSON.stringify({ type, payload });

  clients.forEach((client) => {
    if (client.readyState === 1) { // 1 = OPEN
      client.send(message);
    }
  });
}

module.exports = {
  initWebSocketServer,
  broadcast,
};