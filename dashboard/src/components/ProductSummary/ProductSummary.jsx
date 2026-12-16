import { useState } from "react";
import { resolveImageUrl } from "../../services/api.js";
import "./ProductSummary.css";

// La API no guarda la tienda de cada producto: MiEcommerce es la única tienda del proyecto.
const STORE_NAME = "MiEcommerce";

/**
 * Resumen rápido de un producto (US9): nombre, identificador, stock, precio y tienda.
 * @param {object} props
 * @param {{id:number,name:string,price:number,stock:number,image:string}} props.product
 */
export default function ProductSummary({ product }) {
  return (
    <article className="product-summary" aria-label="Resumen del producto">
      <ProductImage key={product.image} src={product.image} alt={product.name} />

      <dl className="product-summary-data">
        <div>
          <dt>Nombre</dt>
          <dd>{product.name}</dd>
        </div>
        <div>
          <dt>Identificador</dt>
          <dd>#{product.id}</dd>
        </div>
        <div>
          <dt>Stock</dt>
          <dd>{product.stock}</dd>
        </div>
        <div>
          <dt>Precio</dt>
          <dd>${product.price}</dd>
        </div>
        <div>
          <dt>Tienda</dt>
          <dd>{STORE_NAME}</dd>
        </div>
      </dl>
    </article>
  );
}

// Muestra un aviso mientras la imagen se descarga y otro si no se pudo cargar.
// key={src} en quien lo usa reinicia el estado cuando cambia la imagen.
function ProductImage({ src, alt }) {
  const [status, setStatus] = useState("loading"); // "loading" | "loaded" | "error"

  return (
    <div className="product-summary-image">
      {status === "loading" && <span role="status">Cargando imagen…</span>}
      {status === "error" && <span role="status">No se pudo cargar la imagen.</span>}
      <img
        src={resolveImageUrl(src)}
        alt={alt}
        hidden={status !== "loaded"}
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
      />
    </div>
  );
}
