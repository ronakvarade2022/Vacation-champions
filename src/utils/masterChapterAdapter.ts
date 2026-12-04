import type {
  ChapterPracticeTest,
  ChapterStudyMaterial,
  ChapterVisualDiagramGuide,
  ClassLevel,
  EducationBoard,
  EducationalVideoLesson,
  StudyLibraryExamPaper,
  SubjectName,
} from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';
import { parseEmbeddableVideoUrl } from '../data/studyLibrary/videoLessonsData';

export interface MasterConceptBlock {
  title: string;
  content: string;
  proTip?: string;
  commonPitfall?: string;
  realLifeAnalogy?: string;
}

export interface MasterFormulaRow {
  name: string;
  formula: string;
  description: string;
}

export interface MasterMindMapNode {
  id: string;
  label: string;
  detail: string;
  category: string;
}

export interface MasterMcqQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
  difficulty?: string;
}

export interface MasterTextbookSolution {
  qNo?: string;
  typeLabel?: string;
  marks?: number;
  question: string;
  conceptUsed?: string;
  formulaExplained?: string;
  solution: string;
}

export interface TeacherPeriodPlanItem {
  periodLabel: string;
  dayLabel: string;
  duration: string;
  focusTopic: string;
  teacherAction: string;
  studentActivity: string;
}

export interface TeacherBlueprintRow {
  objective: 'Knowledge' | 'Understanding' | 'Application' | 'Skill';
  questionTypes: string;
  questionCount: number;
  marks: number;
  percentage: number;
}

export interface TeacherBlueprintQuestion {
  qNo: string;
  section: string;
  objective: 'Knowledge' | 'Understanding' | 'Application' | 'Skill';
  marks: number;
  question: string;
  markingScheme: string;
  modelAnswer: string;
}

export interface TeacherSchemaData {
  lessonPlan: {
    weeklyOverview: string;
    totalPeriods: number;
    slos: string[];
    pedagogicalApproaches: string[];
    tlms: string[];
    dailySchedule: TeacherPeriodPlanItem[];
  };
  classroomFlow: {
    lectureSequence: { phase: string; minutes: string; activity: string }[];
    blackboardLayout: {
      leftColumnTitle: string;
      leftItems: string[];
      centerColumnTitle: string;
      centerItems: string[];
      rightColumnTitle: string;
      rightItems: string[];
    };
    discussionPrompts: string[];
    misconceptions: { misconception: string; correctionStrategy: string }[];
  };
  differentiatedWorksheets: {
    foundationTitle: string;
    foundationTasks: { qNo: string; prompt: string; hint: string; answer: string }[];
    advancedTitle: string;
    advancedTasks: { qNo: string; prompt: string; hint: string; answer: string }[];
  };
  multimediaAids: {
    smartboardNotes: string[];
    visualGuides: ChapterVisualDiagramGuide[];
  };
  examBlueprint25: {
    totalMarks: number;
    durationMinutes: number;
    blueprintRows: TeacherBlueprintRow[];
    questions: TeacherBlueprintQuestion[];
    printableExamPaper: StudyLibraryExamPaper;
  };
  masterKeyAndRubric: {
    rubricCriteria: {
      criterion: string;
      exemplary: string;
      proficient: string;
      developing: string;
    }[];
  };
  diagnosticAndExitTickets: {
    rapidMcqs: MasterMcqQuestion[];
    exitTickets: { prompt: string; expectedInsight: string }[];
  };
  remedialSupport: {
    strategies: { targetGap: string; intervention: string; quickPractice: string }[];
  };
}

export interface MasterChapterSchema {
  id: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  subject: SubjectName;
  chapterNumber: number;
  chapterTitle: string;
  textbookRef?: string;
  overview: string;
  isMissingData?: boolean;
  videoPrimer?: {
    title: string;
    embedUrl?: string;
    directVideoUrl?: string;
    officialPortalUrl?: string;
    dikshaSearchUrl?: string;
    providerName?: string;
    duration: string;
    learningObjectives: string[];
    lessonOutline: string[];
    keyTakeaway?: string;
  };
  smartExplanation: {
    blocks: MasterConceptBlock[];
  };
  revisionNotes: {
    summaryPoints: string[];
    formulas: MasterFormulaRow[];
    mindMapConcepts: string[];
    mindMapNodes: MasterMindMapNode[];
  };
  textbookSolutions: MasterTextbookSolution[];
  worksheetsAndModelPaper: {
    worksheetTitle: string;
    questions: MasterMcqQuestion[];
    modelTestTitle: string;
    totalMarks: number;
    testQuestions: {
      qNo?: string;
      question: string;
      marks: number;
      modelAnswer: string;
    }[];
  };
  quiz: {
    questions: MasterMcqQuestion[];
  };
  game: {
    pairs: { term: string; match: string }[];
  };
  teacher: TeacherSchemaData;
}

function getSubjectAnalogyFallback(subject: SubjectName, conceptTitle: string): string {
  const s = subject.toLowerCase();
  if (s.includes('math') || s.includes('algebra') || s.includes('geometry')) {
    return `Think of "${conceptTitle}" when sharing food slices equally, measuring a notebook with a ruler, or budgeting pocket money.`;
  }
  if (
    s.includes('science') ||
    s.includes('physics') ||
    s.includes('chemistry') ||
    s.includes('biology') ||
    s.includes('environment')
  ) {
    return `Notice "${conceptTitle}" in everyday routines—from boiling water in the kitchen to leaves turning toward morning sunlight.`;
  }
  if (s.includes('history') || s.includes('social') || s.includes('political') || s.includes('geography')) {
    return `Relate "${conceptTitle}" to local monuments, town maps, and how school or community rules organize everyday life.`;
  }
  return `Practise "${conceptTitle}" by reading aloud at home, observing real examples around you, and summarizing the core rule in your own words.`;
}

function getSubjectPitfallFallback(subject: SubjectName, conceptTitle: string): string {
  const s = subject.toLowerCase();
  if (s.includes('math') || s.includes('algebra') || s.includes('geometry')) {
    return `Avoid jumping straight to the answer in "${conceptTitle}" without checking units, signs, and intermediate calculation steps.`;
  }
  if (s.includes('science') || s.includes('physics') || s.includes('chemistry') || s.includes('biology')) {
    return `Do not confuse observable symptoms with the underlying scientific principle behind "${conceptTitle}".`;
  }
  return `Avoid skipping textbook keywords or overlooking specific question instructions in "${conceptTitle}".`;
}

function getSubjectPedagogy(subject: SubjectName, classLevel: ClassLevel): string[] {
  const s = subject.toLowerCase();
  const cNum = parseInt(String(classLevel).replace('Class ', ''), 10) || 1;
  if (s.includes('math') || s.includes('algebra') || s.includes('geometry')) {
    return [
      'Concrete–Pictorial–Abstract (CPA) progression using physical counters/fraction strips before symbolic notation',
      cNum <= 5
        ? 'Hands-on activity stations and peer partner verification'
        : 'Guided discovery & multi-method problem solving on the board',
      'Error-analysis discussion using common calculation slips',
    ];
  }
  if (s.includes('science') || s.includes('physics') || s.includes('chemistry') || s.includes('biology')) {
    return [
      '5E Inquiry Model (Engage → Explore → Explain → Elaborate → Evaluate)',
      'Live demonstration / labelled diagram walkthrough before formal definition',
      'Cause-and-effect questioning tied to everyday phenomena',
    ];
  }
  if (s.includes('history') || s.includes('social') || s.includes('geography') || s.includes('political')) {
    return [
      'Narrative storytelling combined with timeline / map anchoring',
      'Primary source & textbook visual interpretation',
      'Compare-and-contrast civic/historical reflection prompts',
    ];
  }
  return [
    'Interactive read-aloud and guided vocabulary scaffolding',
    'Think-Pair-Share oral comprehension followed by structured writing',
    'Contextual grammar/usage reinforcement from textbook passages',
  ];
}

function getSubjectTlms(subject: SubjectName, chapterTitle: string): string[] {
  const s = subject.toLowerCase();
  if (s.includes('math') || s.includes('algebra') || s.includes('geometry')) {
    return [
      'Board-prescribed textbook & chalk/whiteboard markers',
      `Fraction strips / number cards / geometric cutouts tailored for ${chapterTitle}`,
      'Smartboard visual diagram aid & differentiated A4 practice sheets',
    ];
  }
  if (s.includes('science') || s.includes('physics') || s.includes('chemistry') || s.includes('biology')) {
    return [
      'Prescribed textbook & labelled wall chart / smartboard diagram',
      `Safe classroom demonstration kit / specimens related to ${chapterTitle}`,
      'Observation notebook & 25-mark unit assessment blueprint',
    ];
  }
  return [
    'Prescribed textbook & classroom board/projector',
    `Flashcards, key-term strips, and visual anchor chart for ${chapterTitle}`,
    'Audio narration playback & differentiated A4 classroom worksheets',
  ];
}

export function buildMasterChapterSchema(params: {
  chapter?: ChapterStudyMaterial;
  chapterTest?: ChapterPracticeTest | null;
  videoLesson?: EducationalVideoLesson | null;
  modelPapers?: StudyLibraryExamPaper[];
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  medium: InstructionMedium;
  fallbackChapterNumber?: number;
  fallbackChapterTitle?: string;
}): MasterChapterSchema {
  const {
    chapter,
    chapterTest,
    videoLesson,
    modelPapers = [],
    board,
    classLevel,
    subject,
    medium,
    fallbackChapterNumber = 1,
    fallbackChapterTitle = 'Chapter Study Workspace',
  } = params;

  const isMissingData =
    !chapter ||
    chapter.completenessStatus === 'Missing Content' ||
    String(chapter.completenessStatus || '').toUpperCase() === 'CONTENT_REQUIRED' ||
    ((chapter.detailedExplanation?.length ?? 0) === 0 &&
      (chapter.topicWiseExplanations?.length ?? 0) === 0 &&
      (chapter.textbookExerciseSolutions?.length ?? 0) === 0);

  const chapterNumber = chapter?.chapterNumber ?? fallbackChapterNumber;
  const chapterTitle = chapter?.chapterTitle || fallbackChapterTitle;
  const parsedEmbed = parseEmbeddableVideoUrl(videoLesson?.embedUrl || videoLesson?.directVideoUrl);

  // 4 Modular Concept Blocks for Section 2 (Student View)
  const blocks: MasterConceptBlock[] = [];
  if (chapter && !isMissingData) {
    const topics = chapter.topicWiseExplanations || [];
    const explanations = chapter.detailedExplanation || [];
    const keyPoints = chapter.keyPoints || [];
    const examples = chapter.solvedExamples || [];
    const wordUsages = chapter.difficultWordsAndMeanings || [];
    const summaryPointsList = chapter.shortRevisionNotes?.quickRevisionPoints || [];

    const fallbackTitles = [
      `1. Core Introduction & Meaning of ${chapterTitle}`,
      `2. Key Principles & Rules in ${chapterTitle}`,
      `3. Worked Examples & Step-by-Step Application`,
      `4. Real-World Connections & Exam Mastery`,
    ];

    for (let i = 0; i < 4; i++) {
      const topic = topics[i];
      const expText = explanations[i];
      const kp = keyPoints[i];
      const sumPt = summaryPointsList[i];
      const ex = examples[i] || examples[0];
      const word = wordUsages[i];

      const blockTitle =
        topic?.topicTitle ||
        (kp
          ? `${i + 1}. ${kp.split(/[:.—–-]/)[0].trim().slice(0, 60)}`
          : fallbackTitles[i]);

      const blockContent =
        topic?.explanation ||
        expText ||
        kp ||
        sumPt ||
        chapter.chapterSummary ||
        chapter.overview;

      blocks.push({
        title: blockTitle,
        content: blockContent,
        proTip:
          topic?.keyTakeaway ||
          kp ||
          summaryPointsList[i] ||
          `Highlight the exact textbook terms in "${blockTitle}" during revision.`,
        commonPitfall: getSubjectPitfallFallback(subject, blockTitle),
        realLifeAnalogy: ex
          ? `Worked Example: ${ex.prompt} → ${ex.solution.split('\n')[0]}`
          : word
          ? `Key Usage ("${word.word}"): ${word.usageExample}`
          : getSubjectAnalogyFallback(subject, blockTitle),
      });
    }
  }

  // Section 3: Revision Notes, Formula Table & Interactive Mind Map
  const summaryPoints = chapter
    ? Array.from(
        new Set([
          ...(chapter.shortRevisionNotes?.quickRevisionPoints || []),
          ...(chapter.keyPoints || []),
        ])
      ).slice(0, 8)
    : [];

  const formulas: MasterFormulaRow[] = chapter
    ? [
        ...(chapter.formulasAndRules || []).map((rule, idx) => {
          const splitIdx = rule.indexOf(':');
          if (splitIdx > 0 && splitIdx < 48) {
            return {
              name: rule.slice(0, splitIdx).trim(),
              formula: rule.slice(splitIdx + 1).trim(),
              description: `Core rule ${idx + 1} for ${chapterTitle}.`,
            };
          }
          return {
            name: `Key Principle ${idx + 1}`,
            formula: rule,
            description: `Essential exam formula / rule from ${chapterTitle}.`,
          };
        }),
        ...(chapter.keyDefinitions || []).slice(0, 4).map((def) => ({
          name: def.term,
          formula: def.term,
          description: def.meaning,
        })),
      ]
    : [];

  const mindMapNodes: MasterMindMapNode[] = [];
  if (chapter) {
    (chapter.topicWiseExplanations || []).slice(0, 3).forEach((t, idx) => {
      mindMapNodes.push({
        id: `topic-${idx}`,
        label: t.topicTitle,
        detail: `${t.explanation} Key takeaway: ${t.keyTakeaway}`,
        category: 'Core Concept',
      });
    });
    (chapter.keyDefinitions || []).slice(0, 3).forEach((d, idx) => {
      mindMapNodes.push({
        id: `def-${idx}`,
        label: d.term,
        detail: d.meaning,
        category: 'Key Term',
      });
    });
    if (mindMapNodes.length < 4) {
      (chapter.keyPoints || []).slice(0, 6 - mindMapNodes.length).forEach((pt, idx) => {
        mindMapNodes.push({
          id: `kp-${idx}`,
          label: pt.split(/[:.—–-]/)[0].trim().slice(0, 42) || `Key Point ${idx + 1}`,
          detail: pt,
          category: 'Revision Point',
        });
      });
    }
  }

  // Section 4: Complete Textbook Exercise Solutions
  const textbookSolutions: MasterTextbookSolution[] = chapter
    ? chapter.textbookExerciseSolutions && chapter.textbookExerciseSolutions.length > 0
      ? chapter.textbookExerciseSolutions.map((sol) => ({
          qNo: sol.qNo,
          typeLabel: sol.typeLabel,
          marks: sol.marks,
          question: sol.question,
          conceptUsed: sol.conceptUsed,
          formulaExplained: sol.formulaExplained,
          solution:
            sol.stepByStepExplanation && sol.stepByStepExplanation !== sol.answer
              ? `${sol.answer}\n\n${sol.stepByStepExplanation}`
              : sol.answer || sol.stepByStepExplanation,
        }))
      : (chapter.qaBank || []).map((qa, idx) => ({
          qNo: `Q${idx + 1}`,
          typeLabel: qa.formatLabel,
          marks: qa.marks,
          question: qa.question,
          solution: qa.answer,
        }))
    : [];

  // Section 5 & 6: Practice Worksheet, 20-Mark Unit Test & 10-Question MCQ Quiz
  const testMcqs: MasterMcqQuestion[] = (chapterTest?.questions || []).map((q) => ({
    q: q.question,
    options: [...q.options],
    answer: q.correctIndex,
    explanation: q.explanation,
    difficulty: q.difficulty,
  }));

  const worksheetMcqs = testMcqs.slice(0, 5);
  const firstModelPaper = modelPapers[0];

  // Ensure a crisp 20-mark unit test for Student Section 5
  const rawModelQs = firstModelPaper
    ? firstModelPaper.sections.flatMap((sec) => sec.questions).slice(0, 6)
    : [];
  const unitTestQuestions: { qNo: string; question: string; marks: number; modelAnswer: string }[] = [];
  if (textbookSolutions.length > 0 || rawModelQs.length > 0) {
    const qaSource = chapter?.qaBank || [];
    const pool = [
      ...textbookSolutions.map((s) => ({
        question: s.question,
        modelAnswer: s.solution,
      })),
      ...qaSource.map((q) => ({
        question: q.question,
        modelAnswer: q.answer,
      })),
      ...rawModelQs.map((m) => ({
        question: m.question,
        modelAnswer: m.modelAnswer,
      })),
    ];
    const markPattern = [2, 2, 3, 3, 5, 5]; // Sum = 20 marks
    for (let i = 0; i < markPattern.length; i++) {
      const picked = pool[i % Math.max(1, pool.length)];
      if (picked) {
        unitTestQuestions.push({
          qNo: `Q${i + 1}`,
          question: picked.question,
          marks: markPattern[i],
          modelAnswer: picked.modelAnswer,
        });
      }
    }
  }

  // Section 7: Concept Matching Game pairs
  const rawPairs: { term: string; match: string }[] = [];
  if (chapter) {
    (chapter.keyDefinitions || []).forEach((d) => {
      if (d.term && d.meaning) {
        rawPairs.push({ term: d.term, match: d.meaning });
      }
    });
    if (rawPairs.length < 4) {
      (chapter.difficultWordsAndMeanings || []).forEach((w) => {
        if (w.word && w.meaning && !rawPairs.some((p) => p.term === w.word)) {
          rawPairs.push({ term: w.word, match: w.meaning });
        }
      });
    }
  }

  // ============================================================================
  // PART B: SYNCHRONIZED TEACHER PORTAL DATA (8 SECTIONS)
  // ============================================================================
  const blockTitles = blocks.map((b) => b.title);
  const slos = [
    `Recall and define the foundational vocabulary and concepts of "${chapterTitle}".`,
    `Explain the core principles of ${chapterTitle} using real-life examples and classroom visuals.`,
    `Solve ${board} ${classLevel} ${subject} textbook exercises accurately with step-by-step reasoning.`,
    `Apply chapter concepts to unseen application problems and collaborative classroom discussions.`,
  ];

  const dailySchedule: TeacherPeriodPlanItem[] = [
    {
      periodLabel: 'Period 1 (Day 1)',
      dayLabel: 'Day 1',
      duration: '35 mins',
      focusTopic: blockTitles[0] || `Introduction to ${chapterTitle}`,
      teacherAction:
        'Activate prior knowledge with a 5-minute warm-up question, introduce chapter objectives, and map core terms on the board.',
      studentActivity:
        'Observe concrete examples, note 3–4 key definitions, and participate in oral warm-up checks.',
    },
    {
      periodLabel: 'Period 2 (Day 2)',
      dayLabel: 'Day 2',
      duration: '35 mins',
      focusTopic: blockTitles[1] || `Core Rules & Concepts of ${chapterTitle}`,
      teacherAction:
        'Demonstrate key rules/formulas using visual diagrams and model 2 worked examples step-by-step.',
      studentActivity:
        'Follow guided notebook problems in pairs and explain reasoning aloud to a desk partner.',
    },
    {
      periodLabel: 'Period 3 (Day 3)',
      dayLabel: 'Day 3',
      duration: '35 mins',
      focusTopic: blockTitles[2] || 'Textbook Exercise Walkthrough',
      teacherAction:
        'Facilitate textbook exercise solving while addressing common misconceptions and checking steps.',
      studentActivity:
        'Complete differentiated worksheet tasks (Foundation or Advanced tier) independently.',
    },
    {
      periodLabel: 'Period 4 (Day 4–5)',
      dayLabel: 'Day 4–5',
      duration: '35 mins',
      focusTopic: blockTitles[3] || 'Revision, Assessment & Remediation',
      teacherAction:
        'Administer the 5-minute diagnostic check, review difficult items, and assign the 25-mark unit test.',
      studentActivity:
        'Complete exit ticket, self-assess via concept matching game, and clear doubts.',
    },
  ];

  // Differentiated Worksheets (Teacher Section 3)
  const foundationTasks = (
    textbookSolutions.length > 0
      ? textbookSolutions.slice(0, 4)
      : summaryPoints.slice(0, 4).map((pt, i) => ({
          qNo: `F${i + 1}`,
          question: `State and explain in simple words: ${pt}`,
          solution: pt,
        }))
  ).map((item, idx) => ({
    qNo: `F${idx + 1}`,
    prompt: item.question,
    hint: blocks[idx % Math.max(1, blocks.length)]?.proTip || 'Refer to the Key Definitions box first.',
    answer: item.solution,
  }));

  const advancedTasks = (
    chapter?.qaBank && chapter.qaBank.length > 0
      ? chapter.qaBank.slice(0, 4).map((qa, idx) => ({
          qNo: `A${idx + 1}`,
          prompt: qa.question,
          hint: qa.examTip || 'Justify every step using textbook terminology and reasoning.',
          answer: qa.answer,
        }))
      : (chapter?.solvedExamples || []).slice(0, 4).map((ex, idx) => ({
          qNo: `A${idx + 1}`,
          prompt: ex.prompt,
          hint: 'Show all intermediate steps and state the rule applied.',
          answer: ex.solution,
        }))
  );

  // 25-Mark Chapter Test Blueprint (Teacher Section 5)
  // Knowledge: 6M (3x1M + 1x3M? Let's make a crystal-clear 25-mark distribution!)
  // Sec A: 5 x 1M = 5M (Knowledge: 3, Understanding: 2)
  // Sec B: 4 x 2M = 8M (Knowledge: 1x2M=2, Understanding: 2x2M=4, Application: 1x2M=2)
  // Sec C: 4 x 3M = 12M (Understanding: 1x3M=3, Application: 2x3M=6, Skill: 1x3M=3)
  // Totals: Knowledge = 5M (20%), Understanding = 9M (36%), Application = 8M (32%), Skill = 3M (12%) => 25M (100%)
  const blueprintRows: TeacherBlueprintRow[] = [
    { objective: 'Knowledge', questionTypes: '3 × 1M MCQ/VSA + 1 × 2M Short', questionCount: 4, marks: 5, percentage: 20 },
    { objective: 'Understanding', questionTypes: '2 × 1M VSA + 2 × 2M Short + 1 × 3M', questionCount: 5, marks: 9, percentage: 36 },
    { objective: 'Application', questionTypes: '1 × 2M Short + 2 × 3M Long/Solve', questionCount: 3, marks: 8, percentage: 32 },
    { objective: 'Skill', questionTypes: '1 × 3M Diagram / Reasoning', questionCount: 1, marks: 3, percentage: 12 },
  ];

  const blueprintQuestions: TeacherBlueprintQuestion[] = [];
  const mcqsFor25 = testMcqs;
  const solPool = textbookSolutions.length > 0
    ? textbookSolutions
    : summaryPoints.map((pt, idx) => ({
        qNo: `Q${idx + 1}`,
        question: `Explain the concept: ${pt}`,
        solution: pt,
      }));

  // 5 x 1M
  for (let i = 0; i < 5; i++) {
    const mq = mcqsFor25[i];
    const obj: TeacherBlueprintQuestion['objective'] = i < 3 ? 'Knowledge' : 'Understanding';
    blueprintQuestions.push({
      qNo: `Q1.${i + 1}`,
      section: 'Section A: Objective & Very Short Answer (1 Mark Each)',
      objective: obj,
      marks: 1,
      question: mq
        ? `${mq.q} (${mq.options.map((o, oi) => `${String.fromCharCode(65 + oi)}) ${o}`).join('  ')})`
        : `Define key term #${i + 1} from "${chapterTitle}".`,
      markingScheme: '1 Mark for the exact correct option or accurate one-sentence definition.',
      modelAnswer: mq
        ? `${String.fromCharCode(65 + mq.answer)}. ${mq.options[mq.answer]} — ${mq.explanation}`
        : summaryPoints[i] || chapter?.overview || '',
    });
  }
  // 4 x 2M
  for (let i = 0; i < 4; i++) {
    const s = solPool[i % Math.max(1, solPool.length)];
    const obj: TeacherBlueprintQuestion['objective'] =
      i === 0 ? 'Knowledge' : i < 3 ? 'Understanding' : 'Application';
    blueprintQuestions.push({
      qNo: `Q2.${i + 1}`,
      section: 'Section B: Short Answer Questions (2 Marks Each)',
      objective: obj,
      marks: 2,
      question: s?.question || `Answer briefly about ${chapterTitle} (Part ${i + 1}).`,
      markingScheme: '1 Mark for stating the core rule/concept + 1 Mark for correct explanation/value.',
      modelAnswer: s?.solution || chapter?.overview || '',
    });
  }
  // 4 x 3M
  for (let i = 0; i < 4; i++) {
    const s = solPool[(i + 2) % Math.max(1, solPool.length)];
    const obj: TeacherBlueprintQuestion['objective'] =
      i === 0 ? 'Understanding' : i < 3 ? 'Application' : 'Skill';
    blueprintQuestions.push({
      qNo: `Q3.${i + 1}`,
      section: 'Section C: Application, Reasoning & Skill (3 Marks Each)',
      objective: obj,
      marks: 3,
      question:
        i === 3 && chapter?.diagramsAndVisuals?.[0]
          ? `Draw/interpret the concept "${chapter.diagramsAndVisuals[0].title}" and label any 3 key parts (${chapter.diagramsAndVisuals[0].labels.slice(0, 3).join(', ')}).`
          : s?.question || `Solve and explain step-by-step from ${chapterTitle}.`,
      markingScheme:
        '1 Mark for identifying concept/diagram + 1 Mark for intermediate steps/labels + 1 Mark for accurate final conclusion.',
      modelAnswer:
        i === 3 && chapter?.diagramsAndVisuals?.[0]
          ? `${chapter.diagramsAndVisuals[0].description} Key labels: ${chapter.diagramsAndVisuals[0].labels.join(', ')}.`
          : s?.solution || chapter?.overview || '',
    });
  }

  const printableExamPaper: StudyLibraryExamPaper = {
    id: `TEACHER-25M-${board}-${classLevel}-${subject}-CH${chapterNumber}`,
    paperType: 'model_paper',
    board,
    classLevel,
    subject,
    title: `Ch ${chapterNumber}: ${chapterTitle} — 25-Mark Unit Assessment`,
    yearOrTerm: 'Teacher Unit Test (25 Marks)',
    boardPatternLabel: `${board} ${classLevel} Blueprint`,
    durationLabel: '45 Minutes',
    totalMarks: 25,
    officialPortalUrl: videoLesson?.officialVideoPortalUrl || 'https://ncert.nic.in',
    officialPortalName: `${board} Assessment Standard`,
    generalInstructions: [
      'All 13 questions across Sections A, B, and C are compulsory.',
      'Section A carries 1 mark each (5 marks), Section B carries 2 marks each (8 marks), and Section C carries 3 marks each (12 marks).',
      'Show all steps, formulas, units, and neat labels where applicable.',
    ],
    sections: [
      {
        sectionTitle: 'Section A: Objective & Very Short Answer',
        sectionInstructions: 'Choose the correct option or answer in one sentence (1 Mark each).',
        totalSectionMarks: 5,
        questions: blueprintQuestions.slice(0, 5).map((q) => ({
          qNo: q.qNo,
          question: q.question,
          marks: q.marks,
          modelAnswer: `${q.modelAnswer}\n[Marking Scheme: ${q.markingScheme}]`,
        })),
      },
      {
        sectionTitle: 'Section B: Short Answer Questions',
        sectionInstructions: 'Answer in 2–3 sentences or show brief working (2 Marks each).',
        totalSectionMarks: 8,
        questions: blueprintQuestions.slice(5, 9).map((q) => ({
          qNo: q.qNo,
          question: q.question,
          marks: q.marks,
          modelAnswer: `${q.modelAnswer}\n[Marking Scheme: ${q.markingScheme}]`,
        })),
      },
      {
        sectionTitle: 'Section C: Application, Reasoning & Skill',
        sectionInstructions: 'Explain step-by-step or draw/label accurately (3 Marks each).',
        totalSectionMarks: 12,
        questions: blueprintQuestions.slice(9, 13).map((q) => ({
          qNo: q.qNo,
          question: q.question,
          marks: q.marks,
          modelAnswer: `${q.modelAnswer}\n[Marking Scheme: ${q.markingScheme}]`,
        })),
      },
    ],
  };

  return {
    id: chapter?.id || `MASTER-${board}-${classLevel}-${subject}-CH${chapterNumber}`,
    board,
    classLevel,
    medium,
    subject,
    chapterNumber,
    chapterTitle,
    textbookRef: chapter?.textbookRef || `${board} Official ${classLevel} ${subject} Textbook`,
    overview:
      chapter?.overview ||
      `Explore ${chapterTitle} for ${board} ${classLevel} ${subject} (${medium} Medium).`,
    isMissingData,
    videoPrimer: {
      title: videoLesson?.lessonTitle || `${chapterTitle} — Visual & Audio Primer`,
      embedUrl: parsedEmbed.embedUrl || videoLesson?.embedUrl,
      directVideoUrl: parsedEmbed.directVideoUrl || videoLesson?.directVideoUrl,
      officialPortalUrl: videoLesson?.officialVideoPortalUrl,
      dikshaSearchUrl: videoLesson?.dikshaSearchUrl,
      providerName: videoLesson?.providerName || `${board} Official Educational Video`,
      duration: videoLesson?.durationLabel || '12–15 mins',
      learningObjectives: videoLesson?.learningObjectives || slos.slice(0, 3),
      lessonOutline: videoLesson?.lessonOutline || [
        '00:00 – 03:00 | Chapter Introduction & Real-Life Context',
        '03:00 – 08:30 | Core Concepts & Worked Examples',
        '08:30 – 12:00 | Textbook Exercise Walkthrough & Quick Recap',
      ],
      keyTakeaway: videoLesson?.keyTakeaway || chapter?.chapterSummary,
    },
    smartExplanation: {
      blocks,
    },
    revisionNotes: {
      summaryPoints,
      formulas,
      mindMapConcepts: mindMapNodes.map((n) => n.label),
      mindMapNodes,
    },
    textbookSolutions,
    worksheetsAndModelPaper: {
      worksheetTitle: `${chapterTitle} — Practice Worksheet`,
      questions: worksheetMcqs,
      modelTestTitle: firstModelPaper?.title || `${chapterTitle} — 20-Mark Unit Test`,
      totalMarks: 20,
      testQuestions: unitTestQuestions,
    },
    quiz: {
      questions: testMcqs.slice(0, 10),
    },
    game: {
      pairs: rawPairs.slice(0, 6),
    },
    teacher: {
      lessonPlan: {
        weeklyOverview: `4-Period synchronized teaching plan for ${board} ${classLevel} ${subject} — Chapter ${chapterNumber}: ${chapterTitle} (${medium} Medium).`,
        totalPeriods: 4,
        slos,
        pedagogicalApproaches: getSubjectPedagogy(subject, classLevel),
        tlms: getSubjectTlms(subject, chapterTitle),
        dailySchedule,
      },
      classroomFlow: {
        lectureSequence: [
          {
            phase: '1. Hook & Prior Knowledge Check',
            minutes: '0–5 min',
            activity: `Pose an everyday question connecting "${chapterTitle}" to students' daily surroundings before opening the textbook.`,
          },
          {
            phase: '2. Concept Modelling & Visual Explanation',
            minutes: '5–18 min',
            activity: `Present ${blocks[0]?.title || chapterTitle} and ${blocks[1]?.title || 'key principles'} on the board with annotated visual steps.`,
          },
          {
            phase: '3. Guided Pair Practice',
            minutes: '18–28 min',
            activity: 'Students attempt 2 scaffolded textbook/worksheet items in pairs while teacher circulates to spot errors.',
          },
          {
            phase: '4. Recap, Misconception Check & Exit Ticket',
            minutes: '28–35 min',
            activity: 'Summarize key rules in the right-hand board column and run a 2-question exit check.',
          },
        ],
        blackboardLayout: {
          leftColumnTitle: 'Key Terms & Rules',
          leftItems:
            formulas.slice(0, 4).map((f) => `${f.name}: ${f.formula}`) ||
            summaryPoints.slice(0, 4),
          centerColumnTitle: `Core Concept & Worked Example (${chapterTitle})`,
          centerItems: [
            blocks[0]?.content.slice(0, 180) || chapter?.overview || chapterTitle,
            chapter?.solvedExamples?.[0]
              ? `Example: ${chapter.solvedExamples[0].prompt} → ${chapter.solvedExamples[0].solution.split('\n')[0]}`
              : `Key Takeaway: ${summaryPoints[0] || chapterTitle}`,
          ],
          rightColumnTitle: 'Classwork & Homework',
          rightItems: [
            `CW: Solve ${textbookSolutions[0]?.qNo || 'Q1'} & ${textbookSolutions[1]?.qNo || 'Q2'} in notebook`,
            `HW: Complete Practice Worksheet + Review Mind Map`,
            `Next Class: Diagnostic Check & Concept Matching`,
          ],
        },
        discussionPrompts: [
          `Where have you seen "${chapterTitle}" in action outside the classroom?`,
          blocks[1]?.proTip
            ? `Why is this rule important: "${blocks[1].proTip}"?`
            : `What happens if we skip a step while solving questions from ${chapterTitle}?`,
          `Explain the difference between two key terms in ${chapterTitle} in one simple sentence.`,
        ],
        misconceptions: blocks.slice(0, 3).map((b, i) => ({
          misconception: b.commonPitfall || getSubjectPitfallFallback(subject, b.title),
          correctionStrategy:
            b.realLifeAnalogy ||
            `Use a concrete counter-example on the board for Concept ${i + 1} (${b.title}) and ask students to verify step-by-step.`,
        })),
      },
      differentiatedWorksheets: {
        foundationTitle: 'Tier 1: Foundation & Remedial Worksheet (Guided Support)',
        foundationTasks,
        advancedTitle: 'Tier 2: Advanced & HOTS Challenge Worksheet',
        advancedTasks,
      },
      multimediaAids: {
        smartboardNotes: [
          `Project the interactive visual diagram below in full-screen classroom mode while narrating the labels.`,
          `Play the curated chapter video segment and pause at 3-minute checkpoints for oral questioning.`,
        ],
        visualGuides: chapter?.diagramsAndVisuals || [],
      },
      examBlueprint25: {
        totalMarks: 25,
        durationMinutes: 45,
        blueprintRows,
        questions: blueprintQuestions,
        printableExamPaper,
      },
      masterKeyAndRubric: {
        rubricCriteria: [
          {
            criterion: 'Conceptual Accuracy & Terminology',
            exemplary: 'Uses exact textbook terms, units, and rules consistently without prompting.',
            proficient: 'Applies core concepts accurately with minor phrasing gaps.',
            developing: 'Recalls isolated facts but confuses related principles; needs guided cues.',
          },
          {
            criterion: 'Step-by-Step Reasoning / Working',
            exemplary: 'Shows every logical step clearly from given data/context to verified conclusion.',
            proficient: 'Shows main solution steps with one skipped intermediate step.',
            developing: 'Writes final answer without clear reasoning or misses key steps.',
          },
          {
            criterion: 'Application & Visual Representation',
            exemplary: 'Transfers concepts to unfamiliar problems and labels diagrams/examples neatly.',
            proficient: 'Solves familiar textbook variations and sketches basic diagrams.',
            developing: 'Struggles with word problems or diagram labelling; benefits from scaffolded models.',
          },
        ],
      },
      diagnosticAndExitTickets: {
        rapidMcqs: testMcqs.slice(0, 5),
        exitTickets: [
          {
            prompt: `Write ONE key rule or definition from "${chapterTitle}" in your own words.`,
            expectedInsight: summaryPoints[0] || chapter?.overview || chapterTitle,
          },
          {
            prompt: `Solve or explain: ${textbookSolutions[0]?.question || `Give one real-life example of ${chapterTitle}.`}`,
            expectedInsight: textbookSolutions[0]?.solution || blocks[0]?.realLifeAnalogy || chapterTitle,
          },
          {
            prompt: 'Rate your confidence (Ready / Need 5-min revision) and write one question you still have.',
            expectedInsight: 'Helps group students immediately for Tier 1 remedial huddle vs. Tier 2 extension.',
          },
        ],
      },
      remedialSupport: {
        strategies: [
          {
            targetGap: `Difficulty recalling core vocabulary in ${chapterTitle}`,
            intervention:
              'Run a 5-minute pair flashcard drill using the Concept Matching Game terms before assigning written answers.',
            quickPractice: `Ask the learner to verbally match ${rawPairs[0]?.term || 'the first key term'} to a classroom object.`,
          },
          {
            targetGap: 'Skipping intermediate steps or misreading multi-part questions',
            intervention:
              'Provide the Tier 1 Foundation Worksheet with step boxes and highlight action verbs (Define, Solve, Explain).',
            quickPractice: `Walk through ${textbookSolutions[0]?.qNo || 'Q1'} together using the 3-step board template.`,
          },
          {
            targetGap: 'Low accuracy on application / reasoning questions',
            intervention:
              'Pair visual diagrams from Section 4 with concrete analogies and re-test using 2 rapid diagnostic MCQs.',
            quickPractice: 'Use the SnapSolve Doubt Guidance tool below to break the question into 2 smaller sub-questions.',
          },
        ],
      },
    },
  };
}
