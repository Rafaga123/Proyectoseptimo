import { type BuildState, type CategoryId, evaluateBuild } from '../../data/ModelsCatalog'

interface InspectorPanelProps {
  build: BuildState
  onRemoveItem: (category: CategoryId) => void
}

const LABELS: Record<CategoryId, string> = {
  cpu: 'Procesador',
  motherboard: 'Placa Base',
  gpu: 'Tarjeta Gráfica',
  ram: 'Memoria RAM',
  storage: 'Almacenamiento',
  cooler: 'Refrigeración',
  psu: 'Fuente (PSU)',
  case: 'Gabinete',
}

export default function InspectorPanel({ build, onRemoveItem }: InspectorPanelProps) {
  const analysis = evaluateBuild(build)
  const equippedCount = Object.values(build).filter(Boolean).length

  return (
    <aside className="w-80 xl:w-96 h-full bg-zinc-900/95 backdrop-blur-xl border-l border-zinc-800/70 flex flex-col overflow-y-auto z-30">
      {/* Resumen superior */}
      <div className="p-5 border-b border-zinc-800/70 sticky top-0 bg-zinc-900/95 backdrop-blur-md z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Propiedades del Equipo</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
            {equippedCount}/8 piezas
          </span>
        </div>

        {/* Estado de aptitud */}
        <div
          className={`mt-3 p-2.5 rounded-lg border text-xs font-medium ${
            analysis.isReadyToBoot
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
          }`}
        >
          {analysis.isReadyToBoot
            ? `Apta para encender • Ideal para ${analysis.primaryProfile.name}`
            : 'Configuración incompleta o con alertas'}
        </div>
      </div>

      <div className="p-5 space-y-6 flex-1">
        {/* Métricas globales */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg p-2.5">
            <p className="text-[11px] text-zinc-400">Consumo</p>
            <p className="text-sm font-bold text-blue-400 mt-0.5">{analysis.estimatedWatts} W</p>
          </div>
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg p-2.5">
            <p className="text-[11px] text-zinc-400">RAM Total</p>
            <p className="text-sm font-bold text-zinc-100 mt-0.5">{build.ram?.specs.ramGb ?? 0} GB</p>
          </div>
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg p-2.5">
            <p className="text-[11px] text-zinc-400">Núcleos</p>
            <p className="text-sm font-bold text-zinc-100 mt-0.5">{build.cpu?.specs.cores ?? 0}</p>
          </div>
        </div>

        {/* Barras de perfil de uso */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
            Rendimiento por Perfil
          </h3>
          <div className="space-y-2.5">
            {analysis.profiles.map((p) => (
              <div key={p.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-zinc-300">{p.name}</span>
                  <span className="font-semibold text-zinc-200">{p.score}%</span>
                </div>
                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-all duration-300"
                    style={{ width: `${p.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alertas de compatibilidad */}
        {analysis.issues.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
              Diagnóstico y Compatibilidad
            </h3>
            <div className="space-y-2">
              {analysis.issues.map((issue, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg text-xs border ${
                    issue.level === 'error'
                      ? 'bg-red-500/10 border-red-500/30 text-red-300'
                      : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300'
                  }`}
                >
                  {issue.text}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Lista de componentes equipados */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
            Componentes Actuales
          </h3>
          <div className="space-y-2">
            {(Object.keys(LABELS) as CategoryId[]).map((cat) => {
              const item = build[cat]
              return (
                <div
                  key={cat}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-950/70 border border-zinc-800/80 text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-[11px] text-zinc-500">{LABELS[cat]}</p>
                    <p className="text-zinc-200 font-medium truncate">
                      {item ? item.name : 'Sin seleccionar'}
                    </p>
                  </div>
                  {item && (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-emerald-400 font-semibold">${item.price}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(cat)}
                        className="text-zinc-500 hover:text-red-400 px-1 cursor-pointer"
                        title="Quitar componente"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </aside>
  )
}