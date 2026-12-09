
import { useState } from 'react'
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

  const [section, setSection] = useState({
    enabled: false,
    axis: 'sagittal',
    position: 50,
    reverse: false,
  })

  function updateSection(changes) {
    setSection((previous) => ({
      ...previous,
      ...changes,
    }))
  }

  function resetSection() {
    setSection({
      enabled: false,
      axis: 'sagittal',
      position: 50,
      reverse: false,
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

            <div className="sectio-section-actions">

              <button
                className={
                  section.reverse ? 'active' : ''
                }
                aria-pressed={section.reverse}
                disabled={!section.enabled}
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

                <div className="sectio-display-status">
                  Advanced display controls are planned
                  for Phase 7.6.4 and 7.6.5.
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

          <div className="sectio-canvas">
            <DissectionViewer
                key={viewerKey}
                cameraRequest={cameraRequest}
                section={section}
                hiddenStructures={hiddenStructures}
                structureOpacity={structureOpacity}
                selectedStructure={selectedStructure}
                onSelect={setSelectedStructure}
                autoRotate={autoRotate}
                explosion={explosion}
            />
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

              {selected.latin && (
                <div className="sectio-latin">
                  {selected.latin}
                </div>
              )}

              <p>{selected.description}</p>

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

      <div className="sectio-disclaimer">
        CALCARINE / EDUCATIONAL NEUROANATOMY PLATFORM
        · NOT FOR CLINICAL OR DIAGNOSTIC USE
      </div>

    </main>
  )
}
