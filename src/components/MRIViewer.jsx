
import { useEffect, useRef, useState } from 'react'
import { Niivue } from '@niivue/niivue'

export default function MRIViewer() {
  const containerRef = useRef(null)
  const nvRef = useRef(null)
  const intensityRef = useRef(null)

  const [ready, setReady] = useState(false)
  const [view, setView] = useState('multi')
  const [status, setStatus] = useState('INITIALIZING MRI ENGINE')
  const [crosshair, setCrosshair] = useState(true)
  const [revision, setRevision] = useState(0)

  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(100)
  const [colormap, setColormap] = useState('gray')
  const [coordinates, setCoordinates] = useState([0, 0, 0])

  const [slices, setSlices] = useState([50, 50, 50])
  const [zoom, setZoom] = useState(100)
  const [orientation, setOrientation] = useState(true)

  function synchronizeLocation(nv) {
    const position = nv.scene.crosshairPos

    if (!position) return

    const fractions = Array.from(position).slice(0, 3)

    if (!fractions.every(Number.isFinite)) return

    setSlices(
      fractions.map(value =>
        Math.max(0, Math.min(100, Math.round(value * 100)))
      )
    )

    const mm = Array.from(nv.frac2mm(position)).slice(0, 3)

    if (mm.every(Number.isFinite)) {
      setCoordinates(mm)
    }
  }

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
      crosshairColor: [0.5, 0.7, 0.65, 1],
      crosshairWidth: 1,
      show3Dcrosshair: true,
      isColorbar: false,
    })

    nv.onLocationChange = () => {
      if (!cancelled && nv.volumes.length > 0) {
        synchronizeLocation(nv)
      }
    }

    async function initialize() {
      try {
        await nv.attachToCanvas(canvas)

        if (cancelled) return

        await nv.loadVolumes([
          {
            url: '/scans/mni152.nii.gz',
            name: 'mni152.nii.gz',
            colormap: 'gray',
            opacity: 1,
          },
        ])

        if (cancelled) return

        nv.setSliceType(nv.sliceTypeMultiplanar)

        nvRef.current = nv

        intensityRef.current = {
          min: nv.volumes[0].cal_min,
          max: nv.volumes[0].cal_max,
        }

        synchronizeLocation(nv)

        setReady(true)
        setStatus('MNI152 / VOLUME LOADED')
      } catch (error) {
        console.error(error)

        if (!cancelled) {
          setStatus('ERROR / ' + error.message)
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
  }, [revision])

  function changeView(nextView) {
    const nv = nvRef.current

    if (!nv) return

    const views = {
      axial: nv.sliceTypeAxial,
      coronal: nv.sliceTypeCoronal,
      sagittal: nv.sliceTypeSagittal,
      multi: nv.sliceTypeMultiplanar,
      render: nv.sliceTypeRender,
    }

    nv.setSliceType(views[nextView])
    setView(nextView)
  }

  function changeColormap(value) {
    const nv = nvRef.current

    if (!nv || !nv.volumes[0]) return

    nv.volumes[0].colormap = value
    nv.updateGLVolume()

    setColormap(value)
  }

  function adjustIntensity(b, c) {
    const nv = nvRef.current
    const original = intensityRef.current

    if (!nv || !original || !nv.volumes[0]) return

    const range = original.max - original.min
    const center = (original.max + original.min) / 2

    const shift = ((100 - b) / 100) * range
    const width = range * (100 / c)

    nv.volumes[0].cal_min = center + shift - width / 2
    nv.volumes[0].cal_max = center + shift + width / 2

    nv.updateGLVolume()

    setBrightness(b)
    setContrast(c)
  }

  function resetIntensity() {
    adjustIntensity(100, 100)
    changeColormap('gray')
  }

  function changeSlice(axis, value) {
    const nv = nvRef.current

    if (!nv) return

    nv.scene.crosshairPos[axis] = value / 100

    nv.drawScene()
    synchronizeLocation(nv)
  }

  function changeZoom(value) {
    const nv = nvRef.current

    if (!nv) return

    if (nv.scene.pan2Dxyzmm) {
      nv.scene.pan2Dxyzmm[3] = value / 100
    }

    nv.drawScene()
    setZoom(value)
  }

  function toggleOrientation() {
    const nv = nvRef.current

    if (!nv) return

    const next = !orientation

    nv.opts.isOrientationText = next

    nv.drawScene()
    setOrientation(next)
  }

  function centerVolume() {
    const nv = nvRef.current

    if (!nv) return

    nv.scene.crosshairPos[0] = 0.5
    nv.scene.crosshairPos[1] = 0.5
    nv.scene.crosshairPos[2] = 0.5

    nv.drawScene()
    synchronizeLocation(nv)
  }

  function resetNavigation() {
    const nv = nvRef.current

    if (!nv) return

    if (nv.scene.pan2Dxyzmm) {
      nv.scene.pan2Dxyzmm[0] = 0
      nv.scene.pan2Dxyzmm[1] = 0
      nv.scene.pan2Dxyzmm[2] = 0
    }

    changeZoom(100)
    centerVolume()

    nv.opts.isOrientationText = true
    setOrientation(true)

    nv.drawScene()
  }

  function toggleCrosshair() {
    const nv = nvRef.current

    if (!nv) return

    const next = !crosshair

    nv.opts.crosshairWidth = next ? 1 : 0
    nv.opts.show3Dcrosshair = next

    nv.drawScene()
    setCrosshair(next)
  }

  function resetViewer() {
    setReady(false)
    setView('multi')
    setCrosshair(true)
    setBrightness(100)
    setContrast(100)
    setColormap('gray')
    setCoordinates([0, 0, 0])
    setSlices([50, 50, 50])
    setZoom(100)
    setOrientation(true)

    setStatus('REINITIALIZING VOLUME')
    setRevision(value => value + 1)
  }

  async function fullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await containerRef.current.parentElement.requestFullscreen()
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="mri-viewer">

      <div className="mri-header">
        <span>SPECIMEN / 002</span>
        <span>MNI152 — T1 WEIGHTED</span>
        <button onClick={fullscreen}>
          EXPAND ⤢
        </button>
      </div>

      <div className="mri-toolbar">
        {[
          ['multi', 'MULTIPLANAR'],
          ['axial', 'AXIAL'],
          ['coronal', 'CORONAL'],
          ['sagittal', 'SAGITTAL'],
          ['render', '3D VOLUME'],
        ].map(([value, label]) => (
          <button
            key={value}
            disabled={!ready}
            className={view === value ? 'active' : ''}
            onClick={() => changeView(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className="mri-canvas"
        ref={containerRef}
      />

      <div className="mri-toolbar">
        <button
          disabled={!ready}
          className={crosshair ? 'active' : ''}
          onClick={toggleCrosshair}
        >
          CROSSHAIR {crosshair ? 'ON' : 'OFF'}
        </button>

        <button
          disabled={!ready}
          onClick={resetViewer}
        >
          RESET VOLUME
        </button>
      </div>

      {/* IMAGE PROCESSING */}

      <div className="mri-panel-heading">
        <span>01 / IMAGE PROCESSING</span>
        <span>INTENSITY WORKSTATION</span>
      </div>

      <div className="mri-advanced">

        <div className="mri-control">
          <label htmlFor="mri-brightness">
            BRIGHTNESS / {brightness}%
          </label>

          <input
            id="mri-brightness"
            type="range"
            min="25"
            max="175"
            value={brightness}
            disabled={!ready}
            onChange={e =>
              adjustIntensity(Number(e.target.value), contrast)
            }
          />

          <div className="mri-range-labels">
            <span>LOW</span>
            <span>HIGH</span>
          </div>
        </div>

        <div className="mri-control">
          <label htmlFor="mri-contrast">
            CONTRAST / {contrast}%
          </label>

          <input
            id="mri-contrast"
            type="range"
            min="25"
            max="200"
            value={contrast}
            disabled={!ready}
            onChange={e =>
              adjustIntensity(brightness, Number(e.target.value))
            }
          />

          <div className="mri-range-labels">
            <span>SOFT</span>
            <span>SHARP</span>
          </div>
        </div>

        <div className="mri-control">
          <label htmlFor="mri-colormap">
            SPECTRAL COLORMAP
          </label>

          <select
            id="mri-colormap"
            value={colormap}
            disabled={!ready}
            onChange={e => changeColormap(e.target.value)}
          >
            <option value="gray">GRAYSCALE</option>
            <option value="hot">THERMAL</option>
            <option value="cool">COOL</option>
            <option value="viridis">VIRIDIS</option>
            <option value="plasma">PLASMA</option>
          </select>
        </div>

        <div className="mri-control">
          <label>ANATOMICAL COORDINATES / MM</label>

          <div className="mri-coordinates">
            {['X', 'Y', 'Z'].map((axis, index) => (
              <div key={axis}>
                <span>{axis}</span>
                <strong>
                  {coordinates[index].toFixed(1)}
                </strong>
              </div>
            ))}
          </div>
        </div>

        <button
          className="mri-reset-intensity"
          disabled={!ready}
          onClick={resetIntensity}
        >
          RESET INTENSITY
        </button>

      </div>

      {/* SPATIAL NAVIGATION */}

      <div className="mri-panel-heading">
        <span>02 / SPATIAL NAVIGATION</span>
        <span>PRECISION WORKSTATION</span>
      </div>

      <div className="mri-navigation">

        {[
          {
            axis: 2,
            code: 'AX',
            name: 'AXIAL',
            dimension: 'Z',
            start: 'INFERIOR',
            end: 'SUPERIOR',
          },
          {
            axis: 1,
            code: 'CO',
            name: 'CORONAL',
            dimension: 'Y',
            start: 'POSTERIOR',
            end: 'ANTERIOR',
          },
          {
            axis: 0,
            code: 'SA',
            name: 'SAGITTAL',
            dimension: 'X',
            start: 'LEFT',
            end: 'RIGHT',
          },
        ].map(plane => (
          <div
            className="mri-navigation-row"
            key={plane.axis}
          >
            <div className="mri-axis-icon">
              {plane.code}
            </div>

            <div className="mri-control">

              <div className="mri-navigation-label">
                <label htmlFor={`slice-${plane.axis}`}>
                  {plane.name} / {plane.dimension}-AXIS
                </label>

                <span>
                  {slices[plane.axis]}%
                </span>
              </div>

              <input
                id={`slice-${plane.axis}`}
                type="range"
                min="0"
                max="100"
                step="1"
                value={slices[plane.axis]}
                disabled={!ready}
                onChange={e =>
                  changeSlice(
                    plane.axis,
                    Number(e.target.value)
                  )
                }
              />

              <div className="mri-range-labels">
                <span>{plane.start}</span>
                <span>{plane.end}</span>
              </div>

            </div>
          </div>
        ))}

        <div className="mri-control mri-zoom-control">

          <div className="mri-navigation-label">
            <label htmlFor="mri-zoom">
              2D IMAGE MAGNIFICATION
            </label>

            <span>{(zoom / 100).toFixed(1)}×</span>
          </div>

          <input
            id="mri-zoom"
            type="range"
            min="50"
            max="300"
            step="10"
            value={zoom}
            disabled={!ready}
            onChange={e =>
              changeZoom(Number(e.target.value))
            }
          />

          <div className="mri-range-labels">
            <span>0.5×</span>
            <span>1.0×</span>
            <span>3.0×</span>
          </div>

        </div>

        <div className="mri-navigation-buttons">

          <button
            disabled={!ready}
            className={orientation ? 'active' : ''}
            onClick={toggleOrientation}
          >
            ORIENTATION {orientation ? 'ON' : 'OFF'}
          </button>

          <button
            disabled={!ready}
            onClick={centerVolume}
          >
            CENTER VOLUME
          </button>

          <button
            disabled={!ready}
            className="mri-navigation-reset"
            onClick={resetNavigation}
          >
            RESET NAVIGATION
          </button>

        </div>

      </div>

      <div className="mri-footer">
        <span>{status}</span>
        <span>SCROLL TO NAVIGATE SLICES</span>
      </div>

    </div>
  )
}
