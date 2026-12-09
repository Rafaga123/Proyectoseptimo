import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  DetallesDiseno,
  DetallesGamer,
  DetallesProductividad,
  NivelExperiencia,
  PerfilUsuario,
  RangoPresupuesto,
  TipoPerfil,
} from '../services/profile'

export type PasoOnboarding = 1 | 2 | 3

const ESTADO_INICIAL: PerfilUsuario = {
  perfil: null,
  gamer: {
    resolucion: '1440p',
    tasaRefresco: '144hz',
    tipoJuegos: 'mixto',
    prioridad: 'equilibrio',
  },
  diseno: {
    software: ['Blender', 'Premiere Pro'],
    tipoTrabajo: '3d-render',
    prioridad: 'gpu',
  },
  productividad: {
    usoPrincipal: 'programacion',
    prioridad: 'velocidad',
    formatoEquipo: 'torre-estandar',
  },
  presupuesto: 'medio',
  experiencia: 'principiante',
}

interface OnboardingStore {
  pasoActual: PasoOnboarding
  datos: PerfilUsuario
  setPaso: (paso: PasoOnboarding) => void
  seleccionarPerfil: (perfil: TipoPerfil) => void
  actualizarGamer: (parcial: Partial<DetallesGamer>) => void
  actualizarDiseno: (parcial: Partial<DetallesDiseno>) => void
  toggleSoftwareDiseno: (nombre: string) => void
  actualizarProductividad: (parcial: Partial<DetallesProductividad>) => void
  setPresupuesto: (presupuesto: RangoPresupuesto) => void
  setExperiencia: (experiencia: NivelExperiencia) => void
  marcarOmitido: () => void
  reiniciar: () => void
}

export const useProfileStore = create<OnboardingStore>()(
  persist(
    (set) => ({
      pasoActual: 1,
      datos: ESTADO_INICIAL,

      setPaso: (pasoActual) => set({ pasoActual }),

      seleccionarPerfil: (perfil) =>
        set((state) => ({
          datos: { ...state.datos, perfil, omitido: false },
        })),

      actualizarGamer: (parcial) =>
        set((state) => ({
          datos: {
            ...state.datos,
            gamer: { ...state.datos.gamer, ...parcial },
          },
        })),

      actualizarDiseno: (parcial) =>
        set((state) => ({
          datos: {
            ...state.datos,
            diseno: { ...state.datos.diseno, ...parcial },
          },
        })),

      toggleSoftwareDiseno: (nombre) =>
        set((state) => {
          const actual = state.datos.diseno.software
          const existe = actual.includes(nombre)
          const siguiente = existe ? actual.filter((s) => s !== nombre) : [...actual, nombre]
          return {
            datos: {
              ...state.datos,
              diseno: { ...state.datos.diseno, software: siguiente },
            },
          }
        }),

      actualizarProductividad: (parcial) =>
        set((state) => ({
          datos: {
            ...state.datos,
            productividad: { ...state.datos.productividad, ...parcial },
          },
        })),

      setPresupuesto: (presupuesto) =>
        set((state) => ({
          datos: { ...state.datos, presupuesto },
        })),

      setExperiencia: (experiencia) =>
        set((state) => ({
          datos: { ...state.datos, experiencia },
        })),

      marcarOmitido: () =>
        set((state) => ({
          datos: { ...state.datos, omitido: true },
        })),

      reiniciar: () => set({ pasoActual: 1, datos: ESTADO_INICIAL }),
    }),
    {
      name: 'bmp-onboarding-draft',
    },
  ),
)
