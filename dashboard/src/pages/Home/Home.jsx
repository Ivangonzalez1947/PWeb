import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage, getStats } from "../../services/api.js";

export default function Home() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    getStats()
      .then((data) => {
        if (!ignore) setStats(data);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      });

    // Evita actualizar el estado si la pantalla se cerró antes de recibir la respuesta.
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section>
      <h1>Panel de Administración de MiEcommerce</h1>

      {error && <p className="ui-error" role="alert">{error}</p>}
      {!stats && !error && <p>Cargando datos…</p>}

      {stats && (
        <div className="ui-cards">
          <article className="ui-card">
            <span className="ui-card-label">Productos</span>
            <strong className="ui-card-value">{stats.totalProducts}</strong>
          </article>
          <article className="ui-card">
            <span className="ui-card-label">Categorías</span>
            <strong className="ui-card-value">{stats.totalCategories}</strong>
          </article>
        </div>
      )}

      <div className="ui-actions">
        <Link className="ui-button" to="/products/new">Nuevo producto</Link>
        <Link className="ui-button ui-button-secondary" to="/categories/new">Nueva categoría</Link>
      </div>
    </section>
  );
}
