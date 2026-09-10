// Seleccionamos el formulario y la lista donde vamos a mostrar los errores.
const form = document.getElementById("register-form");
const errorList = document.getElementById("register-errors");

// Asocio cada campo con un nombre entendible para los mensajes.
const fields = [
    {
        input: document.getElementById("first-name"), label: "El nombre"
    },
    {
        input: document.getElementById("last-name"), label: "El apellido"
    },
    {
        input: document.getElementById("email"), label: "El email"
    },
    {
        input: document.getElementById("password"), label: "La contraseña"
    },
    {
        input: document.getElementById("repeat-password"), label: "La repetición de la contraseña"
    },
];

// Para escuchar el intento de envío del formulario.
form.addEventListener("submit", (event) => {
    const errors = [];

    // Limpio los mensajes del intento anterior.
    errorList.replaceChildren();
    errorList.hidden = true;

    fields.forEach((field) => {
        const value = field.input.value;

        // trim() devuelve una copia sin espacios en los extremos.
        if (value.trim() === "") {
            errors.push(`${field.label} es obligatorio.`);
        } else if (value !== value.trim()) {
            errors.push(`${field.label} no debe tener espacios al principio ni al final`);
        }
    });

    // Obtengo el email ingresado
    const email = document.getElementById("email").value;
    // Compruebo un formato básico texto@dominio.extension.
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // Si está vacío, tiene el mensaje de validación anterior.
    // Acá compruebo el formato cuando tiene contenido.
    if (email.trim() !== "" && !emailPattern.test(email)) {
        errors.push("Ingresa un email válido, por ejemplo: usuario@gmail.com");
    }


    // Obtengo ambas contraseñas escritas.
    const password = document.getElementById("password").value;
    const repeatPassword = document.getElementById("repeat-password").value;
    // Si está vacía, ya tiene el mensaje anterior.
    if (password.trim() !== "") {
        if (password.length < 8) {
            errors.push("La contraseña debe tener al menos 8 caracteres.")
        }

        // Comprobación de que tenga al menos una letra.
         if (!/[a-záéíóúüñ]/i.test(password)) {
        errors.push("La contraseña debe incluir al menos una letra.");
        }

        // Comprobación de que tenga al menos un número.
        if (!/[0-9]/.test(password)) {
            errors.push("La contraseña debe tener al menos un número.")
        }

        // Comprobación de que tenga algún caracter especial.
        const specialCharacters = "!@#$%^&*(),.?\":{}|<>";
        // Busco si alguno aparece dentro de la contraseña
        const hasSpecialChar = [...specialCharacters].some((character) => password.includes(character));
        
        if (!hasSpecialChar) {
            errors.push("La contraseña debe incluir al menos un carácter especial permitido.")
        }
    }

    // Ahora, solo comparo cuando ambos campos tienen contenido.
    if (password.trim() !== "" && repeatPassword.trim() !== "" && password !== repeatPassword) {
        errors.push("Las contraseñas no coinciden.")
    }


    // Obtengo el nombre escrito para convertrirlo a minusculas y comparar sin distinguir mayusculas.
    const firstName = document.getElementById("first-name").value.trim();
    const passwordLower = password.toLowerCase();
    const firstNameLower = firstName.toLowerCase();

    // Cadenas prohibidas
    const forbiddenTexts = ["password", "1234", "qwerty", "miecommerce"];


    if (password.trim() !== "") {
        // Declaramos y utilizamos esta variable dentro del mismo bloque.
        const hasForbiddenText = forbiddenTexts.some(
        (text) => passwordLower.includes(text)
        );

        if (hasForbiddenText) {
        errors.push("La contraseña no debe contener password, 1234, qwerty ni el nombre del sitio.");
        }

        // Comprobamos si contiene el nombre ingresado.
        if (firstNameLower !== "" && passwordLower.includes(firstNameLower)) {
        errors.push("La contraseña no debe contener tu nombre.");
        }

        // Comprobamos si coincide con el email.
        if (passwordLower === email.trim().toLowerCase()) {
        errors.push("La contraseña no debe ser igual al email.");
        }
    }

    // Si hay errores vamos a impedir que el navegador envíe el form.
    if (errors.length > 0) {
        event.preventDefault();

        errors.forEach((message) => {
            const item = document.createElement("li");

            // Inserto el mensaje como texto
            item.textContent = message;
            errorList.appendChild(item);
        });
        // Quito el estado oculto de la lista.
        errorList.hidden = false;
    }
})