export interface PracticalLab {
  id: string;
  title: string;
  category: 'Food Tests' | 'Plant Physiology' | 'Cell & Microscopy' | 'Enzymes' | 'Ecology & Taxonomy';
  targetLevel: 'O-Level (Form 1-4)' | 'A-Level (Form 5-6)';
  aim: string;
  standardReagents: string[];
  lowCostAlternatives: string[];
  procedure: string[];
  expectedObservations: string;
  nectaTips: string;
}

export interface TeachingResource {
  id: string;
  title: string;
  type: 'Practical Manual' | 'Scheme of Work' | 'Past Mock Exam' | 'Revision Notes' | 'Lab Safety';
  level: 'Form 1' | 'Form 2' | 'Form 3' | 'Form 4' | 'Form 5' | 'Form 6';
  fileSize: string;
  format: 'PDF' | 'DOCX';
  downloads: number;
  author: string;
  description: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: string;
}

export interface SIBITOEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  district: string;
  type: 'Workshop' | 'Joint Exam' | 'Symposium' | 'AGM' | 'Exhibition' | 'Training';
  description: string;
  status: 'Upcoming' | 'Registration Open' | 'Completed' | 'Pending Approval' | 'Approved & Verified' | 'Rejected';
  isNew?: boolean;
  isApproved?: boolean;
  uploaderUid?: string;
  createdBy?: string;
}

export const PRACTICAL_LABS: PracticalLab[] = [
  {
    id: 'food-test-reducing-sugar',
    title: 'Testing for Reducing Sugars (Glucose/Maltose)',
    category: 'Food Tests',
    targetLevel: 'O-Level (Form 1-4)',
    aim: 'To detect the presence of reducing sugars in a given food sample (e.g. ripe banana extract, onion juice).',
    standardReagents: [
      '2 cm³ Food solution (sample solution)',
      '2 cm³ Benedict\'s Reagent',
      'Heat source (Bunsen burner / spirit lamp / water bath)'
    ],
    lowCostAlternatives: [
      'Warm water bath made with local metal tin and charcoal stove/candle',
      'Extracted juice from local sweet fruits or sprouted maize seeds as positive control',
      'Clear glass vials or heat-resistant glass cups if test tubes are scarce'
    ],
    procedure: [
      'Measure 2 cm³ of the prepared sample solution into a clean test tube.',
      'Add an equal volume (2 cm³) of Benedict\'s reagent.',
      'Boil the mixture gently in a water bath for 3 to 5 minutes.',
      'Observe and record color changes from blue through green, yellow, orange to brick-red precipitate.'
    ],
    expectedObservations: 'A brick-red precipitate forms, indicating a high concentration of reducing sugars.',
    nectaTips: 'Always specify the initial color (blue) and final color (brick-red precipitate). Do not state "it turns red" without mentioning the precipitate.'
  },
  {
    id: 'food-test-protein-biuret',
    title: 'Biuret Test for Proteins (Albumin / Bean Extract)',
    category: 'Food Tests',
    targetLevel: 'O-Level (Form 1-4)',
    aim: 'To determine whether proteins are present in egg white or bean extract.',
    standardReagents: [
      '2 cm³ Food sample solution',
      '2 cm³ 10% Sodium Hydroxide (NaOH)',
      '3-5 drops 1% Copper (II) Sulfate (CuSO₄)'
    ],
    lowCostAlternatives: [
      'Local bean seed soak or boiled fresh groundnuts for protein extract',
      'Wood ash extract (alkaline solution) cautiously used as substitute for NaOH in demonstration',
      'Dilute local copper sulfate solution'
    ],
    procedure: [
      'Place 2 cm³ of food sample solution into a test tube.',
      'Add 2 cm³ of 10% Sodium Hydroxide solution and shake thoroughly.',
      'Add 3 to 5 drops of 1% Copper (II) Sulfate solution dropwise down the side of the tube.',
      'Shake gently and observe color change after 2 minutes.'
    ],
    expectedObservations: 'The mixture turns from light blue to purple/violet, confirming protein presence.',
    nectaTips: 'Remember Biuret test does NOT require heating! Heating Biuret mixture will cause precipitation errors.'
  },
  {
    id: 'plant-osmosis-potato',
    title: 'Investigating Osmosis in Potato Tissues',
    category: 'Plant Physiology',
    targetLevel: 'O-Level (Form 1-4)',
    aim: 'To demonstrate the movement of water across a selectively permeable membrane in potato cylinders.',
    standardReagents: [
      'Irish potato / cassava tubers',
      'Distilled water (hypotonic solution)',
      '20% Concentrated Sucrose / Salt solution (hypertonic solution)',
      'Cork borer & ruler'
    ],
    lowCostAlternatives: [
      'Ordinary table salt (NaCl) solution prepared with 2 tablespoons per 100ml water',
      'Clean rain water or boiled cooled drinking water instead of distilled water',
      'Uniformly carved potato strips cut carefully with a razor blade'
    ],
    procedure: [
      'Prepare 3 identical potato cylinders of 40 mm length using a cork borer or razor blade.',
      'Measure and record initial length and texture (turgidity/flaccidity).',
      'Place Cylinder A in distilled water, Cylinder B in concentrated salt solution, and Cylinder C exposed to air (control).',
      'Leave all setups for 45-60 minutes.',
      'Remove cylinders, blot dry with filter paper, and measure final length and note firmness.'
    ],
    expectedObservations: 'Cylinder A increases in length and becomes firm (turgid). Cylinder B decreases in length and becomes soft/flabby.',
    nectaTips: 'When writing conclusions, explicitly state that water moved by osmosis from high water potential (hypotonic) to low water potential (hypertonic) across cell membranes.'
  },
  {
    id: 'photosynthesis-starch-leaf',
    title: 'Testing a Green Leaf for Starch (Photosynthesis)',
    category: 'Plant Physiology',
    targetLevel: 'O-Level (Form 1-4)',
    aim: 'To prove that starch is produced during photosynthesis in green leaves (e.g. Hibiscus or Bean leaf).',
    standardReagents: [
      'Green leaf exposed to sunlight for 4-6 hours',
      'Boiling water bath',
      '95% Ethanol / Methylated spirit',
      'Iodine solution'
    ],
    lowCostAlternatives: [
      'Denatured alcohol / Methylated spirit from local pharmacy or kiosk',
      'Hot water bath created over a kerosene stove or charcoal burner',
      'White ceramic tile or clean plastic saucer for spreading the decolored leaf'
    ],
    procedure: [
      'Detach a green leaf that has been in daylight.',
      'Dip in boiling water for 1 minute to kill cells and stop enzymatic reactions.',
      'Transfer leaf into a boiling tube with methylated spirit, then place in hot water bath until green chlorophyll dissolves out.',
      'Wash brittle leaf in warm water to soften it.',
      'Spread flat on a tile and add several drops of Iodine solution.'
    ],
    expectedObservations: 'The decolored leaf turns blue-black where starch is present.',
    nectaTips: 'Never heat ethanol directly over open fire! Ethanol is highly flammable; always use a warm water bath.'
  },
  {
    id: 'enzyme-catalase-liver',
    title: 'Investigating Factors Affecting Enzyme (Catalase) Activity',
    category: 'Enzymes',
    targetLevel: 'A-Level (Form 5-6)',
    aim: 'To examine how temperature and pH affect hydrogen peroxide breakdown by liver catalase.',
    standardReagents: [
      'Fresh chicken or cow liver extract (source of catalase)',
      '6% Hydrogen Peroxide (H₂O₂)',
      'Dilute HCl and NaOH for pH variation',
      'Boiling water bath & ice bath'
    ],
    lowCostAlternatives: [
      'Raw potato or cassava extract as an alternative rich source of catalase',
      'Commercial 3% Hydrogen peroxide available at local chemist / dispensary',
      'Lemon juice for acidic medium and baking soda solution for alkaline medium'
    ],
    procedure: [
      'Prepare 4 test tubes each with 2 cm³ of hydrogen peroxide.',
      'Tube 1: Add fresh liver extract at room temperature (control).',
      'Tube 2: Add boiled (denatured) liver extract.',
      'Tube 3: Add fresh liver extract in acidic medium (lemon/HCl).',
      'Tube 4: Add fresh liver extract in alkaline medium (NaOH).',
      'Observe rate of effervescence (gas oxygen bubbling) and measure foam column height.'
    ],
    expectedObservations: 'Vigorous bubbling occurs in Tube 1. Tube 2 shows no reaction due to enzyme denaturation. Tube 3 & 4 show reduced activity.',
    nectaTips: 'Catalase breaks down toxic 2H₂O₂ into 2H₂O + O₂. Glow splinter test confirms oxygen gas production.'
  }
];

export const TEACHING_RESOURCES: TeachingResource[] = [
  {
    id: 'res-1',
    title: 'SIBITO O-Level Biology Practical Manual 2026',
    type: 'Practical Manual',
    level: 'Form 4',
    fileSize: '4.2 MB',
    format: 'PDF',
    downloads: 1420,
    author: 'SIBITO Academic Committee',
    description: 'Comprehensive guide containing 25 mandatory NECTA O-Level biology practical setups, specimen drawings, low-cost reagent formulas, and scoring rubrics.'
  },
  {
    id: 'res-2',
    title: 'Unified Scheme of Work - Form 1 & 2 Biology (Tanzania Syllabus)',
    type: 'Scheme of Work',
    level: 'Form 1',
    fileSize: '1.8 MB',
    format: 'DOCX',
    downloads: 980,
    author: 'Mkimbii Sec School Science Dept & SIBITO',
    description: 'Standardized 40-week scheme of work aligned with TIE (Tanzania Institute of Education) competence-based curriculum.'
  },
  {
    id: 'res-3',
    title: 'Singida Regional Joint Mock Biology Practical Paper 3 (2025/2026)',
    type: 'Past Mock Exam',
    level: 'Form 4',
    fileSize: '2.5 MB',
    format: 'PDF',
    downloads: 2150,
    author: 'SIBITO Examination Board',
    description: 'Actual joint practical examination question paper with complete confidential teacher instructions, specimen list, and marking scheme.'
  },
  {
    id: 'res-4',
    title: 'A-Level Cytology & Genetics Advanced Revision Companion',
    type: 'Revision Notes',
    level: 'Form 5',
    fileSize: '5.1 MB',
    format: 'PDF',
    downloads: 730,
    author: 'Masdony & SIBITO Senior Panel',
    description: 'In-depth notes on cell organelles, meiosis, DNA replication, Mendelian crosses, and pedigree analysis tailored for Form 5 & 6 candidates.'
  },
  {
    id: 'res-5',
    title: 'Laboratory Safety & Low-Cost Reagent Preparation Handbook',
    type: 'Lab Safety',
    level: 'Form 3',
    fileSize: '3.0 MB',
    format: 'PDF',
    downloads: 1100,
    author: 'SIBITO CPD Facilitators',
    description: 'Practical guide on managing secondary school science laboratories, chemical storage, hazardous waste disposal, and preparing bench reagents locally.'
  },
  {
    id: 'res-6',
    title: 'Form 2 National Assessment (FTNA) Biology Revision Bank',
    type: 'Past Mock Exam',
    level: 'Form 2',
    fileSize: '3.8 MB',
    format: 'PDF',
    downloads: 1840,
    author: 'Singida District Biology Panel',
    description: 'Over 300 topical multiple choice, short answer, and practical skills questions with model answers for Form Two national assessment.'
  }
];

export interface PrivateDocument {
  id: string;
  title: string;
  category: 'NECTA Marking Scheme' | 'Confidential Advance Info' | 'Lab SOP & Reagents' | 'A-Level Practical Guide' | 'CPD Syllabus';
  level: 'Form 4' | 'Form 6' | 'Teacher CPD' | 'Lab Tech';
  fileSize: '1.4 MB' | '2.1 MB' | '3.5 MB' | '4.2 MB' | '1.9 MB';
  format: 'PDF' | 'DOCX';
  restrictedTo: 'Authenticated Biology Members Only';
  downloadsCount: number;
  securityHash: string;
  description: string;
}

export const PRIVATE_DOCUMENTS: PrivateDocument[] = [
  {
    id: 'priv-1',
    title: 'SIBITO Confidential Joint Mock Mark Scheme & Practical Answers (CSEE 2026)',
    category: 'NECTA Marking Scheme',
    level: 'Form 4',
    fileSize: '2.1 MB',
    format: 'PDF',
    restrictedTo: 'Authenticated Biology Members Only',
    downloadsCount: 420,
    securityHash: 'SIB-2026-F4-CONF',
    description: 'Official step-by-step marking rubrics, acceptable alternative biological terms, and mark allocation breakdown for 2026 Singida joint mock biology exam.'
  },
  {
    id: 'priv-2',
    title: 'Form 6 ACSEE Biology Practical Paper 3 confidential Advance Instructions',
    category: 'Confidential Advance Info',
    level: 'Form 6',
    fileSize: '1.4 MB',
    format: 'PDF',
    restrictedTo: 'Authenticated Biology Members Only',
    downloadsCount: 310,
    securityHash: 'SIB-2026-F6-ADV',
    description: 'Detailed advance laboratory preparation checklist for lab technicians, specimen sourcing, chemical concentrations, and apparatus setup guidelines.'
  },
  {
    id: 'priv-3',
    title: 'Low-Cost Reagent Standardization & Local Alternative Chemical Formulas (SOP)',
    category: 'Lab SOP & Reagents',
    level: 'Lab Tech',
    fileSize: '3.5 MB',
    format: 'PDF',
    restrictedTo: 'Authenticated Biology Members Only',
    downloadsCount: 540,
    securityHash: 'SIB-SOP-REAG-2025',
    description: 'Standard Operating Procedures for preparing iodine solution, Millon\'s reagent alternatives, Benedict solution, and plant dye indicators locally.'
  },
  {
    id: 'priv-4',
    title: 'A-Level Mammalian & Plant Dissection Master Class Video Manual & Diagram Vault',
    category: 'A-Level Practical Guide',
    level: 'Form 6',
    fileSize: '4.2 MB',
    format: 'PDF',
    restrictedTo: 'Authenticated Biology Members Only',
    downloadsCount: 680,
    securityHash: 'SIB-DISSECT-VAULT',
    description: 'High-resolution labeled anatomical diagrams, mammalian heart/kidney dissection protocols, and floral structure dissection blueprints for Form 5 & 6.'
  },
  {
    id: 'priv-5',
    title: 'SIBITO 2026 Continuous Professional Development (CPD) Certification Curriculum',
    category: 'CPD Syllabus',
    level: 'Teacher CPD',
    fileSize: '1.9 MB',
    format: 'DOCX',
    restrictedTo: 'Authenticated Biology Members Only',
    downloadsCount: 290,
    securityHash: 'SIB-CPD-SYLLABUS-2026',
    description: 'Teacher CPD module outlines covering ICT integration, low-cost practical improvisation, assessment construction, and science department leadership.'
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'Which of the following food tests requires heating in a hot water bath to show a positive result?',
    options: ['Biuret test for proteins', 'Iodine test for starch', 'Benedict\'s test for reducing sugars', 'Emulsion test for lipids'],
    correctAnswer: 2,
    explanation: 'Benedict\'s test requires boiling heat to reduce cupric ions (Cu²⁺) to cuprous oxide (Cu₂O) precipitate.',
    category: 'Food Tests'
  },
  {
    id: 2,
    question: 'When a plant cell is placed in a hypertonic (concentrated salt) solution, what process occurs?',
    options: ['Turgidity', 'Plasmolysis', 'Hemolysis', 'Deplasmolysis'],
    correctAnswer: 1,
    explanation: 'Water leaves the cell sap by osmosis, causing the protoplast to shrink away from the cell wall (Plasmolysis).',
    category: 'Cell Biology'
  },
  {
    id: 3,
    question: 'In the NECTA practical examination, which reagent is used to decolorize a leaf when testing for starch?',
    options: ['Cold water', '70%-95% Methylated spirit (Ethanol)', 'Dilute Hydrochloric acid', 'Sodium hydroxide'],
    correctAnswer: 1,
    explanation: 'Ethanol/methylated spirit dissolves and extracts chlorophyll from the leaf tissues in a warm water bath.',
    category: 'Plant Physiology'
  },
  {
    id: 4,
    question: 'What is the main role of the iris diaphragm in a light microscope during biological observations?',
    options: ['To adjust magnification power', 'To regulate the amount of light reaching the specimen', 'To focus coarse details', 'To hold the slide in position'],
    correctAnswer: 1,
    explanation: 'The iris diaphragm adjusts the size of the aperture, controlling the light intensity passing onto the specimen slide.',
    category: 'Microscopy'
  },
  {
    id: 5,
    question: 'Which biological kingdom includes unicellular prokaryotic organisms like bacteria?',
    options: ['Kingdom Protoctista', 'Kingdom Fungi', 'Kingdom Monera', 'Kingdom Plantae'],
    correctAnswer: 2,
    explanation: 'Kingdom Monera comprises all prokaryotic organisms lacking a membrane-bound nucleus, including eubacteria and archaebacteria.',
    category: 'Classification'
  },
  {
    id: 6,
    question: 'Why must ethanol NEVER be heated directly over an open Bunsen flame during starch testing?',
    options: ['Ethanol evaporates too slowly', 'Ethanol turns blue', 'Ethanol is highly flammable and poses a severe fire hazard', 'Ethanol destroys starch molecules'],
    correctAnswer: 2,
    explanation: 'Ethanol is highly volatile and flammable; heating it directly can cause instant ignition. Always use a hot water bath.',
    category: 'Lab Safety'
  }
];

export const SIBITO_EVENTS: SIBITOEvent[] = [
  {
    id: 'evt-4',
    title: 'Regional Biology Innovation & Low-Cost Practical Kit Exhibition 2026',
    date: 'August 28, 2026',
    time: '08:00 AM - 05:00 PM EAT',
    venue: 'Singida Secondary School Assembly Grounds',
    district: 'Singida Town',
    type: 'Exhibition',
    description: 'Special exhibition showcasing teacher-made low-cost laboratory kits, plant extract pH indicators, charcoal incubators, and local biology teaching aids.',
    status: 'Registration Open',
    isNew: true
  },
  {
    id: 'evt-1',
    title: 'SIBITO Annual Biology Teachers CPD & Lab Safety Workshop 2026',
    date: 'August 18-20, 2026',
    time: '08:30 AM - 04:30 PM EAT',
    venue: 'Mkimbii Secondary School Science Center, Singida',
    district: 'Singida Town',
    type: 'Workshop',
    description: 'Hands-on practical training for biology teachers on low-cost laboratory improvisations, NECTA practical marking standards, and ICT integration in science classrooms.',
    status: 'Registration Open',
    isNew: true
  },
  {
    id: 'evt-2',
    title: 'Singida Regional Form 4 Joint Mock Practical Examination',
    date: 'September 12, 2026',
    time: '07:30 AM - 01:00 PM EAT',
    venue: 'Regional Examination Centers (Singida Town, Iramba, Manyoni, Mkalama, Ikungi)',
    district: 'All Districts',
    type: 'Joint Exam',
    description: 'Unified mock practical examination for over 4500 Form IV candidates to evaluate exam readiness ahead of national CSEE exams.',
    status: 'Upcoming'
  },
  {
    id: 'evt-3',
    title: 'Annual Regional Student Biology Academic Symposium & Quiz Competition',
    date: 'October 05, 2026',
    time: '09:00 AM - 03:00 PM EAT',
    venue: 'Singida Teachers College Auditorium',
    district: 'Singida Town',
    type: 'Symposium',
    description: 'Inter-school academic quiz, scientific poster presentations, and award ceremony honoring top performing biology students and innovative teachers.',
    status: 'Upcoming'
  }
];

export const SINGIDA_DISTRICTS = [
  'Singida MC',
  'Singida DC',
  'Iramba District',
  'Manyoni District',
  'Itigi District',
  'Mkalama District',
  'Ikungi District'
];

export interface DistrictRanking {
  rank: number;
  district: string;
  passRate: number; // percentage
  practicalScoreAvg: number; // percentage
  memberSchoolsCount: number;
  topSchool: string;
  trend: 'up' | 'stable' | 'down';
  change: string;
}

export interface SchoolRanking {
  rank: number;
  schoolName: string;
  district: string;
  passRate: number;
  mockRank: number;
  totalStudents: number;
  badge: string;
  headTeacher: string;
}

export interface TeacherRanking {
  rank: number;
  name: string;
  school: string;
  district: string;
  innovations: string;
  resourcesContributed: number;
  award: string;
}

export const DISTRICT_RANKINGS: DistrictRanking[] = [
  {
    rank: 1,
    district: 'Ikungi District',
    passRate: 95.1,
    practicalScoreAvg: 89.4,
    memberSchoolsCount: 41,
    topSchool: 'Mungaa Secondary School',
    trend: 'up',
    change: '+4.2%'
  },
  {
    rank: 2,
    district: 'Singida MC',
    passRate: 94.2,
    practicalScoreAvg: 88.5,
    memberSchoolsCount: 29,
    topSchool: 'Singida Secondary School',
    trend: 'up',
    change: '+3.4%'
  },
  {
    rank: 3,
    district: 'Singida DC',
    passRate: 91.0,
    practicalScoreAvg: 86.1,
    memberSchoolsCount: 33,
    topSchool: 'Ilongero Secondary School',
    trend: 'up',
    change: '+5.2%'
  },
  {
    rank: 4,
    district: 'Iramba District',
    passRate: 89.8,
    practicalScoreAvg: 85.2,
    memberSchoolsCount: 30,
    topSchool: 'Iramba Girls Secondary School',
    trend: 'up',
    change: '+2.1%'
  },
  {
    rank: 5,
    district: 'Manyoni District',
    passRate: 84.1,
    practicalScoreAvg: 79.4,
    memberSchoolsCount: 26,
    topSchool: 'Manyoni Secondary School',
    trend: 'up',
    change: '+4.0%'
  },
  {
    rank: 6,
    district: 'Mkalama District',
    passRate: 81.9,
    practicalScoreAvg: 76.8,
    memberSchoolsCount: 23,
    topSchool: 'Nduguti Secondary School',
    trend: 'up',
    change: '+1.8%'
  },
  {
    rank: 7,
    district: 'Itigi District',
    passRate: 79.5,
    practicalScoreAvg: 74.2,
    memberSchoolsCount: 14,
    topSchool: 'Itigi Secondary School',
    trend: 'stable',
    change: '+1.2%'
  }
];

export const SCHOOL_RANKINGS: SchoolRanking[] = [
  {
    rank: 1,
    schoolName: 'Singida Secondary School',
    district: 'Singida Town',
    passRate: 98.5,
    mockRank: 1,
    totalStudents: 320,
    badge: '🏆 Regional Champion',
    headTeacher: 'Tr. Josephat Mwanri'
  },
  {
    rank: 2,
    schoolName: 'Iramba Girls Secondary School',
    district: 'Iramba',
    passRate: 96.2,
    mockRank: 2,
    totalStudents: 280,
    badge: '⭐ Top Girls School in Biology',
    headTeacher: 'Tr. Neema Kimaro'
  },
  {
    rank: 3,
    schoolName: 'Mwenge Secondary School',
    district: 'Singida Town',
    passRate: 94.0,
    mockRank: 3,
    totalStudents: 250,
    badge: '🔬 Best Practical Lab Setup',
    headTeacher: 'Tr. Bakari Seme'
  },
  {
    rank: 4,
    schoolName: 'Mungaa Secondary School',
    district: 'Ikungi',
    passRate: 91.5,
    mockRank: 4,
    totalStudents: 190,
    badge: '🌱 Most Improved Rural School',
    headTeacher: 'Tr. Grace Mtinda'
  },
  {
    rank: 5,
    schoolName: 'Manyoni Secondary School',
    district: 'Manyoni',
    passRate: 89.0,
    mockRank: 5,
    totalStudents: 210,
    badge: '📘 High Resource Contributor',
    headTeacher: 'Tr. Emmanuel Masanja'
  },
  {
    rank: 6,
    schoolName: 'Ilongero Secondary School',
    district: 'Singida Rural',
    passRate: 87.2,
    mockRank: 6,
    totalStudents: 175,
    badge: '💡 Low-Cost Lab Innovator',
    headTeacher: 'Tr. Agnes Shija'
  }
];

export const TEACHER_RANKINGS: TeacherRanking[] = [
  {
    rank: 1,
    name: 'Tr. Josephat Mwanri',
    school: 'Singida Secondary School',
    district: 'Singida Town',
    innovations: 'Local Plant Pigment Extraction for pH & Photosynthesis Indicators',
    resourcesContributed: 18,
    award: '🥇 Outstanding Biology Educator 2025'
  },
  {
    rank: 2,
    name: 'Tr. Neema Kimaro',
    school: 'Iramba Girls Secondary School',
    district: 'Iramba',
    innovations: 'Low-Cost Charcoal Incubator for Enzyme & Osmosis Practicals',
    resourcesContributed: 14,
    award: '🥈 Female Science Leadership Award'
  },
  {
    rank: 3,
    name: 'Tr. Bakari Seme',
    school: 'Mwenge Secondary School',
    district: 'Singida Town',
    innovations: 'Recycled Plastic Bottle Respirometer & Transpiration Models',
    resourcesContributed: 12,
    award: '🥉 Practical Innovation Excellence'
  },
  {
    rank: 4,
    name: 'Tr. Grace Mtinda',
    school: 'Mungaa Secondary School',
    district: 'Ikungi',
    innovations: 'Local Plant Extract Benedict Alternative & Food Test Kit',
    resourcesContributed: 9,
    award: '🌟 Community Impact Educator'
  }
];

