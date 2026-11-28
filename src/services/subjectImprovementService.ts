import type { ChapterStudyMaterial, ClassLevel, EducationBoard, SubjectName } from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';
import { getSubjectsForClass } from '../data/classCurriculumConfig';
import { getEffectiveSyllabusForConsumer, type EffectiveSyllabusResolution } from './centralSyllabusService';
import { getStudyMaterialForChapter } from '../data/notes/studyMaterialsData';

export type SubjectImprovementDomain =
  | 'english'
  | 'marathi'
  | 'hindi'
  | 'mathematics'
  | 'science'
  | 'social_science'
  | 'other';

export interface SkillDrillQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  stepByStep?: string[];
  skillTag: string;
}

export interface ReadingPassageItem {
  id: string;
  title: string;
  lang: 'en-IN' | 'mr-IN' | 'hi-IN';
  passage: string;
  questions: SkillDrillQuestion[];
  writingPrompt: string;
  writingChecklist: string[];
}

export interface SubjectSkillModule {
  id: string;
  title: string;
  subtitle: string;
  skillFocus: string;
}

export interface ChapterImprovementProgress {
  completedSkills: string[];
  bestPracticeScore: number;
  bestAssessmentScore: number;
  attempts: number;
  lastPracticedAt: string;
}

export type SubjectImprovementProgressMap = Record<string, ChapterImprovementProgress>;

const PROGRESS_STORAGE_KEY = 'msz_subject_improvement_progress_v1';

export function resolveSubjectImprovementDomain(subject: SubjectName): SubjectImprovementDomain {
  const s = subject.toLowerCase();
  if (s.includes('english') || s === 'vocabulary and grammar') return 'english';
  if (s.includes('marathi')) return 'marathi';
  if (s.includes('hindi')) return 'hindi';
  if (s.includes('math') || s.includes('algebra') || s.includes('geometry')) return 'mathematics';
  if (
    s.includes('science') ||
    s === 'physics' ||
    s === 'chemistry' ||
    s === 'biology' ||
    s.includes('environmental')
  ) {
    return 'science';
  }
  if (
    s.includes('social') ||
    s.includes('history') ||
    s.includes('geography') ||
    s.includes('civic') ||
    s.includes('political') ||
    s.includes('economic')
  ) {
    return 'social_science';
  }
  return 'other';
}

export function getSubjectsForBoardAndClass(
  board: EducationBoard,
  classLevel: ClassLevel
): SubjectName[] {
  return [...getSubjectsForClass(classLevel, board)];
}

export interface ResolvedSubjectImprovementContext {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  medium: InstructionMedium;
  domain: SubjectImprovementDomain;
  syllabus: EffectiveSyllabusResolution;
  isVerified: boolean;
}

export function resolveSubjectImprovementContext(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  medium?: InstructionMedium;
}): ResolvedSubjectImprovementContext {
  const medium = params.medium || 'English';
  const syllabus = getEffectiveSyllabusForConsumer({
    board: params.board,
    classLevel: params.classLevel,
    subject: params.subject,
    medium,
    useVerifiedPipelineOverride: true,
  });
  const isVerified = syllabus.mode === 'central_verified' && syllabus.structuredChapters.length > 0;
  return {
    board: params.board,
    classLevel: params.classLevel,
    subject: params.subject,
    medium,
    domain: resolveSubjectImprovementDomain(params.subject),
    syllabus,
    isVerified,
  };
}

export function loadChapterMaterialSafely(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  chapterNumber: number;
  medium?: InstructionMedium;
}): ChapterStudyMaterial | null {
  return getStudyMaterialForChapter(
    params.board,
    params.classLevel,
    params.subject,
    params.chapterNumber,
    params.medium,
    true
  );
}

export function getSkillModulesForDomain(domain: SubjectImprovementDomain): SubjectSkillModule[] {
  switch (domain) {
    case 'english':
      return [
        {
          id: 'eng-phonics-reading',
          title: 'Phonics, Pronunciation & Read-Aloud',
          subtitle: 'Listen to clear English pronunciation and practice fluent reading',
          skillFocus: 'Speaking & Listening',
        },
        {
          id: 'eng-grammar-builder',
          title: 'Grammar Builder (Tenses, Articles & Parts of Speech)',
          subtitle: 'Master nouns, verbs, tenses, prepositions, conjunctions & punctuation',
          skillFocus: 'Grammar Mastery',
        },
        {
          id: 'eng-vocab-comprehension',
          title: 'Synonyms, Antonyms & Reading Comprehension',
          subtitle: 'Read short passages, build vocabulary and answer contextual questions',
          skillFocus: 'Comprehension & Vocab',
        },
        {
          id: 'eng-writing-lab',
          title: 'Paragraph, Essay & Letter Writing Lab',
          subtitle: 'Structured writing frames with self-check rubrics',
          skillFocus: 'Writing Skills',
        },
      ];
    case 'marathi':
      return [
        {
          id: 'mr-akshara-reading',
          title: 'अक्षर ओळख, शुद्धलेखन व वाचन सराव',
          subtitle: 'जोडाक्षरे, अनुस्वार, काना-मात्रा आणि स्पष्ट मराठी उच्चारण (mr-IN)',
          skillFocus: 'वाचन व शुद्धलेखन',
        },
        {
          id: 'mr-vyakaran',
          title: 'व्याकरण व शब्दांच्या जाती',
          subtitle: 'नाम, सर्वनाम, विशेषण, क्रियापद, काळ आणि वाक्यरचना सराव',
          skillFocus: 'मराठी व्याकरण',
        },
        {
          id: 'mr-shabd-mhani',
          title: 'समानार्थी, विरुद्धार्थी, म्हणी आणि वाक्प्रचार',
          subtitle: 'दैनंदिन वापरातील शब्दसंग्रह, म्हणींचे अर्थ आणि योग्य वापर',
          skillFocus: 'शब्दसंग्रह',
        },
        {
          id: 'mr-utara-lekhan',
          title: 'उतारा आकलन, कविता समज व निबंध/पत्रलेखन',
          subtitle: 'अपठित उतारा प्रश्नोत्तरे आणि निबंध व पत्रलेखन आराखडा',
          skillFocus: 'आकलन व लेखन',
        },
      ];
    case 'hindi':
      return [
        {
          id: 'hi-varnamala-reading',
          title: 'वर्णमाला, मात्रा ज्ञान व शुद्ध वाचन',
          subtitle: 'स्वर-व्यंजन, संयुक्त अक्षर, वर्तनी सुधार और स्पष्ट हिन्दी वाचन (hi-IN)',
          skillFocus: 'वाचन व वर्तनी',
        },
        {
          id: 'hi-vyakaran',
          title: 'हिन्दी व्याकरण (संज्ञा, सर्वनाम, क्रिया, विशेषण)',
          subtitle: 'लिंग, वचन, काल, कारक तथा शुद्ध वाक्य निर्माण अभ्यास',
          skillFocus: 'व्याकरण कौशल',
        },
        {
          id: 'hi-shabd-muhavare',
          title: 'पर्यायवाची, विलोम शब्द व मुहावरे',
          subtitle: 'शब्द भंडार विस्तार और वाक्यों में मुहावरों का सटीक प्रयोग',
          skillFocus: 'शब्द संपदा',
        },
        {
          id: 'hi-gadyansh-lekhan',
          title: 'अपठित गद्यांश, निबंध व पत्र लेखन अभ्यास',
          subtitle: 'पठन समझ प्रश्नोत्तर तथा औपचारिक/अनौपचारिक पत्र संरचना',
          skillFocus: 'लेखन व बोध',
        },
      ];
    case 'mathematics':
      return [
        {
          id: 'math-number-sense',
          title: 'Number Line, Place Value & Tables Lab (1–20)',
          subtitle: 'Interactive visual number line, expanded place value & multiplication explorer',
          skillFocus: 'Number Foundations',
        },
        {
          id: 'math-fractions-ratio',
          title: 'Fraction Bar, Percentage & Ratio Visualizer',
          subtitle: 'See equal parts, simplify fractions and compare percentages visually',
          skillFocus: 'Visual Arithmetic',
        },
        {
          id: 'math-geometry-solver',
          title: 'Geometry Shapes & Step-by-Step Formula Solver',
          subtitle: 'Explore area, perimeter, angles & always see full step-by-step working',
          skillFocus: 'Method & Reasoning',
        },
        {
          id: 'math-mental-drill',
          title: 'Mental Maths Speed & Word Problem Drill',
          subtitle: 'Graded arithmetic accuracy practice with step-by-step explanations',
          skillFocus: 'Calculation Speed',
        },
      ];
    case 'science':
      return [
        {
          id: 'sci-visual-diagrams',
          title: 'Interactive Labelled Diagrams & Concept Explorer',
          subtitle: 'Tap hotspots on Plant Cell, Human Body, Water Cycle & Electric Circuit SVGs',
          skillFocus: 'Visual Understanding',
        },
        {
          id: 'sci-experiments',
          title: 'Practical Observation & Experiment Cards',
          subtitle: 'Aim, apparatus, observation steps & real-world scientific takeaway',
          skillFocus: 'Scientific Inquiry',
        },
        {
          id: 'sci-concepts',
          title: 'Matter, Force, Energy, Plants & Environment Check',
          subtitle: 'Conceptual questions addressing everyday science misconceptions',
          skillFocus: 'Concept Application',
        },
      ];
    case 'social_science':
      return [
        {
          id: 'soc-timeline',
          title: 'Historical Chronology & Cause-Effect Explorer',
          subtitle: 'Interactive timeline cards connecting eras, rulers, reforms & movements',
          skillFocus: 'Historical Thinking',
        },
        {
          id: 'soc-map-pins',
          title: 'India & Maharashtra Map Pin Identifier',
          subtitle: 'Locate key physical regions, rivers, forts, capitals & resources',
          skillFocus: 'Map & Spatial Skills',
        },
        {
          id: 'soc-civics-econ',
          title: 'Constitution, Civics & Economic Fundamentals',
          subtitle: 'Local self-government, fundamental rights, budgets & resource concepts',
          skillFocus: 'Civic Awareness',
        },
      ];
    default:
      return [
        {
          id: 'oth-concepts',
          title: 'Core Concepts & Practical Application',
          subtitle: 'Structured skill practice aligned to the selected subject',
          skillFocus: 'Applied Skills',
        },
      ];
  }
}

export function getReadingAndWritingLabs(domain: SubjectImprovementDomain): ReadingPassageItem[] {
  if (domain === 'marathi') {
    return [
      {
        id: 'mr-read-1',
        title: 'निसर्ग आणि जलसंवर्धन (वाचन व उतारा आकलन)',
        lang: 'mr-IN',
        passage:
          'पाणी हेच जीवन आहे. पावसाळ्यात पडणारे पावसाचे पाणी आपण अडवले व जमिनीत जिरवले तर उन्हाळ्यात पाण्याची टंचाई जाणवत नाही. झाडे लावल्यामुळे जमिनीची धूप थांबते आणि भूजल पातळी वाढते. प्रत्येक विद्यार्थ्याने पाण्याचा प्रत्येक थेंब जपून वापरला पाहिजे.',
        questions: [
          {
            id: 'mr-rq-1',
            prompt: 'उन्हाळ्यात पाण्याची टंचाई टाळण्यासाठी कोणता उपाय उताऱ्यात सांगितला आहे?',
            options: [
              'पावसाचे पाणी अडवून जमिनीत जिरवणे',
              'नळ सतत चालू ठेवणे',
              'झाडे तोडणे',
              'पाण्याचा अपव्यय करणे',
            ],
            correctIndex: 0,
            explanation: 'पावसाचे पाणी अडवून जमिनीत जिरवल्यास भूजल वाढते व टंचाई टळते.',
            skillTag: 'उतारा आकलन',
          },
          {
            id: 'mr-rq-2',
            prompt: '“टंचाई” या शब्दाचा विरुद्धार्थी शब्द ओळखा.',
            options: ['कमतरता', 'विपुलता / मुबलकता', 'अभाव', 'दुष्काळ'],
            correctIndex: 1,
            explanation: 'टंचाई (कमतरता) × विपुलता किंवा मुबलकता.',
            skillTag: 'शब्दसंग्रह',
          },
        ],
        writingPrompt: 'निबंध / परिच्छेद लेखन: "माझी शाळा व स्वच्छ परिसर" या विषयावर ६ ते ८ शुद्ध वाक्यांत निबंध लिहा.',
        writingChecklist: [
          'सुरुवातीस आकर्षक प्रस्तावना लिहिली आहे का?',
          'अनुस्वार, वेलांटी व काना-मात्रा शुद्ध आहेत का?',
          'निबंधाचा शेवट सकारात्मक संदेशाने केला आहे का?',
        ],
      },
    ];
  }
  if (domain === 'hindi') {
    return [
      {
        id: 'hi-read-1',
        title: 'सच्ची मित्रता और सहयोग (अपठित गद्यांश)',
        lang: 'hi-IN',
        passage:
          'जीवन में सच्चा मित्र वही होता है जो कठिन समय में हमारा साथ दे और सही मार्ग दिखाए। पुस्तकों को भी मनुष्य का सबसे अच्छा मित्र कहा गया है, क्योंकि अच्छी पुस्तकें हमें ज्ञान, धैर्य और आत्मविश्वास सिखाती हैं। नियमित स्वाध्याय से हमारी सोच स्पष्ट और भाषा मधुर बनती है।',
        questions: [
          {
            id: 'hi-rq-1',
            prompt: 'गद्यांश के अनुसार मनुष्य का सबसे अच्छा मित्र किसे कहा गया है?',
            options: ['केवल धन को', 'अच्छी पुस्तकों को', 'आलस्य को', 'क्रोध को'],
            correctIndex: 1,
            explanation: 'अच्छी पुस्तकें हमें ज्ञान, धैर्य और आत्मविश्वास सिखाती हैं।',
            skillTag: 'अपठित गद्यांश',
          },
          {
            id: 'hi-rq-2',
            prompt: '“आत्मविश्वास” में प्रयुक्त उपसर्ग या प्रथम पद पहचानिए।',
            options: ['विश्वास', 'आत्म', 'स', 'आ'],
            correctIndex: 1,
            explanation: 'आत्म + विश्वास = आत्मविश्वास (स्वयं पर विश्वास)।',
            skillTag: 'शब्द निर्माण',
          },
        ],
        writingPrompt: 'पत्र लेखन अभ्यास: अपने प्रधानाचार्य को विद्यालय में विज्ञान प्रदर्शनी आयोजित करने के लिए प्रार्थना पत्र लिखिए।',
        writingChecklist: [
          'सेवा में, दिनांक और स्पष्ट विषय लिखा है?',
          'विनम्र भाषा व शुद्ध वर्तनी का प्रयोग किया है?',
          'समापन में "आपका आज्ञाकारी छात्र / छात्रा" लिखा है?',
        ],
      },
    ];
  }
  return [
    {
      id: 'en-read-1',
      title: 'The Science Behind Everyday Curiosity (Reading Comprehension)',
      lang: 'en-IN',
      passage:
        'Observation is the first step of all discovery. When a learner asks why leaves appear green or how bridges hold heavy loads, simple curiosity turns into scientific reasoning. Writing down small daily observations sharpens both vocabulary and clear thinking.',
      questions: [
        {
          id: 'en-rq-1',
          prompt: 'According to the passage, what is the first step of all discovery?',
          options: ['Memorising long lists', 'Observation', 'Ignoring questions', 'Guessing blindly'],
          correctIndex: 1,
          explanation: 'The passage directly states that observation is the first step of all discovery.',
          skillTag: 'Reading Comprehension',
        },
        {
          id: 'en-rq-2',
          prompt: 'Choose the best synonym for "sharpens" as used in the passage:',
          options: ['Blunts', 'Improves', 'Hides', 'Forgets'],
          correctIndex: 1,
          explanation: 'Here "sharpens" means strengthens or improves clarity of thinking.',
          skillTag: 'Vocabulary',
        },
      ],
      writingPrompt:
        'Writing Task: Write a short 6-sentence paragraph on "One Skill I Practised This Week" using an opening topic sentence, two supporting examples, and a concluding line.',
      writingChecklist: [
        'Does your first sentence introduce the main idea clearly?',
        'Did you check capital letters, articles (a/an/the), and full stops?',
        'Did you maintain consistent past or present tense throughout?',
      ],
    },
  ];
}

export function buildPracticeQuestionsForChapter(params: {
  domain: SubjectImprovementDomain;
  subject: SubjectName;
  classLevel: ClassLevel;
  chapterTitle: string;
  chapterMaterial: ChapterStudyMaterial | null;
}): SkillDrillQuestion[] {
  const { domain, classLevel, chapterTitle, chapterMaterial } = params;
  const classNum = parseInt(String(classLevel).replace('Class ', ''), 10) || 5;
  const baseQuestions: SkillDrillQuestion[] = [];

  // Pull real chapter definitions & Q&A items into interactive 4-option checks when available
  const defs = (chapterMaterial?.keyDefinitions || []).filter(
    (d) => d.term.trim() && d.meaning.trim()
  );
  if (defs.length >= 2) {
    defs.slice(0, 3).forEach((d, idx) => {
      const distractors = defs
        .filter((_, j) => j !== idx)
        .slice(0, 3)
        .map((other) => other.term);
      const rawOptions = [d.term, ...distractors];
      while (rawOptions.length < 4) {
        rawOptions.push(`Core Idea ${rawOptions.length + 1}`);
      }
      const shift = idx % rawOptions.length;
      const rotated = [...rawOptions.slice(shift), ...rawOptions.slice(0, shift)];
      const correctIdx = rotated.indexOf(d.term);
      baseQuestions.push({
        id: `ch-def-${idx}`,
        prompt: `Identify the correct concept from "${chapterTitle}": ${d.meaning}`,
        options: rotated,
        correctIndex: correctIdx >= 0 ? correctIdx : 0,
        explanation: `${d.term}: ${d.meaning}`,
        skillTag: chapterTitle,
      });
    });
  } else if (chapterMaterial?.qaBank && chapterMaterial.qaBank.length >= 2) {
    const qaList = chapterMaterial.qaBank.filter((q) => q.question.trim() && q.answer.trim());
    qaList.slice(0, 3).forEach((q, idx) => {
      const shortAns = q.answer.length > 90 ? `${q.answer.slice(0, 87)}...` : q.answer;
      const distractors = qaList
        .filter((_, j) => j !== idx)
        .slice(0, 3)
        .map((other) =>
          other.answer.length > 90 ? `${other.answer.slice(0, 87)}...` : other.answer
        );
      const rawOptions = [shortAns, ...distractors];
      while (rawOptions.length < 4) {
        rawOptions.push(`Review textbook section ${rawOptions.length + 1}`);
      }
      const shift = idx % rawOptions.length;
      const rotated = [...rawOptions.slice(shift), ...rawOptions.slice(0, shift)];
      const correctIdx = rotated.indexOf(shortAns);
      baseQuestions.push({
        id: `ch-qa-${idx}`,
        prompt: q.question,
        options: rotated,
        correctIndex: correctIdx >= 0 ? correctIdx : 0,
        explanation: q.examTip || `Verified answer: ${q.answer}`,
        skillTag: chapterTitle,
      });
    });
  }

  // Domain-specific foundational skill boosters (always calibrated to subject)
  if (domain === 'english') {
    baseQuestions.push(
      {
        id: 'eng-sk-1',
        prompt: 'Choose the sentence with the correct article usage:',
        options: [
          'She carried an umbrella because it was raining.',
          'She carried a umbrella because it was raining.',
          'She carried an university bag to school.',
          'She carried the honesty is best.',
        ],
        correctIndex: 0,
        explanation: '"Umbrella" starts with a vowel sound (/ʌ/), so it takes "an". "University" starts with a /j/ consonant sound, so it takes "a".',
        skillTag: 'Articles',
      },
      {
        id: 'eng-sk-2',
        prompt: 'Identify the correct tense in: "The students have completed their science model."',
        options: ['Simple Past', 'Present Perfect', 'Future Continuous', 'Simple Present'],
        correctIndex: 1,
        explanation: '"have + past participle (completed)" forms the Present Perfect tense.',
        skillTag: 'Tenses',
      },
      {
        id: 'eng-sk-3',
        prompt: 'Pick the correct antonym for "generous":',
        options: ['Kind', 'Selfish', 'Helpful', 'Bright'],
        correctIndex: 1,
        explanation: 'Generous means willing to give and share; its opposite is selfish.',
        skillTag: 'Vocabulary',
      }
    );
  } else if (domain === 'marathi') {
    baseQuestions.push(
      {
        id: 'mr-sk-1',
        prompt: 'खालीलपैकी शुद्ध शब्द कोणता आहे ते ओळखा:',
        options: ['आशिर्वाद', 'आशीर्वाद', 'अशिर्वाद', 'आशीरवाद'],
        correctIndex: 1,
        explanation: '“आशीर्वाद” हा शुद्धलेखनानुसार अचूक शब्द आहे (दुसरी वेलांटी व "वा" वर रफार).',
        skillTag: 'शुद्धलेखन',
      },
      {
        id: 'mr-sk-2',
        prompt: '“अति तेथे माती” या म्हणीचा योग्य अर्थ कोणता?',
        options: [
          'कोणत्याही गोष्टीचा अतिरेक नुकसानकारक असतो',
          'शेतात भरपूर माती असते',
          'नेहमी अभ्यास करत राहावे',
          'पाऊस पडल्यावर चिखल होतो',
        ],
        correctIndex: 0,
        explanation: 'अति तेथे माती म्हणजे कोणत्याही गोष्टीचा अतिरेक केल्यास वाईट परिणाम होतो.',
        skillTag: 'म्हणी',
      },
      {
        id: 'mr-sk-3',
        prompt: '“रमेश रोज सकाळी व्यायाम करतो.” या वाक्यातील “करतो” हा शब्द कोणत्या प्रकारचा आहे?',
        options: ['नाम', 'सर्वनाम', 'क्रियापद', 'विशेषण'],
        correctIndex: 2,
        explanation: 'वाक्याचा अर्थ पूर्ण करणारा व कृती दाखवणारा शब्द म्हणजे क्रियापद ("करतो").',
        skillTag: 'व्याकरण',
      }
    );
  } else if (domain === 'hindi') {
    baseQuestions.push(
      {
        id: 'hi-sk-1',
        prompt: 'निम्नलिखित में से शुद्ध वर्तनी वाला शब्द चुनिए:',
        options: ['कवियित्री', 'कवयित्री', 'कवियत्री', 'कविइत्री'],
        correctIndex: 1,
        explanation: 'मानक हिन्दी वर्तनी के अनुसार सही शब्द "कवयित्री" है।',
        skillTag: 'वर्तनी सुधार',
      },
      {
        id: 'hi-sk-2',
        prompt: '“नौ दो ग्यारह होना” मुहावरे का सही अर्थ क्या है?',
        options: ['गिनती सीखना', 'भाग जाना', 'मदद करना', 'जीत जाना'],
        correctIndex: 1,
        explanation: '"नौ दो ग्यारह होना" का अर्थ है तुरंत भाग जाना या गायब हो जाना।',
        skillTag: 'मुहावरे',
      },
      {
        id: 'hi-sk-3',
        prompt: '“मीठा आम” वाक्यांश में “मीठा” शब्द क्या है?',
        options: ['संज्ञा', 'सर्वनाम', 'विशेषण', 'क्रिया'],
        correctIndex: 2,
        explanation: '"मीठा" शब्द संज्ञा (आम) की विशेषता बताता है, इसलिए यह विशेषण है।',
        skillTag: 'व्याकरण',
      }
    );
  } else if (domain === 'mathematics') {
    const a = classNum <= 4 ? 14 : 24;
    const b = classNum <= 4 ? 9 : 15;
    baseQuestions.push(
      {
        id: 'math-sk-1',
        prompt: `Evaluate step-by-step: ${a} × ${b} + ${classNum * 5}`,
        options: [
          String(a * b + classNum * 5),
          String(a * (b + classNum * 5)),
          String(a * b + classNum),
          String(a + b + classNum * 5),
        ],
        correctIndex: 0,
        explanation: `Using BODMAS, multiply first (${a} × ${b} = ${a * b}), then add ${classNum * 5}.`,
        stepByStep: [
          `Step 1 (BODMAS - Multiplication before Addition): ${a} × ${b} = ${a * b}`,
          `Step 2 (Addition): ${a * b} + ${classNum * 5} = ${a * b + classNum * 5}`,
          `Final Result: ${a * b + classNum * 5}`,
        ],
        skillTag: 'BODMAS & Operations',
      },
      {
        id: 'math-sk-2',
        prompt: 'What is the perimeter of a rectangle with length 12 cm and breadth 7 cm?',
        options: ['38 cm', '84 cm', '19 cm', '42 cm'],
        correctIndex: 0,
        explanation: 'Perimeter = 2 × (Length + Breadth) = 2 × (12 + 7) = 38 cm.',
        stepByStep: [
          'Formula: Perimeter of rectangle = 2 × (l + b)',
          'Substitute values: 2 × (12 + 7)',
          'Simplify bracket: 2 × 19 = 38 cm',
        ],
        skillTag: 'Geometry & Mensuration',
      },
      {
        id: 'math-sk-3',
        prompt: 'Which fraction is equivalent to 3/4?',
        options: ['6/10', '9/12', '12/15', '4/6'],
        correctIndex: 1,
        explanation: 'Multiply both numerator and denominator of 3/4 by 3 to get 9/12.',
        stepByStep: [
          'Start with 3/4',
          'Multiply numerator & denominator by 3: (3 × 3) / (4 × 3)',
          'Result: 9/12',
        ],
        skillTag: 'Fractions',
      }
    );
  } else if (domain === 'science') {
    baseQuestions.push(
      {
        id: 'sci-sk-1',
        prompt: 'Which plant tissue transports water and dissolved minerals upward from roots to leaves?',
        options: ['Phloem', 'Xylem', 'Stomata', 'Chlorophyll'],
        correctIndex: 1,
        explanation: 'Xylem vessels carry water and minerals upward; phloem distributes prepared food.',
        skillTag: 'Plant Biology',
      },
      {
        id: 'sci-sk-2',
        prompt: 'During the Water Cycle, what is the process where water vapour cools into liquid droplets to form clouds?',
        options: ['Evaporation', 'Condensation', 'Transpiration', 'Filtration'],
        correctIndex: 1,
        explanation: 'Condensation turns rising water vapour into tiny liquid droplets that form clouds.',
        skillTag: 'Earth & Environment',
      },
      {
        id: 'sci-sk-3',
        prompt: 'In a closed electric circuit with a cell and bulb, what happens if the switch is opened?',
        options: [
          'Current flows faster',
          'The circuit breaks and the bulb stops glowing',
          'The bulb becomes brighter',
          'The cell recharges instantly',
        ],
        correctIndex: 1,
        explanation: 'Electric current needs an unbroken closed path; opening a switch breaks the path.',
        skillTag: 'Electricity',
      }
    );
  } else if (domain === 'social_science') {
    baseQuestions.push(
      {
        id: 'soc-sk-1',
        prompt: 'Which body heads local rural self-government at the village level in India’s Panchayati Raj system?',
        options: ['Municipal Corporation', 'Gram Panchayat', 'Lok Sabha', 'High Court'],
        correctIndex: 1,
        explanation: 'Gram Panchayat operates at the village level, Panchayat Samiti at block level, and Zilla Parishad at district level.',
        skillTag: 'Civics',
      },
      {
        id: 'soc-sk-2',
        prompt: 'Which major river originates near Trimbakeshwar in Nashik district of Maharashtra?',
        options: ['Narmada', 'Godavari', 'Kaveri', 'Yamuna'],
        correctIndex: 1,
        explanation: 'The Godavari originates at Trimbakeshwar in Maharashtra and flows eastward to the Bay of Bengal.',
        skillTag: 'Geography',
      }
    );
  }

  return baseQuestions.slice(0, 6);
}

export function loadSubjectImprovementProgress(): SubjectImprovementProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as SubjectImprovementProgressMap) : {};
  } catch {
    return {};
  }
}

export function buildProgressKey(
  board: EducationBoard,
  classLevel: ClassLevel,
  subject: SubjectName,
  chapterNumber: number
): string {
  return `${board}__${classLevel}__${subject}__ch${chapterNumber}`;
}

export function saveSubjectImprovementProgress(
  key: string,
  updater: (prev: ChapterImprovementProgress) => ChapterImprovementProgress
): SubjectImprovementProgressMap {
  const currentMap = loadSubjectImprovementProgress();
  const prevItem: ChapterImprovementProgress = currentMap[key] || {
    completedSkills: [],
    bestPracticeScore: 0,
    bestAssessmentScore: 0,
    attempts: 0,
    lastPracticedAt: new Date().toISOString(),
  };
  const nextItem: ChapterImprovementProgress = {
    ...updater(prevItem),
    lastPracticedAt: new Date().toISOString(),
  };
  const updated = {
    ...currentMap,
    [key]: nextItem,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage quota errors
    }
  }
  return updated;
}
