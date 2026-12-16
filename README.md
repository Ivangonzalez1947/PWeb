# MiEcommerce — Sprint 6

Proyecto académico desarrollado con Node.js, Express, EJS y SQLite. El Sprint 6 incorpora registro seguro, autenticación por JWT para la API REST y navegación web con sesiones y permisos por rol.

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

   El archivo `.env.example` lista todas las variables. Para entrar al panel de administración, agregá también la cuenta de administrador:

   ```dotenv
   ADMIN_NAME=Administrador
   ADMIN_EMAIL=REEMPLAZAR_CORREO
   ADMIN_PASSWORD=REEMPLAZAR_CONTRASEÑA
   ```

4. Cargá el catálogo en una base local nueva, creá el administrador y levantá el proyecto.

   ```powershell
   node scripts/migrate.js
   node scripts/ensure-admin.js
   npm start
   ```

   `ensure-admin.js` se puede ejecutar las veces que haga falta: si el correo ya existe no cambia nada y nunca ascende de rol a una cuenta existente. Sin las variables `ADMIN_*` avisa y no crea nada. En Render, donde el disco gratuito se reinicia, el comando de inicio es `node scripts/migrate.js && node scripts/ensure-admin.js && node app.js`.

Abrí [http://localhost:3000](http://localhost:3000). Para trabajar con reinicio automático, usá `npm run dev`.

## Base de datos

Cada integrante trabaja con su propia base SQLite en `db/database.db`. Git ignora la base local y `node_modules`.

- `db/database.js` abre la conexión, crea las tablas y agrega `role` a las bases existentes que todavía usan el esquema anterior.
- `db/schema.sql` documenta la estructura de las tablas.
- `db/seed.sql` contiene los 51 productos y las 8 categorías iniciales.
- `scripts/migrate.js` carga el catálogo sin duplicar ni sobrescribir los productos existentes.
- `scripts/ensure-admin.js` crea la cuenta de administrador definida en `ADMIN_*` si todavía no existe.

## Panel de administración (Sprint 7)

El panel es una aplicación React independiente en la carpeta [`dashboard/`](dashboard/README.md). Se autentica contra la API con `POST /api/auth/login` y envía el JWT en `Authorization: Bearer`. Solo entran cuentas con rol `admin`. Para usarlo en local, levantá el backend (`npm start`) y, en otra terminal, el panel (`cd dashboard`, `npm ci`, `npm run dev`). Se abre en [http://localhost:5173](http://localhost:5173).

## Despliegue

El backend se publica en Render (Web Service) y el panel en Netlify. Son dos servicios separados que se conectan por la URL de la API.

**Variables de entorno del backend (Render)**

| Variable | Obligatoria | Para qué sirve |
|---|---|---|
| `JWT_SECRET` | Sí | Firma los JWT. Generala con el comando de la sección de instalación. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Sí, para poder entrar al panel | Cuenta de administrador que crea `scripts/ensure-admin.js`. Usá una contraseña larga: la API es pública. |
| `CORS_ORIGIN` | Recomendada | URL del panel en Netlify, sin barra final. Con ella, solo ese origen puede usar la API desde un navegador. |

Render define `PORT` por su cuenta: no la configures. La versión de Node sale de `.node-version`.

**Servicio en Render**

| Campo | Valor |
|---|---|
| Branch | `main` |
| Root Directory | vacío (el backend está en la raíz del repositorio) |
| Build Command | `npm install` |
| Start Command | `node scripts/migrate.js && node scripts/ensure-admin.js && node app.js` |
| Instance Type | Free |

Para comprobarlo, abrí `https://<tu-servicio>.onrender.com/api/products`: tiene que mostrar el catálogo en JSON.

**Sitio en Netlify**

| Campo | Valor |
|---|---|
| Base directory | `dashboard` |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Variable `VITE_API_URL` | URL de Render terminada en `/api`, definida **antes** del primer despliegue |

Vite incluye `VITE_API_URL` al compilar: si la cambiás, hay que volver a desplegar el panel. Después de obtener la URL de Netlify, agregala como `CORS_ORIGIN` en Render.

**Limitaciones del plan gratuito de Render**

- El servicio se duerme tras 15 minutos sin tráfico y despertarlo tarda alrededor de un minuto. Por eso el primer login puede demorar.
- El disco es efímero: la base SQLite vuelve al catálogo inicial en cada redeploy, reinicio o suspensión. Los cambios hechos desde el panel no son permanentes. `migrate.js` y `ensure-admin.js` se ejecutan en cada arranque y reconstruyen el catálogo y el administrador.
- Para datos persistentes haría falta una base externa o un plan con disco, fuera del alcance de este sprint.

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

## Protección de la API · US3 y US4

Las rutas protegidas esperan el encabezado `Authorization: Bearer <token>`.
`verifyToken` valida la firma y el vencimiento del JWT y guarda la identidad
en `req.user`. `requireAdmin` comprueba el rol en las escrituras de productos.

| Endpoint | Acceso requerido |
|---|---|
| `GET /api/auth/me` | JWT válido de `consumer` o `admin` |
| `POST /api/products` | JWT válido de `admin` |
| `PUT /api/products/:id` | JWT válido de `admin` |
| `DELETE /api/products/:id` | JWT válido de `admin` |

Un token ausente, inválido o vencido devuelve `401`. Una cuenta `consumer`
con token válido recibe `403` al intentar modificar productos.
`GET /api/products` y `GET /api/products/:id` son públicos.

## Sesiones web · US5

`POST /login` valida las credenciales y crea una sesión con `express-session`.
El encabezado usa la identidad de esa sesión para mostrar las opciones de cada perfil.

| Sección | Quién puede acceder |
|---|---|
| Inicio y Productos | Todos los perfiles |
| Ingresar y Registrarse | Visitantes |
| Carrito, Checkout, Mi cuenta y Mis pedidos | `consumer` y `admin` |
| Administración (`/admin`) | `admin` |

Mis pedidos consulta SQLite con el ID del usuario de la sesión.
`POST /logout` destruye la sesión y limpia las cookies de sesión, del borrador
y del cupón.

## Carrito y borradores

El carrito guarda IDs y cantidades en la sesión y sincroniza el contador
entre pestañas mediante WebSocket.

Al abrir `/checkout`, se guarda un borrador en SQLite. Una cookie permite
recuperarlo en el mismo navegador. Vaciar el carrito o finalizar la compra
simulada elimina el borrador. Cerrar sesión quita del navegador el
identificador del borrador y el cupón.
