
import { useEffect, useRef, useState } from 'react'
import { Niivue } from '@niivue/niivue'

export default function MRIViewer({ onDatasetChange }) {
  const containerRef = useRef(null)
  const nvRef = useRef(null)
  const intensityRef = useRef(null)
  const fileInputRef = useRef(null)

  // DATASET MANAGEMENT

  const [dataset, setDataset] = useState(null)
  const [metadata, setMetadata] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [fileError, setFileError] = useState('')

  // CORE MRI ENGINE

  const [ready, setReady] = useState(false)
  const [view, setView] = useState('multi')
  const [status, setStatus] = useState('INITIALIZING MRI ENGINE')
  const [crosshair, setCrosshair] = useState(true)
  const [revision, setRevision] = useState(0)

  // IMAGE PROCESSING

  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(100)
  const [colormap, setColormap] = useState('gray')
  const [coordinates, setCoordinates] = useState([0, 0, 0])

  // SPATIAL NAVIGATION

  const [slices, setSlices] = useState([50, 50, 50])
  const [zoom, setZoom] = useState(100)
  const [orientation, setOrientation] = useState(true)

  // LOCATION SYNCHRONIZATION

  function synchronizeLocation(nv) {
    const position = nv.scene.crosshairPos

    if (!position) return

    const fractions = Array.from(position).slice(0, 3)

    if (
      fractions.length !== 3 ||
      !fractions.every(Number.isFinite)
    ) return

    setSlices(
      fractions.map(value =>
        Math.max(0, Math.min(100, Math.round(value * 100)))
      )
    )

    const mm = Array.from(nv.frac2mm(position)).slice(0, 3)

    if (mm.length === 3 && mm.every(Number.isFinite)) {
      setCoordinates(mm)
    }
  }

  // INITIALIZE MRI ENGINE

  useEffect(() => {
    const container = containerRef.current
    const canvas = document.createElement('canvas')

    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'

    container.appendChild(canvas)

    let cancelled = false

    const objectUrl = dataset
      ? URL.createObjectURL(dataset)
      : null

    const datasetUrl =
      objectUrl || '/scans/mni152.nii.gz'

    const datasetName =
      dataset?.name || 'mni152.nii.gz'

    const nv = new Niivue({
      backColor: [0.035, 0.043, 0.055, 1],
      crosshairColor: [0.5, 0.7, 0.65, 1],
      crosshairWidth: 1,
      show3Dcrosshair: true,
      isColorbar: false,
      isOrientationText: true,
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
            url: datasetUrl,
            name: datasetName,
            colormap: 'gray',
            opacity: 1,
          },
        ])

        if (cancelled) return

        if (!nv.volumes.length) {
          throw new Error('No valid MRI volume found')
        }

        nv.setSliceType(nv.sliceTypeMultiplanar)

        nvRef.current = nv

        const volume = nv.volumes[0]
        const header = volume.hdr

        intensityRef.current = {
          min: volume.cal_min,
          max: volume.cal_max,
        }

        const datasetMetadata = {
          name: datasetName,

          isCustom: Boolean(dataset),
 
          dimensions: Array.from(
            header?.dims || []
          ).slice(1, 4),

          spacing: Array.from(
            header?.pixDims || []
          ).slice(1, 4),

          size: dataset
            ? (dataset.size / (1024 * 1024)).toFixed(2)
            : null,
}

setMetadata(datasetMetadata)

        synchronizeLocation(nv)

        setReady(true)

        setStatus(
          dataset
            ? 'CUSTOM DATASET / VOLUME LOADED'
            : 'MNI152 / VOLUME LOADED'
        )

      } catch (error) {
        console.error(error)

        if (!cancelled) {
          nvRef.current = null
          setReady(false)
          setMetadata(null)

          setStatus('ERROR / ' + error.message)

          setFileError(
            'VOLUME LOAD FAILED / ' + error.message
          )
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

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }

  }, [revision, dataset])
  // SYNCHRONIZE DATASET RECORD WITH PARENT PAGE

useEffect(() => {
  onDatasetChange?.(metadata)
}, [metadata, onDatasetChange])

  // ANATOMICAL VIEW MODES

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

  // COLORMAP CONTROL

  function changeColormap(value) {
    const nv = nvRef.current

    if (!nv || !nv.volumes[0]) return

    nv.volumes[0].colormap = value
    nv.updateGLVolume()

    setColormap(value)
  }

  // BRIGHTNESS AND CONTRAST

  function adjustIntensity(b, c) {
    const nv = nvRef.current
    const original = intensityRef.current

    if (!nv || !original || !nv.volumes[0]) return

    const range = original.max - original.min
    const center = (original.max + original.min) / 2

    const shift = ((100 - b) / 100) * range
    const width = range * (100 / c)

    nv.volumes[0].cal_min =
      center + shift - width / 2

    nv.volumes[0].cal_max =
      center + shift + width / 2

    nv.updateGLVolume()

    setBrightness(b)
    setContrast(c)
  }

  function resetIntensity() {
    adjustIntensity(100, 100)
    changeColormap('gray')
  }

  // PRECISION SLICE NAVIGATION

  function changeSlice(axis, value) {
    const nv = nvRef.current

    if (!nv) return

    nv.scene.crosshairPos[axis] = value / 100

    nv.drawScene()
    synchronizeLocation(nv)
  }

  // MAGNIFICATION

  function changeZoom(value) {
    const nv = nvRef.current

    if (!nv) return

    if (nv.scene.pan2Dxyzmm) {
      nv.scene.pan2Dxyzmm[3] = value / 100
    }

    nv.drawScene()
    setZoom(value)
  }

  // ORIENTATION MARKERS

  function toggleOrientation() {
    const nv = nvRef.current

    if (!nv) return

    const next = !orientation

    nv.opts.isOrientationText = next

    nv.drawScene()
    setOrientation(next)
  }

  // CENTER VOLUME

  function centerVolume() {
    const nv = nvRef.current

    if (!nv) return

    nv.scene.crosshairPos[0] = 0.5
    nv.scene.crosshairPos[1] = 0.5
    nv.scene.crosshairPos[2] = 0.5

    nv.drawScene()
    synchronizeLocation(nv)
  }

  // RESET SPATIAL NAVIGATION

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

  // CROSSHAIR CONTROL

  function toggleCrosshair() {
    const nv = nvRef.current

    if (!nv) return

    const next = !crosshair

    nv.opts.crosshairWidth = next ? 1 : 0
    nv.opts.show3Dcrosshair = next

    nv.drawScene()
    setCrosshair(next)
  }

  // COMPLETE VIEWER RESET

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

    setMetadata(null)
    setFileError('')

    setStatus('REINITIALIZING VOLUME')

    setRevision(value => value + 1)
  }

  // IMPORT LOCAL NIFTI DATASET

  function importDataset(file) {
    if (!file) return

    const name = file.name.toLowerCase()

    if (
      !name.endsWith('.nii') &&
      !name.endsWith('.nii.gz')
    ) {
      setFileError(
        'UNSUPPORTED FORMAT / SELECT .NII OR .NII.GZ'
      )
      return
    }

    if (file.size === 0) {
      setFileError('INVALID DATASET / EMPTY FILE')
      return
    }

    if (file.size > 250 * 1024 * 1024) {
      setFileError(
        'FILE TOO LARGE / MAXIMUM 250 MB'
      )
      return
    }

    setDataset(file)
    resetViewer()
  }

  // FILE PICKER

  function handleFileSelection(event) {
    const file = event.target.files?.[0]

    importDataset(file)

    event.target.value = ''
  }

  // DRAG AND DROP

  function handleDrop(event) {
    event.preventDefault()

    setDragging(false)

    const file = event.dataTransfer.files?.[0]

    importDataset(file)
  }

  // RESTORE ORIGINAL DATASET

  function restoreDefaultDataset() {
    setDataset(null)
    resetViewer()
  }

  // EXPORT MRI AS PNG

  function exportPNG() {
    const nv = nvRef.current

    const canvas = containerRef.current
      ?.querySelector('canvas')

    if (!nv || !canvas) return

    setFileError('')

    try {
      nv.drawScene()

      canvas.toBlob(blob => {
        if (!blob) {
          setFileError('PNG EXPORT FAILED')
          return
        }

        const url = URL.createObjectURL(blob)

        const link = document.createElement('a')

        const name = (
          dataset?.name || 'mni152'
        ).replace(/\.nii(\.gz)?$/i, '')

        link.href = url

        link.download =
          `CALCARINE_${name}_${view}_${Date.now()}.png`

        document.body.appendChild(link)

        link.click()
        link.remove()

        setTimeout(() => {
          URL.revokeObjectURL(url)
        }, 1000)

      }, 'image/png')

    } catch (error) {
      console.error(error)

      setFileError('PNG EXPORT FAILED')
    }
  }

  // FULLSCREEN MODE

  async function fullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await containerRef.current
          .parentElement
          .requestFullscreen()
      }
    } catch (error) {
      console.error(error)
    }
  }

  // WORKSTATION INTERFACE

  return (
    <div className="mri-viewer">

      {/* VIEWER HEADER */}

      <div className="mri-header">

        <span>
          {dataset
            ? 'SPECIMEN / CUSTOM'
            : 'SPECIMEN / 002'}
        </span>

        <span>
          {dataset
            ? dataset.name
            : 'MNI152 — T1 WEIGHTED'}
        </span>

        <button onClick={fullscreen}>
          EXPAND ⤢
        </button>

      </div>

      {/* ANATOMICAL VIEW TOOLBAR */}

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

      {/* MRI RENDERING CANVAS */}

      <div
        className="mri-canvas"
        ref={containerRef}
      />

      {/* PRIMARY CONTROLS */}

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

      {/* =====================================
          01 / IMAGE PROCESSING
      ===================================== */}

      <div className="mri-panel-heading">

        <span>01 / IMAGE PROCESSING</span>
        <span>INTENSITY WORKSTATION</span>

      </div>

      <div className="mri-advanced">

        {/* BRIGHTNESS */}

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
              adjustIntensity(
                Number(e.target.value),
                contrast
              )
            }
          />

          <div className="mri-range-labels">
            <span>LOW</span>
            <span>HIGH</span>
          </div>

        </div>

        {/* CONTRAST */}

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
              adjustIntensity(
                brightness,
                Number(e.target.value)
              )
            }
          />

          <div className="mri-range-labels">
            <span>SOFT</span>
            <span>SHARP</span>
          </div>

        </div>

        {/* SPECTRAL COLORMAPS */}

        <div className="mri-control">

          <label htmlFor="mri-colormap">
            SPECTRAL COLORMAP
          </label>

          <select
            id="mri-colormap"
            value={colormap}
            disabled={!ready}
            onChange={e =>
              changeColormap(e.target.value)
            }
          >

            <option value="gray">GRAYSCALE</option>
            <option value="hot">THERMAL</option>
            <option value="cool">COOL</option>
            <option value="viridis">VIRIDIS</option>
            <option value="plasma">PLASMA</option>

          </select>

        </div>

        {/* ANATOMICAL COORDINATES */}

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

      {/* =====================================
          02 / SPATIAL NAVIGATION
      ===================================== */}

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

        {/* MAGNIFICATION */}

        <div className="mri-control mri-zoom-control">

          <div className="mri-navigation-label">

            <label htmlFor="mri-zoom">
              2D IMAGE MAGNIFICATION
            </label>

            <span>
              {(zoom / 100).toFixed(1)}×
            </span>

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

        {/* NAVIGATION CONTROLS */}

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

      {/* =====================================
          03 / DATASET MANAGEMENT
      ===================================== */}

      <div className="mri-panel-heading">

        <span>03 / DATASET MANAGEMENT</span>
        <span>RESEARCH WORKSTATION</span>

      </div>

      <div className="mri-dataset-panel">

        {/* HIDDEN FILE INPUT */}

        <input
          ref={fileInputRef}
          type="file"
          accept=".nii,.gz,.nii.gz,application/gzip,application/octet-stream"
          onChange={handleFileSelection}
          hidden
        />

        {/* IMPORT DROPZONE */}

        <button
          type="button"
          className={
            `mri-dropzone ${dragging ? 'dragging' : ''}`
          }
          onClick={() =>
            fileInputRef.current?.click()
          }
          onDragOver={event => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() =>
            setDragging(false)
          }
          onDrop={handleDrop}
        >

          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path d="M12 16V4" />
            <path d="M7 9l5-5 5 5" />
            <path d="M4 15v5h16v-5" />
          </svg>

          <strong>
            IMPORT NEUROIMAGING DATASET
          </strong>

          <span>
            Drag and drop or browse local files
          </span>

          <small>
            NIFTI / .NII / .NII.GZ / MAX 250 MB
          </small>

        </button>

        {/* ERROR MESSAGE */}

        {fileError && (

          <div
            className="mri-file-error"
            role="alert"
          >
            {fileError}
          </div>

        )}

        {/* ACTIVE DATASET RECORD */}

        <div className="mri-dataset-record">

          <div className="mri-dataset-record-header">

            <span>ACTIVE DATASET</span>

            <span className="mri-dataset-status">
              {ready ? 'LOADED' : 'NOT READY'}
            </span>

          </div>

          <div className="mri-dataset-name">

            {dataset?.name || 'mni152.nii.gz'}

          </div>

          <div className="mri-dataset-description">

            {dataset
              ? 'Locally imported neuroimaging dataset'
              : 'Standard anatomical reference template'}

          </div>

          {/* DATASET METADATA */}

          <div className="mri-metadata-grid">

            <div>

              <span>DIMENSIONS</span>

              <strong>
                {metadata?.dimensions?.length === 3
                  ? metadata.dimensions.join(' × ')
                  : '—'}
              </strong>

            </div>

            <div>

              <span>VOXEL SPACING / MM</span>

              <strong>
                {metadata?.spacing?.length === 3
                  ? metadata.spacing
                      .map(value =>
                        Math.abs(value).toFixed(2)
                      )
                      .join(' × ')
                  : '—'}
              </strong>

            </div>

            <div>

              <span>FILE SIZE</span>

              <strong>
                {metadata?.size
                  ? `${metadata.size} MB`
                  : '—'}
              </strong>

            </div>

            <div>

              <span>FORMAT</span>

              <strong>NIFTI</strong>

            </div>

          </div>

        </div>

        {/* DATASET ACTIONS */}

        <div className="mri-dataset-actions">

          <button
            disabled={!ready}
            onClick={exportPNG}
          >

            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
            >
              <rect
                x="3"
                y="6"
                width="18"
                height="15"
                rx="1"
              />
              <circle cx="12" cy="13" r="4" />
              <path d="M8 6l2-3h4l2 3" />
            </svg>

            EXPORT PNG

          </button>

          <button onClick={restoreDefaultDataset}>

            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
            >
              <path d="M3 12a9 9 0 1 1 3 7" />
              <path d="M3 4v8h8" />
            </svg>

            RESTORE MNI152

          </button>

        </div>

        {/* PRIVACY AND RESEARCH NOTICE */}

        <div className="mri-privacy-notice">

          LOCAL PROCESSING / NO SERVER UPLOAD

        </div>

        <div className="mri-research-notice">

          Intended for research and educational
          visualization. Not validated for clinical
          diagnosis.

        </div>

      </div>

      {/* ENGINE STATUS */}

      <div className="mri-footer">

        <span>{status}</span>

        <span>SCROLL TO NAVIGATE SLICES</span>

      </div>

    </div>
  )
}
