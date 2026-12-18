// apps/web/src/scene/types.ts

/**
 * Creación de tipos dentor del simulador
 * Usado para guardar los modelos 3d y las propiedades
 */

export type PartModelUrl = string

export interface SimulatorModels {
  case?: PartModelUrl
  motherboard?: PartModelUrl
  cpu?: PartModelUrl
  cpuBox?: PartModelUrl // Caja comercial del CPU para identificarlo al lado del case
  gpu?: PartModelUrl
  ram?: PartModelUrl
  cooler?: PartModelUrl
  psu?: PartModelUrl
  storage?: PartModelUrl
}

export interface SimulatorVisualProps {
  hasCpu?: boolean
  hasMotherboard?: boolean
  gpuTier?: 'none' | 'compact' | 'dual' | 'triple'
  gpuLengthMm?: number
  ramSticks?: 0 | 1 | 2 | 4
  coolerType?: 'none' | 'stock' | 'air' | 'aio'
  hasStorage?: boolean
  hasPsu?: boolean
  psuWattage?: number
  rgbColor?: string
  caseColor?: string
  models?: SimulatorModels
}