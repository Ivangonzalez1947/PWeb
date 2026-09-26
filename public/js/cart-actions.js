document.addEventListener("submit", async (event) => {
    const form = event.target;

    // Procesamos estas operaciones sin recargar la página.
    const cartForms = [
        'form[action="/cart/add"]',
        'form[action="/cart/update"]',
        'form[action="/cart/remove"]',
        'form[action="/cart/clear"]'
    ];

    if (!form.matches(cartForms.join(", "))) return;

    event.preventDefault();

    // Evitamos enviar dos veces el mismo formulario mientras responde.
    if (form.dataset.sending === "true") return;
    form.dataset.sending = "true";

    try {
        const formData = new FormData(form);
        const button = event.submitter;

        // Incluimos el nombre y el valor del botón que envió el formulario.
        if (button && button.name) {
            formData.append(button.name, button.value);
        }

        // Enviamos los campos en el formato que Express ya utiliza.
        const body = new URLSearchParams(formData);

        const response = await fetch(form.getAttribute("action"), {
            method: "POST",
            headers: {
                Accept: "application/json"
            },
            body
        });

        if (!response.ok) {
            throw new Error(`No se pudo modificar el carrito. Estado: ${response.status}`);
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