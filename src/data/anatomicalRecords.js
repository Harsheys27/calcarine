export const anatomicalRecords = {

  'left-cortex': {
    latin: 'Cortex cerebri sinister',
    laterality: 'Left',
    location: 'Outer surface of the left cerebral hemisphere.',
    functions: [
      'Conscious sensory perception',
      'Voluntary motor control',
      'Language processing in most individuals',
      'Higher cognitive functions',
    ],
    relationships: [
      'Subcortical white matter',
      'Corpus callosum',
      'Basal ganglia',
      'Thalamus',
    ],
    bloodSupply:
      'Anterior, middle and posterior cerebral arteries, depending on cortical territory.',
    clinicalRelevance:
      'Cortical injury may produce motor, sensory, language or cognitive deficits depending on the affected region.',
    coverage:
      'Selected cortical components rather than the complete left cerebral cortex.',
  },

  'right-cortex': {
    latin: 'Cortex cerebri dexter',
    laterality: 'Right',
    location: 'Outer surface of the right cerebral hemisphere.',
    functions: [
      'Conscious sensory perception',
      'Voluntary motor control',
      'Visuospatial processing',
      'Attention and cognitive integration',
    ],
    relationships: [
      'Subcortical white matter',
      'Corpus callosum',
      'Basal ganglia',
      'Thalamus',
    ],
    bloodSupply:
      'Anterior, middle and posterior cerebral arteries, depending on cortical territory.',
    clinicalRelevance:
      'Injury may cause motor or sensory deficits, spatial neglect and other cognitive disturbances.',
    coverage:
      'Selected cortical components rather than the complete right cerebral cortex.',
  },

  'left-white-matter': {
    latin: 'Substantia alba hemispherii sinistri',
    laterality: 'Left',
    location: 'Deep to the left cerebral cortex.',
    functions: [
      'Communication between cortical regions',
      'Transmission of ascending sensory signals',
      'Transmission of descending motor signals',
      'Integration of distributed neural networks',
    ],
    relationships: [
      'Cerebral cortex',
      'Internal capsule',
      'Corpus callosum',
      'Basal ganglia',
    ],
    bloodSupply:
      'Deep perforating and medullary arterial branches.',
    clinicalRelevance:
      'White matter abnormalities occur in demyelinating disorders, vascular disease and traumatic brain injury.',
    coverage:
      'Selected white matter meshes; individual fibre tracts are not reconstructed.',
  },

  'right-white-matter': {
    latin: 'Substantia alba hemispherii dextri',
    laterality: 'Right',
    location: 'Deep to the right cerebral cortex.',
    functions: [
      'Communication between cortical regions',
      'Transmission of ascending sensory signals',
      'Transmission of descending motor signals',
      'Integration of distributed neural networks',
    ],
    relationships: [
      'Cerebral cortex',
      'Internal capsule',
      'Corpus callosum',
      'Basal ganglia',
    ],
    bloodSupply:
      'Deep perforating and medullary arterial branches.',
    clinicalRelevance:
      'White matter abnormalities may disrupt motor, sensory and cognitive networks.',
    coverage:
      'Selected white matter meshes; individual fibre tracts are not reconstructed.',
  },

  cerebellum: {
    latin: 'Cerebellum',
    laterality: 'Bilateral and midline',
    location:
      'Posterior cranial fossa, inferior to the occipital lobes and posterior to the brainstem.',
    functions: [
      'Coordination of voluntary movement',
      'Balance and posture',
      'Motor learning',
      'Movement timing and error correction',
    ],
    relationships: [
      'Pons',
      'Medulla oblongata',
      'Fourth ventricle',
      'Cerebellar peduncles',
    ],
    bloodSupply:
      'Superior cerebellar, anterior inferior cerebellar and posterior inferior cerebellar arteries.',
    clinicalRelevance:
      'Cerebellar dysfunction may produce ataxia, dysmetria, intention tremor and impaired balance.',
    coverage:
      'Selected cerebellar surface meshes.',
  },

  midbrain: {
    latin: 'Mesencephalon',
    laterality: 'Midline region',
    location:
      'Superior brainstem, between the pons and diencephalon.',
    functions: [
      'Motor regulation',
      'Visual and auditory reflexes',
      'Eye movement control',
      'Arousal and neural signal transmission',
    ],
    relationships: [
      'Pons',
      'Thalamus',
      'Cerebral aqueduct',
      'Superior and inferior colliculi',
    ],
    bloodSupply:
      'Branches of the posterior cerebral and superior cerebellar arteries, including perforating vessels.',
    clinicalRelevance:
      'Midbrain injury may affect eye movements, consciousness and motor pathways.',
    coverage:
      'Grouped midbrain components from the source dataset.',
  },

  pons: {
    latin: 'Pons',
    laterality: 'Midline region',
    location:
      'Brainstem between the midbrain and medulla, anterior to the cerebellum.',
    functions: [
      'Communication with the cerebellum',
      'Respiratory modulation',
      'Sleep and arousal regulation',
      'Cranial nerve functions',
    ],
    relationships: [
      'Midbrain',
      'Medulla oblongata',
      'Cerebellum',
      'Fourth ventricle',
    ],
    bloodSupply:
      'Pontine branches of the basilar artery and contributions from adjacent cerebellar arteries.',
    clinicalRelevance:
      'Pontine injury may affect movement, facial function, sensation and respiratory control.',
    coverage:
      'Selected pontine surface components.',
  },

  medulla: {
    latin: 'Medulla oblongata',
    laterality: 'Midline region',
    location:
      'Inferior brainstem between the pons and spinal cord.',
    functions: [
      'Respiratory regulation',
      'Cardiovascular regulation',
      'Swallowing and protective reflexes',
      'Ascending and descending neural transmission',
    ],
    relationships: [
      'Pons',
      'Spinal cord',
      'Cerebellum',
      'Fourth ventricle',
    ],
    bloodSupply:
      'Vertebral, anterior spinal and posterior inferior cerebellar arterial branches.',
    clinicalRelevance:
      'Medullary injury may disrupt swallowing, respiration and cardiovascular regulation.',
    coverage:
      'Selected medullary surface components.',
  },

  'left-hippocampus': {
    latin: 'Hippocampus sinister',
    laterality: 'Left',
    location: 'Medial temporal lobe of the left hemisphere.',
    functions: [
      'Episodic memory formation',
      'Memory consolidation',
      'Spatial and contextual learning',
    ],
    relationships: [
      'Parahippocampal gyrus',
      'Fornix',
      'Entorhinal cortex',
      'Temporal horn of the lateral ventricle',
    ],
    bloodSupply:
      'Primarily hippocampal branches of the posterior cerebral artery, with variable anterior choroidal contributions.',
    clinicalRelevance:
      'Hippocampal abnormalities are associated with temporal lobe epilepsy, memory disorders and Alzheimer disease.',
    coverage:
      'Single hippocampal mesh; internal subfields are not separately segmented.',
  },

  'right-hippocampus': {
    latin: 'Hippocampus dexter',
    laterality: 'Right',
    location: 'Medial temporal lobe of the right hemisphere.',
    functions: [
      'Episodic memory formation',
      'Spatial navigation',
      'Contextual learning',
      'Memory consolidation',
    ],
    relationships: [
      'Parahippocampal gyrus',
      'Fornix',
      'Entorhinal cortex',
      'Temporal horn of the lateral ventricle',
    ],
    bloodSupply:
      'Primarily hippocampal branches of the posterior cerebral artery, with variable anterior choroidal contributions.',
    clinicalRelevance:
      'Hippocampal abnormalities may be associated with epilepsy and memory impairment.',
    coverage:
      'Single hippocampal mesh; internal subfields are not separately segmented.',
  },

  hypothalamus: {
    latin: 'Hypothalamus',
    laterality: 'Bilateral and midline region',
    location:
      'Inferior diencephalon, beneath the thalamus and surrounding the lower third ventricle.',
    functions: [
      'Endocrine regulation',
      'Temperature regulation',
      'Hunger and thirst',
      'Circadian rhythm regulation',
      'Autonomic homeostasis',
    ],
    relationships: [
      'Thalamus',
      'Pituitary gland',
      'Optic chiasm',
      'Third ventricle',
    ],
    bloodSupply:
      'Small perforating branches of arteries around the circle of Willis.',
    clinicalRelevance:
      'Hypothalamic dysfunction may affect endocrine activity, appetite, sleep and temperature regulation.',
    coverage:
      'Grouped hypothalamic meshes; individual nuclei are not separately identified.',
  },

  epithalamus: {
    latin: 'Epithalamus',
    laterality: 'Dorsal diencephalic region',
    location:
      'Dorsoposterior diencephalon near the roof of the third ventricle.',
    functions: [
      'Circadian regulation through the pineal gland',
      'Limbic signalling',
      'Modulation of motivational and behavioural circuits',
    ],
    relationships: [
      'Thalamus',
      'Pineal gland',
      'Habenular nuclei',
      'Third ventricle',
    ],
    bloodSupply:
      'Primarily posterior choroidal and related posterior cerebral arterial branches.',
    clinicalRelevance:
      'Disorders involving epithalamic structures may affect sleep regulation and nearby neural pathways.',
    coverage:
      'Selected epithalamic components; individual nuclei are not separately labelled.',
  },

  'left-lateral-ventricle': {
    latin: 'Ventriculus lateralis sinister',
    laterality: 'Left',
    location: 'Within the left cerebral hemisphere.',
    functions: [
      'Contains cerebrospinal fluid',
      'Participates in cerebrospinal fluid circulation',
      'Communicates with the third ventricle',
    ],
    relationships: [
      'Corpus callosum',
      'Caudate nucleus',
      'Hippocampus',
      'Interventricular foramen',
    ],
    bloodSupply:
      'Not applicable to the cavity itself. The associated choroid plexus receives choroidal arterial branches.',
    clinicalRelevance:
      'Ventricular enlargement may occur in hydrocephalus or cerebral volume loss.',
    coverage:
      'Mesh represents the ventricular cavity geometry.',
  },

  'right-lateral-ventricle': {
    latin: 'Ventriculus lateralis dexter',
    laterality: 'Right',
    location: 'Within the right cerebral hemisphere.',
    functions: [
      'Contains cerebrospinal fluid',
      'Participates in cerebrospinal fluid circulation',
      'Communicates with the third ventricle',
    ],
    relationships: [
      'Corpus callosum',
      'Caudate nucleus',
      'Hippocampus',
      'Interventricular foramen',
    ],
    bloodSupply:
      'Not applicable to the cavity itself. The associated choroid plexus receives choroidal arterial branches.',
    clinicalRelevance:
      'Ventricular enlargement may occur in hydrocephalus or cerebral volume loss.',
    coverage:
      'Mesh represents the ventricular cavity geometry.',
  },

  'third-ventricle': {
    latin: 'Ventriculus tertius',
    laterality: 'Midline',
    location:
      'Narrow cerebrospinal fluid cavity within the diencephalon.',
    functions: [
      'Contains cerebrospinal fluid',
      'Receives fluid from the lateral ventricles',
      'Communicates with the cerebral aqueduct',
    ],
    relationships: [
      'Thalamus',
      'Hypothalamus',
      'Interventricular foramina',
      'Cerebral aqueduct',
    ],
    bloodSupply:
      'Not applicable to the cavity itself. Associated choroid plexus is supplied by choroidal arterial branches.',
    clinicalRelevance:
      'Obstruction of cerebrospinal fluid pathways may contribute to hydrocephalus.',
    coverage:
      'Mesh represents the third ventricular cavity.',
  },

  'fourth-ventricle': {
    latin: 'Ventriculus quartus',
    laterality: 'Midline',
    location:
      'Between the pons and upper medulla anteriorly and cerebellum posteriorly.',
    functions: [
      'Contains cerebrospinal fluid',
      'Receives fluid through the cerebral aqueduct',
      'Communicates with the subarachnoid space',
    ],
    relationships: [
      'Pons',
      'Medulla oblongata',
      'Cerebellum',
      'Median and lateral apertures',
    ],
    bloodSupply:
      'Not applicable to the cavity itself. Associated choroid plexus receives cerebellar arterial branches.',
    clinicalRelevance:
      'Obstruction or compression may interfere with cerebrospinal fluid circulation.',
    coverage:
      'Mesh represents the fourth ventricular cavity.',
  },
}

export const getAnatomicalRecord = (id) =>
  anatomicalRecords[id] ?? null
