// apps/web/src/data/modelsCatalog.ts
import type { PartModelInput, SimulatorModels } from '../scene/simulator'

export type CategoryId = 'cpu' | 'gpu' | 'motherboard' | 'ram' | 'storage' | 'psu' | 'cooler' | 'case'

export interface PcComponent {
  id: string
  category: CategoryId
  name: string
  brand: string
  price: number
  /** Acepta una ruta simple '/models/...' o { url, fitSize, autoGround, position, rotation, scale } */
  glbUrl?: PartModelInput
  specs: {
    socket?: string
    memoryType?: 'DDR4' | 'DDR5'
    formFactor?: 'ATX' | 'mATX' | 'ITX'
    tdpWatts?: number
    wattage?: number
    cores?: number
    threads?: number
    boostGhz?: number
    vramGb?: number
    ramGb?: number
    ramSticks?: 1 | 2 | 4
    storageGb?: number
    lengthMm?: number
    maxGpuLengthMm?: number
    hasIntegratedGraphics?: boolean
    gamingScore?: number
    workstationScore?: number
  }
  visual?: {
    gpuTier?: 'none' | 'compact' | 'dual' | 'triple'
    ramSticks?: 0 | 1 | 2 | 4
    coolerType?: 'none' | 'stock' | 'air' | 'aio'
  }
}

export type BuildState = Record<CategoryId, PcComponent | null>

export const INITIAL_BUILD: BuildState = {
  cpu: null,
  gpu: null,
  motherboard: null,
  ram: null,
  storage: null,
  psu: null,
  cooler: null,
  case: null,
}

export const CATALOG_ITEMS: PcComponent[] = [
  // =========================================================================
  // CPUs (/models/cpus/)
  // =========================================================================
  {
    id: 'cpu-r3-4100',
    category: 'cpu',
    name: 'Ryzen 3 4100',
    brand: 'AMD',
    price: 95,
    glbUrl: { url: '/models/cpus/procesador_amd-ryzen3.glb', fitSize: 0.22 },
    specs: { socket: 'AM4', memoryType: 'DDR4', tdpWatts: 65, cores: 4, threads: 8, boostGhz: 4.0, hasIntegratedGraphics: false, gamingScore: 54, workstationScore: 48 },
  },
  {
    id: 'cpu-r5-7600',
    category: 'cpu',
    name: 'Ryzen 5 7600',
    brand: 'AMD',
    price: 199,
    glbUrl: { url: '/models/cpus/procesador_amd-ryzen5.glb', fitSize: 0.22 },
    specs: { socket: 'AM5', memoryType: 'DDR5', tdpWatts: 65, cores: 6, threads: 12, boostGhz: 5.1, hasIntegratedGraphics: true, gamingScore: 78, workstationScore: 68 },
  },
  {
    id: 'cpu-r7-7800x3d',
    category: 'cpu',
    name: 'Ryzen 7 7800X3D',
    brand: 'AMD',
    price: 369,
    glbUrl: { url: '/models/cpus/procesador_amd-ryzen7.glb', fitSize: 0.22 },
    specs: { socket: 'AM5', memoryType: 'DDR5', tdpWatts: 120, cores: 8, threads: 16, boostGhz: 5.0, hasIntegratedGraphics: true, gamingScore: 98, workstationScore: 82 },
  },
  {
    id: 'cpu-i3-14100f',
    category: 'cpu',
    name: 'Core i3-14100F',
    brand: 'Intel',
    price: 115,
    glbUrl: { url: '/models/cpus/procesador_intel-i3.glb', fitSize: 0.22 },
    specs: { socket: 'LGA1700', memoryType: 'DDR5', tdpWatts: 58, cores: 4, threads: 8, boostGhz: 4.7, hasIntegratedGraphics: false, gamingScore: 60, workstationScore: 52 },
  },
  {
    id: 'cpu-i5-14600k',
    category: 'cpu',
    name: 'Core i5-14600K',
    brand: 'Intel',
    price: 299,
    glbUrl: { url: '/models/cpus/procesador_intel-i5.glb', fitSize: 0.22 },
    specs: { socket: 'LGA1700', memoryType: 'DDR5', tdpWatts: 181, cores: 14, threads: 20, boostGhz: 5.3, hasIntegratedGraphics: true, gamingScore: 87, workstationScore: 85 },
  },
  {
    id: 'cpu-i7-14700k',
    category: 'cpu',
    name: 'Core i7-14700K',
    brand: 'Intel',
    price: 389,
    glbUrl: { url: '/models/cpus/procesador_intel-i7.glb', fitSize: 0.22 },
    specs: { socket: 'LGA1700', memoryType: 'DDR5', tdpWatts: 253, cores: 20, threads: 28, boostGhz: 5.6, hasIntegratedGraphics: true, gamingScore: 92, workstationScore: 94 },
  },
  {
    id: 'cpu-i9-14900k',
    category: 'cpu',
    name: 'Core i9-14900K',
    brand: 'Intel',
    price: 549,
    glbUrl: { url: '/models/cpus/procesador_intel-i9.glb', fitSize: 0.22 },
    specs: { socket: 'LGA1700', memoryType: 'DDR5', tdpWatts: 253, cores: 24, threads: 32, boostGhz: 6.0, hasIntegratedGraphics: true, gamingScore: 97, workstationScore: 99 },
  },
  {
    id: 'cpu-i9-10980xe',
    category: 'cpu',
    name: 'Core i9-10980XE Extreme',
    brand: 'Intel',
    price: 699,
    glbUrl: { url: '/models/cpus/procesador_intel-i9XE.glb', fitSize: 0.24 },
    specs: { socket: 'LGA2066', memoryType: 'DDR4', tdpWatts: 165, cores: 18, threads: 36, boostGhz: 4.8, hasIntegratedGraphics: false, gamingScore: 76, workstationScore: 93 },
  },
  {
    id: 'cpu-xeon-w',
    category: 'cpu',
    name: 'Xeon W-2295 Workstation',
    brand: 'Intel',
    price: 899,
    glbUrl: { url: '/models/cpus/procesador_intel-xeon.glb', fitSize: 0.24 },
    specs: { socket: 'LGA2066', memoryType: 'DDR4', tdpWatts: 165, cores: 18, threads: 36, boostGhz: 4.6, hasIntegratedGraphics: false, gamingScore: 70, workstationScore: 96 },
  },

  // =========================================================================
  // Placas Base (Pendientes de .glb -> usan fallback procedural)
  // =========================================================================
  {
    id: 'mb-b550',
    category: 'motherboard',
    name: 'B550 Tomahawk MAX',
    brand: 'MSI',
    price: 139,
    specs: { socket: 'AM4', memoryType: 'DDR4', formFactor: 'ATX' },
  },
  {
    id: 'mb-b650',
    category: 'motherboard',
    name: 'B650 AORUS Elite AX',
    brand: 'Gigabyte',
    price: 189,
    specs: { socket: 'AM5', memoryType: 'DDR5', formFactor: 'ATX' },
  },
  {
    id: 'mb-z790',
    category: 'motherboard',
    name: 'MAG Z790 Tomahawk',
    brand: 'MSI',
    price: 239,
    specs: { socket: 'LGA1700', memoryType: 'DDR5', formFactor: 'ATX' },
  },
  {
    id: 'mb-x299',
    category: 'motherboard',
    name: 'ROG Rampage VI Extreme (X299)',
    brand: 'ASUS',
    price: 349,
    specs: { socket: 'LGA2066', memoryType: 'DDR4', formFactor: 'ATX' },
  },

  // =========================================================================
  // GPUs (/models/gpus/)
  // =========================================================================
  {
    id: 'gpu-gtx1660s',
    category: 'gpu',
    name: 'GeForce GTX 1660 Super',
    brand: 'NVIDIA',
    price: 219,
    glbUrl: { url: '/models/gpus/gpu_nvidia-gtx.glb', fitSize: 0.96 },
    specs: { tdpWatts: 125, vramGb: 6, lengthMm: 229, gamingScore: 52, workstationScore: 46 },
    visual: { gpuTier: 'dual' },
  },
  {
    id: 'gpu-rtx4080s',
    category: 'gpu',
    name: 'GeForce RTX 4080 Super',
    brand: 'NVIDIA',
    price: 1099,
    glbUrl: { url: '/models/gpus/gpu_nvidia-rtx.glb', fitSize: 1.26 },
    specs: { tdpWatts: 320, vramGb: 16, lengthMm: 357, gamingScore: 96, workstationScore: 95 },
    visual: { gpuTier: 'triple' },
  },

  // =========================================================================
  // RAM (Pendientes de .glb -> usan fallback procedural)
  // =========================================================================
  {
    id: 'ram-16gb-ddr4',
    category: 'ram',
    name: '16GB (2x8GB) DDR4 3600MHz',
    brand: 'Corsair',
    price: 49,
    specs: { memoryType: 'DDR4', ramGb: 16, ramSticks: 2 },
    visual: { ramSticks: 2 },
  },
  {
    id: 'ram-16gb',
    category: 'ram',
    name: '16GB (2x8GB) DDR5 5600MHz',
    brand: 'Corsair',
    price: 65,
    specs: { memoryType: 'DDR5', ramGb: 16, ramSticks: 2 },
    visual: { ramSticks: 2 },
  },
  {
    id: 'ram-64gb',
    category: 'ram',
    name: '64GB (4x16GB) DDR5 6000MHz RGB',
    brand: 'G.Skill',
    price: 215,
    specs: { memoryType: 'DDR5', ramGb: 64, ramSticks: 4 },
    visual: { ramSticks: 4 },
  },

  // =========================================================================
  // Almacenamiento (Pendientes de .glb -> usan fallback procedural)
  // =========================================================================
  {
    id: 'ssd-1tb',
    category: 'storage',
    name: '990 PRO 1TB NVMe M.2',
    brand: 'Samsung',
    price: 99,
    specs: { storageGb: 1000 },
  },
  {
    id: 'ssd-2tb',
    category: 'storage',
    name: 'SN850X 2TB NVMe M.2',
    brand: 'WD Black',
    price: 159,
    specs: { storageGb: 2000 },
  },

  // =========================================================================
  // Cooler (Pendientes de .glb -> usan fallback procedural)
  // =========================================================================
  {
    id: 'cooler-air',
    category: 'cooler',
    name: 'AK620 Torre Doble',
    brand: 'DeepCool',
    price: 64,
    specs: { tdpWatts: 260 },
    visual: { coolerType: 'air' },
  },
  {
    id: 'cooler-aio',
    category: 'cooler',
    name: 'NZXT Kraken Elite 360 RGB',
    brand: 'NZXT',
    price: 279,
    specs: { tdpWatts: 350 },
    visual: { coolerType: 'aio' },
  },

  // =========================================================================
  // PSU (Pendientes de .glb -> usan fallback procedural)
  // =========================================================================
  {
    id: 'psu-650',
    category: 'psu',
    name: '650W 80+ Bronze',
    brand: 'EVGA',
    price: 69,
    specs: { wattage: 650 },
  },
  {
    id: 'psu-1000',
    category: 'psu',
    name: 'RM1000e 1000W 80+ Gold',
    brand: 'Corsair',
    price: 159,
    specs: { wattage: 1000 },
  },

  // =========================================================================
  // Cases (/models/cases/)
  // =========================================================================
  {
    id: 'case-std-1',
    category: 'case',
    name: 'Chassis ATX Classic Tempered',
    brand: 'AeroCool',
    price: 79,
    glbUrl: { url: '/models/cases/computer_case.glb', fitSize: 2.15, autoGround: true, position: [0, -1.04, 0] },
    specs: { formFactor: 'ATX', maxGpuLengthMm: 340 },
  },
  {
    id: 'case-std-5',
    category: 'case',
    name: 'MasterBox Airflow 5',
    brand: 'Cooler Master',
    price: 89,
    glbUrl: { url: '/models/cases/computer_case_5.glb', fitSize: 2.15, autoGround: true, position: [0, -1.04, 0] },
    specs: { formFactor: 'ATX', maxGpuLengthMm: 350 },
  },
  {
    id: 'case-std-8',
    category: 'case',
    name: 'Obsidian Pro 8 ATX',
    brand: 'Corsair',
    price: 119,
    glbUrl: { url: '/models/cases/computer_case_8.glb', fitSize: 2.2, autoGround: true, position: [0, -1.04, 0] },
    specs: { formFactor: 'ATX', maxGpuLengthMm: 370 },
  },
  {
    id: 'case-std-9',
    category: 'case',
    name: 'Lian Mesh 9 Performance',
    brand: 'Lian Li',
    price: 129,
    glbUrl: { url: '/models/cases/computer_case_9.glb', fitSize: 2.2, autoGround: true, position: [0, -1.04, 0] },
    specs: { formFactor: 'ATX', maxGpuLengthMm: 380 },
  },
  {
    id: 'case-std-10',
    category: 'case',
    name: 'H6 Flow ATX Vidrio Templado',
    brand: 'NZXT',
    price: 109,
    glbUrl: { url: '/models/cases/computer_case_10.glb', fitSize: 2.2, autoGround: true, position: [0, -1.04, 0] },
    specs: { formFactor: 'ATX', maxGpuLengthMm: 365 },
  },
  {
    id: 'case-std-14',
    category: 'case',
    name: 'ROG Hyperion 14 Full-Tower',
    brand: 'ASUS',
    price: 189,
    glbUrl: { url: '/models/cases/computer_case_14.glb', fitSize: 2.25, autoGround: true, position: [0, -1.04, 0] },
    specs: { formFactor: 'ATX', maxGpuLengthMm: 410 },
  },
]

export const CPU_CHIP_MODEL: PartModelInput = {
  url: '/models/cpus/procesador_pieza.glb',
  fitSize: 0.16,
  rotation: [0, 0, -Math.PI / 2],
}

/** Helper limpio para pasar los modelos activos desde builder.tsx hacia <Simulador /> */
export function buildToSimulatorModels(build: BuildState): SimulatorModels {
  const rawCpu = build.cpu?.glbUrl
  const cpuBoxConfig = rawCpu
    ? {
        ...(typeof rawCpu === 'string' ? { url: rawCpu } : rawCpu),
        fitSize: 0.34,
        autoGround: true,
        position: [0.88, -1.085, 0.48] as [number, number, number],
        rotation: [0, -0.45, 0] as [number, number, number],
      }
    : undefined

  return {
    case: build.case?.glbUrl,
    motherboard: build.motherboard?.glbUrl,
    cpu: build.cpu ? CPU_CHIP_MODEL : undefined,
    cpuBox: cpuBoxConfig,
    gpu: build.gpu?.glbUrl,
    ram: build.ram?.glbUrl,
    cooler: build.cooler?.glbUrl,
    psu: build.psu?.glbUrl,
    storage: build.storage?.glbUrl,
  }
}

export function evaluateBuild(build: BuildState) {
  const issues: { level: 'error' | 'warning'; text: string }[] = []

  const totalPrice = Object.values(build).reduce((acc, item) => acc + (item?.price ?? 0), 0)
  const estimatedWatts =
    (build.cpu?.specs.tdpWatts ?? 0) +
    (build.gpu?.specs.tdpWatts ?? 0) +
    (build.motherboard ? 50 : 0) +
    (build.ram ? 15 : 0) +
    (build.storage ? 10 : 0)

  if (build.cpu && build.motherboard && build.cpu.specs.socket !== build.motherboard.specs.socket) {
    issues.push({
      level: 'error',
      text: `Socket incompatible: CPU (${build.cpu.specs.socket}) vs Placa (${build.motherboard.specs.socket}).`,
    })
  }
  if (build.ram && build.motherboard && build.ram.specs.memoryType !== build.motherboard.specs.memoryType) {
    issues.push({
      level: 'error',
      text: `RAM ${build.ram.specs.memoryType} no entra en placa ${build.motherboard.specs.memoryType}.`,
    })
  }
  if (build.gpu && build.case && (build.gpu.specs.lengthMm ?? 0) > (build.case.specs.maxGpuLengthMm ?? 999)) {
    issues.push({
      level: 'error',
      text: `La GPU (${build.gpu.specs.lengthMm}mm) no cabe en el Case (máx ${build.case.specs.maxGpuLengthMm}mm).`,
    })
  }
  if (build.psu && estimatedWatts > (build.psu.specs.wattage ?? 0) * 0.85) {
    issues.push({
      level: 'error',
      text: `Fuente insuficiente: consumo estimado ${estimatedWatts}W supera el margen seguro de ${build.psu.specs.wattage}W.`,
    })
  }
  if (build.cpu && !build.gpu && !build.cpu.specs.hasIntegratedGraphics) {
    issues.push({
      level: 'error',
      text: 'Sin salida de video: este CPU no tiene gráficos integrados y falta GPU.',
    })
  }
  if (build.cpu && !build.cooler) {
    issues.push({ level: 'warning', text: 'Falta seleccionar un disipador (Cooler) para el procesador.' })
  }

  const cpuG = build.cpu?.specs.gamingScore ?? 0
  const cpuW = build.cpu?.specs.workstationScore ?? 0
  const gpuG = build.gpu?.specs.gamingScore ?? (build.cpu?.specs.hasIntegratedGraphics ? 20 : 0)
  const gpuW = build.gpu?.specs.workstationScore ?? (build.cpu?.specs.hasIntegratedGraphics ? 15 : 0)
  const ramGb = build.ram?.specs.ramGb ?? 0
  const storageGb = build.storage?.specs.storageGb ?? 0

  const hasCoreParts = Boolean(build.cpu && build.motherboard && build.ram && build.storage)

  const profiles = [
    {
      name: 'Oficina y Estudio',
      score: hasCoreParts ? Math.min(100, Math.round(cpuG * 0.4 + Math.min(ramGb / 16, 1) * 40 + (storageGb >= 500 ? 20 : 10))) : 0,
    },
    {
      name: 'Programación / Dev',
      score: hasCoreParts ? Math.min(100, Math.round(cpuW * 0.45 + Math.min(ramGb / 32, 1) * 35 + Math.min(storageGb / 1000, 1) * 20)) : 0,
    },
    {
      name: 'Gaming',
      score: hasCoreParts ? Math.min(100, Math.round(gpuG * 0.55 + cpuG * 0.3 + Math.min(ramGb / 16, 1) * 15)) : 0,
    },
    {
      name: 'Diseño 3D / Render',
      score: hasCoreParts ? Math.min(100, Math.round(gpuW * 0.45 + cpuW * 0.35 + Math.min(ramGb / 64, 1) * 20)) : 0,
    },
  ].sort((a, b) => b.score - a.score)

  const hasErrors = issues.some((i) => i.level === 'error')
  const isReadyToBoot = hasCoreParts && Boolean(build.psu) && !hasErrors

  return {
    totalPrice,
    estimatedWatts,
    issues,
    profiles,
    primaryProfile: profiles[0],
    isReadyToBoot,
  }
}