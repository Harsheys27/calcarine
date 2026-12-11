# CALCARINE

### Anatomy of Perception

An interactive neuroanatomy, medical imaging and virtual
dissection platform for educational and research exploration.

CALCARINE brings three-dimensional anatomical visualization,
medical image exploration and interactive neuroscience
education into a unified browser-based environment.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-black?logo=threedotjs)
![NiiVue](https://img.shields.io/badge/NiiVue-Neuroimaging-809B92)
![Status](https://img.shields.io/badge/Status-Active_Development-809B92)
![Purpose](https://img.shields.io/badge/Purpose-Educational-blue)

---

## Overview

CALCARINE is an independent neuroscience software project
designed to explore the intersection of computer science,
neuroanatomy, biomedical engineering and medical visualization.

The platform combines interactive anatomical models,
volumetric medical imaging and virtual dissection tools
within a modular scientific workspace.

Its objective is to make complex anatomical relationships
more accessible through interactive, browser-based exploration.

---

## Modules

| ID | Module | Domain | Status |
|---|---|---|---|
| 01 | CEREBRUM | Neuroanatomy | Implemented |
| 02 | TOMOGRAPHIA | Medical Imaging | Implemented |
| 03 | SECTIO | Virtual Dissection | Release preparation |
| 04 | EXCITATIO | Cortical Stimulation | Planned |
| 05 | PATHOLOGIA | Neuropathology | Planned |
| 06 | CONTRAST | Medical Imaging Exploration | Planned |
| 07 | SPECTRUM | Future Neuroscience Exploration | Planned |
| 08 | ARCHIVUM | Scientific Archive | Planned |

---

## 01 — CEREBRUM

### Interactive Neuroanatomy Laboratory

A three-dimensional cerebral visualization environment
for exploring brain morphology and anatomical orientation.

### Capabilities

- Interactive 3D cerebral visualization
- Independent cerebral hemisphere exploration
- Anatomical structure directory
- Anatomical information records
- Camera orientation controls
- Interactive rotation and zoom
- Surface colour customization
- Opacity adjustment
- Automatic rotation
- Fullscreen exploration
- Visualization reset

### Visualization Engine

NiiVue with WebGL-based anatomical mesh rendering.

---

## 02 — TOMOGRAPHIA

### Interactive Medical Imaging Laboratory

A browser-based neuroimaging workstation for exploring
volumetric MRI datasets and anatomical imaging planes.

### Capabilities

- Axial, sagittal and coronal visualization
- Multiplanar medical image exploration
- Three-dimensional visualization
- Interactive crosshair navigation
- Precision anatomical navigation
- Image intensity exploration
- Brightness and contrast adjustment
- Multiple colormaps
- Zoom and spatial navigation
- Custom NIfTI dataset import
- Drag-and-drop file loading
- Dynamic dataset metadata
- PNG image export
- Default MNI152 dataset restoration
- Fullscreen visualization

### Visualization Engine

NiiVue with browser-based volumetric medical image rendering.

### Supported Dataset Format

- NIfTI (.nii)
- Compressed NIfTI (.nii.gz)

---

## 03 — SECTIO

### Interactive Virtual Neuroanatomical Dissection

A segmented three-dimensional anatomical workspace for
exploring selected brain structures and their spatial
relationships through interactive virtual dissection.

### Anatomical Dataset

| Property | Value |
|---|---|
| Dataset | BodyParts3D |
| Dataset version | 4.0 |
| Anatomical meshes | 35 |
| Structure groups | 16 |
| Anatomical categories | 7 |
| Exploration presets | 7 |
| Model format | Wavefront OBJ |
| Dataset licence | CC BY 4.0 |

### Anatomical Coverage

- Left and right cerebral cortex
- Left and right cerebral white matter
- Cerebellum
- Midbrain
- Pons
- Medulla oblongata
- Left and right hippocampus
- Hypothalamus
- Epithalamus
- Left and right lateral ventricles
- Third ventricle
- Fourth ventricle

### Interactive Dissection

- Independent anatomical structure selection
- Structure visibility management
- Individual structure isolation
- Individual opacity adjustment
- Anatomical exploration presets
- Animated exploded anatomical views
- Intelligent camera framing
- Automatic rotation

### Anatomical Orientations

- Anterior
- Posterior
- Left lateral
- Right lateral
- Superior
- Inferior

### Virtual Sectioning

- Sagittal clipping
- Coronal clipping
- Axial clipping
- Adjustable clipping position
- Clipping direction reversal
- Visible section planes
- Adjustable slab sectioning
- Animated anatomical section sweeps
- Section-aligned camera orientation

### Visualization Modes

- Standard anatomical rendering
- Transparent rendering
- Simulated X-ray-style rendering
- Wireframe rendering
- Global transparency control

### Scientific Knowledge System

Each anatomical structure includes an educational record
containing:

- Anatomical terminology
- Laterality
- Anatomical location
- Primary functions
- Anatomical relationships
- Vascular supply
- Clinical relevance
- Dataset coverage
- Original anatomical mesh identifiers

The module also includes dataset provenance, scientific
methodology, attribution, educational references and
documented scientific limitations.

### Image Capture

- Fullscreen anatomical visualization
- Native-resolution PNG export
- 2x high-resolution PNG export
- 4x ultra-resolution PNG export, subject to GPU limits
- Automatic timestamped image filenames

### Visualization Engine

Three.js, React Three Fiber and React Three Drei.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Application interface and state management |
| JavaScript | Application logic |
| Vite | Development environment and production builds |
| Three.js | Three-dimensional anatomical rendering |
| React Three Fiber | React-based Three.js integration |
| React Three Drei | Three-dimensional interaction utilities |
| NiiVue | Medical imaging and anatomical visualization |
| WebGL | Hardware-accelerated graphics |
| Lucide React | Interface iconography |
| CSS | Scientific interface design |
| Git | Version control |
| GitHub | Source repository and version tags |

---

## Performance Architecture

CALCARINE uses React lazy loading and module-level
code splitting to load visualization components on demand.

Each laboratory module has an independent loading boundary,
allowing the application interface to render before its
visualization dependencies finish loading.

### Production Build Optimization

| Metric | Before | After |
|---|---|---|
| Entry JavaScript | 2,137.62 kB | 227.36 kB |
| Entry JavaScript (gzip) | 671.29 kB | 71.44 kB |
| Initial CSS | 43.32 kB | 16.99 kB |

The initial JavaScript entry bundle was reduced by 89.36%.

Visualization engines and compression libraries remain
separate dependencies. The interactive homepage brain
still requires NiiVue after the initial application loads.

Bundle size reductions do not directly represent measured
page-loading speed improvements.

---

## Getting Started

### Prerequisites

- Node.js compatible with the installed Vite version
- npm
- Git
- A modern browser with WebGL support

### Clone the Repository

```bash
git clone https://github.com/Harsheys27/calcarine.git
cd calcarine
```

### Install Dependencies

```bash
npm ci
```

### Start the Development Server

```bash
npm run dev
```

Open the local address displayed in the terminal.

The default Vite development address is:

http://localhost:5173

### Create a Production Build

```bash
npm run build
```

### Preview the Production Build

```bash
npm run preview
```

### Run ESLint

```bash
npm run lint
```

---

## Project Architecture

```text
calcarine/
├── public/
│   ├── models/
│   │   ├── brain.mz3
│   │   ├── left-brain.mz3
│   │   ├── right-brain.mz3
│   │   └── sectio/
│   │       ├── Anatomical OBJ meshes
│   │       └── ATTRIBUTION.md
│   └── scans/
│       └── mni152.nii.gz
│
├── src/
│   ├── components/
│   │   ├── BrainViewer.jsx
│   │   ├── MRIViewer.jsx
│   │   └── DissectionViewer.jsx
│   │
│   ├── data/
│   │   ├── imaging.js
│   │   ├── dissection.js
│   │   ├── anatomicalRecords.js
│   │   ├── scientificReferences.js
│   │   └── sectioMetadata.js
│   │
│   ├── pages/
│   │   ├── Cerebrum.jsx
│   │   ├── Cerebrum.css
│   │   ├── Tomographia.jsx
│   │   ├── Sectio.jsx
│   │   └── Sectio.css
│   │
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── package.json
├── package-lock.json
└── README.md
```

The application separates visualization engines, anatomical
datasets, scientific knowledge records and interface components
to support modular development.

---

## Scientific Datasets and Attribution

### BodyParts3D

BodyParts3D, © The Database Center for Life Science licensed
under CC Attribution 4.0 International.

CALCARINE SECTIO uses 35 selected anatomical meshes from
the BodyParts3D 4.0 dataset.

Adaptations include anatomical grouping, custom materials,
colour assignments, spatial orientation, centering,
interactive transparency, geometric separation and
virtual sectioning.

- [Dataset source](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html)
- [Official licensing information](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)
- [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Licence clarification](https://dbarchive.biosciencedbc.jp/update_histories/180)
- [Detailed attribution](public/models/sectio/ATTRIBUTION.md)

### Cerebral Surface Models

The cerebral surface models used by CEREBRUM originate
from the Surf Ice repository.

- [Surf Ice repository](https://github.com/neurolabusc/surf-ice)

### MNI152 Reference Dataset

TOMOGRAPHIA includes an MNI152 reference volume obtained
from the NiiVue demonstration image collection.

- [NiiVue](https://github.com/niivue/niivue)
- [Reference volume source](https://niivue.github.io/niivue-demo-images/mni152.nii.gz)

Third-party anatomical assets retain their respective
licensing and attribution requirements. Asset-specific
redistribution permissions must be reviewed before
public distribution.

---

## Scientific References

1. Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S,
   Takagi T, Okubo K.
   BodyParts3D: 3D structure database for anatomical concepts.
   Nucleic Acids Research. 2009;37:D782-D785.
   https://doi.org/10.1093/nar/gkn613

2. OpenStax. Anatomy and Physiology 2e.
   The Central Nervous System.
   [Section 13.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system)

3. OpenStax. Anatomy and Physiology 2e.
   Circulation and the Central Nervous System.
   [Section 13.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/13-3-circulation-and-the-central-nervous-system)

4. OpenStax. Anatomy and Physiology 2e.
   Basic Structure and Function of the Nervous System.
   [Section 12.1](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-1-basic-structure-and-function-of-the-nervous-system)

These references provide dataset provenance and general
educational background. Individual anatomical claims
have not undergone independent expert review.

---

## Scientific Limitations

CALCARINE is an educational visualization platform.

- Anatomical models represent selected structures rather
  than a complete human brain atlas.
- Anatomical colours are assigned for visual differentiation.
- Exploded views intentionally alter spatial relationships.
- Virtual clipping operates on surface geometry and does
  not reconstruct internal biological tissue.
- Section thickness is relative to model extent rather
  than calibrated physical measurements.
- X-ray-style visualization is a rendering simulation,
  not radiographic imaging.
- Educational anatomical records require further
  independent scientific review.
- The platform has not undergone clinical validation.

---

## Development Roadmap

- [x] Modular neuroscience interface
- [x] CEREBRUM neuroanatomy laboratory
- [x] TOMOGRAPHIA medical imaging laboratory
- [x] SECTIO virtual dissection engine
- [x] Advanced anatomical camera system
- [x] Interactive clipping and slab sectioning
- [x] Advanced rendering modes
- [x] High-resolution anatomical image capture
- [x] Scientific anatomical knowledge database
- [x] Dataset provenance and bibliography
- [x] Production performance optimization
- [ ] SECTIO v0.3.0 release
- [ ] EXCITATIO cortical stimulation module
- [ ] PATHOLOGIA neuropathology module
- [ ] CONTRAST module
- [ ] SPECTRUM module
- [ ] ARCHIVUM scientific archive

---

## Version History

| Version | Description | Status |
|---|---|---|
| v0.1.0 | Stable CEREBRUM and TOMOGRAPHIA | Tagged |
| v0.2.0 | Advanced neuroanatomy and medical imaging | Tagged |
| v0.3.0 | Interactive virtual anatomical dissection | In preparation |

---

## Development Philosophy

CALCARINE is developed around four principles:

- Scientific transparency
- Interactive anatomical exploration
- Modular software architecture
- Accessible neuroscience education

The project aims to explore how modern web technologies
can support neuroscience education and biomedical
visualization.

---

## Author

**Harshit Chaturvedi**

Independent software development project exploring
computer science, neuroscience, medical imaging and
biomedical technology.

[GitHub](https://github.com/Harsheys27)

---

## Licence

Third-party datasets and dependencies retain their
respective licences.

A project-wide software licence has not yet been declared.

---

## Disclaimer

CALCARINE is intended exclusively for educational and
research exploration.

It is not a medical device and must not be used for
clinical diagnosis, surgical planning, treatment decisions
or patient management.

---

**CALCARINE — Anatomy of Perception**
