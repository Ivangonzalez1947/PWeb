const { WebSocketServer } = require("ws");
const { ServerResponse } = require("node:http");
const eventService = require("./eventService");

/**
 * Capa de transporte WebSocket: acepta conexiones con sesión válida y
 * detecta clientes caídos. El registro de conexiones y el envío de eventos
 * están en eventService; el protocolo de mensajes está documentado allí.
 */

// Intervalo entre latidos. El cliente espera uno al menos cada 60 s.
const HEARTBEAT_INTERVAL = 25000;

function initWebSocketServer(server, sessionMiddleware) {
    // Aceptamos la conexión después de comprobar su sesión.
    const wss = new WebSocketServer({ noServer: true });

    server.on("upgrade", (req, socket, head) => {
        socket.on("error", (error) => {
            console.error("Error de conexión:", error);
        });

        // Usamos el mismo middleware de sesión que Express.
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

    // Cada ciclo envía un latido y cierra las conexiones que no respondieron
    // al ping anterior (clientes que perdieron la red sin cerrar el socket).
    const heartbeat = setInterval(() => {
        wss.clients.forEach((ws) => {
            if (ws.isAlive === false) {
                ws.terminate();
                return;
            }

            ws.isAlive = false;
            ws.ping();
            eventService.emitToConnection(ws, eventService.EVENTS.HEARTBEAT, {});
        });
    }, HEARTBEAT_INTERVAL);

    wss.on("close", () => clearInterval(heartbeat));

    wss.on("connection", (ws, req) => {
        ws.isAlive = true;
        ws.on("pong", () => {
            ws.isAlive = true;
        });

        const total = eventService.registerConnection(ws, req.sessionID);
        console.log(`Cliente conectado. Conexiones activas: ${total}`);

        ws.on("close", () => {
            const remaining = eventService.unregisterConnection(ws);
            console.log(`Cliente desconectado. Conexiones activas: ${remaining}`);
        });

        ws.on("error", (error) => {
            console.error("Error en WebSocket:", error);
        });
    });

    return wss;
}

module.exports = {
    initWebSocketServer
};
