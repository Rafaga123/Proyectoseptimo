import type {
  NivelExperiencia,
  PerfilUsuario,
  RangoPresupuesto,
  TipoPerfil,
} from '../../services/profile'
import type { PasoOnboarding } from '../../store/profile'

const PRESUPUESTOS: { id: RangoPresupuesto; nombre: string; detalle: string }[] = [
  { id: 'economico', nombre: 'Económico', detalle: 'Hasta $700' },
  { id: 'medio', nombre: 'Gama media', detalle: '$700 – $1,300' },
  { id: 'alto', nombre: 'Gama alta', detalle: '$1,300 – $2,200' },
  { id: 'sin-limite', nombre: 'Sin límite fijo', detalle: '+$2,200' },
]

const EXPERIENCIAS: { id: NivelExperiencia; nombre: string; detalle: string }[] = [
  { id: 'principiante', nombre: 'Primera vez', detalle: 'Quiero guía clara' },
  { id: 'intermedio', nombre: 'Algo de experiencia', detalle: 'Conozco lo básico' },
  { id: 'avanzado', nombre: 'Avanzado', detalle: 'Ya he armado equipos' },
]

const NOMBRES_PERFIL: Record<TipoPerfil, string> = {
  gamer: 'Gamer',
  diseno: 'Diseño y renderizado',
  productividad: 'Productividad',
}

const TEXTOS_GAMER = {
  resolucion: { '1080p': '1080p Full HD', '1440p': '1440p QHD', '4k': '4K UHD' },
  tasaRefresco: { '60hz': '60–75 Hz', '144hz': '144–165 Hz', '240hz': '240 Hz+' },
  tipoJuegos: {
    competitivos: 'Competitivos / eSports',
    aaa: 'AAA / Mundo abierto',
    mixto: 'Mixto',
  },
  prioridad: { fps: 'Máximos FPS', calidad: 'Calidad gráfica', equilibrio: 'Equilibrio' },
} as const

const TEXTOS_DISENO = {
  tipoTrabajo: {
    '3d-render': 'Modelado y render 3D',
    'edicion-video': 'Edición de video / color',
    'cad-arquitectura': 'CAD y arquitectura',
    'diseno-grafico': 'Diseño gráfico / 2D',
  },
  prioridad: { gpu: 'GPU y VRAM', cpu: 'Núcleos de CPU', ram: 'Capacidad de RAM' },
} as const

const TEXTOS_PROD = {
  usoPrincipal: {
    ofimatica: 'Ofimática y navegación',
    programacion: 'Programación y desarrollo',
    'analisis-datos': 'Análisis de datos',
    multitarea: 'Multitarea intensiva',
  },
  prioridad: {
    velocidad: 'Respuesta rápida',
    'silencio-consumo': 'Silencio y bajo consumo',
    ahorro: 'Máximo ahorro',
  },
  formatoEquipo: { compacto: 'Compacto (Micro-ATX / ITX)', 'torre-estandar': 'Torre estándar (ATX)' },
} as const

interface PasoResumenProps {
  datos: PerfilUsuario
  onPresupuesto: (valor: RangoPresupuesto) => void
  onExperiencia: (valor: NivelExperiencia) => void
  onIrPaso: (paso: PasoOnboarding) => void
}

export default function PasoResumen({
  datos,
  onPresupuesto,
  onExperiencia,
  onIrPaso,
}: PasoResumenProps) {
  const perfil = datos.perfil ?? 'gamer'

  const detallePrincipal =
    perfil === 'gamer'
      ? `${TEXTOS_GAMER.resolucion[datos.gamer.resolucion]} · ${TEXTOS_GAMER.tasaRefresco[datos.gamer.tasaRefresco]} · ${TEXTOS_GAMER.prioridad[datos.gamer.prioridad]}`
      : perfil === 'diseno'
        ? `${TEXTOS_DISENO.tipoTrabajo[datos.diseno.tipoTrabajo]} · Prioridad ${TEXTOS_DISENO.prioridad[datos.diseno.prioridad]}`
        : `${TEXTOS_PROD.usoPrincipal[datos.productividad.usoPrincipal]} · ${TEXTOS_PROD.prioridad[datos.productividad.prioridad]}`

  const detalleSecundario =
    perfil === 'gamer'
      ? `Juegos: ${TEXTOS_GAMER.tipoJuegos[datos.gamer.tipoJuegos]}`
      : perfil === 'diseno'
        ? `Software: ${datos.diseno.software.length > 0 ? datos.diseno.software.join(', ') : 'Sin selección específica'}`
        : `Gabinete: ${TEXTOS_PROD.formatoEquipo[datos.productividad.formatoEquipo]}`

  const presupuestoActual = PRESUPUESTOS.find((p) => p.id === datos.presupuesto)
  const experienciaActual = EXPERIENCIAS.find((e) => e.id === datos.experiencia)

  return (
    <div className="onb-step-body">
      <div className="onb-head">
        <span className="onb-badge">Último paso</span>
        <h1>Presupuesto, experiencia y resumen</h1>
        <p>
          Indica el rango estimado para tu build y confirma tus preferencias antes de pasar al
          simulador 3D.
        </p>
      </div>

      <div className="onb-fields">
        <div className="onb-field">
          <div className="onb-field-head">
            <span className="onb-field-label">Rango de presupuesto estimado</span>
          </div>
          <div className="onb-pills" role="radiogroup" aria-label="Rango de presupuesto estimado">
            {PRESUPUESTOS.map((op) => (
              <button
                key={op.id}
                type="button"
                role="radio"
                aria-checked={datos.presupuesto === op.id}
                className="onb-pill"
                onClick={() => onPresupuesto(op.id)}
              >
                <span>{op.nombre}</span>
                <small>{op.detalle}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="onb-field">
          <div className="onb-field-head">
            <span className="onb-field-label">Tu experiencia armando computadoras</span>
          </div>
          <div className="onb-pills" role="radiogroup" aria-label="Nivel de experiencia">
            {EXPERIENCIAS.map((op) => (
              <button
                key={op.id}
                type="button"
                role="radio"
                aria-checked={datos.experiencia === op.id}
                className="onb-pill"
                onClick={() => onExperiencia(op.id)}
              >
                <span>{op.nombre}</span>
                <small>{op.detalle}</small>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="onb-summary" aria-label="Resumen de tu configuración">
        <div className="onb-summary-head">
          <strong>Resumen de tu perfil</strong>
          <span>Se guardará para calibrar tu reporte</span>
        </div>

        <div className="onb-summary-list">
          <div className="onb-summary-item">
            <div>
              <small>Perfil de uso</small>
              <strong>{NOMBRES_PERFIL[perfil]}</strong>
            </div>
            <button type="button" className="onb-edit-link" onClick={() => onIrPaso(1)}>
              Cambiar
            </button>
          </div>

          <div className="onb-summary-item">
            <div>
              <small>Preferencias del perfil</small>
              <strong>{detallePrincipal}</strong>
              <span className="onb-summary-sub">{detalleSecundario}</span>
            </div>
            <button type="button" className="onb-edit-link" onClick={() => onIrPaso(2)}>
              Editar
            </button>
          </div>

          <div className="onb-summary-item">
            <div>
              <small>Presupuesto y experiencia</small>
              <strong>
                {presupuestoActual?.nombre} ({presupuestoActual?.detalle}) · {experienciaActual?.nombre}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
