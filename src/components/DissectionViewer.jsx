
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
  useThree,
} from '@react-three/fiber'

import {
  OrbitControls,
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

// GLOBAL RENDERING MODES

function AnatomicalStructure({
  renderMode = 'standard',
  globalOpacity = 1,
  structure,
  sourceModels,
  assemblyCenter,
  clippingPlanes,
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
          child.material.clippingPlanes =
            clippingPlanes

          const effectiveOpacity =
            THREE.MathUtils.clamp(
              opacity * globalOpacity,
              0,
              1
            )

          const isXray = renderMode === 'xray'

          child.material.color.set(
            isXray ? '#71cbdc' : structure.color
          )

          child.material.wireframe =
            renderMode === 'wireframe'

          child.material.roughness =
            isXray ? 0.35 : 0.78

          child.material.opacity =
            effectiveOpacity

          child.material.transparent =
            effectiveOpacity < 1

          child.material.depthWrite =
            effectiveOpacity === 1

          child.material.emissive.set(
            selected
              ? '#809b92'
              : isXray
                ? '#164e63'
                : '#000000'
          )

          child.material.emissiveIntensity =
            selected
              ? 0.35
              : isXray
                ? 0.25
                : 0

          child.material.needsUpdate = true
        }
      })
    })
  }, [
    objects,
    opacity,
    selected,
    clippingPlanes,
    renderMode,
    globalOpacity,
    structure.color,
  ])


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

        if (
          clippingPlanes.some(
            (plane) =>
              plane.distanceToPoint(event.point) < 0
          )
        ) return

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



// ANATOMICAL CAMERA DIRECTIONS

const ANATOMICAL_DIRECTIONS = {
  anterior: [0, 0, 1],
  posterior: [0, 0, -1],
  left: [1, 0, 0],
  right: [-1, 0, 0],
  superior: [0, 1, 0.001],
  inferior: [0, -1, 0.001],
}


// INTELLIGENT CAMERA FRAMING

function IntelligentCamera({
  structureModels,
  assemblyCenter,
  hiddenStructures,
  explosion,
  cameraRequest,
}) {
  const { camera, controls, size } = useThree()

  const destination = useRef(null)
  const lastRequest = useRef(null)

  const visibilityKey = [...hiddenStructures]
    .sort()
    .join('|')

  useEffect(() => {
    if (!controls) return

    const cancel = () => {
      destination.current = null
    }

    controls.addEventListener('start', cancel)

    return () => {
      controls.removeEventListener('start', cancel)
    }
  }, [controls])

  useEffect(() => {
    if (!controls || size.height === 0) return

    const bounds = new THREE.Box3()

    const rotation = new THREE.Matrix4()
      .makeRotationX(-Math.PI / 2)

    const hidden = new Set(
      visibilityKey.split('|').filter(Boolean)
    )

    structureModels.forEach(({ structure, models }) => {
      if (hidden.has(structure.id)) return

      const structureBounds = new THREE.Box3()

      models.forEach((model) => {
        model.updateMatrixWorld(true)
        structureBounds.expandByObject(model)
      })

      if (structureBounds.isEmpty()) return

      const center = structureBounds.getCenter(
        new THREE.Vector3()
      )

      const direction = center
        .clone()
        .sub(assemblyCenter)

      if (direction.lengthSq() < 0.000001) {
        direction.set(0, 0, 1)
      } else {
        direction.normalize()
      }

      const offset = direction.multiplyScalar(
        explosion * EXPLOSION_DISTANCE
      )

      structureBounds.translate(
        assemblyCenter.clone().negate().add(offset)
      )

      structureBounds.applyMatrix4(rotation)

      bounds.union(structureBounds)
    })

    if (bounds.isEmpty()) {
      destination.current = null
      return
    }

    const sphere = bounds.getBoundingSphere(
      new THREE.Sphere()
    )

    const verticalFov = THREE.MathUtils.degToRad(
      camera.fov
    )

    const horizontalFov = 2 * Math.atan(
      Math.tan(verticalFov / 2) *
      (size.width / size.height)
    )

    const limitingFov = Math.min(
      verticalFov,
      horizontalFov
    )

    const distance = Math.max(
      10,
      sphere.radius /
      Math.sin(limitingFov / 2) * 1.12
    )

    let requestedDirection =
      destination.current?.direction ?? null

    if (cameraRequest !== lastRequest.current) {
      lastRequest.current = cameraRequest

      const vector =
        ANATOMICAL_DIRECTIONS[cameraRequest?.view]

      requestedDirection = vector
        ? new THREE.Vector3(...vector).normalize()
        : null
    }

    destination.current = {
      target: sphere.center.clone(),
      distance,
      direction: requestedDirection,
    }

  }, [
    camera,
    controls,
    structureModels,
    assemblyCenter,
    visibilityKey,
    explosion,
    cameraRequest,
    size.width,
    size.height,
  ])

  useFrame((_, delta) => {
    if (!controls || !destination.current) return

    const {
      target,
      distance,
      direction: desiredDirection,
    } = destination.current

    const direction = camera.position
      .clone()
      .sub(controls.target)

    const currentDistance = direction.length()

    if (currentDistance < 0.001) {
      direction.set(0, 0, 1)
    } else {
      direction.normalize()
    }

    const alpha = 1 - Math.exp(-5 * delta)

    if (desiredDirection) {
      const rotation = new THREE.Quaternion()
        .setFromUnitVectors(
          direction,
          desiredDirection
        )

      const step = new THREE.Quaternion()
        .slerp(rotation, alpha)

      direction.applyQuaternion(step).normalize()
    }

    controls.target.lerp(target, alpha)

    const nextDistance = THREE.MathUtils.lerp(
      currentDistance,
      distance,
      alpha
    )

    camera.position.copy(
      controls.target.clone().addScaledVector(
        direction,
        nextDistance
      )
    )

    controls.update()

    if (
      controls.target.distanceTo(target) < 0.01 &&
      Math.abs(nextDistance - distance) < 0.01 &&
      (
        !desiredDirection ||
        direction.angleTo(desiredDirection) < 0.002
      )
    ) {
      controls.target.copy(target)

      if (desiredDirection) {
        direction.copy(desiredDirection)
      }

      camera.position.copy(
        target.clone().addScaledVector(
          direction,
          distance
        )
      )

      controls.update()
      destination.current = null
    }
  })

  return null
}


// COMPLETE ANATOMICAL ASSEMBLY

function BrainAssembly({
  renderMode,
  globalOpacity,
  section,
  cameraRequest,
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



  // ANATOMICAL CLIPPING ENGINE

  const anatomicalBounds = useMemo(() => {
    const bounds = new THREE.Box3()

    loadedModels.forEach((model) => {
      model.updateMatrixWorld(true)
      bounds.expandByObject(model)
    })

    bounds.translate(
      assemblyCenter.clone().negate()
    )

    bounds.applyMatrix4(
      new THREE.Matrix4()
        .makeRotationX(-Math.PI / 2)
    )

    return bounds
  }, [loadedModels, assemblyCenter])



  // ADVANCED SECTION GEOMETRY

  const sectionGeometry = useMemo(() => {
    if (!section?.enabled) return null

    const axis = {
      sagittal: 'x',
      coronal: 'z',
      axial: 'y',
    }[section.axis] ?? 'x'

    const clearance =
      explosion * EXPLOSION_DISTANCE

    const minimum =
      anatomicalBounds.min[axis] - clearance

    const maximum =
      anatomicalBounds.max[axis] + clearance

    const span = maximum - minimum

    const coordinate = THREE.MathUtils.lerp(
      minimum,
      maximum,
      THREE.MathUtils.clamp(
        section.position / 100, 0, 1
      )
    )

    const normal = new THREE.Vector3()
    normal[axis] = 1

    const makePlane = (position, sign) => {
      const direction = normal.clone()
        .multiplyScalar(sign)

      const point = new THREE.Vector3()
      point[axis] = position

      return new THREE.Plane()
        .setFromNormalAndCoplanarPoint(
          direction,
          point
        )
    }

    const thickness =
      span * (section.thickness ?? 15) / 100

    const slab = section.mode === 'slab'

    const positions = slab
      ? [
          coordinate - thickness / 2,
          coordinate + thickness / 2,
        ]
      : [coordinate]

    const planes = slab
      ? [
          makePlane(positions[0], 1),
          makePlane(positions[1], -1),
        ]
      : [
          makePlane(
            coordinate,
            section.reverse ? -1 : 1
          ),
        ]

    const size = anatomicalBounds.getSize(
      new THREE.Vector3()
    )

    const planeSize =
      Math.max(size.x, size.y, size.z)
      + clearance * 2 + 20

    return {
      planes,
      positions,
      axis,
      planeSize,
    }

  }, [section, anatomicalBounds, explosion])

  const clippingPlanes = useMemo(
    () => sectionGeometry?.planes ?? [],
    [sectionGeometry]
  )


  // RENDER COMPLETE BRAIN

  return (
    <>
      {section?.showPlane && sectionGeometry &&
        sectionGeometry.positions.map(
          (coordinate, index) => {

            const position = [0, 0, 0]
            const axisIndex = {
              x: 0,
              y: 1,
              z: 2,
            }[sectionGeometry.axis]

            position[axisIndex] = coordinate

            const rotation = {
              x: [0, Math.PI / 2, 0],
              y: [-Math.PI / 2, 0, 0],
              z: [0, 0, 0],
            }[sectionGeometry.axis]

            return (
              <mesh
                key={index}
                position={position}
                rotation={rotation}
                raycast={() => null}
              >
                <planeGeometry
                  args={[
                    sectionGeometry.planeSize,
                    sectionGeometry.planeSize,
                  ]}
                />
                <meshBasicMaterial
                  color="#80bda5"
                  transparent
                  opacity={0.13}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )
          }
        )
      }

      <IntelligentCamera
        cameraRequest={cameraRequest}
        structureModels={structureModels}
        assemblyCenter={assemblyCenter}
        hiddenStructures={hiddenStructures}
        explosion={explosion}
      />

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
              renderMode={renderMode}
              globalOpacity={globalOpacity}

              clippingPlanes={clippingPlanes}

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
    </>
  )
}



// ANATOMICAL CAPTURE ENGINE

function CaptureEngine({ captureRef }) {
  const { gl, scene, camera } = useThree()

  useEffect(() => {
    captureRef.current = async (scale, renderMode) => {

      const originalSize = gl.getSize(
        new THREE.Vector2()
      )

      const originalRatio = gl.getPixelRatio()

      const originalTarget = gl.getRenderTarget()

      const nativeSize = gl.getDrawingBufferSize(
        new THREE.Vector2()
      )

      const width = Math.round(
        nativeSize.x * scale
      )

      const height = Math.round(
        nativeSize.y * scale
      )

      const context = gl.getContext()

      const maxRenderbuffer = context.getParameter(
        context.MAX_RENDERBUFFER_SIZE
      )

      const maxViewport = context.getParameter(
        context.MAX_VIEWPORT_DIMS
      )

      const maxSize = Math.min(
        gl.capabilities.maxTextureSize,
        maxRenderbuffer
      )

      if (
        width > maxSize ||
        height > maxSize ||
        width > maxViewport[0] ||
        height > maxViewport[1] ||
        width * height > 32000000
      ) {
        throw new Error(
          'Export resolution exceeds safe GPU limits. ' +
          'Choose a lower resolution.'
        )
      }

      let blobPromise

      try {
        gl.setRenderTarget(null)

        gl.setPixelRatio(1)

        gl.setSize(width, height, false)

        gl.render(scene, camera)

        blobPromise = new Promise(
          (resolve, reject) => {
            gl.domElement.toBlob((blob) => {
              if (blob) {
                resolve(blob)
              } else {
                reject(
                  new Error('PNG encoding failed.')
                )
              }
            }, 'image/png')
          }
        )

      } finally {
        gl.setPixelRatio(originalRatio)

        gl.setSize(
          originalSize.x,
          originalSize.y,
          false
        )

        gl.setRenderTarget(originalTarget)

        gl.render(scene, camera)
      }

      const blob = await blobPromise

      const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-')

      const filename =
        `CALCARINE-SECTIO-${renderMode}-` +
        `${width}x${height}-${timestamp}.png`

      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')

      link.href = url
      link.download = filename

      document.body.appendChild(link)

      link.click()
      link.remove()

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        10000
      )

      return { width, height, filename }
    }

    return () => {
      captureRef.current = null
    }

  }, [gl, scene, camera, captureRef])

  return null
}


// MAIN DISSECTION VIEWER

export default function DissectionViewer({
  captureRef,
  renderMode = 'standard',
  globalOpacity = 1,
  section = null,
  cameraRequest = null,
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
        minHeight: '0px',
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

        onCreated={({ gl }) => {
          gl.localClippingEnabled = true
        }}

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

            <BrainAssembly
              renderMode={renderMode}
              globalOpacity={globalOpacity}
              section={section}
              cameraRequest={cameraRequest}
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
          
        </Suspense>

        <CaptureEngine captureRef={captureRef} />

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
