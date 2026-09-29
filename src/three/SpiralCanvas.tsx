import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { AnimationMixer, Box3, DoubleSide, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Vector3 } from 'three'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../hooks/useReducedMotion'

const MODEL_URL = '/3d/opera-one-spiral-cubes.glb'
const FRAME_PADDING = 1.15

function SpiralModel() {
  const mixerRef = useRef<AnimationMixer | null>(null)
  const modelGroupRef = useRef<Group>(null)
  const prefersReduced = useReducedMotion()
  const { camera, invalidate, size } = useThree()
  const { scene, animations } = useGLTF(MODEL_URL)
  const { model, center, modelSize } = useMemo(() => {
    const clonedScene = scene.clone(true)
    let meshCount = 0

    clonedScene.traverse((object) => {
      if (!(object instanceof Mesh)) return

      meshCount += 1
      object.visible = true
      object.frustumCulled = false
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      object.material = materials.map(() => new MeshBasicMaterial({ color: 0xc8b5ff, side: DoubleSide }))
    })

    const bounds = new Box3().setFromObject(clonedScene)
    const center = bounds.getCenter(new Vector3())
    const modelSize = bounds.getSize(new Vector3())

    if (!meshCount || modelSize.lengthSq() === 0) {
      throw new Error('The Opera One GLB did not contain renderable geometry.')
    }

    return { model: clonedScene, center, modelSize }
  }, [scene])

  useEffect(() => {
    const perspectiveCamera = camera as PerspectiveCamera
    const verticalFov = (perspectiveCamera.fov * Math.PI) / 180
    const heightDistance = modelSize.y / (2 * Math.tan(verticalFov / 2))
    const widthDistance = modelSize.x / (2 * Math.tan(verticalFov / 2) * perspectiveCamera.aspect)
    const distance = Math.max(heightDistance, widthDistance) * FRAME_PADDING

    // oxlint-disable-next-line react/immutability -- Three camera state is intentionally configured after load.
    perspectiveCamera.position.set(0, 0, distance + modelSize.z / 2)
    // oxlint-disable-next-line react/immutability -- Three camera state is intentionally configured after load.
    perspectiveCamera.near = Math.max(0.01, distance / 100)
    // oxlint-disable-next-line react/immutability -- Three camera state is intentionally configured after load.
    perspectiveCamera.far = distance + modelSize.length() * 2
    perspectiveCamera.lookAt(0, 0, 0)
    perspectiveCamera.updateProjectionMatrix()
    invalidate()
  }, [camera, invalidate, modelSize, size.height, size.width])

  useEffect(() => {
    const mixer = new AnimationMixer(model)
    const action = animations[0] ? mixer.clipAction(animations[0]).play() : null

    if (action) {
      action.paused = true
      mixer.setTime(0)
    }

    mixerRef.current = mixer
    return () => {
      mixerRef.current = null
      mixer.stopAllAction()
      mixer.uncacheRoot(model)
    }
  }, [animations, model])

  useEffect(() => {
    const updateFromProgress = (progress: number) => {
      if (modelGroupRef.current) modelGroupRef.current.rotation.z = -Math.PI * 2 * progress
      if (animations[0] && mixerRef.current) mixerRef.current.setTime(animations[0].duration * progress)
      invalidate()
    }

    if (prefersReduced) {
      updateFromProgress(0)
      return undefined
    }

    const trigger = ScrollTrigger.create({
      trigger: '.spiral-experience',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => updateFromProgress(self.progress),
    })

    return () => trigger.kill()
  }, [animations, invalidate, model, prefersReduced])

  return (
    <group ref={modelGroupRef} position={[-center.x, -center.y, -center.z]}>
      <primitive object={model} />
    </group>
  )
}

export default function SpiralCanvas() {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ fov: 45 }}
      style={{ background: 'transparent', position: 'absolute', inset: 0 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <SpiralModel />
    </Canvas>
  )
}
