
import { useState } from 'react'
import MRIViewer from '../components/MRIViewer'
import { imagingPlanes, dataset } from '../data/imaging'

export default function Tomographia({ onBack }) {
  const [activeDataset, setActiveDataset] = useState(null)

  const isCustom = activeDataset?.isCustom

  const datasetRecord = {
    ...(isCustom
      ? {
          name: activeDataset.name,
          modality: 'Unspecified',
          sequence: 'Unspecified',
          format: 'NIfTI',
          type: 'Custom neuroimaging dataset',
          purpose: 'Research and education',
        }
      : dataset),

    dimensions: activeDataset?.dimensions?.length === 3
      ? activeDataset.dimensions.join(' × ')
      : '—',

    'voxel spacing': activeDataset?.spacing?.length === 3
      ? activeDataset.spacing
          .map(value => Math.abs(value).toFixed(2))
          .join(' × ') + ' mm'
      : '—',

    'file size': activeDataset?.size
      ? `${activeDataset.size} MB`
      : '—',

    status: activeDataset ? 'Volume loaded' : 'Not ready',
  }

  return (
    <main className="tomographia-page">

      <button
        className="tomographia-back"
        onClick={onBack}
      >
        ← RETURN TO LABORATORY
      </button>

      <div className="section-label">
        MODULE / 02 — MEDICAL IMAGING
      </div>

      <h1 className="tomographia-title">
        TOMOGRAPHIA<span>.</span>
      </h1>

      <p className="tomographia-subtitle">
        Interactive Neuroimaging Laboratory
      </p>

      <div className="tomographia-workspace">

        {/* LEFT / ANATOMICAL DIRECTORY */}

        <aside className="imaging-panel">

          <div className="imaging-panel-header">
            ANATOMICAL PLANES
          </div>

          {imagingPlanes.map(plane => (
            <div
              className="imaging-record"
              key={plane.id}
            >
              <small>PLANE / {plane.id}</small>
              <h3>{plane.name}</h3>
              <h4>{plane.latin}</h4>
              <p>{plane.description}</p>
            </div>
          ))}

        </aside>

        {/* CENTER / MRI WORKSTATION */}

        <section className="imaging-main">

          <div className="imaging-panel-header">
            LIVE VOLUME / {
              !activeDataset
                ? 'NOT READY'
                : isCustom
                  ? 'CUSTOM DATASET'
                  : 'MNI152'
            }
          </div>

          <MRIViewer
            onDatasetChange={setActiveDataset}
          />

        </section>

        {/* RIGHT / DYNAMIC DATASET RECORD */}

        <aside className="imaging-panel">

          <div className="imaging-panel-header">
            DATASET RECORD
          </div>

          {Object.entries(datasetRecord).map(
            ([key, value]) => (
              <div
                className="imaging-record"
                key={key}
              >
                <small>{key.toUpperCase()}</small>

                <p style={{ overflowWrap: 'anywhere' }}>
                  {value}
                </p>
              </div>
            )
          )}

          <div className="imaging-record">

            <small>DATA SOURCE</small>

            <p>
              {isCustom
                ? 'Local file / Browser processing'
                : 'Standard anatomical template'}
            </p>

          </div>

          <div className="imaging-record">

            <small>RESEARCH NOTICE</small>

            <p>
              {isCustom
                ? 'User-supplied neuroimaging dataset. '
                : 'Standard anatomical reference. '}

              Intended for research and education.
              Not validated for clinical diagnosis.
            </p>

          </div>

        </aside>

      </div>

    </main>
  )
}
