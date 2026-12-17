import type { PasoOnboarding } from '../../store/profile'

const PASOS: { num: PasoOnboarding; titulo: string }[] = [
  { num: 1, titulo: 'Perfil de uso' },
  { num: 2, titulo: 'Detalles' },
  { num: 3, titulo: 'Presupuesto y resumen' },
]

interface ProgresoProps {
  pasoActual: PasoOnboarding
  tienePerfil: boolean
  onIrPaso: (paso: PasoOnboarding) => void
}

export default function Progreso({ pasoActual, tienePerfil, onIrPaso }: ProgresoProps) {
  return (
    <div className="onb-progress-wrap">
      <div className="onb-progress-meta">
        <span>Paso {pasoActual} de 3</span>
        <span>Configuración inicial de tu perfil</span>
      </div>

      <ol className="onb-steps" aria-label="Pasos del perfil de uso">
        {PASOS.map((p) => {
          const activo = p.num === pasoActual
          const completado = p.num < pasoActual
          const clickeable = p.num === 1 || (tienePerfil && p.num <= pasoActual)

          return (
            <li
              key={p.num}
              className={`onb-step ${activo ? 'activo' : ''} ${completado ? 'completado' : ''}`}
              aria-current={activo ? 'step' : undefined}
            >
              <button
                type="button"
                className="onb-step-btn"
                disabled={!clickeable}
                onClick={() => clickeable && onIrPaso(p.num)}
              >
                <span className="onb-step-num" aria-hidden="true">
                  {completado ? '✓' : p.num}
                </span>
                <span className="onb-step-label">{p.titulo}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
