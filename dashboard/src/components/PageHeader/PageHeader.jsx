import "./PageHeader.css";

/**
 * Encabezado fijo de una pantalla del panel: título a la izquierda y acciones a la derecha.
 * Lo usan el listado de productos (US7) y la página de producto (US9 y US10).
 * @param {object} props
 * @param {React.ReactNode} props.title - Contenido del título (texto o un "Productos > #1").
 * @param {React.ReactNode} [props.children] - Acciones del margen derecho (buscador, botones).
 */
export default function PageHeader({ title, children }) {
  return (
    <header className="page-header">
      <h1 className="page-header-title">{title}</h1>
      {children && <div className="page-header-actions">{children}</div>}
    </header>
  );
}
