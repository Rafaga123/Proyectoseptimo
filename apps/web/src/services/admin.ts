import { solicitudApi } from "./api";

export interface ResumenAdmin {
  total_usuarios: number;
  administradores: number;
  usuarios_activos: number;
  componentes_activos: number;
  armados: number;
  eventos_auditoria: number;
}

export interface UsuarioAdmin {
  id: number;
  nombre_usuario: string;
  correo: string;
  rol: string;
  perfil: string | null;
  activo: boolean;
  ultimo_acceso: string | null;
  creado_en: string;
}

export interface AuditoriaItem {
  id: number;
  administrador_id: number;
  administrador: string | null;
  accion: string;
  tabla_afectada: string;
  registro_id: number | null;
  detalle: Record<string, unknown> | null;
  ip_origen: string | null;
  fecha: string;
}

export interface ResumenAuditoria {
  total: number;
  creaciones: number;
  ediciones: number;
  eliminaciones: number;
  ocultaciones: number;
}

export async function obtenerResumenAdmin(): Promise<ResumenAdmin> {
  return solicitudApi<ResumenAdmin>("/admin/resumen");
}

export async function obtenerUsuariosAdmin(): Promise<UsuarioAdmin[]> {
  return solicitudApi<UsuarioAdmin[]>("/admin/usuarios");
}

export async function obtenerAuditorias(filtros: {
  accion?: string;
  tabla?: string;
  q?: string;
}): Promise<AuditoriaItem[]> {
  const params = new URLSearchParams();
  if (filtros.accion) params.set("accion", filtros.accion);
  if (filtros.tabla) params.set("tabla", filtros.tabla);
  if (filtros.q) params.set("q", filtros.q);
  const qs = params.toString();
  return solicitudApi<AuditoriaItem[]>(`/admin/auditorias${qs ? `?${qs}` : ""}`);
}

export async function obtenerResumenAuditoria(): Promise<ResumenAuditoria> {
  return solicitudApi<ResumenAuditoria>("/admin/auditorias/resumen");
}
