import { useState } from 'react'
import { cssVars } from '../shared/css-vars'

interface Metrica {
  n: string
  v: string
  p: number
}
interface Perfil {
  id: string
  nombre: string
  titulo: string
  texto: string
  enfoque: string
  metricas: Metrica[]
}

const PERFILES: Perfil[] = [
  {
    id: 'gamer',
    nombre: 'Gamer',
    titulo: 'Para jugar a la resolución que quieres',
    texto:
      'Elige 1080p, 1440p o 4K, tasa de refresco y tipo de juegos para comprobar si tu procesador y tarjeta gráfica sostienen el rendimiento sin cuellos de botella.',
    enfoque: 'Prioriza FPS estimados, resolución objetivo y balance CPU/GPU.',
    metricas: [
      { n: 'Resolución objetivo', v: '1440p · 144 Hz', p: 75 },
      { n: 'FPS estimados', v: '110 FPS', p: 70 },
      { n: 'Equilibrio entre CPU y GPU', v: 'Bueno', p: 88 },
    ],
  },
  {
    id: 'diseno',
    nombre: 'Diseño y renderizado',
    titulo: 'Para trabajar con software creativo',
    texto:
      'Indica tus herramientas (Blender, Premiere, AutoCAD, DaVinci) para medir memoria de video, capacidad de RAM y tiempos de exportación esperados.',
    enfoque: 'Prioriza VRAM, núcleos de procesamiento y compatibilidad con tu flujo creativo.',
    metricas: [
      { n: 'Tiempo de exportación', v: 'Medio', p: 60 },
      { n: 'Uso de VRAM', v: '8 de 12 GB', p: 66 },
      { n: 'Compatibilidad con software', v: 'Blender, Premiere, AutoCAD', p: 100 },
    ],
  },
  {
    id: 'productividad',
    nombre: 'Productividad',
    titulo: 'Para el día a día sin pagar de más',
    texto:
      'Pensado para programación, ofimática, análisis de datos o multitarea intensa, priorizando estabilidad, bajo ruido y ajuste al presupuesto.',
    enfoque: 'Prioriza fluidez multitarea, eficiencia térmica y aprovechamiento del presupuesto.',
    metricas: [
      { n: 'Multitarea', v: 'Fluida', p: 82 },
      { n: 'Ofimática y compilación', v: 'Cómoda', p: 92 },
      { n: 'Uso del presupuesto', v: 'Ajustado', p: 68 },
    ],
  },
]

const DEFINICION_PASOS = [
  {
    paso: 'Paso 1',
    titulo: 'Eliges tu rol de uso',
    detalle: 'Gamer, Diseño y renderizado o Productividad.',
  },
  {
    paso: 'Paso 2',
    titulo: 'Respondes preguntas específicas',
    detalle: 'Resolución y juegos, software creativo o tipo de carga diaria.',
  },
  {
    paso: 'Paso 3',
    titulo: 'Indicas presupuesto y experiencia',
    detalle: 'Calibramos el reporte técnico y las alertas del simulador.',
  },
]

export default function Profiles() {
  const [activo, setActivo] = useState('gamer')
  const perfil = PERFILES.find((p) => p.id === activo) ?? PERFILES[0]

  return (
    <section className="panel-section" aria-labelledby="perfiles-title">
      <header className="panel-head">
        <span className="panel-eyebrow">04 · Roles y perfiles</span>
        <h2 id="perfiles-title">Cómo se define tu perfil y qué cambia en el reporte</h2>
        <p className="panel-lead">
          Justo después de crear tu cuenta pasas por un cuestionario de tres pasos. Según el rol
          que elijas, Build My PC pondera distintas métricas al evaluar tus componentes.
        </p>
      </header>

      <div className="roles-steps" aria-label="Cómo se define el perfil de usuario">
        {DEFINICION_PASOS.map((item) => (
          <div key={item.paso} className="role-step">
            <span className="role-step-tag">{item.paso}</span>
            <h3>{item.titulo}</h3>
            <p>{item.detalle}</p>
          </div>
        ))}
      </div>

      <div className="tabs" role="tablist" aria-label="Perfiles de uso">
        {PERFILES.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            id={`tab-perfil-${p.id}`}
            aria-selected={p.id === activo}
            aria-controls="panel-perfil"
            className="tab"
            onClick={() => setActivo(p.id)}
          >
            {p.nombre}
          </button>
        ))}
      </div>

      <div
        className="tab-panel"
        id="panel-perfil"
        role="tabpanel"
        aria-labelledby={`tab-perfil-${perfil.id}`}
      >
        <div className="panel-copy">
          <h3>{perfil.titulo}</h3>
          <p>{perfil.texto}</p>
          <p className="panel-focus">{perfil.enfoque}</p>
        </div>

        <div className="report" key={perfil.id}>
          {perfil.metricas.map((m) => (
            <div key={m.n} className="metric">
              <div className="metric-top">
                <span>{m.n}</span>
                <span>{m.v}</span>
              </div>
              <div className="bar">
                <i style={cssVars({ '--w': `${m.p}%` })} />
              </div>
            </div>
          ))}
          <p className="report-note">Valores ilustrativos del reporte según el perfil seleccionado.</p>
        </div>
      </div>
    </section>
  )
}
