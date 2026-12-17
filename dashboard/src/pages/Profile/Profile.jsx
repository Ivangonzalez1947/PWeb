import PageHeader from "../../components/PageHeader/PageHeader.jsx";
import { useAuth } from "../../auth/useAuth.js";
import { getTokenExpiry } from "../../services/session.js";
import "./Profile.css";

const ROLE_LABELS = { admin: "Administrador", consumer: "Consumidor" };

/**
 * Perfil de la cuenta con la que se inició sesión. Los datos salen de GET /api/auth/me
 * (los guarda AuthProvider al entrar); el vencimiento, del propio token.
 */
export default function Profile() {
  const { user } = useAuth();
  const expiry = getTokenExpiry();

  return (
    <section>
      <PageHeader title="Perfil" />

      <article className="profile-card" aria-label="Datos de la cuenta">
        <dl className="profile-data">
          <div>
            <dt>Nombre</dt>
            <dd>{user.name}</dd>
          </div>
          <div>
            <dt>Rol</dt>
            <dd>{ROLE_LABELS[user.role] ?? user.role}</dd>
          </div>
          <div>
            <dt>Identificador</dt>
            <dd>#{user.id}</dd>
          </div>
          {expiry && (
            <div>
              <dt>Sesión válida hasta</dt>
              <dd>{expiry.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}</dd>
            </div>
          )}
        </dl>
      </article>

      <p className="ui-hint">
        La sesión dura 15 minutos y no se renueva sola: al vencer, el panel pide iniciar sesión de nuevo.
      </p>
    </section>
  );
}
