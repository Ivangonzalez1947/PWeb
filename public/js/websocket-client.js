document.addEventListener("DOMContentLoaded", () => {
  const statusBadge = document.getElementById("ws-status-badge");
  const statusText = document.getElementById("ws-status-text");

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

  /**
   * Abre la conexión WebSocket y registra sus manejadores de eventos.
   * Actualiza el indicador de conexión, el contador y la vista del carrito.
   * Programa un nuevo intento cuando la conexión se cierra.
   * @returns {void}
   */
  function connect() {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(`${protocol}//${window.location.host}`);

    socket.addEventListener("open", () => {
      console.log("🔌 Conexión WebSocket establecida");
      setStatus(true);
    });

        // US3 y US4: actualiza el contador y el contenido del carrito.
    socket.addEventListener("message", (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "CART_UPDATED") {
          console.log("🛒 Actualización del carrito recibida:", data.payload);
          
          // Validación clave: Solo modificar el DOM si cartCount realmente existe
          if (data.payload && data.payload.cartCount !== undefined) {
            const cartBadges = document.querySelectorAll(".cart-badge");
            cartBadges.forEach((badge) => {
              badge.textContent = data.payload.cartCount;
            });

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

    socket.addEventListener("close", () => {
      console.log(" Conexión WebSocket cerrada. Reintentando...");
      setStatus(false);
      setTimeout(connect, 2000);
    });

    socket.addEventListener("error", (err) => {
      console.error(" Error en WebSocket:", err);
      setStatus(false);
      socket.close();
    });
  }

  connect();
});