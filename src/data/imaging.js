
export const imagingPlanes = [
  {
    id: '01',
    name: 'Axial',
    latin: 'Planum transversum',
    description:
      'Horizontal sections dividing the brain into superior and inferior portions.',
    application:
      'Evaluation of cerebral structures across horizontal anatomical levels.',
  },
  {
    id: '02',
    name: 'Coronal',
    latin: 'Planum coronale',
    description:
      'Vertical sections dividing the brain into anterior and posterior portions.',
    application:
      'Visualization of bilateral structures and medial temporal anatomy.',
  },
  {
    id: '03',
    name: 'Sagittal',
    latin: 'Planum sagittale',
    description:
      'Vertical sections dividing the brain into left and right portions.',
    application:
      'Examination of midline structures and cerebral organization.',
  },
  {
    id: '04',
    name: 'Volumetric',
    latin: 'Reconstructio volumetrica',
    description:
      'Three-dimensional visualization of the MRI intensity volume.',
    application:
      'Exploration of spatial relationships within neuroanatomical datasets.',
  },
]

export const dataset = {
  name: 'MNI152',
  modality: 'Magnetic Resonance Imaging',
  sequence: 'T1-weighted',
  format: 'NIfTI (.nii.gz)',
  type: 'Standard anatomical template',
  purpose: 'Research and education',
}
