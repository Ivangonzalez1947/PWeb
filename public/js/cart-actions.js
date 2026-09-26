document.addEventListener("submit", async (event) => {
    const form = event.target;

    // Interceptamos únicamente los formularios para agregar productos.
    if (!form.matches('form[action="/cart/add"]')) return;

    event.preventDefault();

    // Evitamos enviar dos veces el mismo formulario mientras responde.
    if (form.dataset.sending === "true") return;
    form.dataset.sending = "true";

    try {
        // Enviamos los campos en el formato que Express ya utiliza.
        const body = new URLSearchParams(new FormData(form));

        const response = await fetch(form.action, {
            method: "POST",
            headers: {
                Accept: "application/json"
            },
            body
        });

        if (!response.ok) {
            throw new Error(
                `No se pudo agregar el producto. Estado: ${response.status}`
            );
        }

        const data = await response.json();

        // Actualizamos esta pestaña con la respuesta del servidor.
        // Las otras reciben el cambio mediante WebSockets.
        document.querySelectorAll(".cart-badge").forEach((badge) => {
            badge.textContent = data.cartCount;
        });
    } catch (error) {
        console.error(error);
        alert("No pudimos confirmar la operación. Revisá el carrito antes de reintentar.");
    } finally {
        delete form.dataset.sending;
    }
});