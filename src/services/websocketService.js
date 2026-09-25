const { WebSocketServer } = require("ws");

const { WebSocketServer } = require("ws");

// Colección para guardar todas las conexiones activas
const activeConnections = new Set();

/**
 * Inicializa el servidor WebSocket asociado al servidor HTTP de Express.
 * @param {import('http').Server} server
 */
function initWebSocketServer(server) {
    const wss = new WebSocketServer({ server });

    wss.on("connection", (ws) => {
        activeConnections.add(ws);

        console.log(
            `🔌 Cliente WebSocket conectado. Conexiones activas: ${activeConnections.size}`
        );

        ws.on("close", () => {
            activeConnections.delete(ws);

            console.log(
                `❌ Cliente WebSocket desconectado. Conexiones activas: ${activeConnections.size}`
            );
        });

        ws.on("error", (error) => {
            console.error("⚠️ Error en conexión WebSocket:", error);

            activeConnections.delete(ws);
        });
    });

    console.log("⚙️ Servidor WebSocket iniciado correctamente");

    return wss;
}

/**
 * Emite un mensaje en formato JSON a todos los clientes conectados.
 * @param {string} type
 * @param {any} payload
 */
function broadcast(type, payload) {
    const message = JSON.stringify({ type, payload });

    activeConnections.forEach((client) => {
        if (client.readyState === 1) {
            client.send(message);
        }
    });
}

/**
 * Devuelve la colección de conexiones activas.
 */
function getActiveConnections() {
    return activeConnections;
}

module.exports = {
    initWebSocketServer,
    broadcast,
    getActiveConnections,
};
}

module.exports = {
  initWebSocketServer,
  broadcast,
  getActiveConnections,
};