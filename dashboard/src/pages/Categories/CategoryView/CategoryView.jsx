import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CategoryForm from "../../../components/CategoryForm/CategoryForm.jsx";
import PageHeader from "../../../components/PageHeader/PageHeader.jsx";
import {
  deleteCategory,
  getCategory,
  getErrorMessage,
  getProducts,
  updateCategory,
} from "../../../services/api.js";

// El router reutiliza esta pantalla al pasar de /categories/1 a /categories/2.
// Con key={id} el detalle se monta de nuevo y no queda la categoría anterior en pantalla
// (ni se guarda o elimina con el id equivocado).
export default function CategoryView() {
  const { id } = useParams();

  return <CategoryDetail key={id} id={id} />;
}

function CategoryDetail({ id }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null); // { category, productCount }
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;

    Promise.all([getCategory(id), getProducts()])
      .then(([category, products]) => {
        if (ignore) return;

        // La API borra solo categorías vacías: se cuentan los productos para avisarlo antes de intentarlo.
        const productCount = products.filter((product) => product.category === category.name).length;
        setData({ category, productCount });
      })
      .catch((err) => {
        if (!ignore) setLoadError(getErrorMessage(err));
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  async function handleSubmit(values) {
    setBusy(true);
    setSaved(false);
    setActionError("");

    try {
      // PUT /api/categories/:id. Renombrar no cambia qué productos tiene: el conteo se mantiene.
      const updated = await updateCategory(id, values);
      setData({ ...data, category: updated });
      setSaved(true);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`¿Eliminar "${data.category.name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    setBusy(true);
    setActionError("");

    try {
      // DELETE /api/categories/:id: responde 409 si todavía tiene productos.
      await deleteCategory(id);
      navigate("/categories");
    } catch (err) {
      setActionError(getErrorMessage(err));
      setBusy(false);
    }
  }

  const hasProducts = data !== null && data.productCount > 0;

  return (
    <section>
      <PageHeader title={<><Link to="/categories">Categorías</Link> &gt; #{id}</>}>
        <button
          type="button"
          className="ui-button ui-button-danger"
          onClick={handleDelete}
          disabled={!data || busy || hasProducts}
        >
          Eliminar
        </button>
      </PageHeader>

      {loadError && <p className="ui-error" role="alert">{loadError}</p>}
      {!data && !loadError && <p>Cargando…</p>}

      {data && (
        <>
          <p>
            Productos en esta categoría: <strong>{data.productCount}</strong>
          </p>
          {hasProducts && (
            <p className="ui-hint">
              No se puede eliminar mientras tenga productos: muévelos a otra categoría antes.
            </p>
          )}

          {saved && <p role="status">Cambios guardados.</p>}

          {/* key: si cambia la categoría guardada, el formulario se vuelve a cargar con su nombre. */}
          <CategoryForm
            key={data.category.name}
            category={data.category}
            onSubmit={handleSubmit}
            onEdit={() => {
              setSaved(false);
              setActionError(""); // Un aviso de un intento anterior (409, red…) ya no aplica a lo que se edita ahora.
            }}
            submitting={busy}
            error={actionError}
          />
        </>
      )}
    </section>
  );
}
