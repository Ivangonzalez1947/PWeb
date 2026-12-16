import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../../../components/PageHeader/PageHeader.jsx";
import ProductForm from "../../../components/ProductForm/ProductForm.jsx";
import { createProduct, getCategories, getErrorMessage } from "../../../services/api.js";

export default function NewProduct() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let ignore = false;

    getCategories()
      .then((data) => {
        if (!ignore) setCategories(data);
      })
      .catch((err) => {
        if (!ignore) setLoadError(getErrorMessage(err));
      });

    return () => {
      ignore = true;
    };
  }, []);

  async function handleSubmit(data) {
    setSaving(true);
    setSaveError("");

    try {
      // POST /api/products: guarda el producto en Express.
      const created = await createProduct(data);
      navigate(`/products/${created.id}`);
    } catch (err) {
      setSaveError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <section>
      <PageHeader title={<><Link to="/products">Productos</Link> &gt; Nuevo</>} />

      {loadError && <p className="ui-error" role="alert">{loadError}</p>}
      {!categories && !loadError && <p>Cargando…</p>}

      {categories && (
        <ProductForm
          categories={categories}
          onSubmit={handleSubmit}
          submitting={saving}
          error={saveError}
        />
      )}
    </section>
  );
}
