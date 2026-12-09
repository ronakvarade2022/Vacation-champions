import type { ClassLevel, EducationBoard, InstructionMedium, SchoolClassLevel, SubjectName } from '../../types';
import type { ActivityDifficulty, DailyActivityItem } from '../../types/dailyActivity';

const NOW_ISO = '2026-04-01T00:00:00.000Z';

function makeHash(parts: string[]): string {
  const raw = parts
    .join('|')
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]+/g, '_')
    .replace(/^_+|_+$/g, '');
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h_${(h >>> 0).toString(36)}_${raw.slice(0, 36)}`;
}

function makeLangItem(params: {
  id: string;
  board?: EducationBoard;
  applicableBoards?: EducationBoard[];
  classLevel: ClassLevel;
  subject: SubjectName;
  medium?: InstructionMedium;
  applicableMediums?: InstructionMedium[];
  chapterOrTopic: string;
  difficulty: ActivityDifficulty;
  activityType: DailyActivityItem['activityType'];
  title: string;
  prompt: string;
  interactivePayload: DailyActivityItem['interactivePayload'];
  correctAnswer: DailyActivityItem['correctAnswer'];
  explanation: string;
}): DailyActivityItem {
  const board = params.board || 'Maharashtra';
  const applicableBoards = params.applicableBoards || ['Maharashtra', 'CBSE', 'ICSE'];
  const medium = params.medium || 'English';
  const applicableMediums = params.applicableMediums || ['English', 'Semi-English', 'Marathi', 'Hindi'];
  return {
    id: params.id,
    signatureHash: makeHash([board, params.classLevel, params.subject, params.activityType, params.prompt]),
    board,
    applicableBoards,
    classLevel: params.classLevel,
    medium,
    applicableMediums,
    subject: params.subject,
    domainGroup: 'Languages',
    chapterOrTopic: params.chapterOrTopic,
    difficulty: params.difficulty,
    activityType: params.activityType,
    title: params.title,
    prompt: params.prompt,
    interactivePayload: params.interactivePayload,
    correctAnswer: params.correctAnswer,
    explanation: params.explanation,
    starsReward: params.difficulty === 'Challenging' ? 15 : params.difficulty === 'Medium' ? 10 : 5,
    verificationStatus: 'VERIFIED',
    source: 'CURATED',
    usageCount: 0,
    completionStats: { attempts: 0, correctCount: 0 },
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  };
}

const WORD_BUILDER_BY_CLASS: Record<SchoolClassLevel, { word: string; tiles: string[]; clue: string }> = {
  'Class 1': { word: 'APPLE', tiles: ['P', 'A', 'L', 'E', 'P', 'T'], clue: 'A sweet red or green fruit.' },
  'Class 2': { word: 'TRAIN', tiles: ['R', 'A', 'T', 'N', 'I', 'S'], clue: 'Runs on railway tracks.' },
  'Class 3': { word: 'GARDEN', tiles: ['G', 'D', 'A', 'N', 'R', 'E', 'O'], clue: 'Place where flowers and trees grow.' },
  'Class 4': { word: 'PLANET', tiles: ['L', 'P', 'N', 'A', 'T', 'E', 'B'], clue: 'Earth is one of these orbiting the Sun.' },
  'Class 5': { word: 'BRIDGE', tiles: ['R', 'B', 'D', 'I', 'E', 'G', 'M'], clue: 'Built across a river so vehicles can cross.' },
  'Class 6': { word: 'HORIZON', tiles: ['O', 'H', 'I', 'R', 'N', 'Z', 'O', 'A'], clue: 'Line where sky appears to meet the earth.' },
  'Class 7': { word: 'COURAGE', tiles: ['U', 'C', 'O', 'A', 'R', 'E', 'G', 'T'], clue: 'Strength to face difficulty bravely.' },
  'Class 8': { word: 'HARMONY', tiles: ['M', 'H', 'A', 'O', 'R', 'Y', 'N', 'E'], clue: 'Peaceful agreement and musical balance.' },
  'Class 9': { word: 'RESILIENCE', tiles: ['S', 'R', 'E', 'L', 'I', 'C', 'N', 'I', 'E', 'E'], clue: 'Ability to recover quickly from challenges.' },
  'Class 10': { word: 'PERSERVERE'.slice(0, 0) + 'PERSEVERE', tiles: ['P', 'R', 'E', 'S', 'E', 'V', 'R', 'E', 'E'], clue: 'Continue trying steadily despite obstacles.' },
};

const SENTENCE_ARRANGE_BY_CLASS: Record<
  SchoolClassLevel,
  { words: string[]; answer: string[]; topic: string; difficulty: ActivityDifficulty }
> = {
  'Class 1': {
    words: ['plays', 'The', 'cat', 'with', 'ball', 'a'],
    answer: ['The', 'cat', 'plays', 'with', 'a', 'ball'],
    topic: 'Simple Naming & Action Sentences',
    difficulty: 'Easy',
  },
  'Class 2': {
    words: ['rises', 'east', 'in', 'The', 'sun', 'the'],
    answer: ['The', 'sun', 'rises', 'in', 'the', 'east'],
    topic: 'Sentence Order',
    difficulty: 'Easy',
  },
  'Class 3': {
    words: ['every', 'Plants', 'sunlight', 'need', 'water', 'and', 'day'],
    answer: ['Plants', 'need', 'sunlight', 'and', 'water', 'every', 'day'],
    topic: 'Subject + Predicate Building',
    difficulty: 'Medium',
  },
  'Class 4': {
    words: ['library', 'quietly', 'reads', 'in', 'Aarav', 'books', 'the'],
    answer: ['Aarav', 'reads', 'books', 'quietly', 'in', 'the', 'library'],
    topic: 'Adverbs in Sentences',
    difficulty: 'Medium',
  },
  'Class 5': {
    words: ['clean', 'Always', 'and', 'keep', 'your', 'green', 'neighbourhood'],
    answer: ['Always', 'keep', 'your', 'neighbourhood', 'clean', 'and', 'green'],
    topic: 'Imperative Sentences',
    difficulty: 'Medium',
  },
  'Class 6': {
    words: ['won', 'team', 'Because', 'hard', 'worked', 'they', 'the', 'match'],
    answer: ['Because', 'they', 'worked', 'hard', 'the', 'team', 'won', 'match'],
    topic: 'Complex Clauses (Cause & Effect)',
    difficulty: 'Challenging',
  },
  'Class 7': {
    words: ['by', 'letter', 'was', 'written', 'The', 'Meera', 'yesterday'],
    answer: ['The', 'letter', 'was', 'written', 'by', 'Meera', 'yesterday'],
    topic: 'Passive Voice Structure',
    difficulty: 'Medium',
  },
  'Class 8': {
    words: ['had', 'started', 'train', 'the', 'before', 'We', 'arrived', 'left'],
    answer: ['The', 'train', 'had', 'left', 'before', 'we', 'arrived'].map((w, i) =>
      i === 0 ? 'the' : w === 'we' ? 'We' : w
    ),
    topic: 'Past Perfect Sequence',
    difficulty: 'Challenging',
  },
  'Class 9': {
    words: ['never', 'have', 'such', 'breathtaking', 'a', 'I', 'seen', 'sunrise'],
    answer: ['I', 'have', 'never', 'seen', 'such', 'a', 'breathtaking', 'sunrise'],
    topic: 'Present Perfect Modifiers',
    difficulty: 'Medium',
  },
  'Class 10': {
    words: ['had', 'I', 'studied', 'better', 'scored', 'If', 'would', 'I', 'have', 'harder'],
    answer: ['If', 'I', 'had', 'studied', 'harder', 'I', 'would', 'have', 'scored', 'better'],
    topic: 'Third Conditional Clauses',
    difficulty: 'Challenging',
  },
};

const GRAMMAR_BY_CLASS: Record<
  SchoolClassLevel,
  { template: string; choices: string[]; answer: string; topic: string; explanation: string; difficulty: ActivityDifficulty }
> = {
  'Class 1': {
    template: 'I see ____ orange on the plate.',
    choices: ['a', 'an', 'the', 'two'],
    answer: 'an',
    topic: 'Articles (a / an)',
    explanation: '"Orange" begins with a vowel sound (o), so we use "an".',
    difficulty: 'Easy',
  },
  'Class 2': {
    template: 'Three little birds ____ sitting on the branch.',
    choices: ['is', 'was', 'are', 'has'],
    answer: 'are',
    topic: 'Plural Helping Verbs',
    explanation: '"Birds" is plural, so we use "are".',
    difficulty: 'Easy',
  },
  'Class 3': {
    template: 'Yesterday, Riya ____ a colourful kite in the park.',
    choices: ['fly', 'flew', 'flies', 'flying'],
    answer: 'flew',
    topic: 'Simple Past Tense',
    explanation: '"Yesterday" shows past time; the past tense of "fly" is "flew".',
    difficulty: 'Medium',
  },
  'Class 4': {
    template: 'The cat jumped ____ the garden wall.',
    choices: ['over', 'between', 'under', 'among'],
    answer: 'over',
    topic: 'Prepositions of Movement',
    explanation: 'Moving from one side across the top of a wall uses "over".',
    difficulty: 'Easy',
  },
  'Class 5': {
    template: 'Mount Everest is the ____ peak in the world.',
    choices: ['high', 'higher', 'highest', 'more high'],
    answer: 'highest',
    topic: 'Degrees of Comparison',
    explanation: 'Comparing one against all peaks requires the superlative "highest".',
    difficulty: 'Medium',
  },
  'Class 6': {
    template: 'Neither Rohan nor his friends ____ late for assembly.',
    choices: ['was', 'is', 'were', 'has'],
    answer: 'were',
    topic: 'Subject-Verb Agreement (Neither...Nor)',
    explanation: 'With "neither...nor", the verb agrees with the nearer plural subject "friends" → "were".',
    difficulty: 'Challenging',
  },
  'Class 7': {
    template: 'She has been learning classical music ____ five years.',
    choices: ['since', 'for', 'from', 'during'],
    answer: 'for',
    topic: 'Prepositions of Duration (since vs for)',
    explanation: '"Five years" is a duration of time, so we use "for" (while "since" marks a starting point).',
    difficulty: 'Medium',
  },
  'Class 8': {
    template: 'No sooner did the bell ring ____ the students rushed out.',
    choices: ['when', 'than', 'then', 'that'],
    answer: 'than',
    topic: 'Correlative Conjunctions',
    explanation: '"No sooner ... than" is the standard correlative pair in formal grammar.',
    difficulty: 'Challenging',
  },
  'Class 9': {
    template: 'He asked me where I ____ the previous evening.',
    choices: ['had gone', 'went', 'go', 'will go'],
    answer: 'had gone',
    topic: 'Reported Speech (Tense Backshift)',
    explanation: 'Simple past in direct speech ("went yesterday") shifts to past perfect ("had gone") in indirect speech.',
    difficulty: 'Challenging',
  },
  'Class 10': {
    template: 'Hardly had the captain blown the whistle ____ the race began.',
    choices: ['than', 'when', 'while', 'unless'],
    answer: 'when',
    topic: 'Transformation & Synthesis',
    explanation: '"Hardly / Scarcely ... when" pairs with "when" (unlike "No sooner ... than").',
    difficulty: 'Challenging',
  },
};

export function buildCuratedLanguageActivities(): DailyActivityItem[] {
  const items: DailyActivityItem[] = [];
  const allClasses: SchoolClassLevel[] = [
    'Class 1',
    'Class 2',
    'Class 3',
    'Class 4',
    'Class 5',
    'Class 6',
    'Class 7',
    'Class 8',
    'Class 9',
    'Class 10',
  ];

  for (const cls of allClasses) {
    const n = parseInt(cls.replace('Class ', ''), 10) || 1;
    const wb = WORD_BUILDER_BY_CLASS[cls];
    // 1. Word Builder (Letter Tiles)
    items.push(
      makeLangItem({
        id: `daz_lang_wb_${n}`,
        classLevel: cls,
        subject: 'English',
        chapterOrTopic: 'Spelling & Word Formation',
        difficulty: n <= 3 ? 'Easy' : 'Medium',
        activityType: 'word_builder',
        title: 'Build the Word from Tiles',
        prompt: `Tap the letter tiles in the right order to spell the word matching the clue: "${wb.clue}"`,
        interactivePayload: {
          kind: 'word_builder',
          tiles: wb.tiles,
          clue: wb.clue,
        },
        correctAnswer: wb.word,
        explanation: `The spelled word is ${wb.word}: ${wb.clue}`,
      })
    );

    // 2. Missing Letters (Vowel & Consonant Slots)
    const missingSpec =
      n <= 3
        ? { masked: 'F L _ W _ R', word: 'FLOWER', tiles: ['O', 'E', 'A', 'I'], clue: 'Blooms on a plant.' }
        : n <= 6
          ? { masked: 'K N _ W L _ D G E', word: 'KNOWLEDGE', tiles: ['O', 'E', 'A', 'U'], clue: 'Understanding gained by learning.' }
          : { masked: 'E N V _ R _ N M E N T', word: 'ENVIRONMENT', tiles: ['I', 'O', 'E', 'A'], clue: 'Everything natural surrounding us.' };
    items.push(
      makeLangItem({
        id: `daz_lang_misslet_${n}`,
        classLevel: cls,
        subject: 'Vocabulary and Grammar',
        chapterOrTopic: 'Orthography & Vowel Patterns',
        difficulty: 'Easy',
        activityType: 'missing_letters',
        title: 'Complete the Missing Letters',
        prompt: `Fill the missing letter blanks in "${missingSpec.masked}" using the clue: ${missingSpec.clue}`,
        interactivePayload: {
          kind: 'missing_letters',
          maskedWord: missingSpec.masked,
          tiles: missingSpec.tiles,
          clue: missingSpec.clue,
        },
        correctAnswer: missingSpec.word,
        explanation: `Filling in the missing vowels spells "${missingSpec.word}".`,
      })
    );

    // 3. Jumbled Word Unscrambler
    const jumblePool: Record<number, { scrambled: string[]; answer: string; clue: string }> = {
      1: { scrambled: ['O', 'B', 'K', 'O'], answer: 'BOOK', clue: 'We read stories inside this.' },
      2: { scrambled: ['C', 'H', 'S', 'O', 'L', 'O'], answer: 'SCHOOL', clue: 'Place where students learn together.' },
      3: { scrambled: ['R', 'I', 'V', 'E', 'R'], answer: 'RIVER', clue: 'Flowing stream of freshwater.' },
      4: { scrambled: ['F', 'R', 'I', 'E', 'N', 'D'], answer: 'FRIEND', clue: 'Someone you care about and trust.' },
      5: { scrambled: ['W', 'I', 'S', 'D', 'O', 'M'], answer: 'WISDOM', clue: 'Good judgement built from learning.' },
      6: { scrambled: ['G', 'A', 'L', 'A', 'X', 'Y'], answer: 'GALAXY', clue: 'Giant system of billions of stars.' },
      7: { scrambled: ['J', 'U', 'S', 'T', 'I', 'C', 'E'], answer: 'JUSTICE', clue: 'Fair treatment for everyone.' },
      8: { scrambled: ['H', 'E', 'R', 'I', 'T', 'A', 'G', 'E'], answer: 'HERITAGE', clue: 'Valued traditions passed down through history.' },
      9: { scrambled: ['D', 'E', 'M', 'O', 'C', 'R', 'A', 'C', 'Y'], answer: 'DEMOCRACY', clue: 'Government chosen by citizens.' },
      10: { scrambled: ['E', 'L', 'O', 'Q', 'U', 'E', 'N', 'T'], answer: 'ELOQUENT', clue: 'Fluent and persuasive in speaking or writing.' },
    };
    const jm = jumblePool[n];
    // Deterministic scramble so tiles aren't already in order
    const shuffledTiles = [...jm.scrambled].reverse();
    items.push(
      makeLangItem({
        id: `daz_lang_jumble_${n}`,
        classLevel: cls,
        subject: 'Vocabulary and Grammar',
        chapterOrTopic: 'Word Scramble & Phonics',
        difficulty: n <= 4 ? 'Easy' : 'Medium',
        activityType: 'jumble_word',
        title: 'Unscramble the Jumbled Word',
        prompt: `Tap all letters in order to unscramble the hidden word. Clue: ${jm.clue}`,
        interactivePayload: {
          kind: 'jumble_word',
          tiles: shuffledTiles,
          clue: jm.clue,
        },
        correctAnswer: jm.answer,
        explanation: `Rearranging the tiles spells "${jm.answer}" (${jm.clue}).`,
      })
    );

    // 4. Arrange Words into Sentence
    const sArr = SENTENCE_ARRANGE_BY_CLASS[cls];
    // Fix Class 6 and Class 8 clean display
    const cleanAnswer =
      cls === 'Class 6'
        ? ['Because', 'they', 'worked', 'hard,', 'the', 'team', 'won', 'the', 'match']
        : cls === 'Class 8'
          ? ['The', 'train', 'had', 'left', 'before', 'we', 'arrived']
          : sArr.answer;
    const cleanWords =
      cls === 'Class 6'
        ? ['won', 'the', 'team', 'Because', 'hard,', 'worked', 'they', 'match', 'the']
        : cls === 'Class 8'
          ? ['arrived', 'left', 'had', 'we', 'The', 'before', 'train']
          : sArr.words;
    items.push(
      makeLangItem({
        id: `daz_lang_sent_${n}`,
        classLevel: cls,
        subject: 'English',
        chapterOrTopic: sArr.topic,
        difficulty: sArr.difficulty,
        activityType: 'sentence_arrange',
        title: 'Sentence Builder Workshop',
        prompt: 'Tap the word chips in sequence to form a grammatically correct sentence.',
        interactivePayload: {
          kind: 'sentence_arrange',
          tiles: cleanWords,
        },
        correctAnswer: cleanAnswer,
        explanation: `Correct sentence: "${cleanAnswer.join(' ')}." (${sArr.topic})`,
      })
    );

    // 5. Grammar Slot Application
    const gr = GRAMMAR_BY_CLASS[cls];
    items.push(
      makeLangItem({
        id: `daz_lang_gram_${n}`,
        classLevel: cls,
        subject: 'Vocabulary and Grammar',
        chapterOrTopic: gr.topic,
        difficulty: gr.difficulty,
        activityType: 'grammar_apply',
        title: `Grammar Slot: ${gr.topic}`,
        prompt: 'Tap the correct grammar word to fill the highlighted blank in the sentence.',
        interactivePayload: {
          kind: 'grammar_apply',
          sentenceTemplate: gr.template,
          choices: gr.choices.map((c, idx) => ({ id: `g${idx}`, label: c })),
        },
        correctAnswer: gr.answer,
        explanation: gr.explanation,
      })
    );

    // 6. Synonyms & Antonyms Pair Match
    const synPairs =
      n <= 3
        ? [
            { pairId: 's1', left: 'Happy (Antonym)', right: 'Sad' },
            { pairId: 's2', left: 'Big (Antonym)', right: 'Small' },
            { pairId: 's3', left: 'Fast (Synonym)', right: 'Quick' },
            { pairId: 's4', left: 'Begin (Synonym)', right: 'Start' },
          ]
        : n <= 6
          ? [
              { pairId: 's1', left: 'Ancient (Antonym)', right: 'Modern' },
              { pairId: 's2', left: 'Brave (Synonym)', right: 'Courageous' },
              { pairId: 's3', left: 'Expand (Antonym)', right: 'Contract' },
              { pairId: 's4', left: 'Polite (Synonym)', right: 'Courteous' },
            ]
          : [
              { pairId: 's1', left: 'Abundant (Antonym)', right: 'Scarce' },
              { pairId: 's2', left: 'Prudent (Synonym)', right: 'Wise' },
              { pairId: 's3', left: 'Verbose (Antonym)', right: 'Concise' },
              { pairId: 's4', left: 'Altruistic (Synonym)', right: 'Selfless' },
            ];
    items.push(
      makeLangItem({
        id: `daz_lang_syn_${n}`,
        classLevel: cls,
        subject: 'Vocabulary and Grammar',
        chapterOrTopic: 'Synonyms & Antonyms',
        difficulty: n <= 3 ? 'Easy' : 'Medium',
        activityType: 'synonym_antonym',
        title: 'Synonym & Antonym Connector',
        prompt: 'Match each vocabulary cue on the left to its exact Synonym or Antonym on the right.',
        interactivePayload: {
          kind: 'synonym_antonym',
          pairs: synPairs,
        },
        correctAnswer: Object.fromEntries(synPairs.map((p) => [p.pairId, p.right])),
        explanation: synPairs.map((p) => `${p.left} → ${p.right}`).join(' • '),
      })
    );

    // 7. Authentic Hindi & Marathi Interactive Language Activities (Maharashtra / CBSE / ICSE)
    const hindiSent =
      n <= 3
        ? {
            tiles: ['है', 'सूरज', 'पूरब', 'उगता', 'में'],
            ans: ['सूरज', 'पूरब', 'में', 'उगता', 'है'],
            exp: 'सही वाक्य: "सूरज पूरब में उगता है।"',
          }
        : n <= 6
          ? {
              tiles: ['करता', 'परिश्रम', 'है', 'सफल', 'व्यक्ति', 'सदा'],
              ans: ['परिश्रम', 'करता', 'व्यक्ति', 'सदा', 'सफल', 'है'],
              exp: 'सही वाक्य: "परिश्रम करता व्यक्ति सदा सफल है।" (परिश्रम ही सफलता की कुंजी है।)',
            }
          : {
              tiles: ['करनी', 'हमें', 'चाहिए', 'सदैव', 'रक्षा', 'पर्यावरण', 'की'],
              ans: ['हमें', 'सदैव', 'पर्यावरण', 'की', 'रक्षा', 'करनी', 'चाहिए'],
              exp: 'सही हिन्दी वाक्य: "हमें सदैव पर्यावरण की रक्षा करनी चाहिए।"',
            };
    items.push(
      makeLangItem({
        id: `daz_lang_hindi_${n}`,
        classLevel: cls,
        subject: 'Hindi',
        board: 'CBSE',
        applicableBoards: ['Maharashtra', 'CBSE', 'ICSE'],
        medium: 'Hindi',
        applicableMediums: ['English', 'Semi-English', 'Marathi', 'Hindi'],
        chapterOrTopic: 'हिन्दी वाक्य रचना (Sentence Construction)',
        difficulty: 'Medium',
        activityType: 'sentence_arrange',
        title: 'हिन्दी वाक्य बनाओ',
        prompt: 'नीचे दिए गए शब्दों को सही क्रम में चुनकर सार्थक हिन्दी वाक्य बनाइए।',
        interactivePayload: {
          kind: 'sentence_arrange',
          tiles: hindiSent.tiles,
        },
        correctAnswer: hindiSent.ans,
        explanation: hindiSent.exp,
      })
    );

    // Marathi interactive activity (only Maharashtra State Board where Marathi is taught)
    const marathiPairs =
      n <= 4
        ? [
            { pairId: 'm1', left: 'दिवस (विरुद्धार्थी)', right: 'रात्र' },
            { pairId: 'm2', left: 'आई (समानार्थी)', right: 'माता' },
            { pairId: 'm3', left: 'सुंदर (विरुद्धार्थी)', right: 'कुरूप' },
            { pairId: 'm4', left: 'पाणी (समानार्थी)', right: 'जल' },
          ]
        : [
            { pairId: 'm1', left: 'आनंद (विरुद्धार्थी)', right: 'दुःख' },
            { pairId: 'm2', left: 'सूर्य (समानार्थी)', right: 'रवी' },
            { pairId: 'm3', left: 'स्वातंत्र्य (विरुद्धार्थी)', right: 'पारतंत्र्य' },
            { pairId: 'm4', left: 'पृथ्वी (समानार्थी)', right: 'वसुंधरा' },
          ];
    items.push(
      makeLangItem({
        id: `daz_lang_marathi_${n}`,
        classLevel: cls,
        subject: 'Marathi',
        board: 'Maharashtra',
        applicableBoards: ['Maharashtra'],
        medium: 'Marathi',
        applicableMediums: ['English', 'Semi-English', 'Marathi', 'Hindi'],
        chapterOrTopic: 'मराठी समानार्थी व विरुद्धार्थी शब्द',
        difficulty: n <= 4 ? 'Easy' : 'Medium',
        activityType: 'synonym_antonym',
        title: 'मराठी शब्दजोड्या जुळवा',
        prompt: 'डावीकडील मराठी शब्दासाठी उजवीकडील योग्य समानार्थी किंवा विरुद्धार्थी शब्द जोडा.',
        interactivePayload: {
          kind: 'synonym_antonym',
          pairs: marathiPairs,
        },
        correctAnswer: Object.fromEntries(marathiPairs.map((p) => [p.pairId, p.right])),
        explanation: marathiPairs.map((p) => `${p.left} → ${p.right}`).join(' • '),
      })
    );
  }

  return items;
}
