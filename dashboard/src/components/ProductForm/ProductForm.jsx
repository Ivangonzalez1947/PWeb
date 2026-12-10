import { useState } from "react";

// Estado inicial para un producto nuevo.
const EMPTY_VALUES = {
  name: "",
  subtitle: "",
  category_id: "",
  price: "",
  stock: "",
  image: "",
  images: "",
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
    images: product.images.join("\n"),
    description: product.description.join("\n"),
    keywords: product.keywords.join(", "),
  };
}

const splitLines = (text) => text.split("\n").map((line) => line.trim()).filter(Boolean);
const splitCommas = (text) => text.split(",").map((item) => item.trim()).filter(Boolean);

// Pasa los textos del formulario al formato que valida la API.
// Devuelve { data } si todo es correcto o { error } con el motivo.
function toPayload(values) {
  const price = Number(values.price);
  const stock = Number(values.stock);

  if (!values.name.trim() || !values.subtitle.trim() || !values.image.trim()) {
    return { error: "Nombre, subtítulo e imagen principal son obligatorios." };
  }
  if (!values.category_id) {
    return { error: "Elige una categoría." };
  }
  if (values.price === "" || !Number.isFinite(price) || price < 0) {
    return { error: "El precio debe ser un número igual o mayor a 0." };
  }
  if (values.stock === "" || !Number.isInteger(stock) || stock < 0) {
    return { error: "El stock debe ser un número entero igual o mayor a 0." };
  }

  return {
    data: {
      name: values.name.trim(),
      subtitle: values.subtitle.trim(),
      category_id: Number(values.category_id),
      price,
      stock,
      image: values.image.trim(),
      images: splitLines(values.images),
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
 * @param {(data:object)=>void} props.onSubmit - Recibe los datos ya validados.
 * @param {string} props.submitLabel - Texto del botón de guardar.
 * @param {boolean} [props.submitting] - Deshabilita el botón mientras se guarda.
 * @param {string} [props.error] - Error devuelto por la API para mostrar arriba.
 */
export default function ProductForm({ categories, product, onSubmit, submitLabel, submitting = false, error = "" }) {
  const [values, setValues] = useState(product ? toFormValues(product) : EMPTY_VALUES);
  const [validationError, setValidationError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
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
        <input name="price" type="number" min="0" step="0.01" value={values.price} onChange={handleChange} required />
      </label>

      <label className="ui-field">
        Stock
        <input name="stock" type="number" min="0" step="1" value={values.stock} onChange={handleChange} required />
      </label>

      <label className="ui-field">
        Imagen principal
        <input name="image" value={values.image} onChange={handleChange} required />
      </label>

      <label className="ui-field">
        Imágenes adicionales
        <textarea name="images" rows="3" value={values.images} onChange={handleChange} />
        <span className="ui-hint">Una por línea.</span>
      </label>

      <label className="ui-field">
        Descripción
        <textarea name="description" rows="4" value={values.description} onChange={handleChange} />
        <span className="ui-hint">Un párrafo por línea.</span>
      </label>

      <label className="ui-field">
        Palabras clave
        <input name="keywords" value={values.keywords} onChange={handleChange} />
        <span className="ui-hint">Separadas por comas.</span>
      </label>

      <button className="ui-button" type="submit" disabled={submitting}>
        {submitting ? "Guardando…" : submitLabel}
      </button>
    </form>
  );
}
