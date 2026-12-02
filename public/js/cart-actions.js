// Identifica la última actualización solicitada en esta pestaña.
let cartViewRequestId = 0;

/**
 * Muestra el mismo número en todos los contadores del encabezado.
 * @param {number} cartCount - Suma de las cantidades del carrito.
 * @returns {void}
 */
function updateCartBadges(cartCount) {
    document.querySelectorAll(".cart-badge").forEach((badge) => {
        badge.textContent = cartCount;
    });
}

/**
 * Consulta al servidor el contador actual y actualiza el encabezado.
 * Funciona en cualquier página y renueva la sesión si el servidor se reinició.
 * @returns {Promise<number>} Contador recibido del servidor.
 * @throws {Error} Si la petición falla o la respuesta no es válida.
 */
async function refreshCartCount() {
    const response = await fetch("/cart/count", {
        cache: "no-store",
        headers: { Accept: "application/json" }
    });

    if (!response.ok) {
        throw new Error("No se pudo consultar el contador del carrito.");
    }

    const data = await response.json();
    updateCartBadges(data.cartCount);

    return data.cartCount;
}

/**
 * Actualiza el contenido del carrito con el HTML del servidor.
 * Ignora respuestas de solicitudes anteriores a la más reciente.
 * Si la página no contiene un carrito, no realiza una petición.
 * Emite cart:view-updated después de reemplazar el contenido.
 * @returns {Promise<void>} Finaliza cuando se procesa la actualización.
 * @throws {Error} Si falla la petición o falta el carrito en la respuesta.
 */
async function refreshCartView() {
    if (!document.querySelector(".cart-page")) return;

    const requestId = ++cartViewRequestId;

    const response = await fetch("/cart?fragment=true", {
        cache: "no-store"
    });

    if (
        requestId === cartViewRequestId &&
        response.redirected &&
         new URL(response.url).pathname === "/login"
    ) {
        window.location.assign("/login");
        return; // No seguimos procesando la respuesta si redirigimos al login.
    }

    if (!response.ok) {
        throw new Error("No se pudo actualizar la vista del carrito.");
    }

    const html = await response.text();

    // Si se solicitó otra actualización, descarto esta respuesta.
    if (requestId !== cartViewRequestId) return;

    const parser = new DOMParser();
    const updatedDocument = parser.parseFromString(html, "text/html");
    const updatedCart = updatedDocument.querySelector(".cart-page");

    if (!updatedCart) {
        throw new Error("La respuesta no contiene al vista del carrito.");
    }

    // Busco el elemento actual después de esperar la respuesta.
    const currentCart = document.querySelector(".cart-page");

    if (currentCart) {
        currentCart.replaceWith(updatedCart);

        // Avisamos que el contenido y su altura pudieron cambiar.
        document.dispatchEvent(new Event("cart:view-updated"));
    }
}

/**
 * Envía las operaciones del carrito sin recargar la página.
 * Actualiza el contador y la vista después de recibir la respuesta.
 * Evita repetir el envío del mismo formulario mientras está pendiente.
 * @param {SubmitEvent} event - Evento del formulario enviado.
 * @returns {Promise<void>} Finaliza al procesar la operación y actualizar la vista.
 */
async function handleCartSubmit(event) {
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

        if (response.status === 401) {
            const { loginUrl } = await response.json();
            window.location.assign(loginUrl ?? "/login");
            return;
        }

        if (!response.ok) {
            throw new Error(`No se pudo modificar el carrito. Estado: ${response.status}`);
        }

        const data = await response.json();

        // Actualizamos esta pestaña con la respuesta del servidor.
        // Las otras reciben el cambio mediante WebSockets.
        updateCartBadges(data.cartCount);

        // La operación ya fue confirmada: permito nuevas actualizaciones.
        delete form.dataset.sending;

        // Consultamos el carrito con el estado actualizado del servidor.
        await refreshCartView();

    } catch (error) {
        console.error(error);
        alert("No pudimos confirmar la operación. Revisá el carrito antes de reintentar.");
    } finally {
        delete form.dataset.sending;
    }
}

document.addEventListener("submit", handleCartSubmit); // registra la función para que se ejecute cuando se envía un formulario.