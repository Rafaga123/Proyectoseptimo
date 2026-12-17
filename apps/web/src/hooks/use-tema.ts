import { create } from 'zustand'

export type Tema = 'dark' | 'light'

const STORAGE_KEY = 'bmp-theme'

function leerTemaInicial(): Tema {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY)
    if (guardado === 'dark' || guardado === 'light') return guardado
  } catch {
    // localStorage puede no estar disponible
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches) {
    return 'light'
  }
  return 'dark'
}

function guardarTema(tema: Tema) {
  try {
    localStorage.setItem(STORAGE_KEY, tema)
  } catch {
    // silencioso
  }
}

interface TemaState {
  tema: Tema
  setTema: (tema: Tema) => void
  alternarTema: () => void
}

export const useTema = create<TemaState>((set) => ({
  tema: leerTemaInicial(),
  setTema: (tema) => {
    guardarTema(tema)
    set({ tema })
  },
  alternarTema: () =>
    set((state) => {
      const siguiente: Tema = state.tema === 'dark' ? 'light' : 'dark'
      guardarTema(siguiente)
      return { tema: siguiente }
    }),
}))
