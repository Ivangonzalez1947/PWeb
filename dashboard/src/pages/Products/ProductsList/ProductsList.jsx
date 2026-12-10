import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage, getProducts } from "../../../services/api.js";

// Ignora mayúsculas y tildes para que "cafe" encuentre "Café".
function normalize(text) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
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

  // US8: filtra por nombre en cada pulsación, sin pedir nada nuevo a la API.
  const visibleProducts = useMemo(() => {
    if (!products) return [];

    const term = normalize(search);
    return term ? products.filter((product) => normalize(product.name).includes(term)) : products;
  }, [products, search]);

  return (
    <section>
      <h1>Listado de Productos</h1>

      <div className="ui-actions">
        <input
          className="ui-search"
          type="search"
          placeholder="Buscar producto por nombre"
          aria-label="Buscar producto por nombre"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Link className="ui-button" to="/products/new">Nuevo producto</Link>
      </div>

      {error && <p className="ui-error" role="alert">{error}</p>}
      {!products && !error && <p>Cargando productos…</p>}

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
