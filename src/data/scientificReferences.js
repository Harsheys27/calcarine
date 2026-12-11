export const scientificReferences = [
  {
    id: 'BP3D-2009',
    type: 'Dataset publication',
    authors: 'Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S, Takagi T, Okubo K',
    year: 2009,
    title: 'BodyParts3D: 3D structure database for anatomical concepts',
    publication: 'Nucleic Acids Research, 37, D782–D785',
    doi: '10.1093/nar/gkn613',
    url: 'https://doi.org/10.1093/nar/gkn613',
    scope: 'Original anatomical dataset and methodology',
  },
  {
    id: 'OS-13.2',
    type: 'Educational textbook',
    authors: 'OpenStax',
    year: 2022,
    title: 'The Central Nervous System',
    publication: 'Anatomy and Physiology 2e, Section 13.2',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system',
    scope: 'General neuroanatomy and brain organization',
  },
  {
    id: 'OS-13.3',
    type: 'Educational textbook',
    authors: 'OpenStax',
    year: 2022,
    title: 'Circulation and the Central Nervous System',
    publication: 'Anatomy and Physiology 2e, Section 13.3',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/13-3-circulation-and-the-central-nervous-system',
    scope: 'Cerebral circulation, ventricles and cerebrospinal fluid',
  },
  {
    id: 'OS-12.1',
    type: 'Educational textbook',
    authors: 'OpenStax',
    year: 2022,
    title: 'Basic Structure and Function of the Nervous System',
    publication: 'Anatomy and Physiology 2e, Section 12.1',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/12-1-basic-structure-and-function-of-the-nervous-system',
    scope: 'Nervous system organization and neural tissue',
  },
]

export const getScientificReference = (id) =>
  scientificReferences.find(
    (reference) => reference.id === id
  ) ?? null
