# MiEcommerce — Sprint 6

Proyecto académico desarrollado con Node.js, Express, EJS y SQLite. Incluye el catálogo, el carrito con WebSocket, la API REST y las US1 y US2 de autenticación.

## Instalación y ejecución

1. Usá Node.js 24. Desde la raíz de PWeb, instalá las versiones del archivo de bloqueo con `npm ci`.
2. Generá una clave aleatoria para firmar los JWT en tu entorno local.

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

3. Creá `.env` en la raíz, junto a `package.json`, y reemplazá el marcador por la clave generada.

   ```dotenv
   JWT_SECRET=REEMPLAZAR_CON_LA_CLAVE_GENERADA
   ```

   El servidor la lee con `dotenv` al iniciar. Cada integrante genera su propia clave y guarda `.env` en su equipo. Git ignora ese archivo.

4. Cargá el catálogo en una base local nueva y levantá el proyecto.

   ```powershell
   node scripts/migrate.js
   npm start
   ```

Abrí [http://localhost:3000](http://localhost:3000). Para trabajar con reinicio automático, usá `npm run dev`.

## Base de datos

Cada integrante trabaja con su propia base SQLite en `db/database.db`. Git ignora la base local y `node_modules`.

- `db/database.js` abre la conexión, crea las tablas y agrega `role` a las bases existentes que todavía usan el esquema anterior.
- `db/schema.sql` documenta la estructura de las tablas.
- `db/seed.sql` contiene los 51 productos y las 8 categorías iniciales.
- `scripts/migrate.js` carga el catálogo sin duplicar ni sobrescribir los productos existentes.

## Registro de usuarios · US1

El formulario de [registro](http://localhost:3000/register) envía los datos con `POST /register`. El servicio valida los campos, normaliza el correo, genera el hash de la contraseña con `bcrypt` y guarda la cuenta en SQLite con rol `consumer`. El hash permite comprobar la contraseña al iniciar sesión. SQLite garantiza que el correo sea único.

| Resultado | Respuesta |
|---|---|
| Cuenta creada | `303` y redirección a `/login` |
| Campos inválidos | `400` y mensaje en el formulario |
| Correo registrado | `409` y mensaje en el formulario |

## Login de la API · US2

`POST /api/auth/login` recibe JSON con `email` y `password`. El servicio busca la cuenta y compara la contraseña ingresada con el hash de SQLite. Si coincide, firma un JWT con `HS256`. El token contiene `sub` con el ID de la cuenta como texto, `role` con el rol de SQLite, `iat` con el momento de emisión y `exp` con el vencimiento a los 15 minutos.

| Resultado | Respuesta |
|---|---|
| Credenciales válidas | `200` con `{ "token": "..." }` |
| Contraseña incorrecta o correo inexistente | `401` con el mismo mensaje en ambos casos |

Para probarlo, registrá una cuenta de prueba, dejá el servidor corriendo y ejecutá este bloque en otra terminal PowerShell. Cambiá el correo si usaste uno diferente. El último comando muestra si la respuesta trae un token.

```powershell
$body = @{
    email = "prueba@example.test"
    password = (Read-Host "Contraseña de la cuenta de prueba")
} | ConvertTo-Json

$respuesta = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method Post -ContentType "application/json" -Body $body
[bool]$respuesta.token
```

## Integración de las siguientes historias

- **US3 · Protección de la API.** El cliente envía el token en `Authorization: Bearer <token>`. El middleware verificará la firma y el vencimiento y pondrá la identidad validada en `req.user`.
- **US4 · Autorización.** El rol del usuario permite reservar las operaciones de escritura de productos a `admin`. Las lecturas del catálogo son públicas.
- **US5 · Sesiones EJS.** El formulario de login EJS todavía usa una sesión simulada. La US5 reutilizará `authenticate()` de `src/services/authService.js` para validar las credenciales y establecer la sesión real con `express-session`.

## Carrito y borradores

El carrito guarda IDs y cantidades en la sesión. Consulta los precios y los datos de los productos en SQLite y sincroniza el contador entre pestañas mediante WebSocket.

Al entrar en `/checkout`, se guarda un borrador en SQLite. Si se pierde la sesión, el mismo navegador puede recuperarlo al volver a esa página mientras conserve la cookie del borrador. Vaciar el carrito o finalizar la compra simulada elimina el borrador.
