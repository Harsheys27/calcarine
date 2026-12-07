
import { useEffect, useRef, useState } from 'react'
import { Niivue } from '@niivue/niivue'

const models = {
  left: '/models/left-brain.mz3',
  both: '/models/brain.mz3',
  right: '/models/right-brain.mz3',
}

const orientations = [
  ['ANTERIOR', 0, 0],
  ['POSTERIOR', 180, 0],
  ['LEFT LATERAL', 90, 0],
  ['RIGHT LATERAL', 270, 0],
  ['SUPERIOR', 0, 90],
  ['INFERIOR', 0, -90],
]

const colours = [
  { name: 'Ivory', value: '#d2d2c8' },
  { name: 'Sage', value: '#809b92' },
  { name: 'Slate', value: '#8295b5' },
  { name: 'Copper', value: '#bd8d72' },
  { name: 'White', value: '#ffffff' },
]

function hexToRGBA(hex) {
  return new Uint8Array([
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
    255,
  ])
}

export default function BrainViewer() {
  const viewerRef = useRef(null)
  const containerRef = useRef(null)
  const nvRef = useRef(null)

  const [mode, setMode] = useState('both')
  const [status, setStatus] = useState('Initializing...')
  const [ready, setReady] = useState(false)
  const [opacity, setOpacity] = useState(100)
  const [colour, setColour] = useState('#d2d2c8')
  const [rotating, setRotating] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [revision, setRevision] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [advanced, setAdvanced] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    const canvas = document.createElement('canvas')

    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'

    container.appendChild(canvas)

    let cancelled = false

    const nv = new Niivue({
      backColor: [0.035, 0.043, 0.055, 1],
      show3Dcrosshair: false,
    })

    async function initialize() {
      try {
        await nv.attachToCanvas(canvas)

        if (cancelled) return

        nv.setSliceType(nv.sliceTypeRender)

        await nv.loadMeshes([
          {
            url: models[mode],
            rgba255: [210, 210, 200, 255],
            opacity: 1,
          },
        ])

        if (cancelled) return

        nvRef.current = nv
        nv.setRenderAzimuthElevation(110, 15)

        setReady(true)
        setStatus('ICBM152 / SURFACE LOADED')
      } catch (error) {
        console.error(error)

        if (!cancelled) {
          setStatus('ERROR: ' + error.message)
        }
      }
    }

    initialize()

    return () => {
      cancelled = true

      if (nvRef.current === nv) {
        nvRef.current = null
      }

      nv.cleanup?.()
      canvas.remove()
    }
  }, [mode, revision])

  useEffect(() => {
    const nv = nvRef.current

    if (!ready || !nv || !nv.meshes.length) return

    const mesh = nv.meshes[0]

    nv.setMeshProperty(
      mesh.id,
      'opacity',
      opacity / 100
    )

    nv.drawScene()
  }, [opacity, ready])

  useEffect(() => {
    const nv = nvRef.current

    if (!ready || !nv || !nv.meshes.length) return

    nv.setMeshProperty(
      nv.meshes[0].id,
      'rgba255',
      hexToRGBA(colour)
    )

    nv.drawScene()
  }, [colour, ready])

  useEffect(() => {
    if (!rotating || !ready) return

    let frame
    let previous = 0

    function animate(time) {
      const nv = nvRef.current

      if (!nv) return

      const delta = previous
        ? Math.min(time - previous, 50)
        : 0

      previous = time

      const azimuth = nv.scene.renderAzimuth
      const elevation = nv.scene.renderElevation

      nv.setRenderAzimuthElevation(
        (azimuth + delta * speed * 0.025) % 360,
        elevation
      )

      frame = requestAnimationFrame(animate)
    }

    frame = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(frame)
  }, [rotating, speed, ready])

  useEffect(() => {
    function handleFullscreen() {
      setExpanded(
        document.fullscreenElement === viewerRef.current
      )
    }

    document.addEventListener(
      'fullscreenchange',
      handleFullscreen
    )

    return () => {
      document.removeEventListener(
        'fullscreenchange',
        handleFullscreen
      )
    }
  }, [])

  function changeMode(nextMode) {
    if (nextMode === mode) return

    setReady(false)
    setRotating(false)
    setStatus('Loading cortical surface...')
    setMode(nextMode)
  }

  function setOrientation(azimuth, elevation) {
    setRotating(false)

    nvRef.current?.setRenderAzimuthElevation(
      azimuth,
      elevation
    )
  }

  function resetView() {
    setReady(false)
    setRotating(false)
    setOpacity(100)
    setColour('#d2d2c8')
    setSpeed(1)
    setStatus('Resetting specimen...')
    setRevision(value => value + 1)
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await viewerRef.current.requestFullscreen()
      }
    } catch (error) {
      setStatus('Fullscreen unavailable')
      console.error(error)
    }
  }

  return (
    <div className="brain-viewer" ref={viewerRef}>

      <div className="brain-viewer-header">
        <span>SPECIMEN / 001</span>

        <div className="viewer-header-actions">
          <span>ICBM152</span>

          <button onClick={toggleFullscreen}>
            {expanded ? 'EXIT ⤡' : 'EXPAND ⤢'}
          </button>
        </div>
      </div>

      <div
        className="brain-canvas"
        ref={containerRef}
      />

      <div className="brain-controls">
        {[
          ['left', 'LEFT'],
          ['both', 'BILATERAL'],
          ['right', 'RIGHT'],
        ].map(([value, label]) => (
          <button
            key={value}
            disabled={!ready}
            className={mode === value ? 'active' : ''}
            onClick={() => changeMode(value)}
          >
            {label}
          </button>
        ))}

        <button
          disabled={!ready}
          onClick={resetView}
        >
          RESET
        </button>
      </div>

      <button
        className="advanced-toggle"
        onClick={() => setAdvanced(!advanced)}
      >
        <span>ADVANCED VISUALIZATION</span>
        <span>{advanced ? '−' : '+'}</span>
      </button>

      {advanced && (
        <div className="advanced-controls">

          <div className="control-section">
            <div className="control-label">
              ANATOMICAL ORIENTATION
            </div>

            <div className="orientation-grid">
              {orientations.map(([label, az, el]) => (
                <button
                  key={label}
                  disabled={!ready}
                  onClick={() => setOrientation(az, el)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-section">
            <div className="control-label">
              <span>SURFACE OPACITY</span>
              <span>{opacity}%</span>
            </div>

            <input
              type="range"
              min="10"
              max="100"
              value={opacity}
              onChange={event =>
                setOpacity(Number(event.target.value))
              }
            />
          </div>

          <div className="control-section">
            <div className="control-label">
              SURFACE PIGMENTATION
            </div>

            <div className="colour-options">
              {colours.map(item => (
                <button
                  key={item.name}
                  title={item.name}
                  aria-label={item.name}
                  aria-pressed={colour === item.value}
                  className={
                    colour === item.value
                      ? 'colour-swatch selected'
                      : 'colour-swatch'
                  }
                  style={{ background: item.value }}
                  onClick={() => setColour(item.value)}
                />
              ))}
            </div>
          </div>

          <div className="control-section">
            <div className="control-label">
              AUTOMATED ROTATION
            </div>

            <button
              className={
                rotating
                  ? 'rotation-button active'
                  : 'rotation-button'
              }
              disabled={!ready}
              onClick={() => setRotating(!rotating)}
            >
              {rotating ? 'Ⅱ PAUSE ROTATION' : '▶ START ROTATION'}
            </button>

            <div className="control-label speed-label">
              <span>ROTATION VELOCITY</span>
              <span>{speed.toFixed(1)}×</span>
            </div>

            <input
              type="range"
              min="0.5"
              max="3"
              step="0.5"
              value={speed}
              onChange={event =>
                setSpeed(Number(event.target.value))
              }
            />
          </div>

        </div>
      )}

      <div className="brain-viewer-footer">
        <span>{status}</span>
        <span>DRAG TO ROTATE</span>
      </div>

    </div>
  )
}
