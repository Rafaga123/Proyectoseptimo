// Servicio de autenticación conectado a la API (FastAPI).
import { guardarToken, limpiarToken, solicitudApi } from "./api";

export interface Credenciales {
  email: string;
  password: string;
}

export interface DatosRegistro extends Credenciales {
  username: string;
}

export interface UsuarioSesion {
  id?: number;
  email: string;
  username?: string;
  rol?: string;
  perfil?: string | null;
}

export interface Sesion {
  ok: true;
  usuario: UsuarioSesion;
}

interface RespuestaAuthApi {
  access_token: string;
  token_type: string;
  usuario: {
    id: number;
    nombre_usuario: string;
    correo: string;
    rol: string;
    perfil: string | null;
  };
}

const SESSION_KEY = "bmp-session";

function guardarSesion(usuario: UsuarioSesion) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(usuario));
  } catch {
    // silencioso
  }
}

export function limpiarSesion() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // silencioso
  }
  limpiarToken();
}

export function obtenerUsuarioActual(): UsuarioSesion | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UsuarioSesion;
  } catch {
    return null;
  }
}

function mapearUsuario(u: RespuestaAuthApi["usuario"]): UsuarioSesion {
  return {
    id: u.id,
    email: u.correo,
    username: u.nombre_usuario,
    rol: u.rol,
    perfil: u.perfil,
  };
}

export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  const respuesta = await solicitudApi<RespuestaAuthApi>("/auth/inicio-sesion", {
    method: "POST",
    body: JSON.stringify({ correo: datos.email, contrasena: datos.password }),
  });
  guardarToken(respuesta.access_token);
  const usuario = mapearUsuario(respuesta.usuario);
  guardarSesion(usuario);
  return { ok: true, usuario };
}

export async function registrarUsuario(datos: DatosRegistro): Promise<Sesion> {
  const respuesta = await solicitudApi<RespuestaAuthApi>("/auth/registro", {
    method: "POST",
    body: JSON.stringify({
      nombre_usuario: datos.username,
      correo: datos.email,
      contrasena: datos.password,
    }),
  });
  guardarToken(respuesta.access_token);
  const usuario = mapearUsuario(respuesta.usuario);
  guardarSesion(usuario);
  return { ok: true, usuario };
}

export async function obtenerMiPerfil(): Promise<UsuarioSesion> {
  const u = await solicitudApi<RespuestaAuthApi["usuario"]>("/auth/yo");
  const usuario = mapearUsuario(u);
  guardarSesion(usuario);
  return usuario;
}

export function esAdministrador(usuario: UsuarioSesion | null): boolean {
  return usuario?.rol === "administrador";
}
