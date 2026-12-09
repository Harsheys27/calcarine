
import {
  Suspense,
  useMemo,
  useRef,
  useEffect,
  useLayoutEffect,
} from 'react'

import {
  Canvas,
  useLoader,
  useFrame,
} from '@react-three/fiber'

import {
  OrbitControls,
  Bounds,
  Html,
} from '@react-three/drei'

import * as THREE from 'three'

import { OBJLoader } from 'three/addons/loaders/OBJLoader.js'

import {
  dissectionStructures,
  getModelPath,
} from '../data/dissection'


// EXPLOSION CONFIGURATION

const EXPLOSION_DISTANCE = 85
const ANIMATION_SPEED = 6

const allModelPaths = [
  ...new Set(
    dissectionStructures.flatMap((structure) =>
      structure.files.map(getModelPath)
    )
  ),
]


// MODEL LOADING INDICATOR

function LoadingIndicator() {
  return (
    <Html center>
      <div
        style={{
          color: '#809b92',
          fontSize: '11px',
          letterSpacing: '3px',
          whiteSpace: 'nowrap',
        }}
      >
        LOADING ANATOMICAL MODELS...
      </div>
    </Html>
  )
}


// INDIVIDUAL ANATOMICAL STRUCTURE

function AnatomicalStructure({
  structure,
  sourceModels,
  assemblyCenter,
  visible,
  opacity,
  selected,
  onSelect,
  explosion = 0,
}) {
  const groupRef = useRef(null)

  const targetPosition = useMemo(
    () => new THREE.Vector3(),
    []
  )

  const objects = useMemo(() => {
    return sourceModels.map((model) => {
      const clone = model.clone(true)

      clone.traverse((child) => {
        if (child.isMesh) {
          child.material =
            new THREE.MeshStandardMaterial({
              color: structure.color,
              roughness: 0.78,
              metalness: 0.02,
              side: THREE.DoubleSide,
            })
        }
      })

      return clone
    })
  }, [sourceModels, structure.color])


  // CALCULATE ORIGINAL STRUCTURE CENTRE

  const structureCenter = useMemo(() => {
    const bounds = new THREE.Box3()

    sourceModels.forEach((model) => {
      model.updateMatrixWorld(true)
      bounds.expandByObject(model)
    })

    return bounds.getCenter(
      new THREE.Vector3()
    )
  }, [sourceModels])


  // GEOMETRY-BASED EXPLOSION DIRECTION

  const explosionDirection = useMemo(() => {
    const direction = structureCenter
      .clone()
      .sub(assemblyCenter)

    if (direction.lengthSq() < 0.000001) {
      return new THREE.Vector3(0, 0, 1)
    }

    return direction.normalize()
  }, [structureCenter, assemblyCenter])


  // SMOOTH EXPLOSION ANIMATION

  useFrame((_, delta) => {
    if (!groupRef.current) return

    const amount = THREE.MathUtils.clamp(
      explosion,
      0,
      1
    )

    targetPosition
      .copy(explosionDirection)
      .multiplyScalar(
        amount * EXPLOSION_DISTANCE
      )

    groupRef.current.position.lerp(
      targetPosition,
      1 - Math.exp(-ANIMATION_SPEED * delta)
    )

    // SNAP TO EXACT ORIGINAL POSITION

    if (
      groupRef.current.position.distanceToSquared(
        targetPosition
      ) < 0.00001
    ) {
      groupRef.current.position.copy(
        targetPosition
      )
    }
  })


  // UPDATE MATERIAL PROPERTIES

  useLayoutEffect(() => {
    objects.forEach((object) => {
      object.traverse((child) => {
        if (child.isMesh) {
          child.material.opacity = opacity

          child.material.transparent =
            opacity < 1

          child.material.depthWrite =
            opacity === 1

          child.material.emissive.set(
            selected
              ? '#809b92'
              : '#000000'
          )

          child.material.emissiveIntensity =
            selected ? 0.25 : 0

          child.material.needsUpdate = true
        }
      })
    })
  }, [objects, opacity, selected])


  // MATERIAL CLEANUP

  useEffect(() => {
    return () => {
      objects.forEach((object) => {
        object.traverse((child) => {
          if (child.isMesh) {
            child.material.dispose()
          }
        })
      })
    }
  }, [objects])


  // RENDER STRUCTURE

  return (
    <group
      ref={groupRef}
      visible={visible}
      onClick={(event) => {
        if (!visible) return

        event.stopPropagation()
        onSelect?.(structure.id)
      }}
    >
      {objects.map((object, index) => (
        <primitive
          key={structure.files[index]}
          object={object}
        />
      ))}
    </group>
  )
}


// COMPLETE ANATOMICAL ASSEMBLY

function BrainAssembly({
  hiddenStructures,
  structureOpacity,
  selectedStructure,
  onSelect,
  explosion = 0,
}) {
  const loadedModels = useLoader(
    OBJLoader,
    allModelPaths
  )


  // MAP FILE PATHS TO LOADED MODELS

  const modelMap = useMemo(() => {
    return new Map(
      allModelPaths.map((path, index) => [
        path,
        loadedModels[index],
      ])
    )
  }, [loadedModels])


  // GROUP MODELS BY ANATOMICAL STRUCTURE

  const structureModels = useMemo(() => {
    return dissectionStructures.map(
      (structure) => ({
        structure,

        models: structure.files.map(
          (file) =>
            modelMap.get(getModelPath(file))
        ),
      })
    )
  }, [modelMap])


  // CALCULATE ORIGINAL BRAIN CENTRE

  const assemblyCenter = useMemo(() => {
    const bounds = new THREE.Box3()

    loadedModels.forEach((model) => {
      model.updateMatrixWorld(true)
      bounds.expandByObject(model)
    })

    return bounds.getCenter(
      new THREE.Vector3()
    )
  }, [loadedModels])


  // RENDER COMPLETE BRAIN

  return (
    <group
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <group
        position={[
          -assemblyCenter.x,
          -assemblyCenter.y,
          -assemblyCenter.z,
        ]}
      >
        {structureModels.map(
          ({ structure, models }) => (
            <AnatomicalStructure
              key={structure.id}

              structure={structure}

              sourceModels={models}

              assemblyCenter={assemblyCenter}

              explosion={explosion}

              visible={
                !hiddenStructures.includes(
                  structure.id
                )
              }

              opacity={
                structureOpacity[
                  structure.id
                ] ?? 1
              }

              selected={
                selectedStructure ===
                structure.id
              }

              onSelect={onSelect}
            />
          )
        )}
      </group>
    </group>
  )
}


// MAIN DISSECTION VIEWER

export default function DissectionViewer({
  hiddenStructures = [],
  structureOpacity = {},
  selectedStructure = null,
  onSelect,
  autoRotate = false,
  explosion = 0,
}) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: '500px',
        position: 'relative',
        background: '#0b100f',
        overflow: 'hidden',
      }}
    >
      <Canvas
        camera={{
          position: [0, 0, 500],
          fov: 40,
          near: 0.1,
          far: 100000,
        }}

        dpr={[1, 2]}

        gl={{
          antialias: true,
          alpha: false,
        }}

        onPointerMissed={() =>
          onSelect?.(null)
        }
      >

        {/* BACKGROUND */}

        <color
          attach="background"
          args={['#0b100f']}
        />


        {/* ANATOMICAL LIGHTING */}

        <ambientLight intensity={0.45} />

        <hemisphereLight
          args={[
            '#ffffff',
            '#34443e',
            0.8,
          ]}
        />

        <directionalLight
          position={[200, 300, 400]}
          intensity={1.8}
        />

        <directionalLight
          position={[-200, 100, -200]}
          intensity={0.8}
        />

        <directionalLight
          position={[0, -200, 100]}
          intensity={0.4}
        />


        {/* CAMERA CONTROLS */}

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          enableZoom
          enablePan
          enableRotate
          autoRotate={autoRotate}
          autoRotateSpeed={0.7}
          zoomSpeed={0.8}
          rotateSpeed={0.6}
        />


        {/* ANATOMICAL MODEL */}

        <Suspense
          fallback={<LoadingIndicator />}
        >
          <Bounds
            fit
            clip
            margin={1.6}
          >
            <BrainAssembly
              hiddenStructures={
                hiddenStructures
              }

              structureOpacity={
                structureOpacity
              }

              selectedStructure={
                selectedStructure
              }

              onSelect={onSelect}

              explosion={explosion}
            />
          </Bounds>
        </Suspense>

      </Canvas>


      {/* VIEWER TITLE */}

      <div
        style={{
          position: 'absolute',
          top: '18px',
          left: '20px',
          color: '#809b92',
          fontSize: '10px',
          letterSpacing: '3px',
          pointerEvents: 'none',
        }}
      >
        SECTIO / 3D ANATOMICAL ENGINE
      </div>


      {/* EXPLOSION STATUS */}

      <div
        style={{
          position: 'absolute',
          top: '18px',
          right: '20px',
          color: '#809b92',
          fontSize: '10px',
          letterSpacing: '2px',
          pointerEvents: 'none',
        }}
      >
        {explosion === 0
          ? 'ASSEMBLED'
          : `EXPLODED / ${Math.round(
              explosion * 100
            )}%`}
      </div>


      {/* INTERACTION INSTRUCTIONS */}

      <div
        style={{
          position: 'absolute',
          bottom: '18px',
          left: '20px',
          color: '#697a73',
          fontSize: '10px',
          letterSpacing: '1px',
          pointerEvents: 'none',
        }}
      >
        DRAG TO ROTATE · SCROLL TO ZOOM · RIGHT DRAG TO PAN
      </div>

    </div>
  )
}
