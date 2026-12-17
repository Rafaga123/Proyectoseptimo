// apps/web/src/scene/simulator.tsx
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useAnimations,
  useGLTF,
} from '@react-three/drei'
import { SkeletonUtils } from 'three-stdlib'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

export interface PartTransform {
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
  autoGround?: boolean
  fitSize?: number
}

export interface PartModelConfig extends PartTransform {
  url: string
}

export type PartModelInput = string | PartModelConfig

export interface SimulatorModels {
  case?: PartModelInput
  motherboard?: PartModelInput
  cpu?: PartModelInput
  /** Caja comercial del CPU para exhibir en la mesa al lado del gabinete */
  cpuBox?: PartModelInput
  gpu?: PartModelInput
  ram?: PartModelInput
  cooler?: PartModelInput
  psu?: PartModelInput
  storage?: PartModelInput
}

export interface SimulatorVisualProps {
  hasCpu?: boolean
  hasMotherboard?: boolean
  gpuTier?: 'none' | 'compact' | 'dual' | 'triple'
  ramSticks?: 0 | 1 | 2 | 4
  coolerType?: 'none' | 'stock' | 'air' | 'aio'
  hasStorage?: boolean
  hasPsu?: boolean
  psuWattage?: number
  rgbColor?: string
  caseColor?: string
  models?: SimulatorModels
}

function normalizeModelInput(input?: PartModelInput): PartModelConfig | null {
  if (!input) return null
  return typeof input === 'string' ? { url: input } : input
}

/* ============================================================================
1. CARGADOR DE MODELOS .GLB (ANIMACIONES, SOMBRAS, VIDRIO Y AUTO-ESCALA)
   ============================================================================ */
class ModelErrorBoundary extends Component<
  { fallback: ReactNode; resetKey: string; children: ReactNode },
  { hasError: boolean; prevKey: string }
> {
  state = { hasError: false, prevKey: this.props.resetKey }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  static getDerivedStateFromProps(
    props: { resetKey: string },
    state: { hasError: boolean; prevKey: string }
  ) {
    if (props.resetKey !== state.prevKey) {
      return { hasError: false, prevKey: props.resetKey }
    }
    return null
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

function GlbMesh({
  config,
  defaultPosition = [0, 0, 0],
  defaultRotation = [0, 0, 0],
  defaultScale = 1,
  showGlass = true,
  playAnimations = true,
}: {
  config: PartModelConfig
  defaultPosition?: [number, number, number]
  defaultRotation?: [number, number, number]
  defaultScale?: number | [number, number, number]
  showGlass?: boolean
  playAnimations?: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const { scene, animations } = useGLTF(config.url)

  const { clonedScene, normScale, normOffset, glassMeshes } = useMemo(() => {
    const clone = SkeletonUtils.clone(scene)
    const glasses: THREE.Mesh[] = []

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.castShadow = true
        mesh.receiveShadow = true

        const mat = mesh.material as THREE.MeshStandardMaterial | undefined
        const isGlassName = /glass|vidrio|tempered|panel_lateral/i.test(
          `${mesh.name} ${mat?.name ?? ''}`
        )
        if (mat?.transparent || isGlassName) {
          glasses.push(mesh)
          if (mat) {
            mat.depthWrite = false
          }
        }
      }
    })

    let computedScale = 1
    const offset = new THREE.Vector3(0, 0, 0)

    if (config.fitSize || config.autoGround) {
      const box = new THREE.Box3().setFromObject(clone)
      const size = new THREE.Vector3()
      const center = new THREE.Vector3()
      box.getSize(size)
      box.getCenter(center)

      const maxDim = Math.max(size.x, size.y, size.z)
      if (config.fitSize && maxDim > 0) {
        computedScale = config.fitSize / maxDim
      }

      if (config.autoGround) {
        offset.set(
          -center.x * computedScale,
          -box.min.y * computedScale,
          -center.z * computedScale
        )
      }
    }

    return {
      clonedScene: clone,
      normScale: computedScale,
      normOffset: offset,
      glassMeshes: glasses,
    }
  }, [scene, config.fitSize, config.autoGround])

  useEffect(() => {
    glassMeshes.forEach((mesh) => {
      mesh.visible = showGlass
    })
  }, [glassMeshes, showGlass])

  const { actions, names } = useAnimations(animations, groupRef)
  useEffect(() => {
    if (!playAnimations || names.length === 0) return
    names.forEach((name) => {
      const action = actions[name]
      if (action) {
        action.reset().fadeIn(0.2).play()
      }
    })
    return () => {
      names.forEach((name) => actions[name]?.fadeOut(0.2))
    }
  }, [actions, names, playAnimations])

  const finalPos = config.position ?? defaultPosition
  const finalRot = config.rotation ?? defaultRotation
  const rawScale = config.scale ?? defaultScale

  const finalScale: [number, number, number] = Array.isArray(rawScale)
    ? [
        rawScale[0] * normScale,
        rawScale[1] * normScale,
        rawScale[2] * normScale,
      ]
    : [rawScale * normScale, rawScale * normScale, rawScale * normScale]

  return (
    <group position={finalPos} rotation={finalRot}>
      <group
        ref={groupRef}
        position={[normOffset.x, normOffset.y, normOffset.z]}
        scale={finalScale}
      >
        <primitive object={clonedScene} />
      </group>
    </group>
  )
}

function PartSlot({
  model,
  position,
  rotation,
  scale,
  showGlass,
  fallback = null,
}: {
  model?: PartModelInput
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
  showGlass?: boolean
  fallback?: ReactNode
}) {
  const config = normalizeModelInput(model)
  if (!config?.url) return <>{fallback}</>

  return (
    <ModelErrorBoundary resetKey={config.url} fallback={fallback}>
      <Suspense fallback={fallback}>
        <GlbMesh
          config={config}
          defaultPosition={position}
          defaultRotation={rotation}
          defaultScale={scale}
          showGlass={showGlass}
        />
      </Suspense>
    </ModelErrorBoundary>
  )
}

/* ============================================================================
2. RIG DE CÁMARA: TRANSICIONES SUAVES Y OFFSET AL ABRIR EL PANEL IZQUIERDO
   ============================================================================ */
interface CameraPreset {
  position: [number, number, number]
  target: [number, number, number]
}

function CameraRig({
  isAsideOpen,
  preset,
  controlsRef,
  onUserInteract,
}: {
  isAsideOpen: boolean
  preset: CameraPreset | null
  controlsRef: React.RefObject<OrbitControlsImpl | null>
  onUserInteract: () => void
}) {
  const { camera, size } = useThree()
  const currentOffset = useRef(0)
  const goalPos = useMemo(() => new THREE.Vector3(), [])
  const goalTarget = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    const dt = Math.min(1, delta * 7)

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

    if (preset && controlsRef.current) {
      goalPos.set(...preset.position)
      goalTarget.set(...preset.target)

      camera.position.lerp(goalPos, dt)
      controlsRef.current.target.lerp(goalTarget, dt)
      controlsRef.current.update()

      if (
        camera.position.distanceTo(goalPos) < 0.01 &&
        controlsRef.current.target.distanceTo(goalTarget) < 0.01
      ) {
        onUserInteract()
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

/* ============================================================================
3. MESA DE TRABAJO (WORKBENCH / DESK)
   ============================================================================ */
function WorkbenchDesk() {
  return (
    <group position={[0, -0.545, 0]}>
      <mesh position={[0, -0.04, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.4, 0.08, 3.4]} />
        <meshStandardMaterial color="#1c1917" roughness={0.62} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.04, 1.705]}>
        <boxGeometry args={[6.42, 0.082, 0.02]} />
        <meshStandardMaterial color="#27272a" roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.003, 0.05]} receiveShadow>
        <boxGeometry args={[3.2, 0.008, 2.55]} />
        <meshStandardMaterial color="#111827" roughness={0.88} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.002, 0.05]}>
        <boxGeometry args={[3.22, 0.006, 2.57]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.6} />
      </mesh>
      {[
        [-2.8, -1.35, -1.4],
        [2.8, -1.35, -1.4],
        [-2.8, -1.35, 1.4],
        [2.8, -1.35, 1.4],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]} castShadow>
          <boxGeometry args={[0.12, 2.6, 0.12]} />
          <meshStandardMaterial color="#09090b" metalness={0.85} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

/* ============================================================================
4. COMPONENTES PROCEDURALES (FALLBACK CUANDO NO HAY .GLB ASIGNADO)
   ============================================================================ */
function SpinningFan({
  position,
  rotation = [0, 0, 0],
  size = 0.2,
  rgbColor = '#3b82f6',
  showRing = true,
}: {
  position: [number, number, number]
  rotation?: [number, number, number]
  size?: number
  rgbColor?: string
  showRing?: boolean
}) {
  const bladesRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.z += delta * 10
    }
  })

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[size * 2.3, size * 2.3, 0.06]} />
        <meshStandardMaterial color="#09090b" roughness={0.55} />
      </mesh>
      <group ref={bladesRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[size * 0.32, size * 0.32, 0.065, 16]} />
          <meshStandardMaterial color="#18181b" metalness={0.5} roughness={0.4} />
        </mesh>
        {Array.from({ length: 7 }).map((_, i) => {
          const angle = (i / 7) * Math.PI * 2
          return (
            <group key={i} rotation={[0, 0, angle]}>
              <mesh position={[0, size * 0.58, 0]} rotation={[0.45, 0, 0]}>
                <boxGeometry args={[size * 0.24, size * 0.62, 0.012]} />
                <meshStandardMaterial color="#27272a" roughness={0.35} />
              </mesh>
            </group>
          )
        })}
      </group>
      {showRing && (
        <mesh position={[0, 0, 0.036]}>
          <torusGeometry args={[size * 0.96, 0.016, 12, 32]} />
          <meshStandardMaterial
            color={rgbColor}
            emissive={rgbColor}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  )
}

function CurvedCable({
  points,
  radius = 0.016,
  color = '#18181b',
}: {
  points: [number, number, number][]
  radius?: number
  color?: string
}) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(curve, 28, radius, 10, false)
  }, [points, radius])

  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial color={color} roughness={0.65} metalness={0.15} />
    </mesh>
  )
}

function PcAssembly({
  hasCpu = true,
  hasMotherboard = true,
  gpuTier = 'triple',
  ramSticks = 2,
  coolerType = 'aio',
  hasStorage = true,
  hasPsu = true,
  rgbColor = '#3b82f6',
  caseColor = '#18181b',
  showGlass = true,
  models,
}: SimulatorVisualProps & { showGlass: boolean }) {
  const gpuLength = gpuTier === 'triple' ? 1.15 : gpuTier === 'dual' ? 0.9 : 0.68
  const gpuFans = gpuTier === 'triple' ? 3 : gpuTier === 'dual' ? 2 : 1
  const hasRealCase = Boolean(normalizeModelInput(models?.case)?.url)

  // Coordenadas internas ajustadas para quedar centradas dentro del gabinete real .glb
  const mbX = hasRealCase ? -0.2 : -0.43
  const cpuX = hasRealCase ? -0.175 : -0.4
  const ramX = hasRealCase ? -0.12 : -0.34
  const coolerX = hasRealCase ? -0.11 : -0.33
  const gpuX = hasRealCase ? -0.02 : -0.16
  const psuX = hasRealCase ? 0.02 : 0.14

  return (
    <group position={[0, 0.55, 0]}>
      <pointLight
        position={[0.05, 0.25, 0.1]}
        color={rgbColor}
        intensity={1.8}
        distance={2.4}
        decay={2}
      />
      <pointLight
        position={[0.15, 0.4, 0.35]}
        color="#e2e8f0"
        intensity={0.9}
        distance={2.5}
        decay={2}
      />

      {/* --- CHASIS / GABINETE ATX --- */}
      <PartSlot
        model={models?.case}
        showGlass={showGlass}
        fallback={
          <>
            <mesh position={[0, -1.02, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.06, 0.06, 2.12]} />
              <meshStandardMaterial color={caseColor} metalness={0.8} roughness={0.3} />
            </mesh>
            {[
              [-0.4, -1.07, -0.82],
              [0.4, -1.07, -0.82],
              [-0.4, -1.07, 0.82],
              [0.4, -1.07, 0.82],
            ].map((pos, idx) => (
              <mesh key={idx} position={pos as [number, number, number]}>
                <cylinderGeometry args={[0.07, 0.06, 0.05, 16]} />
                <meshStandardMaterial color="#09090b" roughness={0.8} />
              </mesh>
            ))}
            <mesh position={[0, 1.02, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.06, 0.06, 2.12]} />
              <meshStandardMaterial color={caseColor} metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, -1.03]} castShadow receiveShadow>
              <boxGeometry args={[1.06, 2.0, 0.06]} />
              <meshStandardMaterial color={caseColor} metalness={0.8} roughness={0.3} />
            </mesh>
            <SpinningFan position={[-0.12, 0.58, -0.96]} size={0.17} rgbColor={rgbColor} />
            <mesh position={[-0.5, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.05, 2.0, 2.06]} />
              <meshStandardMaterial color={caseColor} metalness={0.75} roughness={0.35} />
            </mesh>
            <mesh position={[0.01, -0.75, 0.28]} castShadow receiveShadow>
              <boxGeometry args={[0.98, 0.48, 1.46]} />
              <meshStandardMaterial color="#121215" metalness={0.65} roughness={0.4} />
            </mesh>
            <mesh position={[-0.14, -0.75, -0.73]} castShadow receiveShadow>
              <boxGeometry args={[0.68, 0.48, 0.56]} />
              <meshStandardMaterial color="#121215" metalness={0.65} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 1.04]}>
              <boxGeometry args={[1.02, 1.98, 0.025]} />
              <meshPhysicalMaterial
                color="#09090b"
                transparent
                opacity={0.42}
                roughness={0.08}
                metalness={0.1}
                depthWrite={false}
              />
            </mesh>
            {[-0.45, 0.1, 0.65].map((yPos, idx) => (
              <SpinningFan key={idx} position={[0, yPos, 0.96]} size={0.21} rgbColor={rgbColor} />
            ))}
          </>
        }
      />

      {/* --- CAJA DEL PROCESADOR SOBRE LA MESA (EXHIBICIÓN AL LADO DEL CASE) --- */}
      {hasCpu && models?.cpuBox && (
        <PartSlot
          model={models.cpuBox}
          position={[0.88, -1.085, 0.48]}
          rotation={[0, -0.45, 0]}
        />
      )}

      {/* --- FUENTE DE PODER (PSU) --- */}
      {hasPsu && (
        <PartSlot
          model={models?.psu}
          position={[psuX, -0.78, -0.58]}
          fallback={
            <group position={[psuX, -0.78, -0.58]}>
              <mesh castShadow>
                <boxGeometry args={[0.56, 0.38, 0.48]} />
                <meshStandardMaterial color="#09090b" metalness={0.85} roughness={0.25} />
              </mesh>
              <mesh position={[0.285, 0, 0]}>
                <boxGeometry args={[0.01, 0.24, 0.38]} />
                <meshStandardMaterial color="#27272a" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[0.29, 0.07, 0]}>
                <boxGeometry args={[0.005, 0.03, 0.3]} />
                <meshStandardMaterial
                  color={rgbColor}
                  emissive={rgbColor}
                  emissiveIntensity={1.5}
                  toneMapped={false}
                />
              </mesh>
            </group>
          }
        />
      )}

      {/* --- PLACA MADRE (MOTHERBOARD ATX) --- */}
      {hasMotherboard && (
        <PartSlot
          model={models?.motherboard}
          position={[mbX, 0.16, -0.1]}
          fallback={
            <group position={[mbX, 0.16, -0.1]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.04, 1.14, 0.94]} />
                <meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.55} />
              </mesh>
              <mesh position={[0.05, 0.44, -0.1]} castShadow>
                <boxGeometry args={[0.08, 0.15, 0.5]} />
                <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.22} />
              </mesh>
              <mesh position={[0.05, 0.2, -0.36]} castShadow>
                <boxGeometry args={[0.08, 0.38, 0.15]} />
                <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.22} />
              </mesh>
              <mesh position={[0.035, -0.34, 0.2]}>
                <boxGeometry args={[0.04, 0.25, 0.3]} />
                <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.25} />
              </mesh>
              <CurvedCable
                points={[
                  [0.03, 0.16, 0.44],
                  [0.14, 0.12, 0.5],
                  [0.18, -0.25, 0.5],
                  [0.1, -0.7, 0.45],
                ]}
                radius={0.02}
                color="#18181b"
              />
            </group>
          }
        />
      )}

      {/* --- PROCESADOR (CHIP REAL DENTRO DEL SOCKET) --- */}
      {hasCpu && hasMotherboard && (
        <PartSlot
          model={models?.cpu}
          position={[cpuX, 0.36, -0.16]}
          fallback={
            <group position={[cpuX, 0.36, -0.16]}>
              <mesh>
                <boxGeometry args={[0.02, 0.2, 0.2]} />
                <meshStandardMaterial color="#3f3f46" metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[0.012, 0, 0]}>
                <boxGeometry args={[0.016, 0.15, 0.15]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.18} />
              </mesh>
            </group>
          }
        />
      )}

      {/* --- SSD NVMe M.2 --- */}
      {hasStorage && hasMotherboard && (
        <PartSlot
          model={models?.storage}
          position={[cpuX + 0.005, 0.08, -0.06]}
          fallback={
            <group position={[cpuX + 0.005, 0.08, -0.06]}>
              <mesh>
                <boxGeometry args={[0.025, 0.08, 0.3]} />
                <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
              </mesh>
              <mesh position={[0.014, 0, 0]}>
                <boxGeometry args={[0.004, 0.015, 0.24]} />
                <meshStandardMaterial
                  color={rgbColor}
                  emissive={rgbColor}
                  emissiveIntensity={1.4}
                  toneMapped={false}
                />
              </mesh>
            </group>
          }
        />
      )}

      {/* --- DISIPADOR DE CPU --- */}
      {hasCpu && coolerType !== 'none' && (
        <PartSlot
          model={models?.cooler}
          position={[coolerX, 0.36, -0.16]}
          fallback={
            <>
              {coolerType === 'stock' && (
                <group position={[coolerX, 0.36, -0.16]}>
                  <SpinningFan
                    position={[0, 0, 0]}
                    rotation={[0, Math.PI / 2, 0]}
                    size={0.1}
                    showRing={false}
                  />
                </group>
              )}
              {coolerType === 'air' && (
                <group position={[coolerX + 0.08, 0.36, -0.16]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.28, 0.36, 0.3]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.22} />
                  </mesh>
                  <SpinningFan position={[0, 0, 0.17]} size={0.14} rgbColor={rgbColor} />
                </group>
              )}
              {coolerType === 'aio' && (
                <group>
                  <mesh position={[0, 0.86, -0.05]} castShadow>
                    <boxGeometry args={[0.52, 0.07, 1.4]} />
                    <meshStandardMaterial color="#18181b" metalness={0.75} roughness={0.35} />
                  </mesh>
                  {[-0.48, -0.05, 0.38].map((zPos, i) => (
                    <SpinningFan
                      key={i}
                      position={[0, 0.8, zPos]}
                      rotation={[Math.PI / 2, 0, 0]}
                      size={0.16}
                      rgbColor={rgbColor}
                    />
                  ))}
                  <group position={[coolerX, 0.36, -0.16]}>
                    <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                      <cylinderGeometry args={[0.12, 0.12, 0.11, 24]} />
                      <meshStandardMaterial color="#09090b" metalness={0.7} roughness={0.25} />
                    </mesh>
                    <mesh position={[0.058, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                      <torusGeometry args={[0.08, 0.012, 12, 32]} />
                      <meshStandardMaterial
                        color={rgbColor}
                        emissive={rgbColor}
                        emissiveIntensity={2.4}
                        toneMapped={false}
                      />
                    </mesh>
                  </group>
                  <CurvedCable
                    points={[
                      [coolerX + 0.03, 0.4, -0.08],
                      [coolerX + 0.14, 0.5, 0.22],
                      [0.02, 0.7, 0.5],
                      [0.0, 0.84, 0.58],
                    ]}
                    radius={0.016}
                    color="#111827"
                  />
                  <CurvedCable
                    points={[
                      [coolerX + 0.03, 0.32, -0.08],
                      [coolerX + 0.15, 0.42, 0.25],
                      [0.03, 0.66, 0.54],
                      [0.0, 0.84, 0.62],
                    ]}
                    radius={0.016}
                    color="#111827"
                  />
                </group>
              )}
            </>
          }
        />
      )}

      {/* --- MÓDULOS DE MEMORIA RAM --- */}
      {hasMotherboard && ramSticks > 0 && (
        <group position={[ramX, 0.36, 0.12]}>
          {Array.from({ length: ramSticks }).map((_, i) => (
            <PartSlot
              key={i}
              model={models?.ram}
              position={[0, 0, i * 0.05]}
              fallback={
                <group position={[0, 0, i * 0.05]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.12, 0.34, 0.02]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
                  </mesh>
                  <mesh position={[0.062, 0, 0]}>
                    <boxGeometry args={[0.012, 0.34, 0.02]} />
                    <meshStandardMaterial
                      color={rgbColor}
                      emissive={rgbColor}
                      emissiveIntensity={2.1}
                      toneMapped={false}
                    />
                  </mesh>
                </group>
              }
            />
          ))}
        </group>
      )}

      {/* --- TARJETA GRÁFICA (GPU) --- */}
      {hasMotherboard && gpuTier !== 'none' && (
        <PartSlot
          model={models?.gpu}
          position={[gpuX, -0.06, -0.82 + gpuLength / 2]}
          fallback={
            <group position={[gpuX, -0.06, -0.82 + gpuLength / 2]}>
              <mesh castShadow>
                <boxGeometry args={[0.42, 0.15, gpuLength]} />
                <meshStandardMaterial color="#18181b" metalness={0.8} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.08, 0]}>
                <boxGeometry args={[0.42, 0.014, gpuLength]} />
                <meshStandardMaterial color="#475569" metalness={0.92} roughness={0.2} />
              </mesh>
              <mesh position={[0.212, 0.03, 0]}>
                <boxGeometry args={[0.01, 0.022, gpuLength * 0.82]} />
                <meshStandardMaterial
                  color={rgbColor}
                  emissive={rgbColor}
                  emissiveIntensity={2.3}
                  toneMapped={false}
                />
              </mesh>
              {Array.from({ length: gpuFans }).map((_, idx) => {
                const spacing = gpuLength / (gpuFans + 0.4)
                const zOffset = -((gpuFans - 1) * spacing) / 2 + idx * spacing
                return (
                  <SpinningFan
                    key={idx}
                    position={[0.02, -0.07, zOffset]}
                    rotation={[Math.PI / 2, 0, 0]}
                    size={0.13}
                    showRing={false}
                  />
                )
              })}
              <CurvedCable
                points={[
                  [0.1, 0.02, gpuLength * 0.18],
                  [0.18, -0.18, gpuLength * 0.24],
                  [0.14, -0.46, gpuLength * 0.2],
                ]}
                radius={0.016}
                color="#18181b"
              />
            </group>
          }
        />
      )}

      {/* --- PANEL LATERAL DE VIDRIO PROCEDURAL (SOLO SI NO HAY CASE .GLB) --- */}
      {showGlass && !hasRealCase && (
        <mesh position={[0.5, 0, 0]} raycast={() => null}>
          <boxGeometry args={[0.02, 1.98, 2.04]} />
          <meshPhysicalMaterial
            color="#cbd5e1"
            transparent
            opacity={0.16}
            roughness={0.05}
            metalness={0.1}
            reflectivity={0.9}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  )
}

const CAMERA_PRESETS: Record<'general' | 'interior' | 'frontal', CameraPreset> = {
  general: { position: [2.7, 1.6, 2.6], target: [0, 0.55, 0] },
  interior: { position: [2.15, 0.72, -0.15], target: [-0.15, 0.65, -0.1] },
  frontal: { position: [0.0, 0.7, 3.2], target: [0, 0.55, 0] },
}

export default function Simulador({
  visualProps,
  isAsideOpen = false,
}: {
  visualProps?: SimulatorVisualProps
  isAsideOpen?: boolean
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const [rgbColor, setRgbColor] = useState('#3b82f6')
  const [showGlass, setShowGlass] = useState(true)
  const [activePreset, setActivePreset] = useState<CameraPreset | null>(null)
  const [selectedView, setSelectedView] = useState<'general' | 'interior' | 'frontal' | null>(
    'general'
  )

  const triggerCameraView = (key: 'general' | 'interior' | 'frontal') => {
    setSelectedView(key)
    setActivePreset({ ...CAMERA_PRESETS[key] })
  }

  return (
    <div className="relative w-full h-full min-w-0 min-h-0 bg-zinc-950 overflow-hidden select-none">
      <div
        className={`absolute top-3 z-10 flex flex-wrap items-center gap-1.5 bg-zinc-900/85 backdrop-blur-md p-2 rounded-xl border border-zinc-800 text-xs text-zinc-200 shadow-lg transition-all duration-300 ${
          isAsideOpen ? 'left-[25rem]' : 'left-3'
        }`}
      >
        {(
          [
            ['general', 'General'],
            ['interior', 'Interior'],
            ['frontal', 'Frontal'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => triggerCameraView(key)}
            className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
              selectedView === key
                ? 'bg-blue-600 text-white font-medium'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
            }`}
          >
            {label}
          </button>
        ))}

        <span className="h-4 w-px bg-zinc-700 mx-0.5" />

        <button
          type="button"
          onClick={() => setShowGlass((v) => !v)}
          className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
            showGlass ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-blue-600 text-white'
          }`}
        >
          {showGlass ? 'Quitar vidrio' : 'Poner vidrio'}
        </button>

        <label className="flex items-center gap-1.5 pl-1.5 pr-1 py-0.5 rounded-md bg-zinc-800 hover:bg-zinc-700 transition cursor-pointer">
          <span>RGB</span>
          <input
            type="color"
            value={visualProps?.rgbColor ?? rgbColor}
            onChange={(e) => setRgbColor(e.target.value)}
            className="w-5 h-5 bg-transparent border-0 cursor-pointer"
          />
        </label>
      </div>

      <Canvas shadows dpr={[1, 2]} camera={{ position: [2.7, 1.6, 2.6], fov: 42 }}>
        <color attach="background" args={['#09090b']} />
        <fog attach="fog" args={['#09090b', 7, 18]} />

        <CameraRig
          isAsideOpen={isAsideOpen}
          preset={activePreset}
          controlsRef={controlsRef}
          onUserInteract={() => setActivePreset(null)}
        />

        <OrbitControls
          ref={controlsRef}
          makeDefault
          target={[0, 0.55, 0]}
          enableDamping
          dampingFactor={0.07}
          maxDistance={8.5}
          minDistance={1.4}
          maxPolarAngle={Math.PI / 2 - 0.04}
          onStart={() => {
            setActivePreset(null)
            setSelectedView(null)
          }}
        />

        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.6}
            position={[0, 5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[9, 9, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#93c5fd"
            position={[5, 2.5, 3]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[5, 5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color="#f8fafc"
            position={[-4, 2, -3]}
            rotation={[0, Math.PI / 3, 0]}
            scale={[5, 5, 1]}
          />
        </Environment>

        <ambientLight intensity={0.45} />

        <directionalLight
          position={[4.5, 7.5, 4.5]}
          intensity={1.6}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0004}
        />

        <directionalLight position={[-3.5, 2.5, 4]} intensity={0.75} color="#dbeafe" />
        <directionalLight position={[-2, 4, -5]} intensity={0.9} color="#60a5fa" />

        <WorkbenchDesk />
        <ContactShadows position={[0, -0.538, 0]} opacity={0.75} scale={6} blur={2} far={2.5} />

        <PcAssembly
          {...visualProps}
          rgbColor={visualProps?.rgbColor ?? rgbColor}
          showGlass={showGlass}
        />
      </Canvas>
    </div>
  )
}