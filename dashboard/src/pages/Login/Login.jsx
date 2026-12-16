import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/useAuth.js";
import { isApiConfigured } from "../../services/api.js";
import "./Login.css";

// Si el servidor gratuito estaba dormido, el primer login tarda: pasado este tiempo se avisa.
const SLOW_LOGIN_MS = 5000;

export default function Login() {
  const { status, notice, login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [slow, setSlow] = useState(false);

  // Con sesión iniciada no tiene sentido ver el login: vuelve a donde se quería entrar.
  if (status === "authenticated") {
    const from = location.state?.from;
    return <Navigate to={from ? `${from.pathname}${from.search}` : "/home"} replace />;
  }

  if (status === "checking") {
    return <p role="status">Cargando sesión…</p>;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const slowTimer = setTimeout(() => setSlow(true), SLOW_LOGIN_MS);

    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      setSubmitting(false);
    }
  }

  const shownError = error || notice;

  return (
    <main className="login-page">
      <form className="ui-form login-card" onSubmit={handleSubmit}>
        <h1>MiEcommerce</h1>
        <p className="ui-hint">Inicia sesión como administrador para entrar al panel.</p>

        {!isApiConfigured && (
          <p className="ui-error" role="alert">
            Falta configurar VITE_API_URL: el panel no sabe a qué API conectarse.
          </p>
        )}
        {shownError && <p className="ui-error" role="alert">{shownError}</p>}

        <label className="ui-field">
          Correo electrónico
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="username"
            required
          />
        </label>

        <label className="ui-field">
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        <button className="ui-button" type="submit" disabled={submitting || !isApiConfigured}>
          {submitting ? "Ingresando…" : "Iniciar sesión"}
        </button>

        {slow && (
          <p className="ui-hint" role="status">
            Conectando con el servidor… la primera vez puede tardar hasta un minuto.
          </p>
        )}
      </form>
    </main>
  );
}
