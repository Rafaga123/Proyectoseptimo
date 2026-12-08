// apps/web/src/scene/simulator.tsx
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Grid,
  Lightformer,
  OrbitControls,
} from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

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
}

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
      {/* Marco cuadrado del ventilador */}
      <mesh>
        <boxGeometry args={[size * 2.3, size * 2.3, 0.06]} />
        <meshStandardMaterial color="#09090b" roughness={0.55} />
      </mesh>

      {/* Núcleo y 7 aspas giratorias */}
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

      {/* Aro LED RGB */}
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
}: SimulatorVisualProps & { showGlass: boolean }) {
  const gpuLength = gpuTier === 'triple' ? 1.26 : gpuTier === 'dual' ? 0.96 : 0.72
  const gpuFans = gpuTier === 'triple' ? 3 : gpuTier === 'dual' ? 2 : 1

  return (
    <group position={[0, 0.55, 0]}>
      {/* --- CHASIS / GABINETE ATX --- */}
      {/* Base + patas de goma */}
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

      {/* Techo superior con rejilla magnética */}
      <mesh position={[0, 1.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.06, 0.06, 2.12]} />
        <meshStandardMaterial color={caseColor} metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Panel trasero + bahía I/O */}
      <mesh position={[0, 0, -1.03]} castShadow receiveShadow>
        <boxGeometry args={[1.06, 2.0, 0.06]} />
        <meshStandardMaterial color={caseColor} metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Ventilador trasero de extracción */}
      <SpinningFan position={[-0.12, 0.58, -0.96]} size={0.17} rgbColor={rgbColor} />

      {/* Panel lateral derecho (tapa metálica sólida detrás de motherboard) */}
      <mesh position={[-0.5, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.05, 2.0, 2.06]} />
        <meshStandardMaterial color={caseColor} metalness={0.75} roughness={0.35} />
      </mesh>

      {/* Cubierta inferior PSU Shroud (con recorte lateral para ver la fuente) */}
      <mesh position={[0.01, -0.75, 0.28]} castShadow receiveShadow>
        <boxGeometry args={[0.98, 0.48, 1.46]} />
        <meshStandardMaterial color="#121215" metalness={0.65} roughness={0.4} />
      </mesh>
      <mesh position={[-0.14, -0.75, -0.73]} castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.48, 0.56]} />
        <meshStandardMaterial color="#121215" metalness={0.65} roughness={0.4} />
      </mesh>

      {/* --- FUENTE DE PODER (PSU) VISIBLE EN EL RECORTE --- */}
      {hasPsu && (
        <group position={[0.14, -0.76, -0.72]}>
          <mesh castShadow>
            <boxGeometry args={[0.66, 0.42, 0.52]} />
            <meshStandardMaterial color="#09090b" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Etiqueta lateral decorativa de la fuente */}
          <mesh position={[0.335, 0, 0]}>
            <boxGeometry args={[0.01, 0.26, 0.42]} />
            <meshStandardMaterial color="#27272a" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0.34, 0.08, 0]}>
            <boxGeometry args={[0.005, 0.03, 0.34]} />
            <meshStandardMaterial
              color={rgbColor}
              emissive={rgbColor}
              emissiveIntensity={1.5}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {/* --- PANEL FRONTAL DE VIDRIO Y 3 VENTILADORES RGB --- */}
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

      {/* --- PLACA MADRE (MOTHERBOARD ATX) --- */}
      {hasMotherboard && (
        <group position={[-0.43, 0.22, -0.14]}>
          {/* PCB */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.04, 1.24, 1.02]} />
            <meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.55} />
          </mesh>
          {/* Disipadores VRM superior y lateral */}
          <mesh position={[0.05, 0.48, -0.12]} castShadow>
            <boxGeometry args={[0.08, 0.16, 0.56]} />
            <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0.05, 0.22, -0.4]} castShadow>
            <boxGeometry args={[0.08, 0.42, 0.16]} />
            <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.22} />
          </mesh>
          {/* Disipador Chipset inferior */}
          <mesh position={[0.035, -0.36, 0.22]}>
            <boxGeometry args={[0.04, 0.28, 0.34]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.25} />
          </mesh>

          {/* Cable de alimentación ATX 24 pines */}
          <CurvedCable
            points={[
              [0.03, 0.18, 0.48],
              [0.18, 0.14, 0.56],
              [0.24, -0.25, 0.56],
              [0.14, -0.74, 0.52],
            ]}
            radius={0.024}
            color="#18181b"
          />
        </group>
      )}

      {/* --- PROCESADOR (CPU) EN EL SOCKET --- */}
      {hasCpu && hasMotherboard && (
        <group position={[-0.4, 0.44, -0.2]}>
          {/* Marco de retención */}
          <mesh>
            <boxGeometry args={[0.02, 0.22, 0.22]} />
            <meshStandardMaterial color="#3f3f46" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* IHS metálico del CPU */}
          <mesh position={[0.012, 0, 0]}>
            <boxGeometry args={[0.016, 0.17, 0.17]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.18} />
          </mesh>
        </group>
      )}

      {/* --- SSD NVMe M.2 --- */}
      {hasStorage && hasMotherboard && (
        <group position={[-0.395, 0.13, -0.1]}>
          <mesh>
            <boxGeometry args={[0.025, 0.09, 0.32]} />
            <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0.014, 0, 0]}>
            <boxGeometry args={[0.004, 0.015, 0.26]} />
            <meshStandardMaterial
              color={rgbColor}
              emissive={rgbColor}
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {/* --- DISIPADOR DE CPU (STOCK / TORRE AIRE / AIO LÍQUIDO 360) --- */}
      {hasCpu && coolerType === 'stock' && (
        <group position={[-0.33, 0.44, -0.2]}>
          <SpinningFan
            position={[0, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            size={0.11}
            showRing={false}
          />
        </group>
      )}

      {hasCpu && coolerType === 'air' && (
        <group position={[-0.23, 0.44, -0.2]}>
          <mesh castShadow>
            <boxGeometry args={[0.32, 0.4, 0.34]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.22} />
          </mesh>
          <SpinningFan position={[0, 0, 0.19]} size={0.15} rgbColor={rgbColor} />
        </group>
      )}

      {hasCpu && coolerType === 'aio' && (
        <group>
          {/* Radiador superior de 360mm + 3 ventiladores */}
          <mesh position={[0, 0.94, -0.05]} castShadow>
            <boxGeometry args={[0.62, 0.08, 1.56]} />
            <meshStandardMaterial color="#18181b" metalness={0.75} roughness={0.35} />
          </mesh>
          {[-0.55, -0.05, 0.45].map((zPos, i) => (
            <SpinningFan
              key={i}
              position={[0, 0.87, zPos]}
              rotation={[Math.PI / 2, 0, 0]}
              size={0.18}
              rgbColor={rgbColor}
            />
          ))}

          {/* Bloque de bomba RGB sobre el CPU */}
          <group position={[-0.34, 0.44, -0.2]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.13, 0.13, 0.12, 24]} />
              <meshStandardMaterial color="#09090b" metalness={0.7} roughness={0.25} />
            </mesh>
            <mesh position={[0.062, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.09, 0.014, 12, 32]} />
              <meshStandardMaterial
                color={rgbColor}
                emissive={rgbColor}
                emissiveIntensity={2.4}
                toneMapped={false}
              />
            </mesh>
          </group>

          {/* Mangueras flexibles del AIO */}
          <CurvedCable
            points={[
              [-0.31, 0.48, -0.1],
              [-0.14, 0.56, 0.25],
              [-0.06, 0.76, 0.58],
              [0.0, 0.91, 0.68],
            ]}
            radius={0.018}
            color="#111827"
          />
          <CurvedCable
            points={[
              [-0.31, 0.4, -0.1],
              [-0.12, 0.48, 0.28],
              [-0.04, 0.72, 0.62],
              [0.0, 0.91, 0.72],
            ]}
            radius={0.018}
            color="#111827"
          />
        </group>
      )}

      {/* --- MÓDULOS DE MEMORIA RAM (1, 2 o 4 sticks) --- */}
      {hasMotherboard && ramSticks > 0 && (
        <group position={[-0.34, 0.44, 0.08]}>
          {Array.from({ length: ramSticks }).map((_, i) => (
            <group key={i} position={[0, 0, i * 0.055]}>
              <mesh castShadow>
                <boxGeometry args={[0.14, 0.36, 0.022]} />
                <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
              </mesh>
              <mesh position={[0.072, 0, 0]}>
                <boxGeometry args={[0.014, 0.36, 0.022]} />
                <meshStandardMaterial
                  color={rgbColor}
                  emissive={rgbColor}
                  emissiveIntensity={2.1}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* --- TARJETA GRÁFICA (GPU) --- */}
      {hasMotherboard && gpuTier !== 'none' && (
        <group position={[-0.16, -0.05, -0.96 + gpuLength / 2]}>
          {/* Cuerpo del disipador GPU */}
          <mesh castShadow>
            <boxGeometry args={[0.48, 0.16, gpuLength]} />
            <meshStandardMaterial color="#18181b" metalness={0.8} roughness={0.28} />
          </mesh>
          {/* Backplate metálico superior */}
          <mesh position={[0, 0.085, 0]}>
            <boxGeometry args={[0.48, 0.014, gpuLength]} />
            <meshStandardMaterial color="#475569" metalness={0.92} roughness={0.2} />
          </mesh>
          {/* Franja lateral LED RGB */}
          <mesh position={[0.242, 0.03, 0]}>
            <boxGeometry args={[0.01, 0.022, gpuLength * 0.82]} />
            <meshStandardMaterial
              color={rgbColor}
              emissive={rgbColor}
              emissiveIntensity={2.3}
              toneMapped={false}
            />
          </mesh>
          {/* Ventiladores inferiores de la GPU */}
          {Array.from({ length: gpuFans }).map((_, idx) => {
            const spacing = gpuLength / (gpuFans + 0.4)
            const zOffset = -((gpuFans - 1) * spacing) / 2 + idx * spacing
            return (
              <SpinningFan
                key={idx}
                position={[0.02, -0.075, zOffset]}
                rotation={[Math.PI / 2, 0, 0]}
                size={0.14}
                showRing={false}
              />
            )
          })}
          {/* Cable PCIe de alimentación hacia el shroud */}
          <CurvedCable
            points={[
              [0.12, 0.02, gpuLength * 0.18],
              [0.24, -0.18, gpuLength * 0.24],
              [0.18, -0.46, gpuLength * 0.2],
            ]}
            radius={0.018}
            color="#18181b"
          />
        </group>
      )}

      {/* --- PANEL LATERAL IZQUIERDO DE VIDRIO TEMPLADO --- */}
      {showGlass && (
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

export default function Simulador({ visualProps }: { visualProps?: SimulatorVisualProps }) {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const [rgbColor, setRgbColor] = useState('#3b82f6')
  const [showGlass, setShowGlass] = useState(true)

  const setCameraView = (pos: [number, number, number], target: [number, number, number] = [0, 0.55, 0]) => {
    const controls = controlsRef.current
    if (!controls) return
    controls.object.position.set(...pos)
    controls.target.set(...target)
    controls.update()
  }

  return (
    <div className="relative w-full h-full min-w-0 min-h-0 bg-zinc-950 overflow-hidden select-none">
      {/* Barra flotante superior: Presets de cámara, vidrio templado y color RGB */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 bg-zinc-900/85 backdrop-blur-md p-2 rounded-xl border border-zinc-800 text-xs text-zinc-200 shadow-lg">
        <button
          type="button"
          onClick={() => setCameraView([2.7, 1.6, 2.6])}
          className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 transition"
        >
          General
        </button>
        <button
          type="button"
          onClick={() => setCameraView([2.3, 0.75, -0.15], [-0.2, 0.7, -0.15])}
          className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 transition"
        >
          Interior
        </button>
        <button
          type="button"
          onClick={() => setCameraView([0.0, 0.7, 3.2])}
          className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 transition"
        >
          Frontal
        </button>
        <span className="h-4 w-px bg-zinc-700 mx-0.5" />
        <button
          type="button"
          onClick={() => setShowGlass((v) => !v)}
          className={`px-2.5 py-1 rounded-md transition ${
            showGlass ? 'bg-zinc-800 text-zinc-300' : 'bg-blue-600 text-white'
          }`}
        >
          {showGlass ? 'Quitar vidrio' : 'Poner vidrio'}
        </button>
        <label className="flex items-center gap-1.5 pl-1.5 pr-1 py-0.5 rounded-md bg-zinc-800 cursor-pointer">
          <span>RGB</span>
          <input
            type="color"
            value={rgbColor}
            onChange={(e) => setRgbColor(e.target.value)}
            className="w-5 h-5 bg-transparent border-0 cursor-pointer"
          />
        </label>
      </div>

      <Canvas shadows dpr={[1, 2]} camera={{ position: [2.7, 1.6, 2.6], fov: 42 }}>
        <OrbitControls
          ref={controlsRef}
          makeDefault
          target={[0, 0.55, 0]}
          maxDistance={9}
          minDistance={1.4}
          maxPolarAngle={Math.PI / 2 - 0.03}
        />

        {/* Iluminación de estudio 100% local (sin peticiones HDR externas) */}
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2.2} position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 8, 1]} />
          <Lightformer form="rect" intensity={1.4} color="#93c5fd" position={[5, 2, 3]} rotation={[0, -Math.PI / 2, 0]} scale={[4, 4, 1]} />
          <Lightformer form="rect" intensity={1.0} color="#e2e8f0" position={[-4, 2, -3]} rotation={[0, Math.PI / 3, 0]} scale={[4, 4, 1]} />
        </Environment>

        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 7, 4]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />

        <Grid
          position={[0, -0.52, 0]}
          infiniteGrid
          fadeDistance={20}
          sectionColor="#3f3f46"
          cellColor="#27272a"
          cellSize={0.5}
          sectionSize={2}
        />
        <ContactShadows position={[0, -0.52, 0]} opacity={0.85} scale={7} blur={2.2} far={3} />

        <PcAssembly
          {...visualProps}
          rgbColor={visualProps?.rgbColor ?? rgbColor}
          showGlass={showGlass}
        />
      </Canvas>
    </div>
  )
}