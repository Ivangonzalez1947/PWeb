# MiEcommerce — Sprint 3

Proyecto académico desarrollado con Node.js, Express, EJS y SQLite.

## Instalación

Desde la carpeta del proyecto:

```bash
npm install
node scripts/migrate.js
npm start
```

Abrir http://localhost:3000.

Para desarrollar con reinicio automático:

```bash
npm run dev
```

## Base de datos

Cada integrante utiliza su propia base local en `db/database.db`.
La base y `node_modules` no se incluyen en Git.

- `db/database.js`: abre la conexión y crea las tablas.
- `db/schema.sql`: describe la estructura de las tablas.
- `db/seed.sql`: contiene el catálogo inicial.
- `scripts/migrate.js`: carga el catálogo sin duplicar ni sobrescribir
  los productos existentes.

La carga inicial incluye 51 productos y 8 categorías.
Debe ejecutarse al preparar una instalación nueva o recrear la base.

## Carrito y borradores

El carrito mantiene IDs y cantidades en la sesión.
Los precios y datos de los productos se consultan en SQLite.

Al ingresar al checkout, se guarda un borrador en SQLite.
Si se pierde la sesión, puede recuperarse entrando a `/checkout`
desde el mismo navegador, conservando la cookie del borrador.

Vaciar el carrito o finalizar la compra simulada elimina el borrador.

## Autenticación

El login y el registro siguen siendo simulados.
La tabla `users` está preparada para implementar autenticación real
en el Sprint 4. No se guardan contraseñas en la cookie del usuario.