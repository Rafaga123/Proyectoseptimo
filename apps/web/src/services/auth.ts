// SIMULADO: todavía no hay backend conectado.
// Cuando la API de Python (FastAPI) esté lista, reemplaza el cuerpo de estas
// funciones por un fetch real. Endpoints sugeridos:
//   POST /api/auth/login     { email, password }
//   POST /api/auth/register  { username, email, password }
// Si el servidor responde con error, lanza una excepción: los formularios
// ya muestran un mensaje cuando eso ocurre.

export interface Credenciales {
  email: string
  password: string
}

export interface DatosRegistro extends Credenciales {
  username: string
}

export interface UsuarioSesion {
  email: string
  username?: string
}

export interface Sesion {
  ok: true
  usuario: UsuarioSesion
}

const SESSION_KEY = 'bmp-session'
const esperar = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function guardarSesion(usuario: UsuarioSesion) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(usuario))
  } catch {
    // silencioso
  }
}

export function obtenerUsuarioActual(): UsuarioSesion | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as UsuarioSesion
  } catch {
    return null
  }
}

export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  await esperar(700)
  const usuario: UsuarioSesion = { email: datos.email }
  guardarSesion(usuario)
  return { ok: true, usuario }
}

export async function registrarUsuario(datos: DatosRegistro): Promise<Sesion> {
  await esperar(700)
  const usuario: UsuarioSesion = { email: datos.email, username: datos.username }
  guardarSesion(usuario)
  return { ok: true, usuario }
}
