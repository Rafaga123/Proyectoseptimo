// apps/web/src/scene/ModelLoader.tsx

/**
 * 
 */

// Imports Generales
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode,} from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import { SkeletonUtils } from 'three-stdlib'
import type { PartModelUrl } from './types'


// Placeholder del modelo 3d donde se va a cargar 
export function LoadingPlaceholder({position = [0, 0, 0], size = [0.3, 0.3, 0.3], color = '#3b82f6', groundAligned = false,
}: {
  position?: [number, number, number]
  size?: [number, number, number]
  color?: string
  groundAligned?: boolean
}) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const mat = meshRef.current.material as THREE.MeshBasicMaterial
    mat.opacity = 0.14 + Math.sin(clock.elapsedTime * 5) * 0.08
  })

  const yPos = groundAligned ? position[1] + size[1] / 2 : position[1]

  return (
    <mesh ref={meshRef} position={[position[0], yPos, position[2]]}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={color} wireframe transparent opacity={0.18} />
    </mesh>
  )
}

//
export class ModelErrorBoundary extends Component<
  { fallback?: ReactNode; resetKey: string; children: ReactNode },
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
    return this.state.hasError ? (this.props.fallback ?? null) : this.props.children
  }
}



interface FadeMaterialEntry {
  material: THREE.Material
  targetOpacity: number
  originallyTransparent: boolean
}



export function GlbMesh({
  url ,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  fitSize,
  autoGround = false,
  showGlass = true,
  playAnimations = true,
}: {
  url: PartModelUrl
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
  fitSize?: number
  autoGround?: boolean
  showGlass?: boolean
  playAnimations?: boolean
}) {

  const groupRef = useRef<THREE.Group>(null)
  const fadeProgress = useRef(0)

  const { scene, animations } = useGLTF(url)

  
  const { clonedScene, normScale, normOffset, glassMeshes, fadeEntries } = useMemo(() => {
    const clone = SkeletonUtils.clone(scene)
    const glasses: THREE.Mesh[] = []
    const entries: FadeMaterialEntry[] = []

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.castShadow = true
        mesh.receiveShadow = true

        const rawMats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        const clonedMats = rawMats.map((m) => {
          const mat = m.clone() as THREE.MeshStandardMaterial
          const isGlassName = /glass|vidrio|tempered|panel_lateral/i.test(
            `${mesh.name} ${mat.name ?? ''}`
          )

          if (mat.transparent || isGlassName) {
            glasses.push(mesh)
            mat.depthWrite = false
          }

          entries.push({
            material: mat,
            targetOpacity: mat.transparent ? mat.opacity : 1,
            originallyTransparent: mat.transparent,
          })

          mat.transparent = true
          mat.opacity = 0
          return mat
        })

        mesh.material = Array.isArray(mesh.material) ? clonedMats : clonedMats[0]
      }
    })

    let computedScale = 1
    const offset = new THREE.Vector3(0, 0, 0)

    if (fitSize || autoGround) {
      const box = new THREE.Box3().setFromObject(clone)
      const size = new THREE.Vector3()
      const center = new THREE.Vector3()
      box.getSize(size)
      box.getCenter(center)

      const maxDim = Math.max(size.x, size.y, size.z)
      if (fitSize && maxDim > 0) {
        computedScale = fitSize / maxDim
      }

      if (autoGround) {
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
      fadeEntries: entries,
    }
  }, [scene, fitSize, autoGround])

  useEffect(() => {
    fadeProgress.current = 0
  }, [clonedScene])

  useFrame((_, delta) => {
    if (fadeProgress.current >= 1) return

    fadeProgress.current = Math.min(1, fadeProgress.current + delta * 2.8)
    const eased = 1 - Math.pow(1 - fadeProgress.current, 3)

    for (const entry of fadeEntries) {
      entry.material.opacity = entry.targetOpacity * eased
      if (fadeProgress.current >= 1 && !entry.originallyTransparent) {
        entry.material.transparent = false
        entry.material.needsUpdate = true
      }
    }
  })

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

  const finalScale: [number,number,number] = Array.isArray(scale) 
  ? [scale[0] * normScale, scale[1] * normScale, scale[2] * normScale]
  : [scale * normScale, scale * normScale, scale * normScale]

  return (
    <group position={position} rotation={rotation}>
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

export function ModelSlot({
  url,
  position = [0, 0, 0],
  rotation,
  scale,
  fitSize,
  autoGround = false,
  placeholderSize = [0.24, 0.24, 0.24],
  rgbColor = '#3b82f6',
  showGlass,
}: {
  url?: PartModelUrl
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
  fitSize?: number
  autoGround?: boolean
  placeholderSize?: [number, number, number]
  rgbColor?: string
  showGlass?: boolean
}) {

  // Si no existe ninguna url, retorna null
  if (!url) return null

  return (
    <ModelErrorBoundary resetKey={url}>
      <Suspense
        fallback={
          <LoadingPlaceholder
            position={position}
            size={placeholderSize}
            color={rgbColor}
            groundAligned={autoGround || Boolean(autoGround)}
          />
        }
      >
        <GlbMesh
          url={url}
          position={position}
          rotation={rotation}
          scale={scale}
          fitSize={fitSize}
          autoGround={autoGround}
          showGlass={showGlass}
        />
      </Suspense>
    </ModelErrorBoundary>
  )
}