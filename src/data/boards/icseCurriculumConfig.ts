import { ClassLevel, SubjectName } from '../../types';
import { STAGE_G_ICSE_CLASSES_1_TO_8_MAP } from '../verifiedSyllabus/stageGIcseClasses1To8VerifiedEntries';

export interface IcseBoardClassStageInfo {
  classLevel: ClassLevel;
  classNumber: number;
  boardStage: string;
  syllabusDescription: string;
  subjects: SubjectName[];
  chaptersBySubject: Partial<Record<SubjectName, string[]>>;
}

export const ICSE_CURRICULUM_BY_CLASS: Partial<Record<ClassLevel, IcseBoardClassStageInfo>> = {
  'Class 1': {
    classLevel: 'Class 1',
    classNumber: 1,
    boardStage: 'ICSE (CISCE) • Primary Foundation (Class 1)',
    syllabusDescription:
      'CISCE Primary Class I: English Literature & Language, Hindi, Mathematics, Environmental Studies, Computer Studies & Integrated English Grammar',
    subjects: [
      'English',
      'Hindi',
      'Mathematics',
      'Environmental Studies',
      'Computer Studies',
      'Vocabulary and Grammar',
    ],
    chaptersBySubject: {},
  },
  'Class 2': {
    classLevel: 'Class 2',
    classNumber: 2,
    boardStage: 'ICSE (CISCE) • Primary Stage (Class 2)',
    syllabusDescription:
      'CISCE Primary Class II: English Literature & Language, Hindi, Mathematics up to 999, Environmental Studies, Computer Studies & Integrated English Grammar',
    subjects: [
      'English',
      'Hindi',
      'Mathematics',
      'Environmental Studies',
      'Computer Studies',
      'Vocabulary and Grammar',
    ],
    chaptersBySubject: {},
  },
  'Class 3': {
    classLevel: 'Class 3',
    classNumber: 3,
    boardStage: 'ICSE (CISCE) • Primary Preparatory (Class 3)',
    syllabusDescription:
      'CISCE Primary Class III: English, Hindi, Mathematics, General Science, Social Studies, Computer Studies & Integrated English Grammar',
    subjects: [
      'English',
      'Hindi',
      'Mathematics',
      'Science',
      'Social Studies',
      'Computer Studies',
      'Vocabulary and Grammar',
    ],
    chaptersBySubject: {},
  },
  'Class 4': {
    classLevel: 'Class 4',
    classNumber: 4,
    boardStage: 'ICSE (CISCE) • Primary Preparatory (Class 4)',
    syllabusDescription:
      'CISCE Primary Class IV: English, Hindi, Mathematics, General Science, Social Studies, Computer Studies & Integrated English Grammar',
    subjects: [
      'English',
      'Hindi',
      'Mathematics',
      'Science',
      'Social Studies',
      'Computer Studies',
      'Vocabulary and Grammar',
    ],
    chaptersBySubject: {},
  },
  'Class 5': {
    classLevel: 'Class 5',
    classNumber: 5,
    boardStage: 'ICSE (CISCE) • Primary Capstone (Class 5)',
    syllabusDescription:
      'CISCE Primary Class V: English, Hindi, Mathematics, General Science, Social Studies, Computer Studies & Integrated English Grammar',
    subjects: [
      'English',
      'Hindi',
      'Mathematics',
      'Science',
      'Social Studies',
      'Computer Studies',
      'Vocabulary and Grammar',
    ],
    chaptersBySubject: {},
  },
  'Class 6': {
    classLevel: 'Class 6',
    classNumber: 6,
    boardStage: 'ICSE (CISCE) • Upper Primary / Middle School (Class 6)',
    syllabusDescription:
      'CISCE Class VI: English, Hindi, Mathematics, Physics, Chemistry, Biology, History & Civics, Geography, Computer Studies & Integrated English Grammar',
    subjects: [
      'English',
      'Hindi',
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'History & Civics',
      'Geography',
      'Computer Studies',
      'Vocabulary and Grammar',
    ],
    chaptersBySubject: {},
  },
  'Class 7': {
    classLevel: 'Class 7',
    classNumber: 7,
    boardStage: 'ICSE (CISCE) • Upper Primary / Middle School (Class 7)',
    syllabusDescription:
      'CISCE Class VII: English, Hindi, Mathematics, Physics, Chemistry, Biology, History & Civics, Geography, Computer Studies & Integrated English Grammar',
    subjects: [
      'English',
      'Hindi',
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'History & Civics',
      'Geography',
      'Computer Studies',
      'Vocabulary and Grammar',
    ],
    chaptersBySubject: {},
  },
  'Class 8': {
    classLevel: 'Class 8',
    classNumber: 8,
    boardStage: 'ICSE (CISCE) • Pre-Board Middle Capstone (Class 8)',
    syllabusDescription:
      'CISCE Class VIII: English, Hindi, Mathematics, Physics, Chemistry, Biology, History & Civics, Geography, Computer Studies & Integrated English Grammar',
    subjects: [
      'English',
      'Hindi',
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'History & Civics',
      'Geography',
      'Computer Studies',
      'Vocabulary and Grammar',
    ],
    chaptersBySubject: {},
  },
  'Class 9': {
    classLevel: 'Class 9',
    classNumber: 9,
    boardStage: 'ICSE (CISCE) • Secondary Board Prep (Class 9)',
    syllabusDescription: 'CISCE Group I (English, Hindi, History & Civics, Geography), Group II (Math, Physics, Chem, Bio, Economics), Group III (Java OOP, Commercial Studies)',
    subjects: [
      'English',
      'Hindi',
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'History & Civics',
      'Geography',
      'Computer Applications',
      'Economics',
      'Commercial Studies',
      'Environmental Education',
      'Physical Education',
      'General Knowledge',
      'Logical Reasoning',
      'Vocabulary and Grammar',
      'Computer Knowledge',
      'Moral Education',
      'Drawing and Creative Activities',
      'Environmental Awareness',
      'Life Skills',
      'General Science Activities',
      'Financial Literacy & Digital Citizenship'
    ],
    chaptersBySubject: {
      Mathematics: [
        'Rational & Irrational Numbers; Compound Interest Formulas',
        'Expansions, Factorisation & Simultaneous Linear Equations',
        'Triangles Congruence, Pythagoras Theorem & Rectilinear Figures',
        'Trigonometrical Ratios, Coordinate Geometry & Mensuration'
      ],
      Physics: [
        'Measurements, Vernier Callipers & Motion in One Dimension',
        'Newton’s Laws of Motion & Universal Gravitation',
        'Fluids Pressure (Pascal’s Law) & Archimedes Upthrust',
        'Heat Expansion, Light Laws, Sound Speed & Current Electricity'
      ],
      Chemistry: [
        'The Language of Chemistry (Formulas & Equation Balancing)',
        'Chemical Changes, Types of Reactions & Water Solubility',
        'Atomic Structure, Octet Rule & Chemical Bonding (Ionic/Covalent)',
        'The Periodic Table & Study of Hydrogen / Gas Laws (Boyle/Charles)'
      ],
      Biology: [
        'Cell: Unit of Life & Plant/Animal Tissues',
        'The Flower, Pollination, Fertilisation & Seed Structure',
        'Respiration in Plants & Five Kingdom Classification',
        'Nutrition, Digestive System, Skeleton & Skin Structure'
      ],
      'History & Civics': [
        'The Harappan Civilisation & Vedic Period',
        'The Mauryan Empire, Sangam Age & The Age of the Guptas',
        'Renaissance, Reformation & Industrial Revolution',
        'Salient Features of the Indian Constitution, Elections & Local Governance'
      ],
      Geography: [
        'Earth as a Planet, Latitudes, Longitudes & Earth’s Motions',
        'Structure of the Earth, Rocks, Volcanoes & Earthquakes',
        'Weathering, Atmospheric Pressure, Humidity & Winds',
        'Natural Regions of the World & Pollution'
      ],
      'Computer Applications': [
        'Introduction to Object-Oriented Programming (OOP) & Java',
        'Values, Data Types, Operators & Expressions in Java',
        'Conditional Statements (if-else, switch) & Iterative Loops (for, while)',
        'Mathematical Library Methods (Math.pow, Math.sqrt) & Computing Ethics'
      ],
      Economics: [
        'Meaning & Definition of Economics (Adam Smith, Marshall, Robbins)',
        'Basic Economic Entities & Factors of Production',
        'Primary, Secondary & Tertiary Sectors of Indian Economy',
        'Poverty, Unemployment & Food Security Reforms'
      ]
    }
  },
  'Class 10': {
    classLevel: 'Class 10',
    classNumber: 10,
    boardStage: 'ICSE Board Examination • CISCE Class 10',
    syllabusDescription: 'Official CISCE Class 10: Commercial Math (GST/Banking), Physics, Chemistry (Mole/Organic), Biology, History & Civics, Geography & Java OOP',
    subjects: [
      'English',
      'Hindi',
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'History & Civics',
      'Geography',
      'Computer Applications',
      'Economics',
      'Commercial Studies',
      'Environmental Education',
      'Physical Education',
      'General Knowledge',
      'Logical Reasoning',
      'Vocabulary and Grammar',
      'Computer Knowledge',
      'Moral Education',
      'Drawing and Creative Activities',
      'Environmental Awareness',
      'Life Skills',
      'General Science Activities',
      'Financial Literacy & Digital Citizenship'
    ],
    chaptersBySubject: {
      Mathematics: [
        'Commercial Mathematics: GST, Recurring Deposit Banking & Shares/Dividends',
        'Linear Inequations, Quadratic Equations, Ratio & Proportion, Matrices',
        'Coordinate Geometry (Section/Slope), Similarity & Circles Tangents',
        'Mensuration (Cylinder/Cone/Sphere), Trigonometry Identities & Ogive Statistics'
      ],
      Physics: [
        'Force (Torque/Moments), Work, Energy, Power & Pulley Systems',
        'Refraction of Light at Plane Surfaces, Lenses & Spectrum',
        'Sound Waves (Echo & Resonance) & Current Electricity (Ohm’s Law, House Wiring)',
        'Electromagnetism (Fleming’s Rules), Calorimetry & Radioactivity'
      ],
      Chemistry: [
        'Periodic Properties & Chemical Bonding (Electrovalent, Covalent, Coordinate)',
        'Acids, Bases, Salts & Analytical Chemistry (NaOH/NH4OH Tests)',
        'Mole Concept, Stoichiometry & Electrolysis',
        'Metallurgy (Hall-Héroult), Study of Compounds (HCl, NH3, HNO3, H2SO4) & Organic Chemistry'
      ],
      Biology: [
        'Cell Cycle, Mitosis & Genetics (Mendel’s Laws)',
        'Absorption by Roots, Transpiration & Photosynthesis',
        'Human Circulatory, Excretory, Nervous & Endocrine Systems',
        'Human Evolution, Reproductive System & Population Control'
      ],
      'History & Civics': [
        'The First War of Independence (1857) & Growth of Nationalism',
        'Gandhian Mass Movements (1919–1947) & Independence Partition',
        'First & Second World Wars, United Nations & Non-Aligned Movement',
        'The Union Parliament, President, Prime Minister & Supreme Court'
      ],
      Geography: [
        'Interpretation of Topographical Maps & Map of India',
        'Climate of India (Monsoon), Soil Resources & Natural Vegetation',
        'Water Resources (Rainwater Harvesting), Minerals & Energy',
        'Agriculture (Kharif/Rabi), Agro/Mineral Industries & Waste Management'
      ],
      'Computer Applications': [
        'Class as the Basis of All Computation & User-Defined Methods',
        'Constructors, Function Overloading & Encapsulation',
        'String Handling Methods & Wrapper Classes in Java',
        'Single & Double Dimensional Arrays (Searching & Sorting)'
      ],
      'Commercial Studies': [
        'Stakeholders in Commercial Organisations & Marketing/Advertising',
        'Capital & Revenue Expenditure, Final Accounts (Trading, P&L, Balance Sheet)',
        'Budgeting, E-Commerce, Banking & Insurance',
        'Logistics, Warehousing & Consumer Protection Act'
      ]
    }
  }
};

// Populate complete verified CISCE Class 1–8 chaptersBySubject from central Stage G database
for (const [entryId, payload] of Object.entries(STAGE_G_ICSE_CLASSES_1_TO_8_MAP)) {
  const parts = entryId.split('__');
  const classLevel = parts[1] as ClassLevel;
  const subject = parts[2] as SubjectName;
  const classInfo = ICSE_CURRICULUM_BY_CLASS[classLevel];
  if (classInfo && payload.chapters.length > 0) {
    classInfo.chaptersBySubject[subject] = payload.chapters.map((ch) => ch.chapterTitle);
  }
}

