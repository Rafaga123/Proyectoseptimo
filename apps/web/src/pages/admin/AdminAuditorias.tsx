import { useEffect, useMemo, useState } from "react";
import {
  obtenerAuditorias,
  obtenerResumenAuditoria,
  type AuditoriaItem,
  type ResumenAuditoria,
} from "../../services/admin";

function formatearFecha(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return valor;
  return fecha.toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });
}

function etiquetaAccion(accion: string) {
  const mapa: Record<string, { texto: string; clase: string }> = {
    crear: { texto: "Crear", clase: "badge-verde" },
    editar: { texto: "Editar", clase: "badge-azul" },
    eliminar: { texto: "Eliminar", clase: "badge-rojo" },
    ocultar: { texto: "Ocultar", clase: "badge-amarillo" },
    restaurar: { texto: "Restaurar", clase: "badge-verde" },
  };
  return mapa[accion] ?? { texto: accion, clase: "badge-gris" };
}

function resumenDetalle(detalle: Record<string, unknown> | null) {
  if (!detalle) return "—";
  try {
    const texto = JSON.stringify(detalle);
    return texto.length > 90 ? `${texto.slice(0, 90)}…` : texto;
  } catch {
    return "—";
  }
}

export default function AdminAuditorias() {
  const [items, setItems] = useState<AuditoriaItem[]>([]);
  const [resumen, setResumen] = useState<ResumenAuditoria | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [accion, setAccion] = useState("");
  const [tabla, setTabla] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [busquedaAplicada, setBusquedaAplicada] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        setCargando(true);
        setError("");
        const [lista, r] = await Promise.all([
          obtenerAuditorias({ accion: accion || undefined, tabla: tabla || undefined, q: busquedaAplicada || undefined }),
          obtenerResumenAuditoria(),
        ]);
        if (!activo) return;
        setItems(lista);
        setResumen(r);
      } catch (e) {
        if (!activo) return;
        setError(e instanceof Error ? e.message : "No se pudieron cargar las auditorías.");
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, [accion, tabla, busquedaAplicada]);

  const tablasDisponibles = useMemo(() => {
    const set = new Set(items.map((i) => i.tabla_afectada));
    return Array.from(set).sort();
  }, [items]);

  function aplicarBusqueda(e: React.FormEvent) {
    e.preventDefault();
    setBusquedaAplicada(busqueda.trim());
  }

  function limpiarFiltros() {
    setAccion("");
    setTabla("");
    setBusqueda("");
    setBusquedaAplicada("");
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <h1>Auditorías</h1>
          <p>Historial de cambios administrativos. Los registros no se editan ni se borran.</p>
        </div>
      </div>

      {error && <div className="admin-error" role="alert">{error}</div>}

      <section className="admin-kpis" aria-label="Resumen de auditorías">
        <article className="admin-kpi acento">
          <div className="admin-kpi-label">Total de eventos</div>
          <div className="admin-kpi-valor">{resumen?.total ?? 0}</div>
          <div className="admin-kpi-detalle">Registrados en el sistema</div>
        </article>
        <article className="admin-kpi">
          <div className="admin-kpi-label">Creaciones</div>
          <div className="admin-kpi-valor">{resumen?.creaciones ?? 0}</div>
          <div className="admin-kpi-detalle">Nuevos registros</div>
        </article>
        <article className="admin-kpi">
          <div className="admin-kpi-label">Ediciones</div>
          <div className="admin-kpi-valor">{resumen?.ediciones ?? 0}</div>
          <div className="admin-kpi-detalle">Cambios aplicados</div>
        </article>
        <article className="admin-kpi">
          <div className="admin-kpi-label">Eliminaciones / ocultaciones</div>
          <div className="admin-kpi-valor">{(resumen?.eliminaciones ?? 0) + (resumen?.ocultaciones ?? 0)}</div>
          <div className="admin-kpi-detalle">{resumen?.eliminaciones ?? 0} eliminaciones · {resumen?.ocultaciones ?? 0} ocultaciones</div>
        </article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Historial de eventos</h2>
            <p>Filtra por acción, tabla o busca por administrador/tabla.</p>
          </div>
          <form className="admin-filtros" onSubmit={aplicarBusqueda}>
            <input
              className="admin-input"
              type="search"
              placeholder="Buscar por admin, tabla o acción…"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar en auditorías"
            />
            <select className="admin-select" value={accion} onChange={(e) => setAccion(e.target.value)} aria-label="Filtrar por acción">
              <option value="">Todas las acciones</option>
              <option value="crear">Crear</option>
              <option value="editar">Editar</option>
              <option value="ocultar">Ocultar</option>
              <option value="restaurar">Restaurar</option>
              <option value="eliminar">Eliminar</option>
            </select>
            <select className="admin-select" value={tabla} onChange={(e) => setTabla(e.target.value)} aria-label="Filtrar por tabla">
              <option value="">Todas las tablas</option>
              {tablasDisponibles.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary">Buscar</button>
            <button type="button" className="btn btn-ghost" onClick={limpiarFiltros}>Limpiar</button>
          </form>
        </div>

        {cargando ? (
          <div className="admin-cargando">Cargando auditorías…</div>
        ) : items.length === 0 ? (
          <div className="admin-vacio">
            <strong>No hay eventos de auditoría</strong>
            <span>
              Los registros aparecerán aquí cuando un administrador cree, edite u oculte información.
              {resumen?.total === 0 ? " (Aún no hay acciones administrativas registradas)." : " Prueba quitando filtros."}
            </span>
          </div>
        ) : (
          <div className="admin-tabla-wrap">
            <table className="admin-tabla">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Administrador</th>
                  <th>Acción</th>
                  <th>Tabla</th>
                  <th>ID registro</th>
                  <th>IP</th>
                  <th>Detalle</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const badge = etiquetaAccion(item.accion);
                  return (
                    <tr key={item.id}>
                      <td className="muted">{formatearFecha(item.fecha)}</td>
                      <td><strong>{item.administrador ?? `#${item.administrador_id}`}</strong></td>
                      <td><span className={`badge ${badge.clase}`}>{badge.texto}</span></td>
                      <td>{item.tabla_afectada}</td>
                      <td className="muted">{item.registro_id ?? "—"}</td>
                      <td className="muted">{item.ip_origen ?? "—"}</td>
                      <td className="detalle-json" title={item.detalle ? JSON.stringify(item.detalle) : ""}>
                        {resumenDetalle(item.detalle)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
