// apps/web/src/pages/builder.tsx

// Imports  Generales
import { useMemo, useState } from 'react'

// Imports de funciones propias 
import Simulador, { type SimulatorVisualProps } from '../scene/simulator'
import Aside from '../components/Builder/asidebuild'
import InspectorPanel from '../components/Builder/InspectorPanel'
import { type BuildState, type CategoryId, INITIAL_BUILD, type PcComponent, buildToSimulatorModels, } from '../data/ModelsCatalog.tsx'


export default function Builder() {
  const [build, setBuild] = useState<BuildState>(INITIAL_BUILD)
  const [isAsideOpen, setIsAsideOpen] = useState(false)

  const handleSelectItem = (item: PcComponent) => {
    setBuild((prev) => ({ ...prev, [item.category]: item }))
  }

  const handleRemoveItem = (category: CategoryId) => {
    setBuild((prev) => ({ ...prev, [category]: null }))
  }

  const visualProps: SimulatorVisualProps = useMemo(
    () => ({
      hasCpu: Boolean(build.cpu),
      hasMotherboard: Boolean(build.motherboard),
      gpuTier: build.gpu?.visual?.gpuTier ?? 'none',
      ramSticks: build.ram?.visual?.ramSticks ?? 0,
      coolerType: build.cooler?.visual?.coolerType ?? 'none',
      hasStorage: Boolean(build.storage),
      hasPsu: Boolean(build.psu),
      models: buildToSimulatorModels(build),
    }),
    [build]
  )

  // Frontend mostrado
  return (
    // fondo negro
    <div className="flex w-full h-screen bg-zinc-950 overflow-hidden text-white">


      <Aside
        isOpen={isAsideOpen}
        onToggle={() => setIsAsideOpen((prev) => !prev)}
        build={build}
        onSelectItem={handleSelectItem}
      />


      <main className="flex-1 relative">
        <Simulador visualProps={visualProps} isAsideOpen={isAsideOpen} />
      </main>

      
      <InspectorPanel build={build} onRemoveItem={handleRemoveItem} />
    </div>
  )
}