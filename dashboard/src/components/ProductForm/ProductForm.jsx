import { useState } from "react";
import ImagesField from "./ImagesField.jsx";
import "./ProductForm.css";

// Estado inicial para un producto nuevo: precio y stock arrancan en 0.
const EMPTY_VALUES = {
  name: "",
  subtitle: "",
  category_id: "",
  price: "0",
  stock: "0",
  image: "",
  images: [],
  newImage: "", // URL escrita en el campo "agregar imagen" que todavía no se agregó a la lista
  description: "",
  keywords: "",
};

// Pasa un producto de la API a textos que se pueden editar en los campos.
function toFormValues(product) {
  return {
    name: product.name,
    subtitle: product.subtitle,
    category_id: String(product.category_id ?? ""),
    price: String(product.price),
    stock: String(product.stock),
    image: product.image,
    images: [...product.images],
    newImage: "",
    description: product.description.join("\n"),
    keywords: product.keywords.join(", "),
  };
}

const splitLines = (text) => text.split("\n").map((line) => line.trim()).filter(Boolean);
const splitCommas = (text) => text.split(",").map((item) => item.trim()).filter(Boolean);

// Un campo numérico vacío vale 0 (así lo pide el enunciado para precio y stock).
const toNumber = (text) => (text.trim() === "" ? 0 : Number(text));

// Pasa los textos del formulario al formato que valida la API.
// Devuelve { data } si todo es correcto o { error } con el motivo.
function toPayload(values) {
  const price = toNumber(values.price);
  const stock = toNumber(values.stock);

  // El nombre es obligatorio según el enunciado; subtítulo e imagen principal los exige la API.
  if (!values.name.trim() || !values.subtitle.trim() || !values.image.trim()) {
    return { error: "Nombre, subtítulo e imagen principal son obligatorios." };
  }
  if (!values.category_id) {
    return { error: "Elige una categoría." };
  }
  if (!Number.isInteger(price) || price < 0) {
    return { error: "El precio debe ser un número entero igual o mayor a 0." };
  }
  if (!Number.isInteger(stock) || stock < 0) {
    return { error: "El stock debe ser un número entero igual o mayor a 0." };
  }
  if (values.newImage.trim()) {
    return { error: 'Escribiste una URL de imagen sin agregarla. Pulsa "Agregar imagen" o borra el campo.' };
  }

  return {
    data: {
      name: values.name.trim(),
      subtitle: values.subtitle.trim(),
      category_id: Number(values.category_id),
      price,
      stock,
      image: values.image.trim(),
      images: values.images,
      description: splitLines(values.description),
      keywords: splitCommas(values.keywords),
    },
  };
}

/**
 * Formulario compartido por el alta (US10) y la edición (US9) de productos.
 * @param {object} props
 * @param {Array<{id:number,name:string}>} props.categories - Opciones del selector.
 * @param {object} [props.product] - Producto a editar; sin él, el formulario queda vacío.
 * @param {(data:object)=>void} props.onSubmit - Recibe los datos ya validados al pulsar Guardar.
 * @param {()=>void} [props.onEdit] - Se llama cada vez que la persona cambia algo del formulario.
 * @param {boolean} [props.submitting] - Deshabilita los botones mientras se guarda.
 * @param {string} [props.error] - Error devuelto por la API para mostrar arriba.
 */
export default function ProductForm({ categories, product, onSubmit, onEdit, submitting = false, error = "" }) {
  // Valores con los que arrancó el formulario: Cancelar vuelve a ellos.
  const [initial] = useState(() => (product ? toFormValues(product) : EMPTY_VALUES));
  const [values, setValues] = useState(initial);
  const [validationError, setValidationError] = useState("");

  const isDirty = JSON.stringify(values) !== JSON.stringify(initial);

  function update(changes) {
    setValues((current) => ({ ...current, ...changes }));
    onEdit?.();
  }

  function handleChange(event) {
    const { name, value } = event.target;
    update({ [name]: value });
  }

  // Botones - y +: suben o bajan el stock de a una unidad sin pasar de 0.
  function adjustStock(delta) {
    const current = Number.isInteger(toNumber(values.stock)) ? toNumber(values.stock) : 0;
    update({ stock: String(Math.max(0, current + delta)) });
  }

  function handleCancel() {
    setValues(initial);
    setValidationError("");
    onEdit?.();
  }

  function handleSubmit(event) {
    event.preventDefault();

    const result = toPayload(values);
    if (result.error) {
      setValidationError(result.error);
      return;
    }

    setValidationError("");
    onSubmit(result.data);
  }

  const shownError = validationError || error;

  return (
    <form className="ui-form" onSubmit={handleSubmit} noValidate>
      {shownError && <p className="ui-error" role="alert">{shownError}</p>}

      <label className="ui-field">
        Nombre
        <input name="name" value={values.name} onChange={handleChange} required />
      </label>

      <label className="ui-field">
        Subtítulo
        <input name="subtitle" value={values.subtitle} onChange={handleChange} required />
      </label>

      <label className="ui-field">
        Categoría
        <select name="category_id" value={values.category_id} onChange={handleChange} required>
          <option value="">Selecciona una categoría</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
      </label>

      <label className="ui-field">
        Precio
        <input name="price" type="number" min="0" step="1" value={values.price} onChange={handleChange} />
      </label>

      <div className="ui-field">
        <label htmlFor="product-stock">Stock</label>
        <div className="stock-control">
          <button
            type="button"
            className="ui-button ui-button-secondary"
            aria-label="Disminuir stock"
            disabled={toNumber(values.stock) <= 0}
            onClick={() => adjustStock(-1)}
          >
            −
          </button>
          <input
            id="product-stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={values.stock}
            onChange={handleChange}
          />
          <button
            type="button"
            className="ui-button ui-button-secondary"
            aria-label="Aumentar stock"
            onClick={() => adjustStock(1)}
          >
            +
          </button>
        </div>
      </div>

      <label className="ui-field">
        Imagen principal
        <input name="image" value={values.image} onChange={handleChange} required />
      </label>

      <ImagesField
        images={values.images}
        draft={values.newImage}
        onDraftChange={(text) => update({ newImage: text })}
        onChange={(images) => update({ images })}
      />

      <label className="ui-field">
        Descripción
        <textarea name="description" rows="4" value={values.description} onChange={handleChange} />
        <span className="ui-hint">Un párrafo por línea. Puede quedar vacía.</span>
      </label>

      <label className="ui-field">
        Palabras clave
        <input name="keywords" value={values.keywords} onChange={handleChange} />
        <span className="ui-hint">Separadas por comas.</span>
      </label>

      <div className="form-actions">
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
