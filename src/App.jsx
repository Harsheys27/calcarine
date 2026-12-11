
import { useState, lazy, Suspense } from 'react'
import './App.css'
const BrainViewer = lazy(() => import('./components/BrainViewer'))
const Cerebrum = lazy(() => import('./pages/Cerebrum'))
const Tomographia = lazy(() => import('./pages/Tomographia'))
const Sectio = lazy(() => import('./pages/Sectio'))

const modules = [
  {
    id: '01',
    name: 'CEREBRUM',
    title: 'Neuroanatomy',
    description: 'Explore the three-dimensional architecture of the human brain.',
  },
  {
    id: '02',
    name: 'TOMOGRAPHIA',
    title: 'Medical Imaging',
    description: 'Investigate the brain through MRI, CT, PET and functional imaging.',
  },
  {
    id: '03',
    name: 'SECTIO',
    title: 'Virtual Dissection',
    description: 'Examine cerebral structures through anatomical sections.',
  },
  {
    id: '04',
    name: 'EXCITATIO',
    title: 'Cortical Stimulation',
    description: 'Investigate the functional organization of the cerebral cortex.',
  },
  {
    id: '05',
    name: 'PATHOLOGIA',
    title: 'Neuropathology',
    description: 'Explore structural and functional neurological abnormalities.',
  },
  {
    id: '06',
    name: 'CONTRAST',
    title: 'Comparative Imaging',
    description: 'Compare anatomical and functional imaging modalities.',
  },
  {
    id: '07',
    name: 'SPECTRUM',
    title: 'Imaging Physics',
    description: 'Understand the physical principles behind neuroimaging.',
  },
  {
    id: '08',
    name: 'ARCHIVUM',
    title: 'Scientific Archive',
    description: 'A repository of anatomical datasets and scientific references.',
  },
]


function ModuleLoading({ name, onBack }) {
  return (
    <div className="calcarine-module-loading">
      <div className="calcarine-loading-ring" />
      <span>CALCARINE / INITIALIZING MODULE</span>
      <h2>{name}</h2>
      <p>Preparing visualization environment...</p>
      <button onClick={onBack}>
        RETURN TO LABORATORY
      </button>
    </div>
  )
}

function App() {
  const [activeModule, setActiveModule] = useState(null)
  const [currentPage, setCurrentPage] = useState('home')

if (currentPage === 'cerebrum') {
  return (
    <Suspense fallback={<ModuleLoading name="CEREBRUM" onBack={() => setCurrentPage("home")} />}><Cerebrum
      onBack={() => {
        setCurrentPage('home')
        window.scrollTo(0, 0)
      }}
    /></Suspense>
  )
}
if (currentPage === 'tomographia') {
  return (
    <Suspense fallback={<ModuleLoading name="TOMOGRAPHIA" onBack={() => setCurrentPage("home")} />}><Tomographia
      onBack={() => {
        setCurrentPage('home')
        window.scrollTo(0, 0)
      }}
    /></Suspense>
  )
}
if (currentPage === 'sectio') {
  return (
    <Suspense fallback={<ModuleLoading name="SECTIO" onBack={() => setCurrentPage("home")} />}><Sectio
      onBack={() => {
        setCurrentPage('home')
        window.scrollTo(0, 0)
      }}
    /></Suspense>
  )
}
  return (
    <div className="app">
      <header className="navbar">
        <a className="logo" href="#">CALCARINE.</a>

        <nav>
          <a href="#modules">Laboratory</a>
          <a href="#about">About</a>
        </nav>

        <span className="edition">EST. MMXXVI</span>
      </header>

      <main>
        <section className="hero">
          <div className="hero-brain">
            <Suspense fallback={
      <div className="calcarine-hero-loading">
        INITIALIZING CEREBRAL MODEL
      </div>
    }>
      <BrainViewer />
    </Suspense>
          </div>
          <div className="eyebrow">
            <span className="status-dot"></span>
            INDEPENDENT NEUROANATOMICAL PROJECT
          </div>

          <h1>CALCARINE<span>.</span></h1>

          <h2>Anatomy of perception.</h2>

          <p>
            An interactive investigation into human
            neuroanatomy, medical imaging and the
            computational architecture of the brain.
          </p>

          <a className="primary-button" href="#modules">
            ENTER THE LABORATORY ↗
          </a>

          <div className="hero-meta">
            <span>HUMAN CEREBRAL ARCHITECTURE</span>
            <span>VOL. 001 — 2026</span>
          </div>
        </section>

        <section className="laboratory" id="modules">
          <div className="section-label">
            01 / RESEARCH MODULES
          </div>

          <h2>The Laboratory.</h2>

          <div className="module-grid">
            {modules.map((module) => (
              <button
                className="module-card"
                key={module.id}
                onClick={() => {
                if (module.id === '01') {
                  setCurrentPage('cerebrum')
                  window.scrollTo(0, 0)
                } else if (module.id === '02') {
                  setCurrentPage('tomographia')
                  window.scrollTo(0, 0)
                } else if (module.id === '03') {
                  setCurrentPage('sectio')
                  window.scrollTo(0, 0)
                } else {
                  setActiveModule(module)
                }
}}

              >
                <div className="module-number">
                  MODULE / {module.id}
                  <span>↗</span>
                </div>

                <h3>{module.name}</h3>
                <h4>{module.title}</h4>
                <p>{module.description}</p>
              </button>
            ))}
          </div>
        </section>

        <section className="about" id="about">
          <div className="section-label">
            02 / PROJECT INFORMATION
          </div>

          <h2>Understanding the organ that understands.</h2>

          <p>
            CALCARINE is an independent educational
            project exploring the intersection of
            neuroscience, biomedical imaging and
            computer science.
          </p>

          <p>
            Designed for exploration and education.
            Not intended for clinical diagnosis.
          </p>
        </section>
      </main>

      {activeModule && (
        <div className="modal-backdrop"
          onClick={() => setActiveModule(null)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={activeModule.name}
            onClick={(event) => event.stopPropagation()}
          >
            <button className="close-button"
              onClick={() => setActiveModule(null)}>
              CLOSE ×
            </button>

            <div className="section-label">
              MODULE / {activeModule.id}
            </div>

            <h2>{activeModule.name}</h2>
            <h3>{activeModule.title}</h3>
            <p>{activeModule.description}</p>

            <div className="development-status">
              MODULE UNDER DEVELOPMENT
            </div>
          </section>
        </div>
      )}

      <footer>
        <span>CALCARINE © 2026</span>
        <span>DEVELOPED BY HARSHIT CHATURVEDI</span>
        <span>INDIA / MMXXVI</span>
      </footer>
    </div>
  )
}

export default App
