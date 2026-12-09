
export const dissectionStructures = [
  {
    id: 'left-cortex',
    name: 'Left Cerebral Cortex',
    latin: 'Cortex Cerebri Sinister',
    category: 'Cerebral Cortex',
    color: '#C9A99A',
    files: ['FJ1744', 'FJ1787', 'FJ1833'],
    description:
      'The outer cortical layer of the left cerebral hemisphere, involved in sensory processing, cognition and voluntary movement.',
  },
  {
    id: 'right-cortex',
    name: 'Right Cerebral Cortex',
    latin: 'Cortex Cerebri Dexter',
    category: 'Cerebral Cortex',
    color: '#D5B4A4',
    files: ['FJ1745', 'FJ1788', 'FJ1834'],
    description:
      'The outer cortical layer of the right cerebral hemisphere, involved in sensory integration, cognition and spatial processing.',
  },
  {
    id: 'left-white-matter',
    name: 'Left Cerebral White Matter',
    category: 'Subcortical Anatomy',
    color: '#E6DFCE',
    files: ['FJ1750', 'FJ1758'],
    description:
      'Myelinated nerve fibres connecting regions of the left cerebral hemisphere.',
  },
  {
    id: 'right-white-matter',
    name: 'Right Cerebral White Matter',
    category: 'Subcortical Anatomy',
    color: '#E6DFCE',
    files: ['FJ1751', 'FJ1806'],
    description:
      'Myelinated nerve fibres connecting regions of the right cerebral hemisphere.',
  },
  {
    id: 'cerebellum',
    name: 'Cerebellum',
    category: 'Posterior Fossa',
    color: '#A88F79',
    files: ['FJ1781', 'FJ1830'],
    description:
      'Coordinates movement, posture, balance and motor learning.',
  },
  {
    id: 'midbrain',
    name: 'Midbrain',
    latin: 'Mesencephalon',
    category: 'Brainstem',
    color: '#809B92',
    files: [
      'FJ1738',
      'FJ1762',
      'FJ1770',
      'FJ1779',
      'FJ1810',
      'FJ1817',
      'FJ1826',
    ],
    description:
      'The superior portion of the brainstem involved in motor control and visual and auditory reflexes.',
  },
  {
    id: 'pons',
    name: 'Pons',
    category: 'Brainstem',
    color: '#91AFA4',
    files: ['FJ1775', 'FJ1822'],
    description:
      'A brainstem structure involved in respiration, sleep and communication with the cerebellum.',
  },
  {
    id: 'medulla',
    name: 'Medulla Oblongata',
    category: 'Brainstem',
    color: '#6E8C82',
    files: ['FJ1769', 'FJ1831'],
    description:
      'Regulates essential autonomic functions including breathing, heart rate and blood pressure.',
  },
  {
    id: 'left-hippocampus',
    name: 'Left Hippocampus',
    category: 'Limbic System',
    color: '#C5A35E',
    files: ['FJ1759'],
    description:
      'A medial temporal lobe structure involved in memory formation and spatial navigation.',
  },
  {
    id: 'right-hippocampus',
    name: 'Right Hippocampus',
    category: 'Limbic System',
    color: '#D4B36D',
    files: ['FJ1807'],
    description:
      'A medial temporal lobe structure involved in memory and spatial representation.',
  },
  {
    id: 'hypothalamus',
    name: 'Hypothalamus',
    category: 'Diencephalon',
    color: '#B77E86',
    files: ['FJ1760', 'FJ1780', 'FJ1808', 'FJ1828'],
    description:
      'Regulates endocrine activity, body temperature, hunger, thirst and homeostasis.',
  },
  {
    id: 'epithalamus',
    name: 'Epithalamus',
    category: 'Diencephalon',
    color: '#A795BC',
    files: ['FJ1743', 'FJ1795'],
    description:
      'A dorsal region of the diencephalon involved in neuroendocrine and limbic regulation.',
  },
  {
    id: 'left-lateral-ventricle',
    name: 'Left Lateral Ventricle',
    category: 'Ventricular System',
    color: '#72B8D4',
    files: ['FJ1767'],
    description:
      'A cerebrospinal fluid-filled cavity within the left cerebral hemisphere.',
  },
  {
    id: 'right-lateral-ventricle',
    name: 'Right Lateral Ventricle',
    category: 'Ventricular System',
    color: '#72B8D4',
    files: ['FJ1814'],
    description:
      'A cerebrospinal fluid-filled cavity within the right cerebral hemisphere.',
  },
  {
    id: 'third-ventricle',
    name: 'Third Ventricle',
    category: 'Ventricular System',
    color: '#589DBD',
    files: ['FJ1730'],
    description:
      'A midline cerebrospinal fluid-filled cavity within the diencephalon.',
  },
  {
    id: 'fourth-ventricle',
    name: 'Fourth Ventricle',
    category: 'Ventricular System',
    color: '#589DBD',
    files: ['FJ1731'],
    description:
      'A cerebrospinal fluid-filled cavity between the brainstem and cerebellum.',
  },
]

export const dissectionCategories = [
  ...new Set(
    dissectionStructures.map((structure) => structure.category)
  ),
]

export const totalMeshes = dissectionStructures.reduce(
  (total, structure) => total + structure.files.length,
  0
)

export const getModelPath = (fileId) =>
  `${import.meta.env.BASE_URL}models/sectio/${fileId}.obj`


export const dissectionPresets = [
  {
    id: 'complete',
    name: 'Complete Brain',
    description: 'Complete available anatomical assembly.',
    hidden: [],
  },
  {
    id: 'subcortical',
    name: 'Subcortical View',
    description: 'Explore anatomy beneath the cerebral cortex.',
    hidden: [
      'left-cortex',
      'right-cortex',
    ],
  },
  {
    id: 'deep-brain',
    name: 'Deep Brain',
    description: 'Explore internal cerebral structures.',
    hidden: [
      'left-cortex',
      'right-cortex',
      'left-white-matter',
      'right-white-matter',
    ],
  },
  {
    id: 'ventricular',
    name: 'Ventricular System',
    description: 'Isolate the cerebrospinal fluid cavities.',
    visible: [
      'left-lateral-ventricle',
      'right-lateral-ventricle',
      'third-ventricle',
      'fourth-ventricle',
    ],
  },
  {
    id: 'brainstem',
    name: 'Brainstem',
    description: 'Isolate the three major brainstem divisions.',
    visible: [
      'midbrain',
      'pons',
      'medulla',
    ],
  },
  {
    id: 'limbic',
    name: 'Hippocampal View',
    description: 'Explore the bilateral hippocampi.',
    visible: [
      'left-hippocampus',
      'right-hippocampus',
    ],
  },
  {
    id: 'diencephalon',
    name: 'Diencephalon',
    description: 'Explore the available diencephalic structures.',
    visible: [
      'hypothalamus',
      'epithalamus',
    ],
  },
]
