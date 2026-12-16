import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/useAuth.js";
import { getErrorMessage, getStats } from "../../services/api.js";

export default function Home() {
  const { user } = useAuth();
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
      <h1>¡Hola {user.name}!</h1>

      {error && <p className="ui-error" role="alert">{error}</p>}
      {!stats && !error && <p>Cargando…</p>}

      {stats && (
        <div className="ui-cards">
          {/* Un bloque por módulo: la cantidad y los accesos directos a sus acciones. */}
          <article className="ui-card">
            <span className="ui-card-label">Productos</span>
            <strong className="ui-card-value">{stats.totalProducts}</strong>
            <div className="ui-actions">
              <Link className="ui-button ui-button-secondary" to="/products">Ver Listado</Link>
              <Link className="ui-button" to="/products/new">Agregar Producto</Link>
            </div>
          </article>

          <article className="ui-card">
            <span className="ui-card-label">Categorías</span>
            <strong className="ui-card-value">{stats.totalCategories}</strong>
            <div className="ui-actions">
              <Link className="ui-button ui-button-secondary" to="/categories">Ver Listado</Link>
              <Link className="ui-button" to="/categories/new">Agregar Categoría</Link>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
