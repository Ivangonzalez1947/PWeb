import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../../components/PageHeader/PageHeader.jsx";
import { getErrorMessage, getProducts } from "../../../services/api.js";
import "./ProductsList.css";

// Ignora mayúsculas y tildes para que "cafe" encuentre "Café".
function normalize(text) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

// US8 (bonus): además del nombre, se busca en el subtítulo y en la categoría.
function matchesSearch(product, term) {
  return [product.name, product.subtitle, product.category].some(
    (field) => field && normalize(field).includes(term),
  );
}

export default function ProductsList() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let ignore = false;

    getProducts()
      .then((data) => {
        if (!ignore) setProducts(data);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      });

    return () => {
      ignore = true;
    };
  }, []);

  // US8: filtra en cada pulsación, sin pedir nada nuevo a la API. Sin texto muestra todo.
  const visibleProducts = useMemo(() => {
    if (!products) return [];

    const term = normalize(search);
    return term ? products.filter((product) => matchesSearch(product, term)) : products;
  }, [products, search]);

  return (
    <section>
      <PageHeader title="Productos">
        <input
          className="ui-search products-search"
          type="search"
          placeholder="Buscar por nombre o categoría"
          aria-label="Buscar productos por nombre, subtítulo o categoría"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Link className="ui-button" to="/products/new">Agregar Producto</Link>
      </PageHeader>

      {error && <p className="ui-error" role="alert">{error}</p>}
      {!products && !error && <p>Cargando…</p>}

      {products && visibleProducts.length === 0 && (
        <p>{search ? `No hay productos que coincidan con "${search}".` : "Todavía no hay productos."}</p>
      )}

      {visibleProducts.length > 0 && (
        <div className="ui-table-wrapper">
          <table className="ui-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.id}</td>
                  <td><Link to={`/products/${product.id}`}>{product.name}</Link></td>
                  <td>{product.category}</td>
                  <td>${product.price}</td>
                  <td>{product.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
