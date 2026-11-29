import {
  AcademyLanguage,
  AcademyLessonRichData,
  AcademyNarrationSegment,
  AcademySectionKey,
} from './aiAcademyTypes';
import { AI_ACADEMY_LESSONS_1_TO_12 } from './aiAcademyModules1To4Data';
import { AI_ACADEMY_LESSONS_13_TO_24 } from './aiAcademyModules5To8Data';

export const AI_ACADEMY_RICH_LESSONS: Record<string, AcademyLessonRichData> = {
  ...AI_ACADEMY_LESSONS_1_TO_12,
  ...AI_ACADEMY_LESSONS_13_TO_24,
};

export interface AcademyUiLabels {
  languageBadge: string;
  introductionHeading: string;
  simpleExplanationHeading: string;
  topicsHeading: string;
  examplePrefix: string;
  listenTopicBtn: string;
  visualHeading: string;
  visualStagesLabel: string;
  visualAccessibilityLabel: string;
  examplesHeading: string;
  scenarioLabel: string;
  howItWorksLabel: string;
  keyPointsHeading: string;
  summaryHeading: string;
  revisionHeading: string;
  quickRecapLabel: string;
  glossaryLabel: string;
  memoryTipLabel: string;
  practiceHeading: string;
  stepsLabel: string;
  reflectionLabel: string;
  quizHeading: string;
  listenSectionBtn: string;
}

const UI_LABELS: Record<AcademyLanguage, AcademyUiLabels> = {
  English: {
    languageBadge: 'English',
    introductionHeading: 'Lesson Introduction',
    simpleExplanationHeading: 'Simple Explanation',
    topicsHeading: 'Topic-Wise Teaching',
    examplePrefix: 'Example:',
    listenTopicBtn: 'Listen to Topic',
    visualHeading: 'HD Educational Visual & Concept Diagram',
    visualStagesLabel: 'Interactive Visual Breakdown Stages',
    visualAccessibilityLabel: 'Visual Accessibility Description',
    examplesHeading: 'Examples & Demonstrations',
    scenarioLabel: 'Scenario:',
    howItWorksLabel: 'How It Works:',
    keyPointsHeading: 'Key Points & Summary',
    summaryHeading: 'Lesson Summary',
    revisionHeading: 'Quick Revision & Memory Guide',
    quickRecapLabel: 'One-Line Recap',
    glossaryLabel: 'Key Vocabulary Glossary',
    memoryTipLabel: 'Smart Memory Tip',
    practiceHeading: 'Hands-On Practice Activity',
    stepsLabel: 'Activity Steps',
    reflectionLabel: 'Think & Reflect',
    quizHeading: 'Lesson Knowledge Check (3 Questions)',
    listenSectionBtn: 'Listen',
  },
  Marathi: {
    languageBadge: 'मराठी',
    introductionHeading: 'पाठाची ओळख',
    simpleExplanationHeading: 'सोपे स्पष्टीकरण',
    topicsHeading: 'विषयानुसार सविस्तर शिक्षण',
    examplePrefix: 'उदाहरण:',
    listenTopicBtn: 'हा विषय ऐका',
    visualHeading: 'HD शैक्षणिक चित्र व संकल्पना आकृती',
    visualStagesLabel: 'टप्प्याटप्प्याने चित्र समजून घ्या',
    visualAccessibilityLabel: 'चित्राचे सुलभ वर्णन',
    examplesHeading: 'उदाहरणे आणि प्रात्यक्षिके',
    scenarioLabel: 'प्रसंग:',
    howItWorksLabel: 'कसे कार्य करते:',
    keyPointsHeading: 'महत्त्वाचे मुद्दे आणि सारांश',
    summaryHeading: 'पाठाचा सारांश',
    revisionHeading: 'उजळणी आणि स्मरण ठेवण्याचे तंत्र',
    quickRecapLabel: 'एका ओळीत उजळणी',
    glossaryLabel: 'महत्त्वाच्या संज्ञा व अर्थ',
    memoryTipLabel: 'स्मरण टीप',
    practiceHeading: 'सराव उपक्रम (कृती)',
    stepsLabel: 'कृतीच्या पायऱ्या',
    reflectionLabel: 'विचार करा आणि चर्चा करा',
    quizHeading: 'पाठाची ज्ञान तपासणी (३ प्रश्न)',
    listenSectionBtn: 'ऐका',
  },
  Hindi: {
    languageBadge: 'हिन्दी',
    introductionHeading: 'पाठ का परिचय',
    simpleExplanationHeading: 'सरल व्याख्या',
    topicsHeading: 'विषय-वार शिक्षण',
    examplePrefix: 'उदाहरण:',
    listenTopicBtn: 'यह विषय सुनें',
    visualHeading: 'HD शैक्षिक चित्र एवं अवधारणा आरेख',
    visualStagesLabel: 'चरणबद्ध दृश्य समझ',
    visualAccessibilityLabel: 'चित्र का सुगम विवरण',
    examplesHeading: 'उदाहरण और प्रदर्शन',
    scenarioLabel: 'परिस्थिति:',
    howItWorksLabel: 'कार्यप्रणाली:',
    keyPointsHeading: 'मुख्य बिंदु और सारांश',
    summaryHeading: 'पाठ का सारांश',
    revisionHeading: 'त्वरित दोहराव और स्मरण मार्गदर्शिका',
    quickRecapLabel: 'एक पंक्ति में दोहराव',
    glossaryLabel: 'प्रमुख शब्दावली',
    memoryTipLabel: 'स्मरण सूत्र',
    practiceHeading: 'अभ्यास गतिविधि',
    stepsLabel: 'गतिविधि के चरण',
    reflectionLabel: 'सोचें और विचार करें',
    quizHeading: 'पाठ ज्ञान जांच (3 प्रश्न)',
    listenSectionBtn: 'सुनें',
  },
};

export function getAcademyUiLabels(lang: AcademyLanguage): AcademyUiLabels {
  return UI_LABELS[lang] || UI_LABELS.English;
}

export function getAcademyLessonRichData(lessonId: string): AcademyLessonRichData | undefined {
  return AI_ACADEMY_RICH_LESSONS[lessonId];
}

export function buildLessonNarrationSegments(
  lessonId: string,
  lang: AcademyLanguage
): AcademyNarrationSegment[] {
  const lesson = AI_ACADEMY_RICH_LESSONS[lessonId];
  if (!lesson) return [];

  const content = lesson.localized[lang];
  const labels = getAcademyUiLabels(lang);
  if (!content) return [];

  const introPrefix =
    lang === 'Marathi'
      ? `${content.title}. ${content.subtitle}. `
      : lang === 'Hindi'
      ? `${content.title}। ${content.subtitle}। `
      : `${content.title}. ${content.subtitle}. `;

  const glossaryText = content.revision.glossary
    .map((g) =>
      lang === 'Marathi'
        ? `${g.term}: ${g.meaning}`
        : lang === 'Hindi'
        ? `${g.term}: ${g.meaning}`
        : `${g.term}: ${g.meaning}`
    )
    .join(lang === 'English' ? '. ' : '। ');

  const sep = lang === 'English' ? '. ' : '। ';

  const examplesText = content.examplesAndDemonstrations
    .map((demo) => `${demo.title}: ${demo.scenario} ${demo.howItWorks}`)
    .join(' ');

  const keyPointsJoined = content.keyPoints.join(' ');
  const practiceStepsJoined = content.practiceActivity.steps.join(' ');

  return [
    {
      id: `${lessonId}-${lang}-intro`,
      sectionKey: 'introduction',
      sectionLabel: labels.introductionHeading,
      text: `${introPrefix}${content.introduction}`,
    },
    {
      id: `${lessonId}-${lang}-explain`,
      sectionKey: 'explanation',
      sectionLabel: labels.simpleExplanationHeading,
      text: content.simpleExplanation,
    },
    {
      id: `${lessonId}-${lang}-topic-0`,
      sectionKey: 'topic-0',
      sectionLabel: content.topics[0].topicTitle,
      text: `${content.topics[0].topicTitle}${sep}${content.topics[0].explanation} ${labels.examplePrefix} ${content.topics[0].example}`,
    },
    {
      id: `${lessonId}-${lang}-topic-1`,
      sectionKey: 'topic-1',
      sectionLabel: content.topics[1].topicTitle,
      text: `${content.topics[1].topicTitle}${sep}${content.topics[1].explanation} ${labels.examplePrefix} ${content.topics[1].example}`,
    },
    {
      id: `${lessonId}-${lang}-topic-2`,
      sectionKey: 'topic-2',
      sectionLabel: content.topics[2].topicTitle,
      text: `${content.topics[2].topicTitle}${sep}${content.topics[2].explanation} ${labels.examplePrefix} ${content.topics[2].example}`,
    },
    {
      id: `${lessonId}-${lang}-examples`,
      sectionKey: 'examples',
      sectionLabel: labels.examplesHeading,
      text: examplesText,
    },
    {
      id: `${lessonId}-${lang}-summary`,
      sectionKey: 'summary',
      sectionLabel: labels.keyPointsHeading,
      text: `${content.summary} ${keyPointsJoined}`,
    },
    {
      id: `${lessonId}-${lang}-revision`,
      sectionKey: 'revision',
      sectionLabel: labels.revisionHeading,
      text: `${content.revision.quickRecap} ${glossaryText} ${content.revision.memoryTip}`,
    },
    {
      id: `${lessonId}-${lang}-practice`,
      sectionKey: 'practice',
      sectionLabel: labels.practiceHeading,
      text: `${content.practiceActivity.title}${sep}${practiceStepsJoined} ${content.practiceActivity.reflectionQuestion}`,
    },
  ];
}

export function buildSingleTopicNarrationSegments(
  lessonId: string,
  lang: AcademyLanguage,
  topicIndex: 0 | 1 | 2
): AcademyNarrationSegment[] {
  const all = buildLessonNarrationSegments(lessonId, lang);
  const key: AcademySectionKey =
    topicIndex === 0 ? 'topic-0' : topicIndex === 1 ? 'topic-1' : 'topic-2';
  return all.filter((seg) => seg.sectionKey === key);
}

export function buildSectionNarrationSegments(
  lessonId: string,
  lang: AcademyLanguage,
  sectionKey: AcademySectionKey
): AcademyNarrationSegment[] {
  const all = buildLessonNarrationSegments(lessonId, lang);
  return all.filter((seg) => seg.sectionKey === sectionKey);
}
