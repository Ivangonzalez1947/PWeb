import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../../components/PageHeader/PageHeader.jsx";
import { getCategories, getErrorMessage, getProducts } from "../../../services/api.js";

export default function CategoriesList() {
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    // La API no cuenta productos por categoría: se cuentan aquí con el listado de productos,
    // que trae el nombre de la categoría de cada uno.
    Promise.all([getCategories(), getProducts()])
      .then(([categoryList, products]) => {
        if (ignore) return;

        setCategories(
          categoryList.map((category) => ({
            ...category,
            productCount: products.filter((product) => product.category === category.name).length,
          })),
        );
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section>
      <PageHeader title="Categorías">
        <Link className="ui-button" to="/categories/new">Agregar Categoría</Link>
      </PageHeader>

      {error && <p className="ui-error" role="alert">{error}</p>}
      {!categories && !error && <p>Cargando…</p>}

      {categories && categories.length === 0 && <p>Todavía no hay categorías.</p>}

      {categories && categories.length > 0 && (
        <div className="ui-table-wrapper">
          <table className="ui-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Productos</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>{category.id}</td>
                  <td><Link to={`/categories/${category.id}`}>{category.name}</Link></td>
                  <td>{category.productCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
