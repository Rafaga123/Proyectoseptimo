// SIMULADO: todavía no hay backend conectado para guardar el perfil de uso.
// Cuando la API de Python (FastAPI) esté lista, reemplaza el cuerpo de
// guardarPerfilUsuario por una llamada real:
//   POST /api/profile  (o PUT /api/profile)

export type TipoPerfil = 'gamer' | 'diseno' | 'productividad'
export type NivelExperiencia = 'principiante' | 'intermedio' | 'avanzado'
export type RangoPresupuesto = 'economico' | 'medio' | 'alto' | 'sin-limite'

export interface DetallesGamer {
  resolucion: '1080p' | '1440p' | '4k'
  tasaRefresco: '60hz' | '144hz' | '240hz'
  tipoJuegos: 'competitivos' | 'aaa' | 'mixto'
  prioridad: 'fps' | 'calidad' | 'equilibrio'
}

export interface DetallesDiseno {
  software: string[]
  tipoTrabajo: '3d-render' | 'edicion-video' | 'cad-arquitectura' | 'diseno-grafico'
  prioridad: 'gpu' | 'cpu' | 'ram'
}

export interface DetallesProductividad {
  usoPrincipal: 'ofimatica' | 'programacion' | 'analisis-datos' | 'multitarea'
  prioridad: 'silencio-consumo' | 'velocidad' | 'ahorro'
  formatoEquipo: 'compacto' | 'torre-estandar'
}

export interface PerfilUsuario {
  perfil: TipoPerfil | null
  gamer: DetallesGamer
  diseno: DetallesDiseno
  productividad: DetallesProductividad
  presupuesto: RangoPresupuesto
  experiencia: NivelExperiencia
  omitido?: boolean
  actualizadoEn?: string
}

export interface RespuestaPerfil {
  ok: true
  perfil: PerfilUsuario
}

const PROFILE_KEY = 'bmp-profile'
const esperar = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export async function guardarPerfilUsuario(datos: PerfilUsuario): Promise<RespuestaPerfil> {
  await esperar(550)
  const perfilFinal: PerfilUsuario = {
    ...datos,
    actualizadoEn: new Date().toISOString(),
  }
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(perfilFinal))
  } catch {
    // silencioso
  }
  return { ok: true, perfil: perfilFinal }
}

export function leerPerfilGuardado(): PerfilUsuario | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PerfilUsuario
  } catch {
    return null
  }
}
