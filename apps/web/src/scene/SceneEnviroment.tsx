// apps/web/src/scene/SceneEnviroment.tsx

/**
 * 
 * 
 * 
 * 
 */

// Imports generales
import { useEffect, useMemo, useRef, type ComponentRef, } from 'react'
import * as THREE from 'three'
import { useFrame, useThree,  } from '@react-three/fiber'
import type { OrbitControls } from '@react-three/drei'


/**
 * Preset para el movimiento de la cámara en un lugar específico 
 * Se usan 2 arreglos (position y target) para que el movimiento se vea fluido
*/
export interface CameraPreset {
  position: [number, number, number] // Posición inicial
  target: [number, number, number] // Posición final de la camara
}

export type OrbitControlsRef = ComponentRef<typeof OrbitControls>

// Tipos de presets predeterminados en el simulador
export type ViewPresetKey = 'general' | 'interior' | 'frontal'

// Limites físicos de la cámara dentro del simulador
export const CAMERA_MIN_DISTANCE = 3.0 // Mínima distancia disponible 
export const CAMERA_MAX_DISTANCE = 15.5 // Máxima distancia disponible

export const CAMERA_PRESETS: Record<ViewPresetKey, CameraPreset> = {
  general: { position: [3.4, 2.0, 3.3], target: [0.1, 0.5, 0.05] }, 
  interior: { position: [-3.35, 0.78, -0.12], target: [-0.2, 0.62, -0.1] },
  frontal: { position: [0.0, 0.85, 3.85], target: [0, 0.52, 0] },
}

/**
 * Gestiona en cada frame (`useFrame`):
 * 1. El desplazamiento óptico (`setViewOffset`) cuando se abre el panel lateral
 *    izquierdo de 384px para mantener el gabinete centrado en el área visible.
 * 2. La interpolación suave (`lerp`) hacia vistas predefinidas (General,
 *    Interior, Frontal).
 */
export function CameraRig({ isAsideOpen, preset, controlsRef, onPresetComplete,
}: {
  isAsideOpen: boolean
  preset: CameraPreset | null
  controlsRef: React.RefObject<OrbitControlsRef | null>
  onPresetComplete: () => void
}) {
  const { camera, size } = useThree()
  const currentOffset = useRef(0)
  const goalPos = useMemo(() => new THREE.Vector3(), [])
  const goalTarget = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    const dt = Math.min(1, delta * 7)

    // Compensación óptica de la mitad del ancho del drawer (384px / 2 = 192px)
    const targetOffset = isAsideOpen ? -192 : 0
    currentOffset.current = THREE.MathUtils.lerp(
      currentOffset.current,
      targetOffset,
      dt
    )

    if (Math.abs(currentOffset.current) > 0.1 || isAsideOpen) {
      camera.setViewOffset(
        size.width,
        size.height,
        currentOffset.current,
        0,
        size.width,
        size.height
      )
    } else {
      camera.clearViewOffset()
    }
    camera.updateProjectionMatrix()

    // Transición suave hacia el preset de vista activo
    if (preset && controlsRef.current) {
      goalPos.set(...preset.position)
      goalTarget.set(...preset.target)

      camera.position.lerp(goalPos, dt)
      controlsRef.current.target.lerp(goalTarget, dt)
      controlsRef.current.update()

      if (
        camera.position.distanceTo(goalPos) < 0.015 &&
        controlsRef.current.target.distanceTo(goalTarget) < 0.015
      ) {
        onPresetComplete()
      }
    }
  })

  useEffect(() => {
    return () => {
      camera.clearViewOffset()
      camera.updateProjectionMatrix()
    }
  }, [camera])

  return null
}

/**
 * Mesa de trabajo sobre la que descansa el equipo y la caja del CPU.
 */
export function WorkbenchDesk() {
  return (
    <group position={[0, -0.545, 0]}>

      {/* Superficie principal */}
      <mesh position={[0, -0.04, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.8, 0.08, 3.6]} />
        <meshStandardMaterial color="#272524" roughness={0.62} metalness={0.08} />
      </mesh>

      {/* Moldura frontal metálica */}
      <mesh position={[0, -0.04, 1.805]}>
        <boxGeometry args={[6.82, 0.082, 0.02]} />
        <meshStandardMaterial color="#3f3f46" roughness={0.4} metalness={0.55} />
      </mesh>

      {/* Tapete técnico (Deskmat) */}
      <mesh position={[0, 0.003, 0.05]} receiveShadow>
        <boxGeometry args={[3.5, 0.008, 2.75]} />
        <meshStandardMaterial color="#182032" roughness={0.85} metalness={0.06} />
      </mesh>

      {/* Borde iluminado del tapete */}
      <mesh position={[0, 0.002, 0.05]}>
        <boxGeometry args={[3.52, 0.006, 2.77]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.55} />
      </mesh>

      {/* Patas estructurales */}
      {[
        [-3.0, -1.35, -1.5],
        [3.0, -1.35, -1.5],
        [-3.0, -1.35, 1.5],
        [3.0, -1.35, 1.5],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]} castShadow>
          <boxGeometry args={[0.12, 2.6, 0.12]} />
          <meshStandardMaterial color="#18181b" metalness={0.8} roughness={0.35} />
        </mesh>
      ))}
    </group>
  )
}