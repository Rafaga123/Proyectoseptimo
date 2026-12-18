// apps/web/src/scene/simulator.tsx

/**
 * 
 */

// Imports generales
import { useCallback, useRef, useState, } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import {ContactShadows, OrbitControls } from '@react-three/drei'


//Imports de archivos
import { CAMERA_MAX_DISTANCE, CAMERA_MIN_DISTANCE, CAMERA_PRESETS, CameraRig, WorkbenchDesk, type CameraPreset, type OrbitControlsRef, type ViewPresetKey,} from './SceneEnviroment'
import { PcAssembly } from './PcAssembly'
import type { SimulatorVisualProps } from './types'
export * from './types'




export default function Simulador( { visualProps, isAsideOpen = false,}: { visualProps?: SimulatorVisualProps, isAsideOpen?: boolean }) 
{

  const controlsRef = useRef<OrbitControlsRef>(null)

  const [rgbColor, setRgbColor] = useState('#3b82f6') //color de la PC
  const [showGlass, setShowGlass] = useState(true) //mostrar el vidrio de la pc
  const [activePreset, setActivePreset] = useState<CameraPreset | null>(null)
  const [selectedView, setSelectedView] = useState<ViewPresetKey | null>('general')

  const triggerCameraView = (key: ViewPresetKey) => { setSelectedView(key), setActivePreset({ ...CAMERA_PRESETS[key] })}

  /**
   * Acerca o aleja la camara respecto al target actual de OrbitControls,
   * respetando los limites de distancia minima y maxima.
   */
  const adjustZoom = useCallback((factor: number) => {
    const controls = controlsRef.current
    if (!controls) return

    setActivePreset(null)
    setSelectedView(null)

    const offset = controls.object.position.clone().sub(controls.target)
    const nextDistance = THREE.MathUtils.clamp(
      offset.length() * factor,
      CAMERA_MIN_DISTANCE,
      CAMERA_MAX_DISTANCE
    )

    offset.setLength(nextDistance)
    controls.object.position.copy(controls.target).add(offset)
    controls.update()
  }, [])

  return (
    <div className="relative w-full h-full min-w-0 min-h-0 bg-[#14161c] overflow-hidden select-none">
      {/* HUD Superior: Vistas de cámara, Zoom, Vidrio y Color RGB */}
      <div
        className={`absolute top-3 z-10 flex flex-wrap items-center gap-1.5 bg-zinc-900/85 backdrop-blur-md p-2 rounded-xl border border-zinc-800 text-xs text-zinc-200 shadow-lg transition-all duration-300 ${
          isAsideOpen ? 'left-100' : 'left-3'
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

        {/* Controles de Zoom */}
        <div className="flex items-center gap-1" role="group" aria-label="Controles de zoom">
          <button
            type="button"
            title="Acercar cámara"
            onClick={() => adjustZoom(0.82)}
            className="w-7 h-6 flex items-center justify-center rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold transition cursor-pointer"
          >
            +
          </button>
          <button
            type="button"
            title="Alejar cámara"
            onClick={() => adjustZoom(1.22)}
            className="w-7 h-6 flex items-center justify-center rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold transition cursor-pointer"
          >
            −
          </button>
          <button
            type="button"
            title="Restablecer encuadre"
            onClick={() => triggerCameraView('general')}
            className="px-2 h-6 flex items-center justify-center rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition cursor-pointer"
          >
            Reset
          </button>
        </div>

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

      {/* Lienzo WebGL 100% Offline */}
      <Canvas
        shadows={{ type: THREE.PCFSoftShadowMap }}
        dpr={[1, 2]}
        camera={{ position: CAMERA_PRESETS.general.position, fov: 42 }}
      >
        <color attach="background" args={['#14161c']} />
        <fog attach="fog" args={['#14161c', 10, 26]} />

        <CameraRig
          isAsideOpen={isAsideOpen}
          preset={activePreset}
          controlsRef={controlsRef}
          onPresetComplete={() => setActivePreset(null)}
        />

        <OrbitControls
          ref={controlsRef}
          makeDefault
          target={CAMERA_PRESETS.general.target}
          enableDamping
          dampingFactor={0.07}
          maxDistance={CAMERA_MAX_DISTANCE}
          minDistance={CAMERA_MIN_DISTANCE}
          maxPolarAngle={Math.PI / 2 - 0.04}
          onStart={() => {
            setActivePreset(null)
            setSelectedView(null)
          }}
        />

        {/* Iluminación local de estudio (sin dependencias externas / HDRI) */}
        <hemisphereLight args={['#e2e8f0', '#27272a', 0.95]} />
        <ambientLight intensity={0.35} />

        {/* Key Light principal con frustum de sombras concentrado en la mesa */}
        <directionalLight
          position={[4.5, 7.5, 4.5]}
          intensity={1.75}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0003}
          shadow-normalBias={0.02}
          shadow-camera-near={1}
          shadow-camera-far={20}
          shadow-camera-left={-3.5}
          shadow-camera-right={3.5}
          shadow-camera-top={3.5}
          shadow-camera-bottom={-3.5}
        />

        {/* Fill Light frontal-izquierda para detallar el interior del gabinete */}
        <directionalLight position={[-4, 3, 4.5]} intensity={0.95} color="#dbeafe" />

        {/* Rim Light trasera para recortar la silueta del chasis */}
        <directionalLight position={[-2.5, 4.5, -5]} intensity={0.85} color="#93c5fd" />

        <WorkbenchDesk />
        <ContactShadows
          position={[0, -0.538, 0]}
          opacity={0.68}
          scale={7}
          blur={2.2}
          far={3}
        />

        <PcAssembly
          {...visualProps}
          rgbColor={visualProps?.rgbColor ?? rgbColor}
          showGlass={showGlass}
        />
      </Canvas>
    </div>
  )
}