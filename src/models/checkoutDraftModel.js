const fs = require("node:fs"); // Para poder trabajar con archivos
const { get } = require("node:http");
const path = require("node:path");


// Construyo la ruta desde esta carpeta hasta el archivo JSON que es el borrador.
const DRAFT_FILE_PATH = path.join(__dirname, "..", "data", "checkoutDrafts.json");


/**
 * Lee los borradores de checkout guardados en el archivo JSON.
 * @returns {Array<Object>} Arreglo de borradores.
 * @throws {Error} Si el archivo no puede leerse,
 * contiene JSON inválido o no contiene un arreglo.
 */
function getAll() {
    // Leo el archivo como texto.
    const content = fs.readFileSync(DRAFT_FILE_PATH, "utf-8");
    // Convierto el texto JSON en datos de JS.
    const drafts = JSON.parse(content);
    // Compruebo que el contenido tenga la estructura esperada.
    if (!Array.isArray(drafts)) {
        throw new Error("El archivo de borradores debe contener un arreglo.");
    }
    return drafts;
}


/**
 * Guarda el arreglo completo de borradores en el archivo JSON.
 * Reemplaza el contenido anterior del archivo.
 * @param {Array<Object>} drafts - Borradores que se guardarán.
 * @returns {void} No devuelve un valor.
 * @throws {Error} Si no recibe un arreglo o falla la escritura.
 */
function saveAll(drafts){
    // Compruebo el tipo de dato antes de modificar el archivo
    if (!Array.isArray(drafts)) {
        throw new Error("Los borradores deben ser un arreglo.")
    }

    // Convierto los datos de JS a texto JSON.
    const content = JSON.stringify(drafts, null, 2);

    // Escribo el texto en el archivo, reemplazando su contenido.
    fs.writeFileSync(DRAFT_FILE_PATH, content, "utf-8");
}


/**
 * Busca un borrador por su identificador.
 * @param {string} id - Identificador del borrador buscado.
 * @returns {Object|undefined} Borrador encontrado o undefined si no existe.
 * @throws {Error} Si falla la lectura del archivo.
 */
function getById(id) {
    // Obtengo los borradores guardados
    const drafts = getAll();
    // Devuelvo el primer borrador cuyo identificador coincide.
    return drafts.find((draft) => draft.id === id);
}


/**
 * Crea un borrador o actualiza uno existente.
 * Guarda únicamente los identificadores y cantidades de los productos.
 * @param {string} id - Identificador del borrador.
 * @param {Array<{productId: string, quantity: number}>} cart - Carrito actual.
 * @param {string} couponCode - Código de descuento, si corresponde.
 * @returns {Object} Borrador guardado.
 * @throws {Error} Si falla la lectura o escritura del archivo.
 */
function save(id, cart, couponCode = "") {
    const drafts = getAll();

    // Busco la posición del borrador, si ya existe.
    const index = drafts.findIndex((draft) => draft.id === id);

    // Armo el borrador copiando solamente los datos necesarios.
    const draft = {
        id,
        cart: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity
        })),
        couponCode
    };

    if (index === -1) {
        // No existe: lo agrego al arreglo.
        drafts.push(draft);
    } else {
        // Ya existe: reemplazo su contenido por los datos actuales.
        drafts[index] = draft;
    }

    // Guardo el arreglo completo, incluyendo los demás borradores.
    saveAll(drafts);

    return draft;
}


/**
 * Elimina el borrador correspondiente al identificador recibido.
 * Si no existe, no modifica el archivo.
 * @param {string} id - Identificador del borrador que se eliminará.
 * @returns {boolean} true si lo eliminó; false si no existía.
 * @throws {Error} Si falla la lectura o escritura del archivo.
 */
function remove(id) {
    const drafts = getAll();
    // Creo un arreglo con todos los borradores excepto el indicado.
    // Es como decir "Quedate los borradores cuyo identificador sea distinto del que quiero eliminar”.
    const remainingDrafts = drafts.filter((draft) => draft.id !== id);

    // Si la cantidad no cambió, no había un borrador con ese ID.
    if (remainingDrafts.length === drafts.length) {
        return false;
    }

    // Guardo los borradores que quedaron.
    saveAll(remainingDrafts);

    return true;
}

module.exports = {
    getAll,
    saveAll,
    getById,
    save,
    remove
}