import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  obtenerResumenAdmin,
  obtenerResumenAuditoria,
  obtenerUsuariosAdmin,
  type ResumenAdmin,
  type ResumenAuditoria,
  type UsuarioAdmin,
} from "../../services/admin";

function formatearFecha(valor: string | null) {
  if (!valor) return "—";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return valor;
  return fecha.toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });
}

export default function AdminDashboard() {
  const [resumen, setResumen] = useState<ResumenAdmin | null>(null);
  const [resumenAuditoria, setResumenAuditoria] = useState<ResumenAuditoria | null>(null);
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        setCargando(true);
        const [r, ra, u] = await Promise.all([
          obtenerResumenAdmin(),
          obtenerResumenAuditoria(),
          obtenerUsuariosAdmin(),
        ]);
        if (!activo) return;
        setResumen(r);
        setResumenAuditoria(ra);
        setUsuarios(u);
      } catch (e) {
        if (!activo) return;
        setError(e instanceof Error ? e.message : "No se pudo cargar el panel.");
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, []);

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <h1>Resumen general</h1>
          <p>Estado de la plataforma y actividad reciente de usuarios.</p>
        </div>
        <div className="admin-topbar-actions">
          <Link to="/admin/auditorias" className="btn btn-primary">Ver auditorías</Link>
        </div>
      </div>

      {error && <div className="admin-error" role="alert">{error}</div>}

      {cargando ? (
        <div className="admin-cargando">Cargando información del panel…</div>
      ) : (
        <>
          <div className="admin-nota">
            <strong>Entorno listo para pruebas.</strong> Este panel es la base para gestionar la plataforma y
            registrar acciones administrativas. 
          </div>

          <section className="admin-kpis" aria-label="Indicadores">
            <article className="admin-kpi acento">
              <div className="admin-kpi-label">Usuarios registrados</div>
              <div className="admin-kpi-valor">{resumen?.total_usuarios ?? 0}</div>
              <div className="admin-kpi-detalle">{resumen?.usuarios_activos ?? 0} activos</div>
            </article>
            <article className="admin-kpi">
              <div className="admin-kpi-label">Administradores</div>
              <div className="admin-kpi-valor">{resumen?.administradores ?? 0}</div>
              <div className="admin-kpi-detalle">Acceso al panel</div>
            </article>
            <article className="admin-kpi">
              <div className="admin-kpi-label">Componentes activos</div>
              <div className="admin-kpi-valor">{resumen?.componentes_activos ?? 0}</div>
              <div className="admin-kpi-detalle">En catálogo</div>
            </article>
            <article className="admin-kpi">
              <div className="admin-kpi-label">Armados guardados</div>
              <div className="admin-kpi-valor">{resumen?.armados ?? 0}</div>
              <div className="admin-kpi-detalle">Creados por usuarios</div>
            </article>
            <article className="admin-kpi">
              <div className="admin-kpi-label">Eventos de auditoría</div>
              <div className="admin-kpi-valor">{resumenAuditoria?.total ?? 0}</div>
              <div className="admin-kpi-detalle">
                {resumenAuditoria?.creaciones ?? 0} creaciones · {resumenAuditoria?.ediciones ?? 0} ediciones
              </div>
            </article>
          </section>

          <section className="admin-panel">
            <div className="admin-panel-head">
              <div>
                <h2>Usuarios</h2>
                <p>Cuentas registradas en la plataforma. Solo administradores pueden ver esta información.</p>
              </div>
              <span className="badge badge-gris">{usuarios.length} en total</span>
            </div>

            {usuarios.length === 0 ? (
              <div className="admin-vacio">
                <strong>No hay usuarios registrados todavía</strong>
                <span>Cuando alguien se registre, aparecerá aquí.</span>
              </div>
            ) : (
              <div className="admin-tabla-wrap">
                <table className="admin-tabla">
                  <thead>
                    <tr>
                      <th>Usuario</th>
                      <th>Correo</th>
                      <th>Rol</th>
                      <th>Perfil</th>
                      <th>Estado</th>
                      <th>Último acceso</th>
                      <th>Registro</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.map((u) => (
                      <tr key={u.id}>
                        <td><strong>{u.nombre_usuario}</strong></td>
                        <td className="muted">{u.correo}</td>
                        <td>
                          <span className={`badge ${u.rol === "administrador" ? "badge-azul" : "badge-gris"}`}>
                            {u.rol}
                          </span>
                        </td>
                        <td className="muted">{u.perfil ?? "Sin perfil"}</td>
                        <td>
                          <span className={`badge ${u.activo ? "badge-verde" : "badge-rojo"}`}>
                            {u.activo ? "Activo" : "Inactivo"}
                          </span>
                        </td>
                        <td className="muted">{formatearFecha(u.ultimo_acceso)}</td>
                        <td className="muted">{formatearFecha(u.creado_en)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
