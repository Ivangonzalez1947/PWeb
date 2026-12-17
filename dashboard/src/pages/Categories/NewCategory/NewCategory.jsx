import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CategoryForm from "../../../components/CategoryForm/CategoryForm.jsx";
import PageHeader from "../../../components/PageHeader/PageHeader.jsx";
import { createCategory, getErrorMessage } from "../../../services/api.js";

export default function NewCategory() {
  const navigate = useNavigate();
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(data) {
    setSaving(true);
    setSaveError("");

    try {
      // POST /api/categories: la API rechaza nombres vacíos (400) y repetidos (409).
      const created = await createCategory(data);
      navigate(`/categories/${created.id}`);
    } catch (err) {
      setSaveError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <section>
      <PageHeader title={<><Link to="/categories">Categorías</Link> &gt; Nueva</>} />

      <CategoryForm
        onSubmit={handleSubmit}
        onEdit={() => setSaveError("")} // Un aviso de un intento anterior ya no aplica a lo que se edita ahora.
        submitting={saving}
        error={saveError}
      />
    </section>
  );
}
