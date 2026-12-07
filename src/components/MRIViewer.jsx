
import { useEffect, useRef, useState } from 'react'
import { Niivue } from '@niivue/niivue'

export default function MRIViewer() {
  const containerRef = useRef(null)
  const nvRef = useRef(null)

  const [ready, setReady] = useState(false)
  const [view, setView] = useState('multi')
  const [status, setStatus] = useState('INITIALIZING MRI ENGINE')
  const [crosshair, setCrosshair] = useState(true)
  const [revision, setRevision] = useState(0)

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

      <div className="mri-footer">
        <span>{status}</span>
        <span>SCROLL TO NAVIGATE SLICES</span>
      </div>

    </div>
  )
}
