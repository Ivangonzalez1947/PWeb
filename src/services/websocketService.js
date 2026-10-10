const { WebSocketServer, WebSocket } = require("ws");
const { ServerResponse } = require("node:http");

/**
 * Protocolo de mensajes WebSocket:
 * - type: nombre del evento.
 * - payload: objeto con los datos del evento.
 *
 * Evento: CART_UPDATED
 * payload: { cartCount: number }
 * cartCount representa la suma de las cantidades del carrito.
 *
 * El cliente actualiza el contador y consulta el HTML del carrito
 * para mostrar los productos e importes calculados por el servidor.
 * 
 * Evento: CART_EMPTIED
 * payload: { message: string }
 * Se envía al vaciar el carrito o eliminar su último producto.
 * El cliente muestra el mensaje durante cuatro segundos.
 *
 * Evento: HEARTBEAT
 * payload: {}
 * Se envía periódicamente. El cliente lo usa para detectar que el servidor
 * dejó de responder y reconectarse automáticamente.
 */

// Intervalo entre latidos. El cliente espera uno al menos cada 60 s.
const HEARTBEAT_INTERVAL = 25000;

const activeConnections = new Set();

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
            ws.send(JSON.stringify({ type: "HEARTBEAT", payload: {} }));
        });
    }, HEARTBEAT_INTERVAL);

    wss.on("close", () => clearInterval(heartbeat));

    wss.on("connection", (ws, req) => {
    ws.isAlive = true;
    ws.on("pong", () => {
        ws.isAlive = true;
    });

    // Identificamos a qué sesión pertenece esta conexión.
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

/**
 * Envía un mensaje JSON con type y payload a una sesión.
 * Solo utiliza las conexiones que están abiertas.
 * @param {string} sessionId - Identificador de la sesión destinataria.
 * @param {string} type - Nombre del evento.
 * @param {Object} payload - Datos del evento.
 * @returns {void}
 */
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

/**
 * Envía un mensaje JSON con type y payload a todas las sesiones conectadas.
 * Se utiliza para avisos generales compartidos por todos los clientes.
 * @param {string} type - Nombre del evento.
 * @param {Object} payload - Datos del evento.
 * @returns {void}
 */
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