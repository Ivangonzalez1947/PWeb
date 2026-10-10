const { WebSocket } = require("ws");

/**
 * Servicio de eventos en tiempo real.
 *
 * Es el único módulo que conoce las conexiones WebSocket activas y el
 * formato de los mensajes. Los controladores y servicios de negocio
 * emiten eventos con emitToSession o broadcast, sin manipular conexiones.
 *
 * Protocolo de mensajes (JSON):
 * - type: nombre del evento (ver EVENTS).
 * - payload: objeto con los datos del evento.
 *
 * Evento: CART_UPDATED
 * payload: { cartCount: number }
 * cartCount representa la suma de las cantidades del carrito.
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

/** Tipos de evento válidos. Usar estas constantes en lugar de strings sueltos. */
const EVENTS = Object.freeze({
    CART_UPDATED: "CART_UPDATED",
    CART_EMPTIED: "CART_EMPTIED",
    HEARTBEAT: "HEARTBEAT"
});

const activeConnections = new Set();

/**
 * Serializa un evento siguiendo el protocolo { type, payload }.
 * @param {string} type - Nombre del evento.
 * @param {Object} [payload={}] - Datos del evento.
 * @returns {string} Mensaje JSON listo para enviar.
 * @throws {TypeError} Si type no es un texto o payload no es un objeto.
 */
function serializeMessage(type, payload = {}) {
    if (typeof type !== "string" || type === "") {
        throw new TypeError("El tipo de evento debe ser un texto no vacío.");
    }

    if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
        throw new TypeError("El payload del evento debe ser un objeto.");
    }

    return JSON.stringify({ type, payload });
}

/**
 * Registra una conexión abierta asociada a una sesión.
 * @param {import("ws").WebSocket} ws - Conexión aceptada.
 * @param {string} sessionId - Identificador de la sesión de Express.
 * @returns {number} Cantidad de conexiones activas.
 */
function registerConnection(ws, sessionId) {
    ws.sessionId = sessionId;
    activeConnections.add(ws);
    return activeConnections.size;
}

/**
 * Elimina una conexión cerrada del registro.
 * @param {import("ws").WebSocket} ws - Conexión a quitar.
 * @returns {number} Cantidad de conexiones activas.
 */
function unregisterConnection(ws) {
    activeConnections.delete(ws);
    return activeConnections.size;
}

/**
 * Envía un evento a una conexión específica, si está abierta.
 * @param {import("ws").WebSocket} ws - Conexión destinataria.
 * @param {string} type - Nombre del evento.
 * @param {Object} [payload] - Datos del evento.
 * @returns {boolean} true si el mensaje se envió.
 */
function emitToConnection(ws, type, payload) {
    const message = serializeMessage(type, payload);

    if (ws.readyState !== WebSocket.OPEN) return false;

    ws.send(message);
    return true;
}

/**
 * Envía un evento a todas las conexiones abiertas de una sesión
 * (por ejemplo, varias pestañas del mismo navegador).
 * @param {string} sessionId - Identificador de la sesión destinataria.
 * @param {string} type - Nombre del evento.
 * @param {Object} [payload] - Datos del evento.
 * @returns {number} Cantidad de conexiones a las que se envió.
 */
function emitToSession(sessionId, type, payload) {
    const message = serializeMessage(type, payload);
    let sent = 0;

    activeConnections.forEach((client) => {
        if (
            client.sessionId === sessionId &&
            client.readyState === WebSocket.OPEN
        ) {
            client.send(message);
            sent += 1;
        }
    });

    return sent;
}

/**
 * Envía un evento a todas las conexiones abiertas.
 * Se utiliza para avisos generales compartidos por todos los clientes.
 * @param {string} type - Nombre del evento.
 * @param {Object} [payload] - Datos del evento.
 * @returns {number} Cantidad de conexiones a las que se envió.
 */
function broadcast(type, payload) {
    const message = serializeMessage(type, payload);
    let sent = 0;

    activeConnections.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
            sent += 1;
        }
    });

    return sent;
}

/**
 * @returns {number} Cantidad de conexiones registradas.
 */
function getConnectionCount() {
    return activeConnections.size;
}

module.exports = {
    EVENTS,
    serializeMessage,
    registerConnection,
    unregisterConnection,
    emitToConnection,
    emitToSession,
    broadcast,
    getConnectionCount
};
