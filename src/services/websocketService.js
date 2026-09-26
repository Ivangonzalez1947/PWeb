const { WebSocketServer, WebSocket } = require("ws");
const { ServerResponse } = require("node:http");

const activeConnections = new Set();

function initWebSocketServer(server, sessionMiddleware) {
    // Aceptamos la conexión después de comprobar su sesión.
    const wss = new WebSocketServer({ noServer: true });

    server.on("upgrade", (req, socket, head) => {
        socket.on("error", (error) => {
            console.error("Error de conexión:", error);
        });

        // Leemos la sesión usando el mismo middleware que Express.
        sessionMiddleware(req, new ServerResponse(req), (error) => {
            if (error || !Array.isArray(req.session?.cart)) {
                socket.write(
                    "HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n"
                );
                socket.destroy();
                return;
            }

            wss.handleUpgrade(req, socket, head, (ws) => {
                wss.emit("connection", ws, req);
            });
        });
    });

    wss.on("connection", (ws, req) => {
        // Asociamos la conexión con la sesión validada por el servidor.
        ws.sessionId = req.sessionID;
        activeConnections.add(ws);

        console.log(
            `Cliente conectado. Conexiones activas: ${activeConnections.size}`
        );

        ws.on("close", () => {
            activeConnections.delete(ws);

            console.log(
                `Cliente desconectado. Conexiones activas: ${activeConnections.size}`
            );
        });

        ws.on("error", (error) => {
            console.error("Error en WebSocket:", error);
        });
    });

    return wss;
}

// Envía un evento únicamente a las conexiones de una sesión.
function emitToSession(sessionId, type, payload) {
    const message = JSON.stringify({ type, payload });

    activeConnections.forEach((client) => {
        if (
            client.sessionId === sessionId &&
            client.readyState === WebSocket.OPEN
        ) {
            client.send(message);
        }
    });
}

// Conservamos la difusión general para futuros avisos comunes.
function broadcast(type, payload) {
    const message = JSON.stringify({ type, payload });

    activeConnections.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    });
}

function getActiveConnections() {
    return activeConnections;
}

module.exports = {
    initWebSocketServer,
    emitToSession,
    broadcast,
    getActiveConnections
};