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

  function connect() {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(`${protocol}//${window.location.host}`);

    socket.addEventListener("open", () => {
      console.log("🔌 Conexión WebSocket establecida");
      setStatus(true);
    });

    // --- US #3: Escuchar actualizaciones del carrito en tiempo real ---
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