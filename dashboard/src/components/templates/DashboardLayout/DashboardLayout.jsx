import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../../auth/useAuth.js";
import "./DashboardLayout.css";

export default function DashboardLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function toggleMenu() {
    setIsMenuOpen(wasOpen => !wasOpen);
  }

  function handleLogout() {
    // Primero se navega: así /login no recuerda esta página como destino de la próxima sesión.
    navigate("/login", { replace: true });
    logout();
  }

  return (
    <div className="dashboard-layout">
      <aside
        id="dashboard-sidebar"
        className="dashboard-sidebar"
        data-open={isMenuOpen}
      >
        <span>MiEcommerce</span>
        <nav className="dashboard-nav" aria-label="Menú Principal">
          <NavLink to="/home">Inicio</NavLink>
          <NavLink to="/products">Productos</NavLink>
          <NavLink to="/categories">Categorías</NavLink>
          <NavLink to="/profile">Perfil</NavLink>
        </nav>
      </aside>

      <button
        type="button"
        className="dashboard-menu-backdrop"
        data-open={isMenuOpen}
        aria-label="Cerrar menú"
        tabIndex={-1}
        onClick={() => setIsMenuOpen(false)}
      />

      <main className="dashboard-main">
        <header className="dashboard-header">
            <button
            type="button"
            className="dashboard-menu-button"
            onClick={toggleMenu}
            aria-controls="dashboard-sidebar"
            aria-expanded={isMenuOpen}
            >
            {isMenuOpen ? "Cerrar menú" : "☰ Menú"}
            </button>
            <div className="dashboard-user">
              <span>{user.name}</span>
              <button type="button" onClick={handleLogout}>Cerrar sesión</button>
            </div>
        </header>
        <div className="dashboard-content">
            <Outlet />
        </div>
      </main>
    </div>
  );
}