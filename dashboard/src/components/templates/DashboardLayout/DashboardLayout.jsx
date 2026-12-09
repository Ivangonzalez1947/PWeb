import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import "./DashboardLayout.css";

export default function DashboardLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function toggleMenu() {
    setIsMenuOpen(wasOpen => !wasOpen);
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
        </header>
        <div className="dashboard-content">
            <Outlet />
        </div>
      </main>
    </div>
  );
}