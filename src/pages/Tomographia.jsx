
import MRIViewer from '../components/MRIViewer'
import { imagingPlanes, dataset } from '../data/imaging'

export default function Tomographia({ onBack }) {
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

        <aside className="imaging-panel">
          <div className="imaging-panel-header">
            ANATOMICAL PLANES
          </div>

          {imagingPlanes.map(plane => (
            <div className="imaging-record" key={plane.id}>
              <small>PLANE / {plane.id}</small>
              <h3>{plane.name}</h3>
              <h4>{plane.latin}</h4>
              <p>{plane.description}</p>
            </div>
          ))}
        </aside>

        <section className="imaging-main">
          <div className="imaging-panel-header">
            LIVE VOLUME / MNI152
          </div>

          <MRIViewer />
        </section>

        <aside className="imaging-panel">
          <div className="imaging-panel-header">
            DATASET RECORD
          </div>

          {Object.entries(dataset).map(([key, value]) => (
            <div className="imaging-record" key={key}>
              <small>{key.toUpperCase()}</small>
              <p>{value}</p>
            </div>
          ))}

          <div className="imaging-record">
            <small>RESEARCH NOTICE</small>
            <p>
              Standard anatomical reference.
              Not intended for clinical diagnosis.
            </p>
          </div>
        </aside>

      </div>

    </main>
  )
}
