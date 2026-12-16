import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../../components/PageHeader/PageHeader.jsx";
import ProductForm from "../../../components/ProductForm/ProductForm.jsx";
import ProductSummary from "../../../components/ProductSummary/ProductSummary.jsx";
import {
  deleteProduct,
  getCategories,
  getErrorMessage,
  getProduct,
  updateProduct,
} from "../../../services/api.js";

// El router reutiliza esta pantalla al pasar de /products/1 a /products/2.
// Con key={id} el detalle se monta de nuevo y no queda el producto anterior en pantalla
// (ni se guarda o elimina con el id equivocado).
export default function ProductView() {
  const { id } = useParams();

  return <ProductDetail key={id} id={id} />;
}

function ProductDetail({ id }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null); // { product, categories }
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;

    Promise.all([getProduct(id), getCategories()])
      .then(([product, categories]) => {
        if (ignore) return;

        // La API devuelve el nombre de la categoría; el formulario necesita su id.
        const category = categories.find((item) => item.name === product.category);
        setData({ product: { ...product, category_id: category?.id }, categories });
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
      // PUT /api/products/:id
      const updated = await updateProduct(id, values);
      const category = data.categories.find((item) => item.name === updated.category);
      setData({ ...data, product: { ...updated, category_id: category?.id ?? values.category_id } });
      setSaved(true);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`¿Eliminar "${data.product.name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    setBusy(true);
    setActionError("");

    try {
      // DELETE /api/products/:id
      await deleteProduct(id);
      navigate("/products");
    } catch (err) {
      setActionError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <section>
      <PageHeader title={<><Link to="/products">Productos</Link> &gt; #{id}</>}>
        <button
          type="button"
          className="ui-button ui-button-danger"
          onClick={handleDelete}
          disabled={!data || busy}
        >
          Eliminar
        </button>
      </PageHeader>

      {loadError && <p className="ui-error" role="alert">{loadError}</p>}
      {!data && !loadError && <p>Cargando…</p>}

      {data && (
        <>
          <ProductSummary product={data.product} />

          {saved && <p role="status">Cambios guardados.</p>}

          {/* key: si cambia el producto guardado, el formulario se vuelve a cargar con sus datos. */}
          <ProductForm
            key={JSON.stringify(data.product)}
            categories={data.categories}
            product={data.product}
            onSubmit={handleSubmit}
            onEdit={() => setSaved(false)}
            submitting={busy}
            error={actionError}
          />
        </>
      )}
    </section>
  );
}
