document.addEventListener("DOMContentLoaded", () => {
  const statusBadge = document.getElementById("ws-status-badge");
  const statusText = document.getElementById("ws-status-text");
  let notificationTimeout;

  /**
  * Ubica el aviso encima del footer cuando está visible.
  * Mantiene una separación de 20 píxeles.
 * @returns {void}
 */
  function updateNotificationPosition() {
    const notification = document.getElementById("cart-notification");
    const footer = document.querySelector(".site-footer");

    if (!notification || !footer) return;

      const footerTop = footer.getBoundingClientRect().top;
      const footerVisibleHeight = Math.max(
        0,
          window.innerHeight - footerTop
      );

      notification.style.setProperty(
          "--cart-notification-bottom",
          `${footerVisibleHeight + 20}px`
      );
    }

    window.addEventListener("resize", updateNotificationPosition);
    document.addEventListener("cart:view-updated", updateNotificationPosition); // actualiza la posición del aviso cuando cambia la altura del carrito.
    window.addEventListener("scroll", updateNotificationPosition, {
        passive: true
    });

    updateNotificationPosition();

  
  /**
    * Muestra un aviso temporal y lo oculta después de cuatro segundos.
    * Reinicia el tiempo de espera si llega otra notificación.
    * @param {string} message - Texto recibido desde el servidor.
    * @returns {void}
  */
  function showCartNotification(message) {
      const notification = document.getElementById("cart-notification");

      if (!notification) return;

      clearTimeout(notificationTimeout);

      notification.textContent = message;
      updateNotificationPosition();

      notificationTimeout = setTimeout(() => {
          notification.textContent = "";
      }, 4000);
  }
  

  function setStatus(isConnected) {
    if (!statusBadge || !statusText) return;

    if (isConnected) {
      statusText.textContent = "Conectado";
      statusBadge.classList.remove("disconnected");
      statusBadge.classList.add("connected");
    } else {
      statusText.textContent = "Desconectado";
      statusBadge.classList.remove("connected");
      statusBadge.classList.add("disconnected");
    }
  }

  // Reconexión automática (US8): espera creciente entre intentos.
  const RECONNECT_BASE_DELAY = 1000;   // primer reintento: 1 s
  const RECONNECT_MAX_DELAY = 30000;   // tope de espera: 30 s
  // El servidor envía HEARTBEAT cada 25 s; si no llega nada, se considera caída.
  const HEARTBEAT_TIMEOUT = 60000;

  let socket = null;
  let reconnectAttempts = 0;
  let reconnectTimer = null;
  let watchdogTimer = null;
  let isConnecting = false;   // evita abrir dos conexiones en la misma pestaña
  let needsResync = false;    // true tras una caída: hay que renovar sesión y estado

  /**
   * Calcula la espera antes del próximo intento (backoff exponencial con jitter).
   * @returns {number} Milisegundos de espera.
   */
  function getReconnectDelay() {
    const delay = Math.min(
      RECONNECT_BASE_DELAY * 2 ** reconnectAttempts,
      RECONNECT_MAX_DELAY
    );
    return delay / 2 + Math.random() * (delay / 2);
  }

  /**
   * Programa un único reintento. Si el navegador está sin red, espera al
   * evento "online" en lugar de gastar intentos.
   * @returns {void}
   */
  function scheduleReconnect() {
    if (reconnectTimer) return;

    if (navigator.onLine === false) {
      console.log(" Sin red. Se reconectará al volver la conexión.");
      return;
    }

    const delay = getReconnectDelay();
    reconnectAttempts += 1;
    console.log(` Reintentando conexión en ${Math.round(delay)} ms...`);

    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, delay);
  }

  /**
   * Reinicia el temporizador que detecta un servidor que dejó de responder
   * sin cerrar la conexión. Se invoca con cada mensaje recibido.
   * @returns {void}
   */
  function resetWatchdog() {
    clearTimeout(watchdogTimer);
    watchdogTimer = setTimeout(() => {
      console.warn(" El servidor no responde. Cerrando conexión.");
      if (socket) socket.close();
    }, HEARTBEAT_TIMEOUT);
  }

  /**
   * Intenta reconectar de inmediato (red recuperada o pestaña visible),
   * salvo que ya haya una conexión abierta o en curso.
   * @returns {void}
   */
  function reconnectNow() {
    if (socket && socket.readyState === WebSocket.OPEN) {
      // La conexión sobrevivió: el indicador pudo quedar en "Desconectado".
      setStatus(true);
      return;
    }

    if (isConnecting || (socket && socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    clearTimeout(reconnectTimer);
    reconnectTimer = null;
    reconnectAttempts = 0;
    connect();
  }

  /**
   * Ejecuta la renovación de sesión de a una pestaña por vez.
   * Si dos pestañas la hacen a la vez con una cookie vencida, cada una crearía
   * una sesión distinta; esperando el turno, la segunda ya envía la cookie nueva.
   * @returns {Promise<number>} Contador recibido del servidor.
   */
  function renewSession() {
    if (!navigator.locks) return refreshCartCount();

    return navigator.locks.request("miecommerce-session", refreshCartCount);
  }

  /**
   * Recupera desde el servidor el contador y la vista del carrito.
   * Se usa tras una reconexión para recuperar los cambios que no se recibieron.
   * @returns {Promise<void>} Finaliza al actualizar contador y vista.
   */
  async function syncCartState() {
    await refreshCartCount();
    await refreshCartView();
  }

  /**
   * Abre la conexión WebSocket y registra sus manejadores de eventos.
   * Tras una caída, primero consulta /cart/count por HTTP: así se renueva la
   * sesión (por ejemplo, si el servidor se reinició) antes de conectar.
   * Mantiene una sola conexión por pestaña y reintenta si algo falla.
   * Al abrir tras una caída, recupera contador y vista del carrito.
   * Muestra una notificación temporal cuando recibe CART_EMPTIED.
   * @returns {Promise<void>} Finaliza cuando se inicia la conexión o se programa un reintento.
   */
  async function connect() {
    if (isConnecting) return;
    isConnecting = true;

    if (needsResync) {
      try {
        await renewSession();
      } catch (error) {
        console.warn(" Servidor no disponible todavía:", error.message);
        isConnecting = false;
        setStatus(false);
        scheduleReconnect();
        return;
      }
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}`);
    socket = ws;
    isConnecting = false;

    ws.addEventListener("open", () => {
      console.log("🔌 Conexión WebSocket establecida");
      reconnectAttempts = 0;
      setStatus(true);
      resetWatchdog();

      // Si hubo una caída, el carrito pudo cambiar mientras no escuchábamos.
      if (needsResync) {
        needsResync = false;
        syncCartState().catch((error) => {
          console.error("No se pudo actualizar el carrito:", error);
        });
      }
    });

        // US3 y US4: actualiza el contador y el contenido del carrito.
    ws.addEventListener("message", (event) => {
      resetWatchdog();
      setStatus(true); // si llegan mensajes, la conexión funciona

      try {
        const data = JSON.parse(event.data);

        if (data.type === "HEARTBEAT") return;

        if (data.type === "CART_EMPTIED") {
            if (typeof data.payload?.message === "string") {
                showCartNotification(data.payload.message);
            }

            return;
        }

        if (data.type === "CART_UPDATED") {
          console.log("🛒 Actualización del carrito recibida:", data.payload);
          
          // Validación clave: Solo modificar el DOM si cartCount realmente existe
          if (data.payload && data.payload.cartCount !== undefined) {
            updateCartBadges(data.payload.cartCount);

            // La pestaña que está enviando una operación se actualiza con fetch.
            const sendingForm = document.querySelector('form[data-sending="true"]'); // busca un formulario que tenga una operación en curso. Esa marca ya la coloca cart-actions.js.

            // Las demás pestañas actualizan la vista al recibir el aviso.
            if (!sendingForm) {
              refreshCartView().catch((error) => {                          // pide el fragmento y reemplaza el contenido del carrito, igual que cuando usamos los botones.
                console.error("No se pudo actualizar el carrito:", error);  
              });
            }
          }
        }
      } catch (err) {
        console.error(" Error procesando mensaje WebSocket:", err);
      }
    });

    ws.addEventListener("close", () => {
      // Ignora cierres de conexiones viejas ya reemplazadas.
      if (ws !== socket) return;

      console.log(" Conexión WebSocket cerrada. Reintentando...");
      clearTimeout(watchdogTimer);
      needsResync = true;
      setStatus(false);
      scheduleReconnect();
    });

    ws.addEventListener("error", (err) => {
      console.error(" Error en WebSocket:", err);
      setStatus(false);
      ws.close();
    });
  }

  // Red recuperada o pestaña de nuevo visible: no esperar el backoff.
  window.addEventListener("online", reconnectNow);
  window.addEventListener("offline", () => setStatus(false));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") reconnectNow();
  });

  connect();
});
