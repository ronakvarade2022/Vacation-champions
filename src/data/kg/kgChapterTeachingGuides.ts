// MyStudyZone Kindergarten – Phase 4 Complete 12-Part Chapter Teaching Guide Enricher
// Ensures EVERY Kindergarten chapter (all 88 existing Phases 1–5 lessons + all 143 new full-year chapters = 231 chapters)
// has a rich, age-differentiated, Balbharati & NCF-FS aligned 12-part teaching guide:
// 1. Term & Month/Unit  2. Introduction  3. Learning Objectives  4. Detailed Teaching Explanation
// 5. Key Concepts  6. Everyday Examples  7. Teacher/Parent Guided Activities  8. Independent Exercises
// 9. Practice Worksheet  10. Revision Points  11. Oral/Written Assessment Q&A Checks.

import type { KgClassLevel } from '../../types';
import type { KgSubjectId } from './kgFlashcardsData';
import type {
  KgChapterQaCheck,
  KgChapterTeachingGuide,
  KgLessonItem,
} from './kgLessonsAndGamesData';

const CLASS_AGE_META: Record<
  KgClassLevel,
  { ageBand: string; stageLabel: string; pedagogyNote: string; homeTip: string }
> = {
  Nursery: {
    ageBand: 'Age 3–4 (Nursery)',
    stageLabel: 'Foundational Sensory & Oral Readiness',
    pedagogyNote:
      'Use bright picture cards, big arm gestures, cheerful songs, and joyful repetition with zero writing pressure.',
    homeTip:
      'Spend 8–10 cheerful minutes pointing to real objects around the house and praising every spoken attempt.',
  },
  LKG: {
    ageBand: 'Age 4–5 (Junior KG / LKG)',
    stageLabel: 'Guided Recognition, Blending & Early Writing',
    pedagogyNote:
      'Connect visual pictures with clear sounds, neat tracing/writing practice, and playful sorting games.',
    homeTip:
      'Ask your child to read or point out 3 matching examples from their storybook, kitchen, or neighbourhood walk.',
  },
  UKG: {
    ageBand: 'Age 5–6 (Senior KG / UKG)',
    stageLabel: 'Independent Class-1 Readiness & Application',
    pedagogyNote:
      'Encourage independent reading, full-sentence speaking, logical reasoning, and neat notebook practice.',
    homeTip:
      'Invite your child to explain the concept back to you in their own words and complete the short practice worksheet.',
  },
};

const SUBJECT_GUIDE_META: Partial<
  Record<
    KgSubjectId,
    { label: string; everydayContext: string; activityStarter: string; isMarathi?: boolean; isHindi?: boolean }
  >
> = {
  english: {
    label: 'English Literacy',
    everydayContext: 'picture storybooks, classroom labels, signboards, and everyday family conversations',
    activityStarter: 'Show-and-Tell Picture Talk: hold up each picture card and say a cheerful sentence aloud.',
  },
  'english-phonics': {
    label: 'English Phonics',
    everydayContext: 'rhyming songs, sound-blending games, and reading labels on toy boxes or fruit baskets',
    activityStarter: 'Sound-Tap Blending: tap once for each pure letter sound, then glide smoothly across the word.',
  },
  mathematics: {
    label: 'Mathematics & Numeracy',
    everydayContext: 'counting spoons at the dining table, spotting shapes on doors/clocks, and calendar dates',
    activityStarter: 'Hands-On Counter Play: use real blocks, pencils, or buttons to demonstrate each number or shape.',
  },
  marathi: {
    label: 'मराठी (Marathi)',
    everydayContext: 'घरातील मराठी संवाद, बालभारती चित्रे, सण-उत्सव व परिसरातील वस्तू',
    activityStarter: 'चित्र-उच्चार खेळ: प्रत्येक चित्राचे नाव स्पष्ट मराठीत म्हणा व सुरुवातीच्या अक्षरावर बोट ठेवा.',
    isMarathi: true,
  },
  hindi: {
    label: 'हिंदी (Hindi)',
    everydayContext: 'घर की बोलचाल, चित्र कहानियाँ, फलों-सब्ज़ियों के नाम व भारतीय त्योहार',
    activityStarter: 'चित्र-अक्षर खेल: हर चित्र का नाम स्पष्ट हिंदी में बोलें और सही वर्ण पहचानें।',
    isHindi: true,
  },
  'environmental-studies': {
    label: 'Environmental Studies (EVS)',
    everydayContext: 'nature walks in parks, weather observations outside the window, and caring for plants & animals',
    activityStarter: 'Real-World Nature Explorer: connect each picture card to something the child can see or feel today.',
  },
  'general-knowledge': {
    label: 'General Knowledge (GK)',
    everydayContext: 'community places, national festivals, family discussions, and curious everyday questions',
    activityStarter: 'Rapid-Fire Picture Quiz: flash 4 cards from this chapter and let the child name each fact proudly.',
  },
  'computer-basics': {
    label: 'Computer Basics',
    everydayContext: 'school computer labs, safe supervised tablet/laptop study time, and everyday digital machines',
    activityStarter: 'Safe Tech Check: point to the matching part on a real computer/tablet while repeating golden safety rules.',
  },
  'good-habits': {
    label: 'Good Habits & Life Skills',
    everydayContext: 'morning/bedtime routines, polite greetings, classroom queues, road crossings, and eco-friendly choices',
    activityStarter: 'Role-Play & Star Chart: act out a polite or safe real-life scene and award a daily star for practicing it.',
  },
};

function inferTermAndMonth(orderIndex: number): { term: 'Term 1' | 'Term 2' | 'Term 3'; monthUnit: string } {
  if (orderIndex <= 2) {
    return { term: 'Term 1', monthUnit: orderIndex === 1 ? 'June • Foundation Unit' : 'July • Core Unit' };
  }
  if (orderIndex <= 4) {
    return { term: 'Term 2', monthUnit: orderIndex === 3 ? 'September • Mid-Year Unit' : 'November • Skill Builder' };
  }
  return { term: 'Term 3', monthUnit: 'January • Mastery Unit' };
}

function buildGeneratedGuide(lesson: KgLessonItem): KgChapterTeachingGuide {
  const inferred = inferTermAndMonth(lesson.orderIndex || 1);
  const term = lesson.term || inferred.term;
  const monthUnit = lesson.monthUnit || inferred.monthUnit;
  const ageMeta = CLASS_AGE_META[lesson.kgClass];
  const subjMeta = SUBJECT_GUIDE_META[lesson.subject] || {
    label: 'Kindergarten Learning',
    everydayContext: 'everyday classroom and home experiences',
    activityStarter: 'Explore each picture card aloud and encourage joyful oral repetition.',
  };

  const cardLabels = lesson.cards.map((c) => c.label).filter(Boolean);
  const sampleLabels = cardLabels.slice(0, 4);
  const keyConceptList = sampleLabels.length > 0
    ? sampleLabels.map((lbl, idx) => {
        const sub = lesson.cards[idx]?.subLabel;
        return sub ? `${lbl} (${sub})` : lbl;
      })
    : [lesson.title, lesson.objective];

  const qaChecks: KgChapterQaCheck[] = lesson.cards.slice(0, 3).map((card, idx) => {
    if (subjMeta.isMarathi) {
      return {
        question: `प्रश्न ${idx + 1}: ‘${card.label}’ चे चित्र ओळखा व मोठ्याने उच्चार करा.`,
        answer: `${card.label}${card.subLabel ? ` — ${card.subLabel}` : ''} (${card.audioText})`,
        oralPrompt: card.audioText,
      };
    }
    if (subjMeta.isHindi) {
      return {
        question: `प्रश्न ${idx + 1}: ‘${card.label}’ का चित्र पहचानें और साफ आवाज़ में बोलें।`,
        answer: `${card.label}${card.subLabel ? ` — ${card.subLabel}` : ''} (${card.audioText})`,
        oralPrompt: card.audioText,
      };
    }
    return {
      question: `Check ${idx + 1}: What do we learn from "${card.label}"?`,
      answer: card.subLabel ? `${card.label} — ${card.subLabel}.` : card.audioText,
      oralPrompt: card.audioText,
    };
  });

  if (qaChecks.length === 0) {
    qaChecks.push({
      question: `What is the main skill practiced in "${lesson.title}"?`,
      answer: lesson.objective,
    });
  }

  const worksheetItems = lesson.cards.slice(0, 4).map((card, idx) =>
    subjMeta.isMarathi
      ? `${idx + 1}. ‘${card.label}’ ओळखा, मोठ्याने म्हणा व चित्राशी जोडी लावा.`
      : subjMeta.isHindi
        ? `${idx + 1}. ‘${card.label}’ पहचानें, ज़ोर से बोलें और सही चित्र से मिलाएँ।`
        : `${idx + 1}. Point, read aloud, and match "${card.label}"${card.subLabel ? ` (${card.subLabel})` : ''}.`
  );

  if (subjMeta.isMarathi) {
    return {
      term,
      monthUnit,
      introduction: `हा ${ageMeta.ageBand} मराठी धडा "${lesson.title}" मुलांना ${lesson.subtitle} आनंददायी चित्र व आवाजातून शिकवतो.`,
      learningObjectives: [
        lesson.objective,
        `चित्रे पाहून ${sampleLabels.slice(0, 3).join(', ')} यांचे स्पष्ट मराठी उच्चारण करणे.`,
        'बालभारती अभ्यासक्रमानुसार श्रवण, संभाषण व निरीक्षण कौशल्ये विकसित करणे.',
      ],
      teachingExplanation: `${lesson.audioNarration} प्रत्येक चित्रकार्डवर टॅप करून विद्यार्थ्यांकडून स्पष्ट उच्चार करून घ्या. ${ageMeta.pedagogyNote}`,
      keyConcepts: keyConceptList,
      everydayExamples: [
        subjMeta.everydayContext,
        ...sampleLabels.slice(0, 2).map((lbl) => `दैनंदिन जीवनात ‘${lbl}’ ओळखणे व नाव सांगणे`),
      ],
      teacherGuidedActivities: [
        subjMeta.activityStarter,
        'ताली व लय खेळ: प्रत्येक कार्ड वाचताना टाळ्या वाजवून मुलांचा उत्साह वाढवा.',
        'ऑडिओ श्रवण: प्रत्येक कार्डवरील स्पीकर बटण दाबून अचूक मराठी उच्चार ऐकवा.',
      ],
      independentExercises: [
        `या धड्यातील सर्व ${lesson.cards.length} चित्रकार्ड्स स्वतः टॅप करून मोठ्याने म्हणा.`,
        'त्यानंतर फ्लॅशकार्ड्स, खेळ आणि सराव टॅब पूर्ण करून तारे (Stars) मिळवा.',
      ],
      worksheet: {
        title: `${lesson.kgClass} मराठी कार्यपत्रिका: ${lesson.title}`,
        instructions: 'पालक किंवा शिक्षकांसोबत खालील सराव आनंदाने पूर्ण करा.',
        items: worksheetItems,
      },
      revisionPoints: [
        lesson.objective,
        ...sampleLabels.slice(0, 2).map((lbl) => `लक्षात ठेवा: ${lbl}`),
      ],
      assessmentChecks: qaChecks,
    };
  }

  if (subjMeta.isHindi) {
    return {
      term,
      monthUnit,
      introduction: `यह ${ageMeta.ageBand} हिंदी पाठ "${lesson.title}" बच्चों को ${lesson.subtitle} रोचक चित्रों और स्पष्ट ध्वनि से सिखाता है।`,
      learningObjectives: [
        lesson.objective,
        `चित्र देखकर ${sampleLabels.slice(0, 3).join(', ')} का शुद्ध हिंदी उच्चारण करना।`,
        'NCF-FS के अनुसार सुनने, बोलने और पहचानने के कौशल मजबूत करना।',
      ],
      teachingExplanation: `${lesson.audioNarration} हर चित्र कार्ड पर टैप करके बच्चों से दोहरावाएँ। ${ageMeta.pedagogyNote}`,
      keyConcepts: keyConceptList,
      everydayExamples: [
        subjMeta.everydayContext,
        ...sampleLabels.slice(0, 2).map((lbl) => `घर और स्कूल में ‘${lbl}’ को पहचानकर नाम बताना`),
      ],
      teacherGuidedActivities: [
        subjMeta.activityStarter,
        'ताली के साथ दोहराव: हर चित्र शब्द को लय में तीन बार बोलें।',
        'ऑडिओ अभ्यास: स्पीकर बटन दबाकर सही हिंदी उच्चारण सुनें और दोहराएँ।',
      ],
      independentExercises: [
        `इस पाठ के सभी ${lesson.cards.length} चित्र कार्ड स्वयं टैप करके ज़ोर से पढ़ें।`,
        'आगे के फ्लैशकार्ड, गेम और प्रैक्टिस टैब खेलकर स्टार कमाएँ।',
      ],
      worksheet: {
        title: `${lesson.kgClass} हिंदी कार्यपत्रिका: ${lesson.title}`,
        instructions: 'अभिभावक या शिक्षक की मदद से नीचे दिए अभ्यास पूरे करें।',
        items: worksheetItems,
      },
      revisionPoints: [
        lesson.objective,
        ...sampleLabels.slice(0, 2).map((lbl) => `मुख्य बिंदु: ${lbl}`),
      ],
      assessmentChecks: qaChecks,
    };
  }

  return {
    term,
    monthUnit,
    introduction: `This ${ageMeta.ageBand} ${subjMeta.label} chapter ("${lesson.title}") builds ${ageMeta.stageLabel.toLowerCase()} by helping young learners explore ${lesson.subtitle.toLowerCase()}.`,
    learningObjectives: [
      lesson.objective,
      `Recognize, name, and connect key visuals including ${sampleLabels.slice(0, 3).join(', ') || lesson.title}.`,
      `Build confident ${lesson.kgClass} oral expression, observation, and joyful recall.`,
    ],
    teachingExplanation: `${lesson.audioNarration} Walk through each illustrated card slowly, tapping the Listen button so your learner hears crisp Indian pronunciation. ${ageMeta.pedagogyNote}`,
    keyConcepts: keyConceptList,
    everydayExamples: [
      `Spotting ideas from this chapter in ${subjMeta.everydayContext}.`,
      ...sampleLabels.slice(0, 2).map((lbl) => `Pointing out "${lbl}" during daily home or school routines.`),
    ],
    teacherGuidedActivities: [
      subjMeta.activityStarter,
      `Audio Echo Game: Tap each picture card, listen together, and echo the phrase with cheerful actions.`,
      ageMeta.homeTip,
    ],
    independentExercises: [
      `Tap all ${lesson.cards.length} visual learning cards in this chapter and say each label aloud independently.`,
      `Complete the matching Flashcards, Play Games, and Practice tabs for this ${subjMeta.label} unit.`,
    ],
    worksheet: {
      title: `${lesson.kgClass} Practice Worksheet: ${lesson.title}`,
      instructions: 'Complete these guided oral, pointing, or notebook tasks with a parent or teacher.',
      items: worksheetItems,
    },
    revisionPoints: [
      lesson.objective,
      ...sampleLabels.slice(0, 2).map((lbl, idx) =>
        lesson.cards[idx]?.subLabel ? `${lbl}: ${lesson.cards[idx].subLabel}` : `Remember: ${lbl}`
      ),
    ],
    assessmentChecks: qaChecks,
  };
}

/**
 * Guarantees every KG lesson item carries its Term, Month/Unit, and complete 12-part KgChapterTeachingGuide.
 * Bespoke teachingGuides already authored on full-year lessons are preserved verbatim.
 */
export function ensureLessonHasTeachingGuide(lesson: KgLessonItem): KgLessonItem {
  if (lesson.teachingGuide) {
    return {
      ...lesson,
      term: lesson.term || lesson.teachingGuide.term,
      monthUnit: lesson.monthUnit || lesson.teachingGuide.monthUnit,
    };
  }
  const generated = buildGeneratedGuide(lesson);
  return {
    ...lesson,
    term: lesson.term || generated.term,
    monthUnit: lesson.monthUnit || generated.monthUnit,
    teachingGuide: generated,
  };
}
