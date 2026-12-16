import { resolveImageUrl } from "../../services/api.js";

/**
 * Lista de imágenes adicionales de un producto: cada una se puede quitar y se pueden agregar
 * nuevas escribiendo su URL (US9, escenarios de agregar y eliminar imagen).
 * @param {object} props
 * @param {string[]} props.images - URL de las imágenes actuales.
 * @param {string} props.draft - Texto del campo de la imagen que se está por agregar.
 * @param {(text:string)=>void} props.onDraftChange - Cambia el texto del campo.
 * @param {(images:string[])=>void} props.onChange - Recibe la lista nueva al agregar o quitar.
 */
export default function ImagesField({ images, draft, onDraftChange, onChange }) {
  function addDraft() {
    const url = draft.trim();
    if (!url) return;

    onChange([...images, url]);
    onDraftChange("");
  }

  return (
    <fieldset className="images-field">
      <legend>Imágenes adicionales</legend>

      {images.length === 0 ? (
        <p className="ui-hint">Este producto no tiene imágenes adicionales.</p>
      ) : (
        <ul className="images-list">
          {images.map((url, index) => (
            <li key={`${url}-${index}`} className="images-item">
              <img src={resolveImageUrl(url)} alt="" />
              <span className="images-url">{url}</span>
              <button
                type="button"
                className="ui-button ui-button-secondary"
                aria-label={`Quitar imagen ${index + 1}`}
                onClick={() => onChange(images.filter((_, position) => position !== index))}
              >
                Quitar
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="images-add">
        <input
          type="text"
          value={draft}
          placeholder="URL de la imagen"
          aria-label="URL de la nueva imagen"
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            // Enter agrega la imagen en lugar de enviar el formulario completo.
            if (event.key === "Enter") {
              event.preventDefault();
              addDraft();
            }
          }}
        />
        <button type="button" className="ui-button ui-button-secondary" onClick={addDraft}>
          Agregar imagen
        </button>
      </div>
    </fieldset>
  );
}
