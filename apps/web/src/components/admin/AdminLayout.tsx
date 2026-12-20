import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { esAdministrador, limpiarSesion, obtenerUsuarioActual } from "../../services/auth";
import { useTema } from "../../hooks/use-tema";
import ThemeToggle from "../shared/theme-toggle";

export default function AdminLayout() {
  const navigate = useNavigate();
  const tema = useTema((s) => s.tema);
  const usuario = obtenerUsuarioActual();

  if (!usuario) {
    return (
      <div className="bmp admin-bloqueo" data-theme={tema}>
        <div className="admin-bloqueo-card">
          <h1>Acceso restringido</h1>
          <p>Debes iniciar sesión con una cuenta de administrador para entrar a este panel.</p>
          <div className="admin-bloqueo-actions">
            <Link className="btn btn-primary" to="/login">Iniciar sesión</Link>
            <Link className="btn btn-ghost" to="/">Volver al inicio</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!esAdministrador(usuario)) {
    return (
      <div className="bmp admin-bloqueo" data-theme={tema}>
        <div className="admin-bloqueo-card">
          <h1>Sin permisos</h1>
          <p>
            Tu cuenta (<strong>{usuario.username}</strong>) no tiene rol de administrador.
            Este panel es exclusivo para administradores.
          </p>
          <div className="admin-bloqueo-actions">
            <Link className="btn btn-primary" to="/workspace">Ir al simulador</Link>
            <Link className="btn btn-ghost" to="/">Inicio</Link>
          </div>
        </div>
      </div>
    );
  }

  function cerrarSesion() {
    limpiarSesion();
    navigate("/login");
  }

  return (
    <div className="bmp admin-page" data-theme={tema}>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <Link to="/admin" className="admin-brand" aria-label="Ir al panel de administración">
            <div className="admin-brand-mark">BM</div>
            <div>
              <strong>Build My PC</strong>
              <span>Panel de administración</span>
            </div>
          </Link>

          <div className="admin-nav-label">Navegación</div>
          <nav className="admin-nav" aria-label="Administración">
            <NavLink to="/admin" end className={({ isActive }) => (isActive ? "activo" : "")}>
              <span className="admin-nav-icon">▣</span>
              Resumen
            </NavLink>
            <NavLink to="/admin/auditorias" className={({ isActive }) => (isActive ? "activo" : "")}>
              <span className="admin-nav-icon">☰</span>
              Auditorías
            </NavLink>
          </nav>

          <div className="admin-nav-label">Plataforma</div>
          <nav className="admin-nav">
            <Link to="/workspace">
              <span className="admin-nav-icon">⌂</span>
              Ir al simulador
            </Link>
            <Link to="/">
              <span className="admin-nav-icon">↗</span>
              Ver sitio
            </Link>
          </nav>

          <div className="admin-sidebar-foot">
            <div className="admin-user-chip">
              <strong>{usuario.username}</strong>
              <span>{usuario.email} · {usuario.rol}</span>
            </div>
            <button type="button" className="btn btn-ghost" onClick={cerrarSesion} style={{ width: "100%" }}>
              Cerrar sesión
            </button>
          </div>
        </aside>

        <main className="admin-main">
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
            <ThemeToggle />
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
