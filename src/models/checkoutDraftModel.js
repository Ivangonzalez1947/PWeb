const db = require("../../db/database");

// Consultas preparadas para recuperar un borrador y sus productos.
const findDraft = db.prepare(`
    SELECT id, coupon_code AS couponCode
    FROM checkout_drafts
    WHERE id = ?
`);

const findItems = db.prepare(`
    SELECT product_id AS productId, quantity
    FROM checkout_draft_items
    WHERE draft_id = ?
    ORDER BY product_id
`);

const upsertDraft = db.prepare(`
    INSERT INTO checkout_drafts (id, coupon_code)
    VALUES (?, ?)
    ON CONFLICT(id) DO UPDATE SET
        coupon_code = excluded.coupon_code
`);

const deleteItems = db.prepare(`
    DELETE FROM checkout_draft_items
    WHERE draft_id = ?
`);

const insertItem = db.prepare(`
    INSERT INTO checkout_draft_items (draft_id, product_id, quantity)
    VALUES (?, ?, ?)
`);

const deleteDraft = db.prepare(`
    DELETE FROM checkout_drafts
    WHERE id = ?
`);

/**
 * Recupera el borrador con la misma estructura que usaba el JSON.
 */
function getById(id) {
    const draft = findDraft.get(id);

    if (!draft) {
        return undefined;
    }

    return {                    //Arma un objeto que reúne información de las dos tablas:
        ...draft,               // ...draft copia las propiedades del borrador: id y couponCode.
        cart: findItems.all(id) // findItems.all(id) busca todos los productos de ese borrador y devuelve un arreglo. cart guarda ese arreglo.
    };
}

/**
 * Guarda el borrador y reemplaza sus productos.
 * La transacción evita que quede guardado a medias si ocurre un error.
 */
const save = db.transaction((id, cart, couponCode = "") => { // La transacción hace que todas las operaciones se completen juntas: si alguna falla, se deshacen los cambios realizados dentro de ella.
    upsertDraft.run(id, couponCode);    // Crea el borrador si no existe. Si ya existe, actualiza su cupón, según el ON CONFLICT de la consulta.
    deleteItems.run(id);                // Borra los productos guardados en ese borrador, para reemplazarlos por el carrito actual. No borra productos del catálogo.

    for (const item of cart) {
        insertItem.run(id, item.productId, item.quantity); // Recorre el carrito e inserta cada producto con su cantidad, asociado al borrador.
    }

    return getById(id);
});

/**
 * Elimina el borrador.
 * ON DELETE CASCADE elimina también sus productos asociados.
 */
function remove(id) {
    return deleteDraft.run(id).changes > 0;
}

module.exports = {
    getById,
    save,
    remove
};