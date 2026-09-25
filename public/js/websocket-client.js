document.addEventListener("DOMContentLoaded", () => {
  const statusBadge = document.getElementById("ws-status-badge");
  const statusText = document.getElementById("ws-status-text");

  function setStatus(isConnected) {
    if (!statusBadge || !statusText) {
      console.warn("⚠️ No se encontraron los elementos ws-status-badge o ws-status-text en el DOM");
      return;
    }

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

    socket.addEventListener("close", () => {
      console.log("❌ Conexión WebSocket cerrada. Intentando reconectar...");
      setStatus(false);
      // Intenta reconectar automáticamente cada 2 segundos
      setTimeout(connect, 2000);
    });

    socket.addEventListener("error", (err) => {
      console.error("⚠️ Error en WebSocket:", err);
      setStatus(false);
      socket.close();
    });
  }

  connect();
});