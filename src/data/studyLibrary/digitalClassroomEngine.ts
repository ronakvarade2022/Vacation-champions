import {
  ChapterStudyMaterial,
  ClassLevel,
  EducationBoard,
  SubjectName,
} from '../../types';
import type { InstructionMedium } from '../../types/lessonPlanner';

export type VisualLearningTier = 'primary_1_5' | 'middle_6_8' | 'secondary_9_10';

export type SubjectPedagogyDomain =
  | 'mathematics'
  | 'science'
  | 'languages'
  | 'social_science'
  | 'computer_education'
  | 'general_enrichment';

export interface MediumLanguageProfile {
  board: EducationBoard;
  selectedMedium: string;
  subject: SubjectName;
  isSemiEnglish: boolean;
  textbookLanguage: 'English' | 'Marathi' | 'Hindi' | 'Sanskrit';
  teachingLanguageLabel: string;
  primaryNarrationLang: 'English' | 'Marathi' | 'Hindi';
  secondaryNarrationLang?: 'English' | 'Marathi' | 'Hindi';
  curriculumAuthority: string;
  mediumGuidanceNote: string;
}

export interface ChapterFlashcardItem {
  id: string;
  category: 'Concept' | 'Definition' | 'Formula / Rule' | 'Exam Q&A' | 'Real-Life Link';
  frontPrompt: string;
  backAnswer: string;
  hint: string;
  narrationText: string;
}

export interface PictureWordMatchItem {
  id: string;
  iconEmoji: string;
  visualLabel: string;
  conceptTerm: string;
  simpleExplanation: string;
  colorAccent: string;
}

export interface ConceptMapNode {
  id: string;
  label: string;
  category: 'core' | 'subtopic' | 'rule' | 'application';
  detail: string;
}

export interface TimelineOrMapPoint {
  id: string;
  stepOrEraLabel: string;
  title: string;
  description: string;
  significance: string;
}

export interface TeacherChapterGuide {
  pedagogyApproach: string;
  periodAllocationLabel: string;
  classroomHook: string;
  teachingMethodologySteps: string[];
  classroomActivities: { title: string; duration: string; instructions: string }[];
  teachingAidsRequired: string[];
  blackboardLayoutPlan: string[];
  remedialTeachingSuggestions: string[];
  assessmentAndEvaluationRubric: string[];
  teacherNarrationParagraphs: string[];
}

export interface TopicWorksheetQuestion {
  id: string;
  qNo: string;
  topicName: string;
  questionType: 'MCQ' | 'Fill in the Blank' | 'Short Answer' | 'Application';
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  marks: number;
}

export interface CompleteDigitalClassroomPackage {
  classNum: number;
  visualTier: VisualLearningTier;
  visualTierLabel: string;
  subjectDomain: SubjectPedagogyDomain;
  mediumProfile: MediumLanguageProfile;
  learningObjectives: string[];
  realLifeApplications: { title: string; scenario: string; principleLinked: string }[];
  flashcards: ChapterFlashcardItem[];
  pictureWordMatches: PictureWordMatchItem[];
  storyBasedExplanation: {
    storyTitle: string;
    characters: string;
    narrativeParagraphs: string[];
    moralOrConceptTakeaway: string;
  };
  conceptMapNodes: ConceptMapNode[];
  comparisonTable: {
    tableTitle: string;
    headers: [string, string, string];
    rows: [string, string, string][];
  };
  higherClassTimelineOrFlow: {
    visualType: 'Historical Timeline & Map Guide' | 'Mathematical Derivation Flow' | 'Scientific Process & Experimental Protocol' | 'System Architecture & Algorithm Flow' | 'Linguistic & Literary Structure';
    title: string;
    points: TimelineOrMapPoint[];
  };
  teacherGuide: TeacherChapterGuide;
  topicWorksheetQuestions: TopicWorksheetQuestion[];
}

export function getClassNumFromLevel(classLevel: ClassLevel): number {
  return parseInt(String(classLevel).replace('Class ', ''), 10) || 1;
}

export function getVisualLearningTier(classLevel: ClassLevel): {
  tier: VisualLearningTier;
  label: string;
  description: string;
} {
  const cNum = getClassNumFromLevel(classLevel);
  if (cNum <= 5) {
    return {
      tier: 'primary_1_5',
      label: 'Classes 1–5 • Strongly Visual & Interactive Learning',
      description:
        'Colourful picture-based explanations, story learning, picture-word matching, visual identification & narrated flashcards.',
    };
  }
  if (cNum <= 8) {
    return {
      tier: 'middle_6_8',
      label: 'Classes 6–8 • Balanced Digital & Conceptual Learning',
      description:
        'Interactive concept maps, labelled SVG diagrams, comparison charts, narrated lessons, flashcards & topic worksheets.',
    };
  }
  return {
    tier: 'secondary_9_10',
    label: 'Classes 9–10 • Detailed Conceptual & Board Exam Mastery',
    description:
      'In-depth conceptual explanations, scientific diagrams, historical timelines, geographical maps, step-by-step derivations & exam practice.',
  };
}

export function classifySubjectPedagogyDomain(subject: SubjectName): SubjectPedagogyDomain {
  const s = String(subject).toLowerCase();
  if (s.includes('math') || s.includes('algebra') || s.includes('geometry')) {
    return 'mathematics';
  }
  if (
    s.includes('science') ||
    s.includes('physics') ||
    s.includes('chemistry') ||
    s.includes('biology') ||
    s.includes('environmental')
  ) {
    return 'science';
  }
  if (
    s.includes('english') ||
    s.includes('marathi') ||
    s.includes('hindi') ||
    s.includes('sanskrit') ||
    s.includes('vocabulary') ||
    s.includes('grammar')
  ) {
    return 'languages';
  }
  if (
    s.includes('history') ||
    s.includes('geography') ||
    s.includes('social') ||
    s.includes('political') ||
    s.includes('civics') ||
    s.includes('economics') ||
    s.includes('commercial')
  ) {
    return 'social_science';
  }
  if (s.includes('computer') || s.includes('information technology')) {
    return 'computer_education';
  }
  return 'general_enrichment';
}

/**
 * PART 1 — Official Board & Medium Language Resolver
 * Treats Maharashtra Semi-English as a distinct official medium with accurate
 * subject-wise textbook language and bilingual teaching/narration support.
 */
export function resolveBoardMediumLanguageProfile(
  board: EducationBoard,
  medium: InstructionMedium | string | undefined,
  subject: SubjectName
): MediumLanguageProfile {
  const rawMedium = String(medium || 'English');
  const sLower = String(subject).toLowerCase();

  // First handle explicit language subjects across all 3 boards
  if (sLower === 'marathi') {
    return {
      board,
      selectedMedium: rawMedium,
      subject,
      isSemiEnglish: rawMedium === 'Semi-English',
      textbookLanguage: 'Marathi',
      teachingLanguageLabel: 'Marathi (मराठी भाषा व साहित्य)',
      primaryNarrationLang: 'Marathi',
      secondaryNarrationLang: 'English',
      curriculumAuthority:
        board === 'Maharashtra'
          ? 'Maharashtra State Bureau of Textbook Production (Balbharati / MSBSHSE)'
          : board === 'CBSE'
          ? 'CBSE Regional Language Curriculum'
          : 'CISCE Indian Language Syllabus',
      mediumGuidanceNote:
        'Language subject taught directly in Marathi with Devanagari script, grammar rules, comprehension, and audio narration.',
    };
  }

  if (sLower === 'hindi') {
    return {
      board,
      selectedMedium: rawMedium,
      subject,
      isSemiEnglish: rawMedium === 'Semi-English',
      textbookLanguage: 'Hindi',
      teachingLanguageLabel: 'Hindi (हिन्दी भाषा एवं व्याकरण)',
      primaryNarrationLang: 'Hindi',
      secondaryNarrationLang: 'English',
      curriculumAuthority:
        board === 'CBSE'
          ? 'NCERT / CBSE Official Hindi Curriculum'
          : board === 'ICSE'
          ? 'CISCE Second Language Hindi Syllabus'
          : 'Maharashtra State Board (Balbharati Sulabhbharati / Lokbharati)',
      mediumGuidanceNote:
        'Language subject taught directly in Hindi with Devanagari script, grammar, comprehension, and clear Hindi voice narration.',
    };
  }

  if (sLower === 'sanskrit') {
    return {
      board,
      selectedMedium: rawMedium,
      subject,
      isSemiEnglish: false,
      textbookLanguage: 'Sanskrit',
      teachingLanguageLabel: 'Sanskrit + Hindi/English Meaning Bridge',
      primaryNarrationLang: 'Hindi',
      secondaryNarrationLang: 'English',
      curriculumAuthority:
        board === 'CBSE' ? 'NCERT Ruchira / Shemushi Sanskrit' : 'Maharashtra Balbharati Amod / Anand',
      mediumGuidanceNote:
        'Sanskrit shlokas, sandhi, and vibhakti rules explained with Devanagari pronunciation and meaning bridge.',
    };
  }

  // Board-specific medium rules
  if (board === 'ICSE') {
    return {
      board,
      selectedMedium: 'English',
      subject,
      isSemiEnglish: false,
      textbookLanguage: 'English',
      teachingLanguageLabel: 'English Medium (Official CISCE Standard)',
      primaryNarrationLang: 'English',
      curriculumAuthority: 'Council for the Indian School Certificate Examinations (CISCE)',
      mediumGuidanceNote:
        'ICSE academic subjects are delivered in English Medium per official CISCE curriculum regulations.',
    };
  }

  if (board === 'CBSE') {
    const isHindiMed = rawMedium === 'Hindi';
    return {
      board,
      selectedMedium: isHindiMed ? 'Hindi' : 'English',
      subject,
      isSemiEnglish: false,
      textbookLanguage: isHindiMed ? 'Hindi' : 'English',
      teachingLanguageLabel: isHindiMed
        ? 'Hindi Medium (NCERT हिन्दी माध्यम)'
        : 'English Medium (NCERT English Medium)',
      primaryNarrationLang: isHindiMed ? 'Hindi' : 'English',
      secondaryNarrationLang: isHindiMed ? 'English' : 'Hindi',
      curriculumAuthority: 'NCERT / CBSE National Curriculum Framework (NCF-SE)',
      mediumGuidanceNote: isHindiMed
        ? 'NCERT Hindi Medium syllabus with Hindi terminology and bilingual technical terms.'
        : 'NCERT English Medium syllabus with step-by-step explanations and CBSE competency alignment.',
    };
  }

  // Maharashtra State Board (4 official mediums: English, Marathi, Hindi, Semi-English)
  if (rawMedium === 'Semi-English') {
    const domain = classifySubjectPedagogyDomain(subject);
    const isEnglishTextbookSubject =
      domain === 'mathematics' ||
      domain === 'science' ||
      domain === 'computer_education' ||
      sLower === 'english';

    if (isEnglishTextbookSubject) {
      return {
        board: 'Maharashtra',
        selectedMedium: 'Semi-English',
        subject,
        isSemiEnglish: true,
        textbookLanguage: 'English',
        teachingLanguageLabel:
          'Semi-English Medium • Textbook: English | Teaching: English + Marathi Conceptual Bridge',
        primaryNarrationLang: 'English',
        secondaryNarrationLang: 'Marathi',
        curriculumAuthority: 'Maharashtra State Board (Balbharati / MSBSHSE Semi-English Track)',
        mediumGuidanceNote: `In Maharashtra Semi-English Medium, ${subject} uses the official English-medium Balbharati textbook, while classroom teaching explains core concepts in both English and Marathi so students master English scientific/mathematical terms effortlessly.`,
      };
    }

    return {
      board: 'Maharashtra',
      selectedMedium: 'Semi-English',
      subject,
      isSemiEnglish: true,
      textbookLanguage: 'Marathi',
      teachingLanguageLabel:
        'Semi-English Medium • Textbook: Marathi (प्रादेशिक माध्यम) | Teaching: Marathi + English Key Terms',
      primaryNarrationLang: 'Marathi',
      secondaryNarrationLang: 'English',
      curriculumAuthority: 'Maharashtra State Board (Balbharati / MSBSHSE Semi-English Track)',
      mediumGuidanceNote: `In Maharashtra Semi-English Medium, ${subject} is studied in the regional medium (Marathi) alongside English key-term familiarity for holistic understanding.`,
    };
  }

  if (rawMedium === 'Marathi') {
    return {
      board: 'Maharashtra',
      selectedMedium: 'Marathi',
      subject,
      isSemiEnglish: false,
      textbookLanguage: 'Marathi',
      teachingLanguageLabel: 'Marathi Medium (मराठी माध्यम - बालभारती)',
      primaryNarrationLang: 'Marathi',
      secondaryNarrationLang: 'English',
      curriculumAuthority: 'Maharashtra State Board (Balbharati / MSBSHSE Marathi Medium)',
      mediumGuidanceNote:
        'Complete chapter explanations, definitions, and audio narration aligned with Maharashtra Board Marathi Medium.',
    };
  }

  if (rawMedium === 'Hindi') {
    return {
      board: 'Maharashtra',
      selectedMedium: 'Hindi',
      subject,
      isSemiEnglish: false,
      textbookLanguage: 'Hindi',
      teachingLanguageLabel: 'Hindi Medium (हिन्दी माध्यम - बालभारती)',
      primaryNarrationLang: 'Hindi',
      secondaryNarrationLang: 'English',
      curriculumAuthority: 'Maharashtra State Board (Balbharati / MSBSHSE Hindi Medium)',
      mediumGuidanceNote:
        'Complete chapter explanations, definitions, and audio narration aligned with Maharashtra Board Hindi Medium.',
    };
  }

  return {
    board: 'Maharashtra',
    selectedMedium: 'English',
    subject,
    isSemiEnglish: false,
    textbookLanguage: 'English',
    teachingLanguageLabel: 'English Medium (Balbharati / MSBSHSE)',
    primaryNarrationLang: 'English',
    secondaryNarrationLang: 'Marathi',
    curriculumAuthority: 'Maharashtra State Board (Balbharati / MSBSHSE English Medium)',
    mediumGuidanceNote:
      'Complete chapter explanations, textbook exercise solutions, and audio narration in English Medium.',
  };
}

function cleanTitle(raw: string): string {
  return String(raw || '')
    .replace(/^(Chapter|Unit|Module|Art|पाठ|घटक)\s*[0-9१२३४५६७८९०]+\s*:\s*/i, '')
    .trim();
}

export function buildCompleteDigitalClassroomPackage(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  medium: InstructionMedium | string | undefined;
  chapter: ChapterStudyMaterial;
}): CompleteDigitalClassroomPackage {
  const { board, classLevel, subject, medium, chapter } = params;
  const classNum = getClassNumFromLevel(classLevel);
  const tierInfo = getVisualLearningTier(classLevel);
  const subjectDomain = classifySubjectPedagogyDomain(subject);
  const mediumProfile = resolveBoardMediumLanguageProfile(board, medium, subject);
  const cleanChTitle = cleanTitle(chapter.chapterTitle);

  const subTopics =
    chapter.topicWiseExplanations && chapter.topicWiseExplanations.length > 0
      ? chapter.topicWiseExplanations.map((t) => t.topicTitle)
      : [
          `Core Principles of ${cleanChTitle}`,
          `Rules, Properties & Structure in ${cleanChTitle}`,
          `Practical Applications & Problem Solving in ${cleanChTitle}`,
        ];

  // 1. Learning Objectives (Part 2 #2 & Part 3)
  const learningObjectives: string[] = [
    `Understand and explain the fundamental concepts, terminology, and scope of "${cleanChTitle}" in ${board} ${classLevel} ${subject}.`,
    `Identify and apply the core rules, formulas, definitions, or principles covered across ${subTopics.slice(0, 2).join(' and ')}.`,
    classNum <= 5
      ? `Recognise real-life examples, visual diagrams, and picture-word associations connected to "${cleanChTitle}".`
      : classNum <= 8
      ? `Construct labelled diagrams, concept maps, and step-by-step solutions for textbook exercises in "${cleanChTitle}".`
      : `Analyse higher-order competency, numerical, and exam-oriented questions from "${cleanChTitle}" using official ${board} marking scheme standards.`,
    `Complete self-assessment flashcards, topic worksheets, and textbook exercises independently with 100% conceptual accuracy.`,
  ];

  // 2. Real-Life Applications (Part 2 #9)
  const realLifeApplications: { title: string; scenario: string; principleLinked: string }[] =
    subjectDomain === 'mathematics'
      ? [
          {
            title: 'Everyday Measurement, Budgeting & Architecture',
            scenario: `Architects, engineers, and families use the quantitative rules of "${cleanChTitle}" when measuring land, planning budgets, and verifying bills.`,
            principleLinked: chapter.formulasAndRules?.[0] || `Quantitative accuracy in ${cleanChTitle}`,
          },
          {
            title: 'Data Verification & Logical Decision Making',
            scenario: `Banking systems, shops, and scientific instruments rely on inverse checks and step-by-step formulas from "${cleanChTitle}" to prevent calculation errors.`,
            principleLinked: chapter.keyDefinitions?.[0]?.term || cleanChTitle,
          },
          {
            title: 'Technology & Engineering Design',
            scenario: `Computer graphics, navigation apps, and construction blueprints apply geometric and algebraic relationships built on "${cleanChTitle}".`,
            principleLinked: subTopics[0] || cleanChTitle,
          },
        ]
      : subjectDomain === 'science'
      ? [
          {
            title: 'Household, Health & Environmental Observation',
            scenario: `Phenomena explained in "${cleanChTitle}" can be observed daily in our home kitchen, human health, weather patterns, and surrounding ecosystem.`,
            principleLinked: chapter.keyDefinitions?.[0]?.term || cleanChTitle,
          },
          {
            title: 'Laboratory & Industrial Technology',
            scenario: `Medical diagnostics, clean energy systems, and agricultural scientists apply the laws of "${cleanChTitle}" to improve human life sustainably.`,
            principleLinked: chapter.formulasAndRules?.[0] || `Scientific law in ${cleanChTitle}`,
          },
          {
            title: 'Conservation & Scientific Safety',
            scenario: `Understanding "${cleanChTitle}" helps citizens make informed choices about energy conservation, hygiene, and environmental protection.`,
            principleLinked: subTopics[0] || cleanChTitle,
          },
        ]
      : subjectDomain === 'social_science'
      ? [
          {
            title: 'Responsible Citizenship & Constitutional Awareness',
            scenario: `Studying "${cleanChTitle}" connects historical developments, geographical resources, and civic institutions directly to our duties as citizens.`,
            principleLinked: chapter.keyDefinitions?.[0]?.term || cleanChTitle,
          },
          {
            title: 'Community Planning & Resource Sustainability',
            scenario: `Town planners, farmers, and administrators use insights from "${cleanChTitle}" to manage water, land, heritage sites, and public services.`,
            principleLinked: subTopics[0] || cleanChTitle,
          },
          {
            title: 'Current Affairs & Global Understanding',
            scenario: `Events in newspapers and civic governance become easy to interpret when linked to the cause-and-effect timeline of "${cleanChTitle}".`,
            principleLinked: subTopics[1] || cleanChTitle,
          },
        ]
      : [
          {
            title: 'Clear Daily Communication & Expression',
            scenario: `Applying the vocabulary, comprehension, and structure of "${cleanChTitle}" improves spoken confidence and written clarity in school and daily life.`,
            principleLinked: chapter.keyDefinitions?.[0]?.term || cleanChTitle,
          },
          {
            title: 'Academic Writing, Speeches & Formal Correspondence',
            scenario: `Students use expressions and structural rules from "${cleanChTitle}" while drafting essays, letters, notices, and classroom presentations.`,
            principleLinked: subTopics[0] || cleanChTitle,
          },
          {
            title: 'Cultural Appreciation & Critical Reading',
            scenario: `Reading "${cleanChTitle}" builds empathy, moral judgment, and analytical reading skills across literature and real-world media.`,
            principleLinked: subTopics[1] || cleanChTitle,
          },
        ];

  // 3. Interactive Flashcards (Part 2 #18, Part 3, Part 4)
  const flashcards: ChapterFlashcardItem[] = [];
  (chapter.keyDefinitions || []).slice(0, 4).forEach((def, idx) => {
    flashcards.push({
      id: `${chapter.id}-fc-def-${idx}`,
      category: 'Definition',
      frontPrompt: `Define: ${def.term}`,
      backAnswer: def.meaning,
      hint: `Key terminology from Chapter ${chapter.chapterNumber} (${cleanChTitle})`,
      narrationText: `${def.term}. ${def.meaning}`,
    });
  });

  (chapter.formulasAndRules || []).slice(0, 3).forEach((rule, idx) => {
    flashcards.push({
      id: `${chapter.id}-fc-rule-${idx}`,
      category: 'Formula / Rule',
      frontPrompt: `State Key Rule / Formula #${idx + 1} in "${cleanChTitle}"`,
      backAnswer: rule,
      hint: `Think of the governing rule or law used in solved examples.`,
      narrationText: `Key Rule ${idx + 1}: ${rule}`,
    });
  });

  (chapter.qaBank || []).slice(0, 3).forEach((qa, idx) => {
    flashcards.push({
      id: `${chapter.id}-fc-qa-${idx}`,
      category: 'Exam Q&A',
      frontPrompt: qa.question,
      backAnswer: qa.answer,
      hint: `${qa.marks} Mark Question • Format: ${qa.format.replace(/_/g, ' ')}`,
      narrationText: `Question: ${qa.question}. Answer: ${qa.answer}`,
    });
  });

  if (flashcards.length === 0) {
    flashcards.push({
      id: `${chapter.id}-fc-core-1`,
      category: 'Concept',
      frontPrompt: `What is the central theme of "${cleanChTitle}"?`,
      backAnswer: chapter.overview || chapter.chapterSummary || cleanChTitle,
      hint: `${board} ${classLevel} ${subject}`,
      narrationText: `${cleanChTitle}. ${chapter.overview || chapter.chapterSummary || ''}`,
    });
  }

  // 4. Classes 1–5 Picture-Word Matching & Story-Based Explanation (Part 4)
  const emojisByDomain: Record<SubjectPedagogyDomain, string[]> = {
    mathematics: ['🔢', '📐', '🧮', '📏'],
    science: ['🌱', '🔬', '💧', '☀️'],
    languages: ['📖', '✍️', '🗣️', '🔤'],
    social_science: ['🗺️', '🏛️', '🌍', '🧭'],
    computer_education: ['💻', '⌨️', '🖥️', '🌐'],
    general_enrichment: ['🌟', '🎨', '🧠', '🏆'],
  };
  const palette = [
    'bg-amber-50 border-amber-300 text-amber-950',
    'bg-sky-50 border-sky-300 text-sky-950',
    'bg-emerald-50 border-emerald-300 text-emerald-950',
    'bg-purple-50 border-purple-300 text-purple-950',
  ];
  const domainEmojis = emojisByDomain[subjectDomain];

  const pictureWordMatches: PictureWordMatchItem[] = [0, 1, 2, 3].map((idx) => {
    const def = chapter.keyDefinitions?.[idx];
    const word = chapter.difficultWordsAndMeanings?.[idx];
    const topic = chapter.topicWiseExplanations?.[idx];
    const term =
      def?.term ||
      word?.word ||
      topic?.topicTitle ||
      `${cleanChTitle} Concept ${idx + 1}`;
    const meaning =
      def?.meaning ||
      word?.meaning ||
      topic?.keyTakeaway ||
      chapter.keyPoints?.[idx] ||
      `Essential concept in ${cleanChTitle} for ${classLevel}.`;
    return {
      id: `${chapter.id}-pwm-${idx}`,
      iconEmoji: domainEmojis[idx % domainEmojis.length],
      visualLabel: `Picture Card #${idx + 1}`,
      conceptTerm: term,
      simpleExplanation: meaning,
      colorAccent: palette[idx % palette.length],
    };
  });

  const storyBasedExplanation = {
    storyTitle: `Classroom Story: Aarav & Meera Explore "${cleanChTitle}"`,
    characters: 'Aarav, Meera & Teacher Deshmukh',
    narrativeParagraphs: [
      `One bright morning in the ${classLevel} classroom, Teacher Deshmukh brought a colourful activity box labeled "${cleanChTitle}". Aarav and Meera were curious to see how this topic works in real life!`,
      `Teacher Deshmukh smiled and showed them the first clue: "${chapter.overview}". By observing simple objects around them, Aarav noticed how ${pictureWordMatches[0]?.conceptTerm || cleanChTitle} helps us solve everyday puzzles step by step.`,
      `Meera then tried a quick activity using ${pictureWordMatches[1]?.conceptTerm || 'the chapter rule'} and exclaimed, "When we follow the steps in order, every question becomes easy and fun!"`,
    ],
    moralOrConceptTakeaway:
      chapter.chapterSummary ||
      `Understanding "${cleanChTitle}" through observation and practice makes ${subject} clear and enjoyable!`,
  };

  // 5. Classes 6–8 Concept Map & Comparison Table (Part 4)
  const conceptMapNodes: ConceptMapNode[] = [
    {
      id: 'core',
      label: cleanChTitle,
      category: 'core',
      detail: chapter.overview,
    },
    ...subTopics.slice(0, 3).map((st, idx) => ({
      id: `sub-${idx}`,
      label: st,
      category: 'subtopic' as const,
      detail:
        chapter.topicWiseExplanations?.[idx]?.keyTakeaway ||
        chapter.keyPoints?.[idx] ||
        `Core sub-unit of ${cleanChTitle}`,
    })),
    {
      id: 'rule-0',
      label: 'Governing Rule / Formula',
      category: 'rule',
      detail:
        chapter.formulasAndRules?.[0] ||
        chapter.keyDefinitions?.[0]?.meaning ||
        'Standard textbook rule & verification step',
    },
    {
      id: 'app-0',
      label: realLifeApplications[0].title,
      category: 'application',
      detail: realLifeApplications[0].scenario,
    },
  ];

  const comparisonTable = {
    tableTitle: `Structured Concept & Application Chart — ${cleanChTitle}`,
    headers: ['Concept / Topic Unit', 'Core Rule or Definition', 'Practical / Exam Application'] as [
      string,
      string,
      string
    ],
    rows: [0, 1, 2].map((idx) => [
      subTopics[idx] || pictureWordMatches[idx]?.conceptTerm || `Unit ${idx + 1}`,
      chapter.keyDefinitions?.[idx]?.meaning ||
        chapter.formulasAndRules?.[idx] ||
        chapter.keyPoints?.[idx] ||
        'Foundational syllabus principle',
      chapter.topicWiseExplanations?.[idx]?.keyTakeaway ||
        realLifeApplications[idx % realLifeApplications.length]?.scenario ||
        'Direct application in textbook exercises',
    ]) as [string, string, string][],
  };

  // 6. Classes 9–10 Higher-Class Timeline / Derivation / Experimental Protocol (Part 4 & Part 7)
  const higherVisualType =
    subjectDomain === 'social_science'
      ? 'Historical Timeline & Map Guide'
      : subjectDomain === 'mathematics'
      ? 'Mathematical Derivation Flow'
      : subjectDomain === 'science'
      ? 'Scientific Process & Experimental Protocol'
      : subjectDomain === 'computer_education'
      ? 'System Architecture & Algorithm Flow'
      : 'Linguistic & Literary Structure';

  const higherClassTimelineOrFlow = {
    visualType: higherVisualType as CompleteDigitalClassroomPackage['higherClassTimelineOrFlow']['visualType'],
    title: `${higherVisualType}: ${cleanChTitle} (${board} ${classLevel})`,
    points: [
      {
        id: 'pt-1',
        stepOrEraLabel:
          subjectDomain === 'social_science'
            ? 'Stage 1 • Origin & Context'
            : 'Stage 1 • Foundational Premise',
        title: subTopics[0] || `Foundations of ${cleanChTitle}`,
        description:
          chapter.detailedExplanation?.[0] ||
          chapter.overview ||
          `Establishes the primary conditions and definitions for ${cleanChTitle}.`,
        significance:
          chapter.keyPoints?.[0] || 'Essential for 1-mark and 2-mark objective questions.',
      },
      {
        id: 'pt-2',
        stepOrEraLabel:
          subjectDomain === 'social_science'
            ? 'Stage 2 • Key Developments & Spatial Distribution'
            : 'Stage 2 • Governing Law, Formula or Mechanism',
        title: subTopics[1] || `Core Mechanism of ${cleanChTitle}`,
        description:
          chapter.formulasAndRules?.[0] ||
          chapter.detailedExplanation?.[1] ||
          `Connects theoretical laws with structured analytical steps.`,
        significance:
          chapter.keyPoints?.[1] || 'Core scoring area for 3-mark and 4-mark board questions.',
      },
      {
        id: 'pt-3',
        stepOrEraLabel:
          subjectDomain === 'social_science'
            ? 'Stage 3 • Impact, Constitutional/Geographic Outcome'
            : 'Stage 3 • Verification, Synthesis & Real-World Output',
        title: subTopics[2] || `Synthesis & Application in ${cleanChTitle}`,
        description:
          chapter.solvedExamples?.[0]?.solution ||
          chapter.chapterSummary ||
          `Applies the complete rule set to solve competency and case-study problems.`,
        significance:
          realLifeApplications[0]?.scenario || 'Tested in competency and HOTS board questions.',
      },
    ],
  };

  // 7. Teacher's Detailed Teaching Guide (Part 2 #5 & Part 3 Teacher Experience)
  const teacherGuide: TeacherChapterGuide = {
    pedagogyApproach:
      classNum <= 5
        ? 'Activity-Based, Visual & Story-Integrated Pedagogy (NCF Foundational/Preparatory Stage)'
        : classNum <= 8
        ? 'Constructivist Inquiry, Concept-Mapping & Demonstration Pedagogy (NCF Middle Stage)'
        : 'Competency-Based, Analytical & Board-Rubric Mastery Pedagogy (Secondary Stage)',
    periodAllocationLabel:
      classNum <= 5 ? '3 to 4 Classroom Periods (35 mins each)' : '4 to 5 Classroom Periods (40 mins each)',
    classroomHook: `Begin the class by asking students a relatable real-life question about "${realLifeApplications[0].title}" before introducing the formal definition of "${cleanChTitle}".`,
    teachingMethodologySteps: [
      `Period 1 (Introduction & Prior Knowledge Check): Introduce "${cleanChTitle}" using the visual illustration/diagram and connect it to students' prior class knowledge (${mediumProfile.teachingLanguageLabel}).`,
      `Period 2 (Core Concept & Rule Exposition): Explain ${subTopics.slice(0, 2).join(' and ')} on the blackboard, highlighting key terms (${(chapter.keyDefinitions || []).slice(0, 2).map((d) => d.term).join(', ') || cleanChTitle}).`,
      `Period 3 (Guided Problem Solving & Demonstration): Walk through Solved Examples step by step and invite students to verify each step aloud.`,
      `Period 4 (Textbook Exercise Practice & Formative Assessment): Supervise Class Notebook writing, administer the Topic Worksheet & 10-MCQ Chapter Test, and review common mistakes.`,
    ],
    classroomActivities: [
      {
        title:
          classNum <= 5
            ? `Visual Flashcard & Picture-Word Relay for "${cleanChTitle}"`
            : `Peer Concept-Map & Diagram Labelling Challenge`,
        duration: '12 Minutes',
        instructions:
          classNum <= 5
            ? `Divide the class into small teams. Show the 4 Picture-Word cards and ask teams to identify the matching term and give one simple example in ${mediumProfile.primaryNarrationLang}.`
            : `Ask pairs of students to draw and label the core diagram/concept map of "${cleanChTitle}" in their notebooks without looking at the textbook, then exchange for peer checking.`,
      },
      {
        title: 'Think-Pair-Share Solved Example Verification',
        duration: '10 Minutes',
        instructions: `Write Solved Example 1 on the digital blackboard. Let students solve Step 1 and Step 2 in pairs before revealing the complete verified solution.`,
      },
    ],
    teachingAidsRequired: [
      `MyStudyZone Interactive 7-Slide Presentation Deck & Audio Narrator (${mediumProfile.teachingLanguageLabel})`,
      `Labelled Vector SVG Diagram / Concept Map for "${cleanChTitle}"`,
      `Digital Blackboard / Green Chalkboard for step-by-step derivations`,
      `Printable A4 Chapter Revision Sheet & Topic Worksheet`,
    ],
    blackboardLayoutPlan: [
      `Left Column: Key Terms & Definitions (${(chapter.keyDefinitions || []).slice(0, 3).map((d) => d.term).join(' • ') || cleanChTitle})`,
      `Centre Board: Core Diagram / Concept Map + Governing Rule (${chapter.formulasAndRules?.[0] || cleanChTitle})`,
      `Right Column: Step-by-Step Solved Example & Homework Exercise Reference`,
    ],
    remedialTeachingSuggestions: [
      `For learners struggling with abstract terms in "${cleanChTitle}", switch to the Visual Flashcards and Story/Picture-Word section and replay the ${mediumProfile.primaryNarrationLang} audio narration at 0.75x speed.`,
      mediumProfile.isSemiEnglish
        ? `Semi-English Bridge Tip: Explain the underlying concept in Marathi first, then have students repeat the exact English definition and technical keywords aloud twice.`
        : `Use the 1-Page Revision Sheet and solved example hints to scaffold step-by-step confidence before assigning long answers.`,
      `Assign the first 3 foundational questions from the Topic Worksheet as guided classwork and verify notebook steps individually.`,
    ],
    assessmentAndEvaluationRubric: [
      'Conceptual Understanding & Accurate Terminology: 30%',
      'Formula / Rule Application & Logical Step-by-Step Presentation: 40%',
      'Neat Diagram Labelling / Units / Grammatical Accuracy: 20%',
      'Timely Class Notebook & Worksheet Completion: 10%',
    ],
    teacherNarrationParagraphs: [
      `Teacher Pedagogical Guide for ${board} ${classLevel} ${subject}, Chapter ${chapter.chapterNumber}: ${cleanChTitle}.`,
      `Recommended Pedagogy: ${
        classNum <= 5
          ? 'Activity-Based and Visual Story Pedagogy.'
          : classNum <= 8
          ? 'Constructivist Inquiry and Concept-Mapping Pedagogy.'
          : 'Competency-Based and Board Rubric Mastery Pedagogy.'
      }`,
      `Classroom Hook: ${realLifeApplications[0].scenario}`,
      `Medium Instruction Note: ${mediumProfile.mediumGuidanceNote}`,
      `Remedial Teaching Strategy: Use the interactive flashcards, visual diagram, and 0.75x audio narration to support learners who need extra scaffolding.`,
    ],
  };

  // 8. Topic-Wise Worksheet & Answer Key (Part 2 #13)
  const topicWorksheetQuestions: TopicWorksheetQuestion[] = [
    {
      id: `${chapter.id}-tws-1`,
      qNo: 'Q.1',
      topicName: subTopics[0] || cleanChTitle,
      questionType: 'MCQ',
      prompt: `Which of the following best describes the primary focus of "${subTopics[0] || cleanChTitle}" in ${classLevel} ${subject}?`,
      options: [
        chapter.keyPoints?.[0] || chapter.overview,
        'Unrelated hypothesis outside the prescribed textbook chapter',
        'Skipping verification and units in final answers',
        'Ignoring foundational definitions and rules',
      ],
      correctAnswer: chapter.keyPoints?.[0] || chapter.overview,
      explanation: `Verified from Chapter ${chapter.chapterNumber} (${cleanChTitle}): ${chapter.keyPoints?.[0] || chapter.overview}`,
      marks: 1,
    },
    {
      id: `${chapter.id}-tws-2`,
      qNo: 'Q.2',
      topicName: subTopics[0] || cleanChTitle,
      questionType: 'Fill in the Blank',
      prompt: `Define or complete the core concept: "${chapter.keyDefinitions?.[0]?.term || cleanChTitle}" refers to __________.`,
      correctAnswer:
        chapter.keyDefinitions?.[0]?.meaning ||
        chapter.chapterSummary ||
        chapter.overview,
      explanation: `Exact textbook terminology definition for "${chapter.keyDefinitions?.[0]?.term || cleanChTitle}".`,
      marks: 1,
    },
    {
      id: `${chapter.id}-tws-3`,
      qNo: 'Q.3',
      topicName: subTopics[1] || cleanChTitle,
      questionType: 'Short Answer',
      prompt:
        chapter.qaBank?.[0]?.question ||
        `State the key rule or principle explained in "${subTopics[1] || cleanChTitle}".`,
      correctAnswer:
        chapter.qaBank?.[0]?.answer ||
        chapter.formulasAndRules?.[0] ||
        chapter.keyPoints?.[1] ||
        chapter.chapterSummary ||
        chapter.overview ||
        cleanChTitle,
      explanation: `Write 2 clear points highlighting the rule and one example from "${cleanChTitle}".`,
      marks: 2,
    },
    {
      id: `${chapter.id}-tws-4`,
      qNo: 'Q.4',
      topicName: subTopics[1] || cleanChTitle,
      questionType: 'Application',
      prompt:
        chapter.solvedExamples?.[0]?.prompt ||
        `Apply the principles of "${cleanChTitle}" to solve or explain a practical scenario.`,
      correctAnswer:
        chapter.solvedExamples?.[0]?.solution ||
        realLifeApplications[0].scenario,
      explanation: `Follow the step-by-step method: State the given principle → apply the rule → write the verified conclusion.`,
      marks: 3,
    },
    {
      id: `${chapter.id}-tws-5`,
      qNo: 'Q.5',
      topicName: subTopics[2] || cleanChTitle,
      questionType: 'Short Answer',
      prompt:
        chapter.textbookExerciseSolutions?.[0]?.question ||
        `Explain how "${cleanChTitle}" is applied in real life with a concrete example.`,
      correctAnswer:
        chapter.textbookExerciseSolutions?.[0]?.answer ||
        `${realLifeApplications[0].title}: ${realLifeApplications[0].scenario}`,
      explanation:
        chapter.textbookExerciseSolutions?.[0]?.stepByStepExplanation ||
        `Connects textbook theory to real-world application.`,
      marks: 3,
    },
  ];

  return {
    classNum,
    visualTier: tierInfo.tier,
    visualTierLabel: tierInfo.label,
    subjectDomain,
    mediumProfile,
    learningObjectives,
    realLifeApplications,
    flashcards,
    pictureWordMatches,
    storyBasedExplanation,
    conceptMapNodes,
    comparisonTable,
    higherClassTimelineOrFlow,
    teacherGuide,
    topicWorksheetQuestions,
  };
}
