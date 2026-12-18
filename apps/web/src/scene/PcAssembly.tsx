// apps/web/src/scene/PcAssembly.tsx

/**
 * 
 */

// Imports de archivos
import { ModelSlot } from './ModelLoader'
import type { SimulatorVisualProps } from './types'

export function PcAssembly({
  hasCpu = false,
  hasMotherboard = false,
  gpuTier = 'none',
  gpuLengthMm,
  ramSticks = 2,
  coolerType = 'none',
  hasStorage = false,
  hasPsu = false,
  rgbColor = '#3b82f6',
  showGlass = true,
  models,
}: SimulatorVisualProps & { showGlass: boolean }) {
    
  // Calcula el tamaño 3D de la GPU usando sus milimetros reales del catálogo (si existen)
  const resolvedGpuFitSize = gpuLengthMm ? Math.min(1.15, Math.max(0.62, gpuLengthMm / 340))
    : gpuTier === 'triple'
      ? 1.05 : gpuTier === 'dual'
        ? 0.82 : 0.65

  return (
    <group position={[0, 0.55, 0]}>
      {/* Iluminación interior RGB y luz de detalle */}
      <pointLight
        position={[-0.08, 0.25, -0.1]}
        color={rgbColor}
        intensity={1.9}
        distance={2.6}
        decay={2}
      />
      <pointLight
        position={[-0.25, 0.45, -0.35]}
        color="#f1f5f9"
        intensity={1.2}
        distance={2.8}
        decay={2}
      />

      {/* 1. GABINETE / CASE */}
      <ModelSlot
        url={models?.case}
        position={[0, -1.085, 0]}
        fitSize={2.15}
        autoGround
        placeholderSize={[0.88, 1.85, 1.85]}
        rgbColor={rgbColor}
        showGlass={showGlass}
      />

      {/* 2. CAJA COMERCIAL DEL PROCESADOR SOBRE EL ESCRITORIO */}
      {hasCpu && (
        <ModelSlot
          url={models?.cpuBox}
          position={[-0.98, -1.085, -0.35]}
          rotation={[0, -0.45, 0]}
          fitSize={0.34}
          autoGround
          placeholderSize={[0.3, 0.34, 0.16]}
          rgbColor={rgbColor}
        />
      )}

      {/* 3. FUENTE DE PODER / PSU */}
      {hasPsu && (
        <ModelSlot
          url={models?.psu}
          position={[0.04, -0.78, 0.58]}
          fitSize={0.55}
          placeholderSize={[0.52, 0.36, 0.46]}
          rgbColor={rgbColor}
        />
      )}

      {/* 4. PLACA MADRE / MOTHERBOARD */}
      {hasMotherboard && (
        <ModelSlot
          url={models?.motherboard}
          position={[0.34, 0.16, 0.1]}
          fitSize={1.12}
          placeholderSize={[0.08, 1.1, 0.9]}
          rgbColor={rgbColor}
        />
      )}

      {/* 5. CHIP PROCESADOR EN SOCKET */}
      {hasCpu && hasMotherboard && (
        <ModelSlot
          url={models?.cpu}
          position={[0.31, 0.36, 0.16]}
          fitSize={0.18}
          placeholderSize={[0.04, 0.18, 0.18]}
          rgbColor={rgbColor}
        />
      )}

      {/* 6. ALMACENAMIENTO SSD NVMe */}
      {hasStorage && hasMotherboard && (
        <ModelSlot
          url={models?.storage}
          position={[0.305, 0.08, 0.06]}
          fitSize={0.28}
          placeholderSize={[0.03, 0.08, 0.28]}
          rgbColor={rgbColor}
        />
      )}

      {/* 7. REFRIGERACIÓN CPU */}
      {hasCpu && coolerType !== 'none' && (
        <ModelSlot
          url={models?.cooler}
          position={[0.25, 0.36, 0.16]}
          fitSize={0.42}
          placeholderSize={[0.26, 0.34, 0.34]}
          rgbColor={rgbColor}
        />
      )}

      {/* 8. MÓDULOS DE MEMORIA RAM */}
      {hasMotherboard && ramSticks > 0 && models?.ram && (
        <group position={[0.26, 0.36, -0.12]}>
          {Array.from({ length: ramSticks }).map((_, i) => (
            <ModelSlot
              key={i}
              url={models.ram}
              position={[0, 0, -i * 0.05]}
              fitSize={0.34}
              placeholderSize={[0.1, 0.32, 0.02]}
              rgbColor={rgbColor}
            />
          ))}
        </group>
      )}

      {/* 9. TARJETA GRÁFICA / GPU (aspas hacia abajo -Y, bracket hacia +Z) */}
      {hasMotherboard && gpuTier !== 'none' && (
        <ModelSlot
          url={models?.gpu}
          position={[0.08, -0.05, 0.22]}
          rotation={[Math.PI / 2, 0, Math.PI / 2]}
          fitSize={resolvedGpuFitSize}
          placeholderSize={[0.4, 0.16, 0.95]}
          rgbColor={rgbColor}
        />
      )}
    </group>
  )
}