# Panel de administración de MiEcommerce

Aplicación React (Vite) del Sprint 7. Consume la API REST protegida con JWT del backend Express que está en la raíz del repositorio y permite administrar productos.

## Tecnologías

React 19, React Router 7 (`createBrowserRouter`), Axios y Vite 8, con ESLint y el compilador de React activados.

## Cómo ejecutarlo en local

1. Levanta el backend desde la raíz del repositorio (`npm start`, puerto 3000). Necesita un administrador creado con `node scripts/ensure-admin.js` (ver el README principal).
2. Desde esta carpeta:

   ```powershell
   npm ci
   npm run dev
   ```

3. Abre [http://localhost:5173](http://localhost:5173) e inicia sesión con la cuenta de administrador.

Otros comandos: `npm run lint` y `npm run build` (genera `dist/`).

## Configuración

| Variable | Valor | Notas |
|---|---|---|
| `VITE_API_URL` | URL de la API terminada en `/api`, por ejemplo `https://mi-servicio.onrender.com/api` | Vite la incluye **al compilar**: hay que definirla antes de `npm run build` y volver a compilar si cambia. En desarrollo, si falta, se usa `http://localhost:3000/api`. En un build publicado sin ella, la pantalla de login avisa que falta configurarla. |

Hay un ejemplo en `.env.example`. Para publicar el panel en Netlify, consulta la sección "Despliegue" del README principal: la configuración del sitio está en `netlify.toml`.

## Cómo funciona la sesión

- `src/services/api.js` es el único cliente Axios. Envía el token en `Authorization: Bearer` y, si la API responde 401 con un token enviado, cierra la sesión y vuelve al login.
- `src/auth/` contiene el contexto de sesión (`AuthProvider`, `useAuth`) y `ProtectedRoute`, que protege todas las rutas salvo `/login`.
- El token se guarda en `sessionStorage` (`src/services/session.js`): desaparece al cerrar la pestaña. Dura 15 minutos y no hay renovación automática. Cualquier script de la página puede leer `sessionStorage` (riesgo de XSS); por eso el panel no inserta HTML que no sea suyo.
- Solo se admiten cuentas con rol `admin`.

## Pantallas

| Ruta | Contenido |
|---|---|
| `/login` | Inicio de sesión. |
| `/home` | Saludo y bloques de productos y categorías con sus accesos directos. |
| `/products` | Listado con encabezado fijo y búsqueda por nombre, subtítulo y categoría. |
| `/products/:id` | Resumen del producto, edición (stock con − y +, imágenes, Cancelar y Guardar) y Eliminar. |
| `/products/new` | Alta de producto con el mismo formulario. |
| `/categories` | Listado con el número de productos de cada categoría y botón Agregar Categoría. |
| `/categories/:id` | Edición del nombre y Eliminar (solo si la categoría no tiene productos). |
| `/categories/new` | Alta de categoría. |
| `/profile` | Datos de la cuenta (nombre, rol, identificador) y hora en que vence la sesión. |

Las pantallas de categorías y el perfil van más allá de las historias US6 a US10, que solo cubren productos.

## Diferencias con el enunciado

El enunciado menciona `PUT /products/:id/edit`, `DELETE /products/:id/delete` y `POST /products/new`. El panel usa las rutas del backend del Sprint 6: `PUT` y `DELETE /api/products/:id` y `POST /api/products`. También exige iniciar sesión, porque esas escrituras están protegidas con JWT de administrador.
