
import { useState } from 'react'
import BrainViewer from '../components/BrainViewer'
import './Cerebrum.css'

const structures = [
  {
    name: 'Cerebrum',
    latin: 'Cerebrum',
    region: 'Cerebral hemispheres',
    function: 'Cognition, perception and voluntary movement.',
    description:
      'The largest portion of the human brain, consisting of two cerebral hemispheres connected by commissural fibres.',
  },
  {
    name: 'Frontal Lobe',
    latin: 'Lobus frontalis',
    region: 'Anterior cerebral cortex',
    function: 'Executive function, planning and voluntary movement.',
    description:
      'The frontal lobe is involved in decision-making, personality, motor control and aspects of language production.',
  },
  {
    name: 'Parietal Lobe',
    latin: 'Lobus parietalis',
    region: 'Superior cerebral cortex',
    function: 'Sensory integration and spatial awareness.',
    description:
      'The parietal lobe processes somatosensory information and contributes to spatial perception and attention.',
  },
  {
    name: 'Temporal Lobe',
    latin: 'Lobus temporalis',
    region: 'Lateral cerebral cortex',
    function: 'Auditory processing, language and memory.',
    description:
      'The temporal lobe contributes to auditory perception, recognition, language comprehension and memory formation.',
  },
  {
    name: 'Occipital Lobe',
    latin: 'Lobus occipitalis',
    region: 'Posterior cerebral cortex',
    function: 'Visual processing.',
    description:
      'The occipital lobe contains cortical regions responsible for processing visual information.',
  },
  {
    name: 'Calcarine Sulcus',
    latin: 'Sulcus calcarinus',
    region: 'Medial occipital lobe',
    function: 'Organization of primary visual processing.',
    description:
      'A prominent sulcus on the medial surface of the occipital lobe. The primary visual cortex lies along its banks. It is the anatomical inspiration behind CALCARINE.',
  },
  {
    name: 'Cerebellum',
    latin: 'Cerebellum',
    region: 'Posterior cranial fossa',
    function: 'Coordination, balance and motor learning.',
    description:
      'The cerebellum contributes to movement precision, posture, balance and motor adaptation.',
  },
  {
    name: 'Brainstem',
    latin: 'Truncus encephali',
    region: 'Inferior brain',
    function: 'Autonomic regulation and neural transmission.',
    description:
      'The brainstem consists of the midbrain, pons and medulla oblongata and connects the brain with the spinal cord.',
  },
]

export default function Cerebrum({ onBack }) {
  const [selected, setSelected] = useState(structures[0])

  return (
    <div className="cerebrum-page">

      <header className="cerebrum-nav">
        <button onClick={onBack}>
          ← CALCARINE.
        </button>
        <span>NEUROANATOMICAL RESEARCH INTERFACE</span>
        <span>MODULE / 01</span>
      </header>

      <section className="cerebrum-heading">
        <div className="cerebrum-label">
          01 / STRUCTURAL NEUROSCIENCE
        </div>

        <h1>CEREBRUM<span>.</span></h1>

        <p>Interactive Neuroanatomical Atlas</p>
      </section>

      <div className="cerebrum-workspace">

        <aside className="anatomy-sidebar">

          <div className="panel-label">
            ANATOMICAL DIRECTORY
          </div>

          {structures.map((structure, index) => (
            <button
              key={structure.name}
              className={
                selected.name === structure.name
                  ? 'structure-button selected'
                  : 'structure-button'
              }
              onClick={() => setSelected(structure)}
            >
              <span>
                {String(index + 1).padStart(2, '0')}
              </span>
              {structure.name}
            </button>
          ))}

          <div className="directory-note">
            REFERENCE MODE
            <p>
              Select a structure to explore its
              anatomical information.
            </p>
          </div>

        </aside>

        <section className="cerebrum-viewport">

          <div className="panel-label">
            LIVE SPECIMEN / ICBM152
          </div>

          <BrainViewer />

          <div className="viewport-note">
            INTERACTIVE CORTICAL SURFACE
            <span>WEBGL / 3D</span>
          </div>

        </section>

        <aside className="specimen-sidebar">

          <div className="panel-label">
            ANATOMICAL RECORD
          </div>

          <h2>{selected.name}</h2>

          <div className="latin-name">
            {selected.latin}
          </div>

          <p>{selected.description}</p>

          <div className="specimen-field">
            <span>ANATOMICAL REGION</span>
            <p>{selected.region}</p>
          </div>

          <div className="specimen-field">
            <span>PRIMARY FUNCTION</span>
            <p>{selected.function}</p>
          </div>

          <div className="specimen-field">
            <span>REFERENCE DATASET</span>
            <p>ICBM152</p>
          </div>

          <div className="specimen-field">
            <span>REPRESENTATION</span>
            <p>Cortical surface mesh</p>
          </div>

          <div className="specimen-field">
            <span>APPLICATION</span>
            <p>Research & Education</p>
          </div>

        </aside>

      </div>

      <footer className="cerebrum-footer">
        <span>CALCARINE / CEREBRUM</span>
        <span>EDUCATIONAL USE ONLY</span>
        <span>VOL. 001 — MMXXVI</span>
      </footer>

    </div>
  )
}
