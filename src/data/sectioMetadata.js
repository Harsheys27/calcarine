export const sectioMetadata = {
  module: 'SECTIO',
  version: '0.3.0',
  subtitle: 'Interactive Virtual Neuroanatomical Dissection',

  dataset: {
    name: 'BodyParts3D',
    version: '4.0',
    provider: 'Database Center for Life Science',
    archive: 'partof_BP3D_4.0_obj_99.zip',
    format: 'Wavefront OBJ',
    meshCount: 35,
    structureCount: 16,
    categoryCount: 7,
    license: 'CC BY 4.0',
    source:
      'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html',
    licenseUrl:
      'https://creativecommons.org/licenses/by/4.0/',
    officialLicense:
      'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html',
    licenseClarification:
      'https://dbarchive.biosciencedbc.jp/update_histories/180',
    attribution:
      'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.',
  },

  purpose:
    'Interactive exploration of selected human brain structures and their spatial anatomical relationships.',

  capabilities: [
    'Segmented three-dimensional anatomical visualization',
    'Interactive structure selection and isolation',
    'Anatomical layer exploration',
    'Animated anatomical separation',
    'Intelligent camera framing',
    'Six anatomical viewing orientations',
    'Interactive clipping and slab sectioning',
    'Animated anatomical section sweep',
    'Transparency and wireframe visualization',
    'Simulated X-ray-style rendering',
    'Fullscreen anatomical exploration',
    'High-resolution PNG capture',
  ],

  adaptations: [
    'Selection and grouping of anatomical meshes',
    'Custom anatomical colour assignments',
    'Spatial centering and orientation',
    'Interactive visibility and transparency',
    'Animated geometric separation',
    'Virtual clipping and slab visualization',
    'Custom lighting and rendering materials',
  ],

  limitations: [
    'The dataset represents selected anatomical structures rather than a complete human brain atlas.',
    'Cerebral cortex groups contain selected cortical components.',
    'The thalamus and corpus callosum are not separately represented in this release.',
    'Anatomical colours are assigned for educational differentiation.',
    'Exploded views intentionally alter anatomical spatial relationships.',
    'Clipping operates on surface meshes and does not reconstruct internal tissue.',
    'Section thickness is expressed relative to model extent, not calibrated millimetres.',
    'X-ray-style rendering is a visual simulation, not radiographic imaging.',
    'The platform has not undergone clinical validation.',
  ],

  disclaimer:
    'CALCARINE SECTIO is intended for educational and research exploration only. It is not a medical device and must not be used for clinical diagnosis, surgical planning or treatment decisions.',
}
