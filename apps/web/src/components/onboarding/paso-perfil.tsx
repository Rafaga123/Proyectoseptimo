import type { TipoPerfil } from '../../services/profile'

interface OpcionPerfil {
  id: TipoPerfil
  etiqueta: string
  titulo: string
  descripcion: string
  ejemplos: string
  enfoque: string
}

const PERFILES: OpcionPerfil[] = [
  {
    id: 'gamer',
    etiqueta: 'Entretenimiento',
    titulo: 'Gamer',
    descripcion:
      'Para jugar en 1080p, 1440p o 4K con estabilidad de cuadros y equilibrio entre procesador y tarjeta gráfica.',
    ejemplos: 'Títulos competitivos, AAA, streaming ligero',
    enfoque: 'Prioriza GPU, FPS y balance térmico',
  },
  {
    id: 'diseno',
    etiqueta: 'Creación y 3D',
    titulo: 'Diseño y renderizado',
    descripcion:
      'Para modelado 3D, edición de video, arquitectura o software creativo que exige memoria de video y capacidad de cómputo.',
    ejemplos: 'Blender, Premiere Pro, AutoCAD, DaVinci',
    enfoque: 'Prioriza VRAM, núcleos de CPU y RAM',
  },
  {
    id: 'productividad',
    etiqueta: 'Trabajo diario',
    titulo: 'Productividad',
    descripcion:
      'Para programación, ofimática avanzada, análisis de datos o multitarea diaria optimizando el costo y el consumo.',
    ejemplos: 'Desarrollo web, hojas de cálculo, múltiples pestañas',
    enfoque: 'Prioriza fluidez, silencio y presupuesto',
  },
]

interface PasoPerfilProps {
  seleccionado: TipoPerfil | null
  error: string
  onSeleccionar: (perfil: TipoPerfil) => void
}

export default function PasoPerfil({ seleccionado, error, onSeleccionar }: PasoPerfilProps) {
  return (
    <div className="onb-step-body">
      <div className="onb-head">
        <h1>¿Para qué usarás principalmente tu PC?</h1>
        <p>
          Esta elección define qué métricas tendrán más peso en las validaciones y recomendaciones
          del simulador 3D.
        </p>
      </div>

      {error && (
        <p className="auth-alert" role="alert">
          {error}
        </p>
      )}

      <div className="perfil-grid" role="radiogroup" aria-label="Tipo de perfil de uso">
        {PERFILES.map((p) => {
          const activo = seleccionado === p.id
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={activo}
              className={`perfil-card ${activo ? 'activo' : ''}`}
              onClick={() => onSeleccionar(p.id)}
            >
              <span className="perfil-card-top">
                <span className="perfil-tag">{p.etiqueta}</span>
                <span className="perfil-check" aria-hidden="true">
                  {activo ? 'Seleccionado' : ''}
                </span>
              </span>
              <span className="perfil-title">{p.titulo}</span>
              <span className="perfil-desc">{p.descripcion}</span>
              <span className="perfil-meta">
                <span>{p.ejemplos}</span>
                <strong>{p.enfoque}</strong>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
