import { useState } from 'react'
import type { ComponentType, KeyboardEvent } from 'react'
import Navbar from '../components/landing/navbar'
import Footer from '../components/landing/footer'
import SeccionParaQueSirve from '../components/info/seccion-para-que-sirve'
import SeccionComoFunciona from '../components/info/seccion-como-funciona'
import SeccionQueRevisa from '../components/info/seccion-que-revisa'
import Profiles from '../components/landing/profiles'
import SeccionFaq from '../components/info/seccion-faq'
import { useTema } from '../hooks/use-tema'

type IdSeccion = 'para-que-sirve' | 'como-funciona' | 'que-revisa' | 'perfiles' | 'faq'

interface Seccion {
  id: IdSeccion
  etiqueta: string
  descripcion: string
  Componente: ComponentType
}

const SECCIONES: Seccion[] = [
  {
    id: 'para-que-sirve',
    etiqueta: 'Para qué sirve',
    descripcion: 'El problema que resuelve y qué puedes esperar.',
    Componente: SeccionParaQueSirve,
  },
  {
    id: 'como-funciona',
    etiqueta: 'Cómo funciona',
    descripcion: 'Las tres fases, desde el registro al reporte.',
    Componente: SeccionComoFunciona,
  },
  {
    id: 'que-revisa',
    etiqueta: 'Qué revisa',
    descripcion: 'Compatibilidad, consumo, cuellos de botella y 3D.',
    Componente: SeccionQueRevisa,
  },
  {
    id: 'perfiles',
    etiqueta: 'Roles y perfiles',
    descripcion: 'Gamer, diseño y productividad: qué cambia.',
    Componente: Profiles,
  },
  {
    id: 'faq',
    etiqueta: 'Preguntas frecuentes',
    descripcion: 'Respuestas rápidas antes de empezar.',
    Componente: SeccionFaq,
  },
]

export default function Info() {
  const tema = useTema((s) => s.tema)
  const [activa, setActiva] = useState<IdSeccion>('para-que-sirve')
  const seccion = SECCIONES.find((s) => s.id === activa) ?? SECCIONES[0]
  const Componente = seccion.Componente

  function navegarConTeclado(evento: KeyboardEvent<HTMLButtonElement>, indice: number) {
    if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(evento.key)) return
    evento.preventDefault()
    const delta = evento.key === 'ArrowDown' || evento.key === 'ArrowRight' ? 1 : -1
    const siguiente = SECCIONES[(indice + delta + SECCIONES.length) % SECCIONES.length]
    setActiva(siguiente.id)
    document.getElementById(`tab-${siguiente.id}`)?.focus()
  }

  return (
    <div className="bmp" data-theme={tema}>
      <Navbar />

      <main>
        <section className="info-hero">
          <div className="bmp-wrap info-hero-inner">
            <span className="section-eyebrow">Especificaciones de la plataforma</span>
            <h1>Todo lo que necesitas saber, explicado por partes</h1>
            <p className="info-hero-lead">
              Elige un apartado del índice y revisa la información sin perderte en una página
              interminable. Cada tema explica qué hace el sistema y por qué importa al armar tu PC.
            </p>
          </div>
        </section>

        <section className="info-shell">
          <div className="bmp-wrap info-layout">
            <aside className="info-sidebar">
              <span className="info-sidebar-label">Contenido</span>
              <nav className="info-nav" role="tablist" aria-label="Apartados de información">
                {SECCIONES.map((item, indice) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`tab-${item.id}`}
                    aria-selected={item.id === activa}
                    aria-controls="panel-info"
                    className={item.id === activa ? 'activo' : ''}
                    onClick={() => setActiva(item.id)}
                    onKeyDown={(evento) => navegarConTeclado(evento, indice)}
                  >
                    <span className="info-nav-num" aria-hidden="true">
                      {String(indice + 1).padStart(2, '0')}
                    </span>
                    <span className="info-nav-text">
                      <strong>{item.etiqueta}</strong>
                      <small>{item.descripcion}</small>
                    </span>
                  </button>
                ))}
              </nav>
            </aside>

            <div
              className="info-panel"
              id="panel-info"
              role="tabpanel"
              aria-labelledby={`tab-${activa}`}
              tabIndex={0}
              key={activa}
            >
              <Componente />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
