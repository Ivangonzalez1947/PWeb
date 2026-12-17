import { useState } from "react";
import "./CategoryForm.css";

/**
 * Formulario compartido por el alta y la edición de categorías: solo tiene el nombre.
 * @param {object} props
 * @param {{id:number,name:string}} [props.category] - Categoría a editar; sin ella, el formulario queda vacío.
 * @param {(data:{name:string})=>void} props.onSubmit - Recibe los datos ya validados al pulsar Guardar.
 * @param {()=>void} [props.onEdit] - Se llama cada vez que la persona cambia algo del formulario.
 * @param {boolean} [props.submitting] - Deshabilita los botones mientras se guarda.
 * @param {string} [props.error] - Error devuelto por la API para mostrar arriba.
 */
export default function CategoryForm({ category, onSubmit, onEdit, submitting = false, error = "" }) {
  // Valor con el que arrancó el formulario: Cancelar vuelve a él.
  const [initial] = useState(() => category?.name ?? "");
  const [name, setName] = useState(initial);
  const [validationError, setValidationError] = useState("");

  const isDirty = name !== initial;

  function handleChange(event) {
    setName(event.target.value);
    onEdit?.();
  }

  function handleCancel() {
    setName(initial);
    setValidationError("");
    onEdit?.();
  }

  function handleSubmit(event) {
    event.preventDefault();

    // La API también lo valida (400); aquí se avisa antes de pedirle nada.
    if (!name.trim()) {
      setValidationError("El nombre de la categoría es obligatorio.");
      return;
    }

    setValidationError("");
    onSubmit({ name: name.trim() });
  }

  const shownError = validationError || error;

  return (
    <form className="ui-form" onSubmit={handleSubmit} noValidate>
      {shownError && <p className="ui-error" role="alert">{shownError}</p>}

      <label className="ui-field">
        Nombre
        <input name="name" value={name} onChange={handleChange} required />
      </label>

      <div className="category-form-actions">
        <button
          type="button"
          className="ui-button ui-button-secondary"
          onClick={handleCancel}
          disabled={submitting || !isDirty}
        >
          Cancelar
        </button>
        <button className="ui-button" type="submit" disabled={submitting}>
          {submitting ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}
