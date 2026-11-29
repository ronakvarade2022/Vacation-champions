export type AcademyLanguage = 'English' | 'Marathi' | 'Hindi';

export type AcademySectionKey =
  | 'introduction'
  | 'explanation'
  | 'topic-0'
  | 'topic-1'
  | 'topic-2'
  | 'examples'
  | 'summary'
  | 'revision'
  | 'practice';

export interface AcademyNarrationSegment {
  id: string;
  sectionKey: AcademySectionKey;
  sectionLabel: string;
  text: string;
}

export interface AcademyTopicBlock {
  topicTitle: string;
  explanation: string;
  example: string;
}

export interface AcademyExampleDemo {
  title: string;
  scenario: string;
  howItWorks: string;
}

export interface AcademyGlossaryTerm {
  term: string;
  meaning: string;
}

export interface AcademyLocalizedContent {
  title: string;
  subtitle: string;
  introduction: string;
  simpleExplanation: string;
  topics: [AcademyTopicBlock, AcademyTopicBlock, AcademyTopicBlock];
  examplesAndDemonstrations: [AcademyExampleDemo, AcademyExampleDemo];
  keyPoints: [string, string, string, string];
  summary: string;
  revision: {
    quickRecap: string;
    glossary: AcademyGlossaryTerm[];
    memoryTip: string;
  };
  practiceActivity: {
    title: string;
    steps: string[];
    reflectionQuestion: string;
  };
  visualCaption: string;
  visualAccessibilityDescription: string;
}

export interface AcademyVisualStep {
  label: string;
  detail: string;
}

export interface AcademyLessonRichData {
  lessonId: string;
  classBand: string;
  diagramTitle: string;
  visualSteps: [AcademyVisualStep, AcademyVisualStep, AcademyVisualStep];
  localized: Record<AcademyLanguage, AcademyLocalizedContent>;
}
