// apps/web/src/pages/builder.tsx
import { useMemo, useState } from 'react'
import Simulador, { type SimulatorVisualProps } from '../scene/simulator'
import Aside from '../components/Builder/asidebuild'
import InspectorPanel from '../components/Builder/InspectorPanel'
import ChatWidget from '../components/Builder/ChatWidget'
import {
  type BuildState,
  type CategoryId,
  INITIAL_BUILD,
  type PcComponent,
  buildToSimulatorModels,
} from '../data/ModelsCatalog.tsx'

export default function Builder() {
  const [build, setBuild] = useState<BuildState>(INITIAL_BUILD)
  const [isAsideOpen, setIsAsideOpen] = useState(false)
  const [componenteActivo, setComponenteActivo] = useState<PcComponent | null>(null)

  const handleSelectItem = (item: PcComponent) => {
    setBuild((prev) => ({ ...prev, [item.category]: item }))
    setComponenteActivo(item)
  }

  const handleRemoveItem = (category: CategoryId) => {
    setBuild((prev) => ({ ...prev, [category]: null }))
    setComponenteActivo((actual) => (actual?.category === category ? null : actual))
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

  return (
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
      <ChatWidget build={build} componenteActivo={componenteActivo} catalogoAbierto={isAsideOpen} />
    </div>
  )
}