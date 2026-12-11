
import { useState, useEffect, useRef } from 'react'
import {
  ArrowLeft,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  Layers,
  Focus,
  Rotate3D,
} from 'lucide-react'

import DissectionViewer from '../components/DissectionViewer'

import {
  dissectionStructures,
  dissectionCategories,
  dissectionPresets,
  totalMeshes,
} from '../data/dissection'

import { sectioMetadata } from '../data/sectioMetadata'

import { getAnatomicalRecord } from '../data/anatomicalRecords'

import { scientificReferences } from '../data/scientificReferences'

import './Sectio.css'

export default function Sectio({ onBack }) {
  const [selectedStructure, setSelectedStructure] =
    useState(null)

  const [hiddenStructures, setHiddenStructures] =
    useState([])

  const [structureOpacity, setStructureOpacity] =
    useState({})

  const [search, setSearch] = useState('')
  const [autoRotate, setAutoRotate] = useState(false)
  const [explosion, setExplosion] = useState(0)
  const [viewerKey, setViewerKey] = useState(0)

  const [activeTab, setActiveTab] = useState('explore')

  const captureRef = useRef(null)
  const fullscreenRef = useRef(null)
  const exportingRef = useRef(false)

  const [fullscreen, setFullscreen] =
    useState(false)

  const [fallbackFullscreen, setFallbackFullscreen] =
    useState(false)

  const [exportScale, setExportScale] =
    useState(2)

  const [exporting, setExporting] =
    useState(false)

  const [captureStatus, setCaptureStatus] =
    useState('')

  useEffect(() => {
    function syncFullscreen() {
      const element =
        document.fullscreenElement ||
        document.webkitFullscreenElement

      setFullscreen(
        element === fullscreenRef.current
      )
    }

    document.addEventListener(
      'fullscreenchange',
      syncFullscreen
    )

    document.addEventListener(
      'webkitfullscreenchange',
      syncFullscreen
    )

    return () => {
      document.removeEventListener(
        'fullscreenchange',
        syncFullscreen
      )

      document.removeEventListener(
        'webkitfullscreenchange',
        syncFullscreen
      )
    }
  }, [])

  useEffect(() => {
    if (!fallbackFullscreen) return

    const previousOverflow =
      document.body.style.overflow

    document.body.style.overflow = 'hidden'

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setFallbackFullscreen(false)
      }
    }

    window.addEventListener(
      'keydown',
      handleEscape
    )

    return () => {
      document.body.style.overflow =
        previousOverflow

      window.removeEventListener(
        'keydown',
        handleEscape
      )
    }
  }, [fallbackFullscreen])

  async function toggleFullscreen() {
    const element = fullscreenRef.current

    if (!element) return

    if (fallbackFullscreen) {
      setFallbackFullscreen(false)
      return
    }

    const active =
      document.fullscreenElement ||
      document.webkitFullscreenElement

    try {
      if (active === element) {
        const exit =
          document.exitFullscreen ||
          document.webkitExitFullscreen

        if (exit) {
          await exit.call(document)
        }

        return
      }

      const request =
        element.requestFullscreen ||
        element.webkitRequestFullscreen

      if (request) {
        await request.call(element)
      } else {
        setFallbackFullscreen(true)
      }

    } catch {
      setFallbackFullscreen(true)
    }
  }

  async function exportAnatomy() {
    if (exportingRef.current) return

    if (!captureRef.current) {
      setCaptureStatus(
        'Capture engine is not ready.'
      )
      return
    }

    exportingRef.current = true

    setExporting(true)
    setCaptureStatus('Rendering PNG...')

    try {
      const result = await captureRef.current(
        exportScale,
        renderMode
      )

      setCaptureStatus(
        `PNG prepared: ${result.width} × ` +
        `${result.height} px`
      )

    } catch (error) {
      setCaptureStatus(
        error.message || 'Export failed.'
      )

    } finally {
      exportingRef.current = false
      setExporting(false)
    }
  }

  const [renderMode, setRenderMode] =
    useState('standard')

  const [globalOpacity, setGlobalOpacity] =
    useState(1)

  function changeRenderMode(mode) {
    setRenderMode(mode)

    const defaults = {
      standard: 1,
      transparent: 0.4,
      xray: 0.25,
      wireframe: 1,
    }

    setGlobalOpacity(defaults[mode] ?? 1)
  }

  function resetDisplay() {
    setRenderMode('standard')
    setGlobalOpacity(1)
    setAutoRotate(false)
  }

  const [section, setSection] = useState({
    enabled: false,
    axis: 'sagittal',
    position: 50,
    reverse: false,
      mode: 'single',
      thickness: 15,
      showPlane: false,
  })

  const [sectionPlaying, setSectionPlaying] =
    useState(false)

  const [sectionSpeed, setSectionSpeed] =
    useState(1)

  useEffect(() => {
    if (!sectionPlaying || !section.enabled) return

    const timer = window.setInterval(() => {
      setSection((previous) => ({
        ...previous,
        position: previous.position >= 100
          ? 0
          : Math.min(
              100,
              previous.position + 1
            ),
      }))
    }, 100 / sectionSpeed)

    return () => window.clearInterval(timer)

  }, [
    sectionPlaying,
    section.enabled,
    sectionSpeed,
  ])

  function alignSection() {
    const orientations = {
      sagittal: section.reverse ? 'right' : 'left',
      coronal: section.reverse ? 'posterior' : 'anterior',
      axial: section.reverse ? 'inferior' : 'superior',
    }

    changeOrientation(
      orientations[section.axis]
    )
  }

  function updateSection(changes) {
    if (changes.enabled === false) {
      setSectionPlaying(false)
    }
    setSection((previous) => ({
      ...previous,
      ...changes,
    }))
  }

  function resetSection() {
    setSectionPlaying(false)
    setSectionSpeed(1)
    setSection({
      enabled: false,
      axis: 'sagittal',
      position: 50,
      reverse: false,
      mode: 'single',
      thickness: 15,
      showPlane: false,
    })
  }
  const [cameraRequest, setCameraRequest] =
    useState(null)

  function changeOrientation(view) {
    setAutoRotate(false)
    setCameraRequest({ view })
  }

  const selected = dissectionStructures.find(
    (structure) => structure.id === selectedStructure
  )

  const visibleCount =
    dissectionStructures.length - hiddenStructures.length

  const filteredStructures = dissectionStructures.filter(
    (structure) =>
      `${structure.name} ${structure.category}`
        .toLowerCase()
        .includes(search.toLowerCase())
  )

  function getPresetHidden(preset) {
    return preset.visible
      ? dissectionStructures
          .filter((structure) =>
            !preset.visible.includes(structure.id)
          )
          .map((structure) => structure.id)
      : preset.hidden ?? []
  }

  const activePreset = dissectionPresets.find((preset) => {
    const hidden = getPresetHidden(preset)

    return (
      hidden.length === hiddenStructures.length &&
      hidden.every((id) => hiddenStructures.includes(id))
    )
  })

  function applyPreset(id) {
    const preset = dissectionPresets.find(
      (item) => item.id === id
    )

    if (!preset) return

    setHiddenStructures(getPresetHidden(preset))
    setSelectedStructure(null)
    setStructureOpacity({})
    setSearch('')
  }

  function toggleVisibility(id) {
    setHiddenStructures((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }

  function isolateStructure(id) {
    setSelectedStructure(id)

    setHiddenStructures(
      dissectionStructures
        .filter((structure) => structure.id !== id)
        .map((structure) => structure.id)
    )
  }

  function showAll() {
    setHiddenStructures([])
  }

  function hideAll() {
    setHiddenStructures(
      dissectionStructures.map((structure) => structure.id)
    )
  }

  function resetDissection() {
  setHiddenStructures([])
  setStructureOpacity({})
  setSelectedStructure(null)
  setAutoRotate(false)
  setExplosion(0)
  setSearch('')
  resetSection()
  resetDisplay()
  setExportScale(2)
  setCaptureStatus('')
  setFallbackFullscreen(false)
  setActiveTab('explore')
  setCameraRequest(null)
  setViewerKey((previous) => previous + 1)
}

  return (
    <main className="sectio-page">

      {/* HEADER */}

      <header className="sectio-header">
        <div>
          <button
            className="sectio-back"
            onClick={onBack}
          >
            <ArrowLeft size={15} />
            CALCARINE
          </button>

          <div className="sectio-eyebrow">
            MODULE 03 / VIRTUAL DISSECTION
          </div>

          <h1>SECTIO</h1>

          <p>
            Interactive three-dimensional neuroanatomical
            dissection.
          </p>
        </div>

        <div className="sectio-header-stats">
          <div>
            <strong>{dissectionStructures.length}</strong>
            <span>STRUCTURES</span>
          </div>

          <div>
            <strong>{totalMeshes}</strong>
            <span>3D MESHES</span>
          </div>

          <div>
            <strong>{visibleCount}</strong>
            <span>VISIBLE</span>
          </div>
        </div>
      </header>

      <div className="sectio-workspace">

        {/* LEFT PANEL */}

        <aside className="sectio-directory">

          <div className="sectio-panel-heading">
            <Layers size={15} />
            ANATOMICAL DIRECTORY
          </div>

          <div className="sectio-search">
            <Search size={14} />

            <input
              placeholder="Search structures..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <div className="sectio-bulk-controls">
            <button onClick={showAll}>Show all</button>
            <button onClick={hideAll}>Hide all</button>
          </div>

          <div className="sectio-structure-list">

            {dissectionCategories.map((category) => {
              const structures = filteredStructures.filter(
                (structure) =>
                  structure.category === category
              )

              if (!structures.length) return null

              return (
                <section key={category}>
                  <div className="sectio-category">
                    {category}
                  </div>

                  {structures.map((structure) => {
                    const hidden = hiddenStructures.includes(
                      structure.id
                    )

                    return (
                      <div
                        key={structure.id}
                        className={`sectio-structure ${
                          selectedStructure === structure.id
                            ? 'active'
                            : ''
                        } ${hidden ? 'hidden-structure' : ''}`}
                      >
                        <button
                          className="sectio-structure-name"
                          onClick={() =>
                            setSelectedStructure(structure.id)
                          }
                        >
                          <span
                            className="sectio-color-dot"
                            style={{
                              background: structure.color,
                            }}
                          />

                          {structure.name}
                        </button>

                        <button
                          className="sectio-eye"
                          aria-label={
                            hidden
                              ? `Show ${structure.name}`
                              : `Hide ${structure.name}`
                          }
                          onClick={() =>
                            toggleVisibility(structure.id)
                          }
                        >
                          {hidden ? (
                            <EyeOff size={15} />
                          ) : (
                            <Eye size={15} />
                          )}
                        </button>
                      </div>
                    )
                  })}
                </section>
              )
            })}

            {!filteredStructures.length && (
              <p className="sectio-empty">
                No matching structures.
              </p>
            )}

          </div>
        </aside>

        {/* CENTRE VIEWER */}

        <section className="sectio-viewer-panel">

          <div className="sectio-toolbar">

            <span>INTERACTIVE DISSECTION</span>

            <div>
              <button
                className={autoRotate ? 'active' : ''}
                onClick={() =>
                  setAutoRotate((previous) => !previous)
                }
                title="Automatic rotation"
              >
                <Rotate3D size={16} />
              </button>

              <button
                onClick={resetDissection}
                title="Reset dissection"
              >
                <RotateCcw size={16} />
              </button>
            </div>

          </div>

          

          <nav
            className="sectio-control-tabs"
            aria-label="Dissection controls"
          >
            {[
              ['explore', 'Explore', Layers],
              ['orient', 'Orient', Focus],
              ['section', 'Section', Layers],
              ['display', 'Display', Eye],
            ].map(([id, label, Icon]) => (
              <button
                key={id}
                className={
                  activeTab === id ? 'active' : ''
                }
                aria-pressed={activeTab === id}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </nav>

          <div className="sectio-control-content">

            <div
              className="sectio-tab-content"
              hidden={activeTab !== 'explore'}
            >

<div className="sectio-presets-panel">

    <div className="sectio-presets-heading">
      <Layers size={15} />
      <span>ANATOMICAL EXPLORATION</span>
    </div>

    <div className="sectio-presets-grid">
      {dissectionPresets.map((preset) => (
        <button
          key={preset.id}
          className={
            activePreset?.id === preset.id ? 'active' : ''
          }
          aria-pressed={activePreset?.id === preset.id}
          onClick={() => applyPreset(preset.id)}
          title={preset.description}
        >
          {preset.name}
        </button>
      ))}
    </div>

    <div className="sectio-preset-description">
      <span>
        {activePreset?.description ??
          'Custom anatomical dissection.'}
      </span>
      <strong>{visibleCount} / {dissectionStructures.length}</strong>
    </div>

    <div className="sectio-layer-controls">
      <span>DISSECTION DEPTH</span>

      <div>
        {[
          ['complete', '01 / Surface'],
          ['subcortical', '02 / Subcortical'],
          ['deep-brain', '03 / Deep']
        ].map(([id, label]) => (
          <button
            key={id}
            className={
              activePreset?.id === id ? 'active' : ''
            }
            onClick={() => applyPreset(id)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>

  </div>

  <div className="sectio-explosion-panel">

  <div className="sectio-explosion-heading">
    <div>
      <Layers size={15} />
      <span>ANATOMICAL EXPLOSION</span>
    </div>

    <strong>
      {Math.round(explosion * 100)}%
    </strong>
  </div>

  <input
    type="range"
    min="0"
    max="1"
    step="0.01"
    value={explosion}
    aria-label="Anatomical explosion"
    onChange={(event) =>
      setExplosion(Number(event.target.value))
    }
  />

  <div className="sectio-explosion-labels">
    <span>ASSEMBLED</span>
    <span>FULLY EXPLODED</span>
  </div>

  <div className="sectio-explosion-buttons">

    <button
      className={explosion === 0 ? 'active' : ''}
      onClick={() => setExplosion(0)}
    >
      Reassemble
    </button>

    <button
      className={explosion === 0.5 ? 'active' : ''}
      onClick={() => setExplosion(0.5)}
    >
      Partial
    </button>

    <button
      className={explosion === 1 ? 'active' : ''}
      onClick={() => setExplosion(1)}
    >
      Explode
    </button>

  </div>

</div>


          </div>

            <div
              className="sectio-tab-content"
              hidden={activeTab !== 'orient'}
            >

              <div className="sectio-orientation-panel">

            <div className="sectio-orientation-heading">
              <Focus size={15} />
              <span>ANATOMICAL ORIENTATION</span>
            </div>

            <div className="sectio-orientation-grid">
              {[
                ['anterior', 'ANT', 'Anterior'],
                ['posterior', 'POST', 'Posterior'],
                ['left', 'LEFT', 'Left lateral'],
                ['right', 'RIGHT', 'Right lateral'],
                ['superior', 'SUP', 'Superior'],
                ['inferior', 'INF', 'Inferior'],
              ].map(([id, short, label]) => (
                <button
                  key={id}
                  onClick={() => changeOrientation(id)}
                  title={label}
                  aria-label={label}
                >
                  <strong>{short}</strong>
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <button
              className="sectio-reframe-button"
              onClick={() => changeOrientation('reframe')}
            >
              <Focus size={13} />
              Reframe visible anatomy
            </button>

          </div>


          </div>

            <div
              className="sectio-tab-content"
              hidden={activeTab !== 'section'}
            >

              <div className="sectio-section-panel">

            <div className="sectio-section-heading">

              <div>
                <Layers size={15} />
                <span>ANATOMICAL SECTIONING</span>
              </div>

              <button
                className={
                  section.enabled ? 'active' : ''
                }
                aria-pressed={section.enabled}
                onClick={() =>
                  updateSection({
                    enabled: !section.enabled,
                  })
                }
              >
                {section.enabled ? 'ENABLED' : 'DISABLED'}
              </button>

            </div>

            <div className="sectio-section-axes">

              {[
                ['sagittal', 'Sagittal'],
                ['coronal', 'Coronal'],
                ['axial', 'Axial'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  className={
                    section.axis === id ? 'active' : ''
                  }
                  aria-pressed={section.axis === id}
                  onClick={() =>
                    updateSection({
                      axis: id,
                      enabled: true,
                    })
                  }
                >
                  {label}
                </button>
              ))}

            </div>

            <div className="sectio-section-depth">

              <label htmlFor="sectio-section-position">
                SECTION POSITION
              </label>

              <strong>{section.position}%</strong>

            </div>

            <input
              id="sectio-section-position"
              type="range"
              min="0"
              max="100"
              step="1"
              value={section.position}
              disabled={!section.enabled}
              onChange={(event) =>
                updateSection({
                  position: Number(event.target.value),
                })
              }
            />

            <div className="sectio-section-labels">
              <span>0%</span>
              <span>MIDLINE</span>
              <span>100%</span>
            </div>

            
            <div className="sectio-advanced-section">

              <div className="sectio-advanced-heading">
                ADVANCED SECTIONING
              </div>

              <div className="sectio-advanced-grid">

                <button
                  className={
                    section.mode === 'single'
                      ? 'active' : ''
                  }
                  onClick={() => updateSection({
                    mode: 'single',
                    enabled: true,
                  })}
                >
                  Single plane
                </button>

                <button
                  className={
                    section.mode === 'slab'
                      ? 'active' : ''
                  }
                  onClick={() => updateSection({
                    mode: 'slab',
                    enabled: true,
                  })}
                >
                  Slab section
                </button>

                <button
                  className={
                    section.showPlane
                      ? 'active' : ''
                  }
                  aria-pressed={section.showPlane}
                  onClick={() => updateSection({
                    showPlane: !section.showPlane,
                    enabled: true,
                  })}
                >
                  {section.showPlane
                    ? 'Hide cutting plane'
                    : 'Show cutting plane'}
                </button>

                <button
                  onClick={alignSection}
                  disabled={!section.enabled}
                >
                  Align camera
                </button>

              </div>

              {section.mode === 'slab' && (
                <div className="sectio-slab-controls">

                  <label htmlFor="sectio-slab-thickness">
                    SLAB THICKNESS
                    <strong>
                      {section.thickness}%
                    </strong>
                  </label>

                  <input
                    id="sectio-slab-thickness"
                    type="range"
                    min="2"
                    max="100"
                    step="1"
                    value={section.thickness}
                    disabled={!section.enabled}
                    onChange={(event) =>
                      updateSection({
                        thickness:
                          Number(event.target.value),
                      })
                    }
                  />

                </div>
              )}

              <div className="sectio-advanced-heading">
                ANIMATED SECTION SWEEP
              </div>

              <div className="sectio-sweep-controls">

                <button
                  className={
                    sectionPlaying ? 'active' : ''
                  }
                  onClick={() => {
                    updateSection({ enabled: true })
                    setSectionPlaying(
                      (previous) => !previous
                    )
                  }}
                >
                  {sectionPlaying
                    ? 'Pause sweep'
                    : 'Play sweep'}
                </button>

                {[0.5, 1, 2].map((speed) => (
                  <button
                    key={speed}
                    className={
                      sectionSpeed === speed
                        ? 'active' : ''
                    }
                    onClick={() =>
                      setSectionSpeed(speed)
                    }
                  >
                    {speed}x
                  </button>
                ))}

              </div>

            </div>

<div className="sectio-section-actions">

              <button
                className={
                  section.reverse ? 'active' : ''
                }
                aria-pressed={section.reverse}
                disabled={
                  !section.enabled ||
                  section.mode === 'slab'
                }
                onClick={() =>
                  updateSection({
                    reverse: !section.reverse,
                  })
                }
              >
                Reverse clipping
              </button>

              <button onClick={resetSection}>
                <RotateCcw size={13} />
                Reset section
              </button>

            </div>

          </div>

          </div>

            <div
              className="sectio-tab-content"
              hidden={activeTab !== 'display'}
            >
              <div className="sectio-display-panel">

                <div className="sectio-display-heading">
                  <Eye size={15} />
                  DISPLAY CONTROLS
                </div>

                
                <div className="sectio-render-label">
                  RENDERING MODE
                </div>

                <div className="sectio-render-grid">

                  {[
                    ['standard', 'Standard',
                      'Original anatomical colours'],

                    ['transparent', 'Transparent',
                      'Translucent anatomical surfaces'],

                    ['xray', 'X-ray',
                      'Simulated cyan visualization'],

                    ['wireframe', 'Wireframe',
                      'Polygon mesh inspection'],
                  ].map(([id, label, description]) => (
                    <button
                      key={id}
                      className={
                        renderMode === id ? 'active' : ''
                      }
                      aria-pressed={renderMode === id}
                      onClick={() =>
                        changeRenderMode(id)
                      }
                    >
                      <strong>{label}</strong>
                      <span>{description}</span>
                    </button>
                  ))}

                </div>

                <div className="sectio-global-opacity">

                  <label htmlFor="sectio-global-opacity">
                    GLOBAL OPACITY

                    <strong>
                      {Math.round(globalOpacity * 100)}%
                    </strong>
                  </label>

                  <input
                    id="sectio-global-opacity"
                    type="range"
                    min="0.05"
                    max="1"
                    step="0.01"
                    value={globalOpacity}
                    onChange={(event) =>
                      setGlobalOpacity(
                        Number(event.target.value)
                      )
                    }
                  />

                  <div className="sectio-opacity-labels">
                    <span>TRANSLUCENT</span>
                    <span>OPAQUE</span>
                  </div>

                </div>

                <button
                  className="sectio-display-reset"
                  onClick={resetDisplay}
                >
                  <RotateCcw size={14} />
                  Reset display settings
                </button>

                
                <div className="sectio-capture-panel">

                  <div className="sectio-render-label">
                    ANATOMICAL CAPTURE
                  </div>

                  <div className="sectio-capture-resolution">

                    {[
                      [1, 'Native'],
                      [2, 'High / 2×'],
                      [4, 'Ultra / 4×'],
                    ].map(([scale, label]) => (
                      <button
                        key={scale}
                        className={
                          exportScale === scale
                            ? 'active' : ''
                        }
                        aria-pressed={
                          exportScale === scale
                        }
                        disabled={exporting}
                        onClick={() =>
                          setExportScale(scale)
                        }
                      >
                        {label}
                      </button>
                    ))}

                  </div>

                  <div className="sectio-capture-actions">

                    <button onClick={toggleFullscreen}>
                      Fullscreen
                    </button>

                    <button
                      onClick={exportAnatomy}
                      disabled={exporting}
                    >
                      {exporting
                        ? 'Exporting...'
                        : 'Export PNG'}
                    </button>

                  </div>

                  <p
                    className="sectio-capture-status"
                    role="status"
                  >
                    {captureStatus ||
                      'PNG / Current anatomical view'}
                  </p>

                </div>

                <div className="sectio-display-actions">
                  <button
                    onClick={() =>
                      setAutoRotate((previous) => !previous)
                    }
                    className={autoRotate ? 'active' : ''}
                  >
                    <Rotate3D size={15} />
                    {autoRotate
                      ? 'Stop rotation'
                      : 'Automatic rotation'}
                  </button>

                  <button
                    onClick={() =>
                      changeOrientation('reframe')
                    }
                  >
                    <Focus size={15} />
                    Reframe anatomy
                  </button>
                </div>

              </div>
            </div>

          </div>

          <div
            ref={fullscreenRef}
            className={
              `sectio-canvas ${
                fallbackFullscreen
                  ? 'sectio-fullscreen-fallback'
                  : ''
              }`
            }
          >
            <DissectionViewer
                key={viewerKey}
                captureRef={captureRef}
                renderMode={renderMode}
                globalOpacity={globalOpacity}
                cameraRequest={cameraRequest}
                section={section}
                hiddenStructures={hiddenStructures}
                structureOpacity={structureOpacity}
                selectedStructure={selectedStructure}
                onSelect={setSelectedStructure}
                autoRotate={autoRotate}
                explosion={explosion}
            />

            <div className="sectio-canvas-tools">

              <button
                onClick={toggleFullscreen}
                aria-label={
                  fullscreen || fallbackFullscreen
                    ? 'Exit fullscreen'
                    : 'Enter fullscreen'
                }
              >
                {fullscreen || fallbackFullscreen
                  ? 'Exit fullscreen'
                  : 'Fullscreen'}
              </button>

              <button
                onClick={exportAnatomy}
                disabled={exporting}
              >
                {exporting
                  ? 'Exporting...'
                  : `PNG / ${exportScale}×`}
              </button>

            </div>

            {(fullscreen || fallbackFullscreen)
              && captureStatus && (
                <span className="sectio-capture-toast"
                  role="status">
                  {captureStatus}
                </span>
            )}

          </div>

          <footer className="sectio-viewer-footer">
            <span>DATASET / BODYPARTS3D</span>
            <span>
              {visibleCount} / {dissectionStructures.length}
              {' '}STRUCTURES VISIBLE
            </span>
          </footer>

        </section>

        {/* RIGHT PANEL */}

        <aside className="sectio-record">

          <div className="sectio-panel-heading">
            ANATOMICAL RECORD
          </div>

          {selected ? (
            <div className="sectio-record-content">

              <div className="sectio-record-category">
                {selected.category}
              </div>

              <h2>{selected.name}</h2>

              {(getAnatomicalRecord(selected.id)?.latin ||
                selected.latin) && (
                <div className="sectio-latin">
                  {getAnatomicalRecord(selected.id)?.latin ||
                    selected.latin}
                </div>
              )}

              <p>{selected.description}</p>

              {getAnatomicalRecord(selected.id) && (
                <div className="sectio-enhanced-record">

                  <div className="sectio-record-divider" />

                  <div className="sectio-knowledge-heading">
                    ANATOMICAL KNOWLEDGE
                  </div>

                  <div className="sectio-knowledge-block">

                    <span>LATERALITY</span>

                    <p>
                      {getAnatomicalRecord(selected.id).laterality}
                    </p>

                  </div>

                  <div className="sectio-knowledge-block">

                    <span>ANATOMICAL LOCATION</span>

                    <p>
                      {getAnatomicalRecord(selected.id).location}
                    </p>

                  </div>

                  <details
                    className="sectio-knowledge-section"
                    open
                  >

                    <summary>Primary functions</summary>

                    <ul>
                      {getAnatomicalRecord(selected.id)
                        .functions.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                    </ul>

                  </details>

                  <details className="sectio-knowledge-section">

                    <summary>Anatomical relationships</summary>

                    <ul>
                      {getAnatomicalRecord(selected.id)
                        .relationships.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                    </ul>

                    <small>
                      Related structures may not be
                      represented in the current 3D dataset.
                    </small>

                  </details>

                  <details className="sectio-knowledge-section">

                    <summary>Vascular supply</summary>

                    <p>
                      {getAnatomicalRecord(selected.id)
                        .bloodSupply}
                    </p>

                  </details>

                  <details className="sectio-knowledge-section">

                    <summary>Clinical relevance</summary>

                    <p>
                      {getAnatomicalRecord(selected.id)
                        .clinicalRelevance}
                    </p>

                    <small>
                      Educational information only.
                      Not intended for diagnosis.
                    </small>

                  </details>

                  <details className="sectio-knowledge-section">

                    <summary>Dataset coverage</summary>

                    <p>
                      {getAnatomicalRecord(selected.id)
                        .coverage}
                    </p>

                    <div className="sectio-mesh-identifiers">

                      {selected.files.map((file) => (
                        <code key={file}>{file}</code>
                      ))}

                    </div>

                    <small>
                      Source: BodyParts3D 4.0
                    </small>

                  </details>

                </div>
              )}

              <div className="sectio-record-divider" />

              <div className="sectio-property">
                <span>ANATOMICAL MESHES</span>
                <strong>{selected.files.length}</strong>
              </div>

              <div className="sectio-property">
                <span>VISIBILITY</span>

                <strong>
                  {hiddenStructures.includes(selected.id)
                    ? 'HIDDEN'
                    : 'VISIBLE'}
                </strong>
              </div>

              <div className="sectio-property">
                <span>STRUCTURE COLOUR</span>

                <span
                  className="sectio-color-dot"
                  style={{ background: selected.color }}
                />
              </div>

              <div className="sectio-record-divider" />

              <div className="sectio-opacity">

                <label htmlFor="sectio-opacity">
                  OPACITY
                  <strong>
                    {Math.round(
                      (structureOpacity[selected.id] ?? 1)
                      * 100
                    )}%
                  </strong>
                </label>

                <input
                  id="sectio-opacity"
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  value={
                    structureOpacity[selected.id] ?? 1
                  }
                  onChange={(event) =>
                    setStructureOpacity((previous) => ({
                      ...previous,
                      [selected.id]: Number(event.target.value),
                    }))
                  }
                />

              </div>

              <div className="sectio-actions">

                <button
                  onClick={() =>
                    isolateStructure(selected.id)
                  }
                >
                  <Focus size={15} />
                  Isolate structure
                </button>

                <button
                  onClick={() =>
                    toggleVisibility(selected.id)
                  }
                >
                  {hiddenStructures.includes(selected.id)
                    ? <Eye size={15} />
                    : <EyeOff size={15} />
                  }

                  {hiddenStructures.includes(selected.id)
                    ? 'Show structure'
                    : 'Hide structure'}
                </button>

                <button onClick={resetDissection}>
                  <RotateCcw size={15} />
                  Reset dissection
                </button>

              </div>

            </div>
          ) : (
            <div className="sectio-record-empty">
              <Focus size={32} />

              <h3>No structure selected</h3>

              <p>
                Select an anatomical structure from the
                directory or interact with the 3D model
                to inspect its anatomical record.
              </p>
            </div>
          )}

        </aside>

      </div>

      <details className="sectio-scientific-panel">

        <summary className="sectio-scientific-summary">

          <div>
            <span className="sectio-scientific-kicker">
              SCIENTIFIC DOCUMENTATION / 01
            </span>

            <h2>Scientific Information</h2>

            <p>
              Dataset provenance, methodology,
              licensing and limitations.
            </p>
          </div>

          <span className="sectio-scientific-toggle">
            <span className="sectio-expand-label">
              EXPAND +
            </span>
            <span className="sectio-collapse-label">
              COLLAPSE −
            </span>
          </span>

        </summary>

        <div className="sectio-scientific-body">

          <section className="sectio-scientific-section">

            <div className="sectio-scientific-kicker">
              01 / DATASET PROVENANCE
            </div>

            <h3>
              {sectioMetadata.dataset.name}
              {' '}
              {sectioMetadata.dataset.version}
            </h3>

            <p>{sectioMetadata.dataset.provider}</p>

            <div className="sectio-scientific-stats">

              {[
                [totalMeshes, 'ANATOMICAL MESHES'],
                [
                  dissectionStructures.length,
                  'STRUCTURE GROUPS',
                ],
                [
                  dissectionCategories.length,
                  'ANATOMICAL CATEGORIES',
                ],
              ].map(([value, label]) => (
                <div key={label}>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              ))}

            </div>

            <div className="sectio-scientific-property">
              <span>DATA FORMAT</span>
              <strong>
                {sectioMetadata.dataset.format}
              </strong>
            </div>

            <div className="sectio-scientific-property">
              <span>SOURCE ARCHIVE</span>
              <strong>
                {sectioMetadata.dataset.archive}
              </strong>
            </div>

            <p>{sectioMetadata.purpose}</p>

          </section>

          <section className="sectio-scientific-section">

            <div className="sectio-scientific-kicker">
              02 / LICENSING & ATTRIBUTION
            </div>

            <h3>{sectioMetadata.dataset.license}</h3>

            <p>{sectioMetadata.dataset.attribution}</p>

            <div className="sectio-scientific-links">

              {[
                [
                  'Original dataset',
                  sectioMetadata.dataset.source,
                ],
                [
                  'Official licensing information',
                  sectioMetadata.dataset.officialLicense,
                ],
                [
                  'Creative Commons licence',
                  sectioMetadata.dataset.licenseUrl,
                ],
                [
                  'Licence clarification',
                  sectioMetadata.dataset.licenseClarification,
                ],
              ].map(([label, url]) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {label} ↗
                </a>
              ))}

              <a
                href={
                  import.meta.env.BASE_URL +
                  'models/sectio/ATTRIBUTION.md'
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                Attribution record ↗
              </a>

            </div>

          </section>

          <section className="sectio-scientific-section">

            <div className="sectio-scientific-kicker">
              03 / VISUALIZATION METHODOLOGY
            </div>

            <h3>Dataset adaptations</h3>

            <ul>
              {sectioMetadata.adaptations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

          </section>

          <section className="sectio-scientific-section">

            <div className="sectio-scientific-kicker">
              04 / EXPLORATION CAPABILITIES
            </div>

            <h3>Interactive anatomical tools</h3>

            <ul>
              {sectioMetadata.capabilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

          </section>

          <section className="sectio-scientific-section
            sectio-scientific-wide">

            <div className="sectio-scientific-kicker">
              05 / SCIENTIFIC LIMITATIONS
            </div>

            <h3>Scope and interpretation</h3>

            <ul>
              {sectioMetadata.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

          </section>

          <section className="sectio-scientific-section
            sectio-scientific-wide sectio-bibliography">

            <div className="sectio-scientific-kicker">
              06 / SCIENTIFIC REFERENCES
            </div>

            <h3>Scientific bibliography</h3>

            <p>
              Dataset provenance and recommended
              educational reference literature.
            </p>

            <div className="sectio-reference-list">

              {scientificReferences.map((reference) => (
                <article
                  className="sectio-reference"
                  key={reference.id}
                >

                  <div className="sectio-reference-type">
                    {reference.type}
                    {' / '}
                    {reference.year}
                  </div>

                  <h4>{reference.title}</h4>

                  <p>{reference.authors}</p>

                  <p>{reference.publication}</p>

                  <div className="sectio-reference-scope">
                    {reference.scope}
                  </div>

                  {reference.doi && (
                    <div className="sectio-reference-doi">
                      DOI: {reference.doi}
                    </div>
                  )}

                  <a
                    href={reference.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View original reference ↗
                  </a>

                </article>
              ))}

            </div>

            <p className="sectio-reference-notice">
              Anatomical records are educational summaries.
              These references provide general background
              and dataset provenance. Individual anatomical
              claims have not undergone independent expert
              review or clinical validation.
            </p>

          </section>

          <div className="sectio-scientific-notice">
            <strong>EDUCATIONAL USE ONLY</strong>
            <p>{sectioMetadata.disclaimer}</p>
          </div>

        </div>

      </details>

      <div className="sectio-attribution-strip">
        {sectioMetadata.dataset.attribution}
        {' · '}
        <a
          href={sectioMetadata.dataset.licenseUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Licence information
        </a>
      </div>

      <div className="sectio-disclaimer">
        CALCARINE / EDUCATIONAL NEUROANATOMY PLATFORM
        · NOT FOR CLINICAL OR DIAGNOSTIC USE
      </div>

    </main>
  )
}
