import type { KgClassLevel } from '../../types';

export type KgPhase1SubjectId = 'english' | 'english-phonics' | 'mathematics';
export type KgPhase2SubjectId = 'marathi' | 'hindi' | 'environmental-studies';
export type KgPhase3SubjectId = 'general-knowledge' | 'rhymes' | 'stories';
export type KgPhase4SubjectId = 'drawing-colouring' | 'puzzles-games' | 'computer-basics';
export type KgPhase5SubjectId = 'good-habits' | 'revision-hub' | 'final-assessment';
export type KgSubjectId =
  | KgPhase1SubjectId
  | KgPhase2SubjectId
  | KgPhase3SubjectId
  | KgPhase4SubjectId
  | KgPhase5SubjectId;

export type KgFlashcardCategory =
  | 'alphabet_az'
  | 'capital_small'
  | 'alphabet_picture'
  | 'vocabulary_picture'
  | 'word_recognition'
  | 'letter_sound'
  | 'sound_picture_match'
  | 'beginning_sound'
  | 'rhyming_words'
  | 'cvc_words'
  | 'numbers'
  | 'counting_picture'
  | 'number_names'
  | 'shapes'
  | 'colours'
  | 'addition_subtraction'
  | 'marathi_swar'
  | 'marathi_vyanjan'
  | 'marathi_words'
  | 'marathi_sentences'
  | 'hindi_swar'
  | 'hindi_vyanjan'
  | 'hindi_words'
  | 'hindi_sentences'
  | 'evs_body_senses'
  | 'evs_family_home'
  | 'evs_fruits_vegetables'
  | 'evs_animals_birds'
  | 'evs_nature_seasons'
  | 'evs_helpers_safety'
  | 'evs_habits_living'
  | 'gk_family_school'
  | 'gk_colours_shapes_food'
  | 'gk_animals_birds_insects'
  | 'gk_vehicles_helpers'
  | 'gk_india_festivals'
  | 'gk_nature_weather_time'
  | 'gk_safety_objects'
  | 'comp_parts'
  | 'comp_devices'
  | 'comp_actions_uses'
  | 'comp_safety_habits'
  | 'habits_hygiene'
  | 'habits_food_tidiness'
  | 'habits_manners_respect'
  | 'habits_safety_earth';

export interface KgFlashcardItem {
  id: string;
  kgClass: KgClassLevel;
  subject: KgSubjectId;
  category: KgFlashcardCategory;
  deckTitle: string;
  frontPrimary: string;
  frontSecondary?: string;
  backTitle: string;
  backSubtitle: string;
  instruction: string;
  audioText: string;
  audioLang?: 'en-IN' | 'mr-IN' | 'hi-IN';
  phoneticPronunciation?: string;
  pictureId?: string;
  countingQuantity?: number;
  customImageUrl?: string;
  customAudioUrl?: string;
  published: boolean;
  orderIndex: number;
}

const ALPHABET_ANCHORS: Array<{
  letter: string;
  word: string;
  sound: string;
  picId: string;
}> = [
  { letter: 'A', word: 'Apple', sound: '/æ/ as in Apple', picId: 'pic-alpha-a' },
  { letter: 'B', word: 'Ball', sound: '/b/ as in Ball', picId: 'pic-alpha-b' },
  { letter: 'C', word: 'Cat', sound: '/k/ as in Cat', picId: 'pic-alpha-c' },
  { letter: 'D', word: 'Dog', sound: '/d/ as in Dog', picId: 'pic-alpha-d' },
  { letter: 'E', word: 'Elephant', sound: '/ɛ/ as in Elephant', picId: 'pic-alpha-e' },
  { letter: 'F', word: 'Fish', sound: '/f/ as in Fish', picId: 'pic-alpha-f' },
  { letter: 'G', word: 'Grapes', sound: '/g/ as in Grapes', picId: 'pic-alpha-g' },
  { letter: 'H', word: 'Hat', sound: '/h/ as in Hat', picId: 'pic-alpha-h' },
  { letter: 'I', word: 'Ice Cream', sound: '/ɪ/ as in Ice Cream', picId: 'pic-alpha-i' },
  { letter: 'J', word: 'Jug', sound: '/dʒ/ as in Jug', picId: 'pic-alpha-j' },
  { letter: 'K', word: 'Kite', sound: '/k/ as in Kite', picId: 'pic-alpha-k' },
  { letter: 'L', word: 'Lion', sound: '/l/ as in Lion', picId: 'pic-alpha-l' },
  { letter: 'M', word: 'Mango', sound: '/m/ as in Mango', picId: 'pic-alpha-m' },
  { letter: 'N', word: 'Nest', sound: '/n/ as in Nest', picId: 'pic-alpha-n' },
  { letter: 'O', word: 'Orange', sound: '/ɒ/ as in Orange', picId: 'pic-alpha-o' },
  { letter: 'P', word: 'Parrot', sound: '/p/ as in Parrot', picId: 'pic-alpha-p' },
  { letter: 'Q', word: 'Queen', sound: '/kw/ as in Queen', picId: 'pic-alpha-q' },
  { letter: 'R', word: 'Rose', sound: '/r/ as in Rose', picId: 'pic-alpha-r' },
  { letter: 'S', word: 'Sun', sound: '/s/ as in Sun', picId: 'pic-alpha-s' },
  { letter: 'T', word: 'Tiger', sound: '/t/ as in Tiger', picId: 'pic-alpha-t' },
  { letter: 'U', word: 'Umbrella', sound: '/ʌ/ as in Umbrella', picId: 'pic-alpha-u' },
  { letter: 'V', word: 'Van', sound: '/v/ as in Van', picId: 'pic-alpha-v' },
  { letter: 'W', word: 'Watch', sound: '/w/ as in Watch', picId: 'pic-alpha-w' },
  { letter: 'X', word: 'Xylophone', sound: '/ks/ as in Xylophone', picId: 'pic-alpha-x' },
  { letter: 'Y', word: 'Yak', sound: '/j/ as in Yak', picId: 'pic-alpha-y' },
  { letter: 'Z', word: 'Zebra', sound: '/z/ as in Zebra', picId: 'pic-alpha-z' },
];

const NUMBER_WORDS_1_TO_20 = [
  'One', 'Two', 'Three', 'Four', 'Five',
  'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen',
  'Sixteen', 'SevenTeen', 'Eighteen', 'Nineteen', 'Twenty',
].map((w) => (w === 'SevenTeen' ? 'Seventeen' : w));

const NURSERY_ENGLISH_CARDS: KgFlashcardItem[] = [
  // 26 Capital A-Z picture anchor cards
  ...ALPHABET_ANCHORS.map((item, idx) => ({
    id: `fc-nur-eng-az-${item.letter.toLowerCase()}`,
    kgClass: 'Nursery' as const,
    subject: 'english' as const,
    category: 'alphabet_picture' as const,
    deckTitle: 'Capital A–Z Alphabet Pictures',
    frontPrimary: item.letter,
    frontSecondary: 'Tap card to see the picture word!',
    backTitle: `${item.letter} for ${item.word}`,
    backSubtitle: item.sound,
    instruction: 'Look at the big capital letter, tap Listen, and flip the card!',
    audioText: `${item.letter}. ${item.letter} for ${item.word}.`,
    pictureId: item.picId,
    published: true,
    orderIndex: idx + 1,
  })),
  // 8 Nursery Picture Vocabulary cards (Fruits, Animals, Toys, Classroom)
  ...[
    { word: 'Banana', picId: 'pic-fruit-banana', cue: 'Yellow fruit' },
    { word: 'Cow', picId: 'pic-anim-cow', cue: 'Farm animal says Moo' },
    { word: 'Rabbit', picId: 'pic-anim-rabbit', cue: 'Hops with long ears' },
    { word: 'Teddy', picId: 'pic-toy-teddy', cue: 'Soft cuddly toy' },
    { word: 'Bus', picId: 'pic-veh-bus', cue: 'Yellow school bus' },
    { word: 'Pencil', picId: 'pic-class-pencil', cue: 'Used for drawing' },
    { word: 'Book', picId: 'pic-class-book', cue: 'Picture storybook' },
    { word: 'Sunflower', picId: 'pic-flower-sunflower', cue: 'Bright yellow flower' },
  ].map((v, idx) => ({
    id: `fc-nur-eng-voc-${idx + 1}`,
    kgClass: 'Nursery' as const,
    subject: 'english' as const,
    category: 'vocabulary_picture' as const,
    deckTitle: 'My First Picture Words',
    frontPrimary: 'What is this picture?',
    frontSecondary: 'Look carefully and tap to reveal!',
    backTitle: v.word,
    backSubtitle: v.cue,
    instruction: 'Name the picture out loud, then tap the card to check.',
    audioText: `${v.word}. ${v.cue}.`,
    pictureId: v.picId,
    published: true,
    orderIndex: 30 + idx,
  })),
];

const LKG_ENGLISH_CARDS: KgFlashcardItem[] = [
  // 26 Capital & Small matching cards
  ...ALPHABET_ANCHORS.map((item, idx) => ({
    id: `fc-lkg-eng-cap-${item.letter.toLowerCase()}`,
    kgClass: 'LKG' as const,
    subject: 'english' as const,
    category: 'capital_small' as const,
    deckTitle: 'Capital & Small Letters (Aa–Zz)',
    frontPrimary: `${item.letter} ${item.letter.toLowerCase()}`,
    frontSecondary: `Capital ${item.letter} & small ${item.letter.toLowerCase()}`,
    backTitle: `${item.letter}${item.letter.toLowerCase()} — ${item.word}`,
    backSubtitle: `${item.word} begins with letter ${item.letter}`,
    instruction: 'Compare capital and small letter shapes, then flip to see the word.',
    audioText: `Capital ${item.letter}, small ${item.letter.toLowerCase()}. ${item.word}.`,
    pictureId: item.picId,
    published: true,
    orderIndex: idx + 1,
  })),
  // 10 Simple Word Recognition cards for LKG
  ...[
    { word: 'CAT', picId: 'pic-alpha-c', clue: 'C - A - T' },
    { word: 'DOG', picId: 'pic-alpha-d', clue: 'D - O - G' },
    { word: 'SUN', picId: 'pic-alpha-s', clue: 'S - U - N' },
    { word: 'HAT', picId: 'pic-alpha-h', clue: 'H - A - T' },
    { word: 'CUP', picId: 'pic-house-cup', clue: 'C - U - P' },
    { word: 'BUS', picId: 'pic-veh-bus', clue: 'B - U - S' },
    { word: 'CAR', picId: 'pic-veh-car', clue: 'C - A - R' },
    { word: 'BAG', picId: 'pic-class-bag', clue: 'B - A - G' },
    { word: 'PEN', picId: 'pic-class-pen', clue: 'P - E - N' },
    { word: 'BED', picId: 'pic-house-bed', clue: 'B - E - D' },
  ].map((w, idx) => ({
    id: `fc-lkg-eng-wrd-${idx + 1}`,
    kgClass: 'LKG' as const,
    subject: 'english' as const,
    category: 'word_recognition' as const,
    deckTitle: '3-Letter Word Recognition',
    frontPrimary: w.word,
    frontSecondary: 'Read the 3-letter word!',
    backTitle: `${w.word} (${w.clue})`,
    backSubtitle: `Look at the picture for ${w.word}`,
    instruction: 'Say each letter aloud and read the whole word.',
    audioText: `${w.word}. ${w.clue}.`,
    pictureId: w.picId,
    published: true,
    orderIndex: 30 + idx,
  })),
];

const UKG_ENGLISH_CARDS: KgFlashcardItem[] = [
  // 12 UKG Beginning & Ending Letter Recognition cards
  ...[
    { word: 'HEN', start: 'H', end: 'N', picId: 'pic-bird-hen' },
    { word: 'POT', start: 'P', end: 'T', picId: 'pic-house-pot' },
    { word: 'BUG', start: 'B', end: 'G', picId: 'pic-anim-bug' },
    { word: 'FAN', start: 'F', end: 'N', picId: 'pic-house-fan' },
    { word: 'PIN', start: 'P', end: 'N', picId: 'pic-house-pin' },
    { word: 'BOX', start: 'B', end: 'X', picId: 'pic-house-box' },
    { word: 'BAT', start: 'B', end: 'T', picId: 'pic-toy-bat' },
    { word: 'VAN', start: 'V', end: 'N', picId: 'pic-alpha-v' },
    { word: 'JUG', start: 'J', end: 'G', picId: 'pic-alpha-j' },
    { word: 'CAT', start: 'C', end: 'T', picId: 'pic-alpha-c' },
    { word: 'SUN', start: 'S', end: 'N', picId: 'pic-alpha-s' },
    { word: 'CAR', start: 'C', end: 'R', picId: 'pic-veh-car' },
  ].map((item, idx) => ({
    id: `fc-ukg-eng-be-${idx + 1}`,
    kgClass: 'UKG' as const,
    subject: 'english' as const,
    category: 'alphabet_az' as const,
    deckTitle: 'Beginning & Ending Letters',
    frontPrimary: `${item.word[0]} _ ${item.word[2]}`,
    frontSecondary: `Word clue: Starts with ${item.start}, ends with ${item.end}`,
    backTitle: item.word,
    backSubtitle: `Beginning letter: ${item.start} • Ending letter: ${item.end}`,
    instruction: 'Guess the missing middle vowel and flip to check the spelling!',
    audioText: `${item.word}. Starts with ${item.start} and ends with ${item.end}.`,
    pictureId: item.picId,
    published: true,
    orderIndex: idx + 1,
  })),
  // 10 UKG Sight Words & Simple Picture Sentences
  ...[
    { front: 'I see a ___', word: 'I see a cat.', sub: 'Sight words: I, see, a', picId: 'pic-alpha-c' },
    { front: 'The ___ is bright.', word: 'The sun is bright.', sub: 'Sight words: The, is', picId: 'pic-alpha-s' },
    { front: 'This is my ___', word: 'This is my bag.', sub: 'Sight words: This, is, my', picId: 'pic-class-bag' },
    { front: 'A red ___', word: 'A red apple.', sub: 'Describing word: red', picId: 'pic-alpha-a' },
    { front: 'I have a ___', word: 'I have a book.', sub: 'Sight words: I, have, a', picId: 'pic-class-book' },
    { front: 'Look at the ___', word: 'Look at the kite.', sub: 'Action phrase: Look at', picId: 'pic-alpha-k' },
    { front: 'We ride a ___', word: 'We ride a bus.', sub: 'Sight word: We', picId: 'pic-veh-bus' },
    { front: 'It is a ___', word: 'It is a rose.', sub: 'Sight words: It, is, a', picId: 'pic-alpha-r' },
    { front: 'My ___ is soft.', word: 'My bed is soft.', sub: 'Describing word: soft', picId: 'pic-house-bed' },
    { front: 'The ___ can swim.', word: 'The fish can swim.', sub: 'Sight word: can', picId: 'pic-alpha-f' },
  ].map((s, idx) => ({
    id: `fc-ukg-eng-snt-${idx + 1}`,
    kgClass: 'UKG' as const,
    subject: 'english' as const,
    category: 'word_recognition' as const,
    deckTitle: 'Sight Words & Short Sentences',
    frontPrimary: s.front,
    frontSecondary: 'Read the sight words & name the picture',
    backTitle: s.word,
    backSubtitle: s.sub,
    instruction: 'Read the sentence smoothly with the picture clue, then flip!',
    audioText: s.word,
    pictureId: s.picId,
    published: true,
    orderIndex: 20 + idx,
  })),
];

const NURSERY_PHONICS_CARDS: KgFlashcardItem[] = [
  ...[
    { letter: 'A', sound: 'a-a-a', word: 'Apple', picId: 'pic-alpha-a' },
    { letter: 'B', sound: 'buh-buh', word: 'Ball', picId: 'pic-alpha-b' },
    { letter: 'C', sound: 'kuh-kuh', word: 'Cat', picId: 'pic-alpha-c' },
    { letter: 'D', sound: 'duh-duh', word: 'Dog', picId: 'pic-alpha-d' },
    { letter: 'E', sound: 'eh-eh', word: 'Elephant', picId: 'pic-alpha-e' },
    { letter: 'F', sound: 'fff-fff', word: 'Fish', picId: 'pic-alpha-f' },
    { letter: 'L', sound: 'lll-lll', word: 'Lion', picId: 'pic-alpha-l' },
    { letter: 'M', sound: 'mmm-mmm', word: 'Mango', picId: 'pic-alpha-m' },
    { letter: 'P', sound: 'puh-puh', word: 'Parrot', picId: 'pic-alpha-p' },
    { letter: 'R', sound: 'rrr-rrr', word: 'Rose', picId: 'pic-alpha-r' },
    { letter: 'S', sound: 'sss-sss', word: 'Sun', picId: 'pic-alpha-s' },
    { letter: 'T', sound: 'tuh-tuh', word: 'Tiger', picId: 'pic-alpha-t' },
  ].map((p, idx) => ({
    id: `fc-nur-pho-${p.letter.toLowerCase()}`,
    kgClass: 'Nursery' as const,
    subject: 'english-phonics' as const,
    category: 'sound_picture_match' as const,
    deckTitle: 'First Letter Sounds & Pictures',
    frontPrimary: p.letter,
    frontSecondary: `Sound: "${p.sound}"`,
    backTitle: `${p.letter} says "${p.sound}" — ${p.word}`,
    backSubtitle: `Tap Listen and repeat "${p.sound}"`,
    instruction: 'Make the fun sound aloud with the picture!',
    audioText: `${p.letter} says ${p.sound}, as in ${p.word}.`,
    pictureId: p.picId,
    published: true,
    orderIndex: idx + 1,
  })),
];

const LKG_PHONICS_CARDS: KgFlashcardItem[] = [
  // Complete 26 letter sounds
  ...ALPHABET_ANCHORS.map((item, idx) => ({
    id: `fc-lkg-pho-az-${item.letter.toLowerCase()}`,
    kgClass: 'LKG' as const,
    subject: 'english-phonics' as const,
    category: 'letter_sound' as const,
    deckTitle: 'A–Z Letter Sound Cards',
    frontPrimary: `${item.letter} / ${item.letter.toLowerCase()}`,
    frontSecondary: 'What sound does this letter make?',
    backTitle: item.sound,
    backSubtitle: `Picture anchor: ${item.word}`,
    instruction: 'Say the phonetic sound before flipping the card!',
    audioText: `${item.letter}. ${item.sound}.`,
    pictureId: item.picId,
    published: true,
    orderIndex: idx + 1,
  })),
  // 8 LKG Rhyming word pairs
  ...[
    { pair: 'CAT – BAT', sound: '-at family', picId: 'pic-alpha-c' },
    { pair: 'SUN – BUN', sound: '-un family', picId: 'pic-alpha-s' },
    { pair: 'PEN – HEN', sound: '-en family', picId: 'pic-bird-hen' },
    { pair: 'DOG – LOG', sound: '-og family', picId: 'pic-alpha-d' },
    { pair: 'CAR – STAR', sound: '-ar family', picId: 'pic-veh-car' },
    { pair: 'BOX – FOX', sound: '-ox family', picId: 'pic-house-box' },
    { pair: 'FAN – VAN', sound: '-an family', picId: 'pic-alpha-v' },
    { pair: 'PIN – TIN', sound: '-in family', picId: 'pic-house-pin' },
  ].map((r, idx) => ({
    id: `fc-lkg-pho-rhy-${idx + 1}`,
    kgClass: 'LKG' as const,
    subject: 'english-phonics' as const,
    category: 'rhyming_words' as const,
    deckTitle: 'Rhyming Word Pairs',
    frontPrimary: r.pair.split('–')[0].trim(),
    frontSecondary: 'Which word rhymes with this?',
    backTitle: r.pair,
    backSubtitle: `Ending rhyme sound: ${r.sound}`,
    instruction: 'Listen to the ending rhyme sound!',
    audioText: `${r.pair}. Both end with ${r.sound}.`,
    pictureId: r.picId,
    published: true,
    orderIndex: 30 + idx,
  })),
];

const UKG_PHONICS_CARDS: KgFlashcardItem[] = [
  // 15 CVC Word Cards across all 5 short vowels (a, e, i, o, u)
  ...[
    { word: 'CAT', blend: 'c + a + t', vowel: 'Short a', picId: 'pic-alpha-c' },
    { word: 'BAT', blend: 'b + a + t', vowel: 'Short a', picId: 'pic-toy-bat' },
    { word: 'FAN', blend: 'f + a + n', vowel: 'Short a', picId: 'pic-house-fan' },
    { word: 'VAN', blend: 'v + a + n', vowel: 'Short a', picId: 'pic-alpha-v' },
    { word: 'BAG', blend: 'b + a + g', vowel: 'Short a', picId: 'pic-class-bag' },
    { word: 'PEN', blend: 'p + e + n', vowel: 'Short e', picId: 'pic-class-pen' },
    { word: 'HEN', blend: 'h + e + n', vowel: 'Short e', picId: 'pic-bird-hen' },
    { word: 'BED', blend: 'b + e + d', vowel: 'Short e', picId: 'pic-house-bed' },
    { word: 'PIN', blend: 'p + i + n', vowel: 'Short i', picId: 'pic-house-pin' },
    { word: 'DOG', blend: 'd + o + g', vowel: 'Short o', picId: 'pic-alpha-d' },
    { word: 'POT', blend: 'p + o + t', vowel: 'Short o', picId: 'pic-house-pot' },
    { word: 'BOX', blend: 'b + o + x', vowel: 'Short o', picId: 'pic-house-box' },
    { word: 'CUP', blend: 'c + u + p', vowel: 'Short u', picId: 'pic-house-cup' },
    { word: 'SUN', blend: 's + u + n', vowel: 'Short u', picId: 'pic-alpha-s' },
    { word: 'BUG', blend: 'b + u + g', vowel: 'Short u', picId: 'pic-anim-bug' },
  ].map((c, idx) => ({
    id: `fc-ukg-pho-cvc-${idx + 1}`,
    kgClass: 'UKG' as const,
    subject: 'english-phonics' as const,
    category: 'cvc_words' as const,
    deckTitle: 'CVC Sound Blending Cards',
    frontPrimary: c.word,
    frontSecondary: `Blend the sounds (${c.vowel})`,
    backTitle: `${c.blend} → ${c.word}`,
    backSubtitle: `Beginning: ${c.word[0]} • Middle: ${c.word[1]} • Ending: ${c.word[2]}`,
    instruction: 'Blend the 3 phonetic sounds together smoothly!',
    audioText: `${c.blend} makes ${c.word}.`,
    pictureId: c.picId,
    published: true,
    orderIndex: idx + 1,
  })),
];

const NURSERY_MATH_CARDS: KgFlashcardItem[] = [
  // Numbers 1 to 20 with countable picture objects
  ...Array.from({ length: 20 }, (_, i) => {
    const n = i + 1;
    const pics = ['pic-count-stars', 'pic-count-apples', 'pic-count-balloons', 'pic-count-ducks', 'pic-count-flowers'];
    const picId = pics[i % pics.length];
    return {
      id: `fc-nur-math-num-${n}`,
      kgClass: 'Nursery' as const,
      subject: 'mathematics' as const,
      category: 'counting_picture' as const,
      deckTitle: 'Numbers 1–20 Counting Pictures',
      frontPrimary: String(n),
      frontSecondary: 'Count the pictures together!',
      backTitle: `${n} — ${NUMBER_WORDS_1_TO_20[i]}`,
      backSubtitle: `There are ${n} objects shown`,
      instruction: 'Point and count each picture one by one!',
      audioText: `Number ${n}. Count ${n}.`,
      pictureId: picId,
      countingQuantity: n,
      published: true,
      orderIndex: n,
    };
  }),
  // 6 Basic Colours
  ...[
    { name: 'Red', picId: 'pic-colour-red', cue: 'Like an Apple' },
    { name: 'Blue', picId: 'pic-colour-blue', cue: 'Like the Sky' },
    { name: 'Yellow', picId: 'pic-colour-yellow', cue: 'Like the Sun' },
    { name: 'Green', picId: 'pic-colour-green', cue: 'Like a Leaf' },
    { name: 'Orange', picId: 'pic-colour-orange', cue: 'Like a Carrot' },
    { name: 'Pink', picId: 'pic-colour-pink', cue: 'Like a Lotus' },
  ].map((c, idx) => ({
    id: `fc-nur-math-col-${idx + 1}`,
    kgClass: 'Nursery' as const,
    subject: 'mathematics' as const,
    category: 'colours' as const,
    deckTitle: 'Bright Basic Colours',
    frontPrimary: 'Which Colour?',
    frontSecondary: 'Look at the bright colour splash',
    backTitle: c.name,
    backSubtitle: c.cue,
    instruction: 'Name the colour, then flip to check!',
    audioText: `${c.name}. ${c.cue}.`,
    pictureId: c.picId,
    published: true,
    orderIndex: 25 + idx,
  })),
  // 5 Basic Shapes
  ...[
    { name: 'Circle', picId: 'pic-shape-circle', cue: 'Round shape' },
    { name: 'Square', picId: 'pic-shape-square', cue: '4 equal sides' },
    { name: 'Triangle', picId: 'pic-shape-triangle', cue: '3 sides' },
    { name: 'Star', picId: 'pic-shape-star', cue: '5 points' },
    { name: 'Heart', picId: 'pic-shape-heart', cue: 'Lovely shape' },
  ].map((s, idx) => ({
    id: `fc-nur-math-shp-${idx + 1}`,
    kgClass: 'Nursery' as const,
    subject: 'mathematics' as const,
    category: 'shapes' as const,
    deckTitle: 'My First Shapes',
    frontPrimary: 'Name the Shape',
    frontSecondary: 'Trace the shape in the air!',
    backTitle: s.name,
    backSubtitle: s.cue,
    instruction: 'Tap Listen and trace the shape with your finger.',
    audioText: `${s.name}. ${s.cue}.`,
    pictureId: s.picId,
    published: true,
    orderIndex: 35 + idx,
  })),
];

const LKG_MATH_CARDS: KgFlashcardItem[] = [
  // LKG Numbers 1-50 milestones & sequencing
  ...[5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map((num, idx) => ({
    id: `fc-lkg-math-seq-${num}`,
    kgClass: 'LKG' as const,
    subject: 'mathematics' as const,
    category: 'numbers' as const,
    deckTitle: 'Numbers 1–50 & Sequencing',
    frontPrimary: `${num - 1},  __,  ${num + 1}`,
    frontSecondary: `What number comes between ${num - 1} and ${num + 1}?`,
    backTitle: String(num),
    backSubtitle: `Sequence: ${num - 1}, ${num}, ${num + 1}`,
    instruction: 'Find the missing between number, then flip!',
    audioText: `Between ${num - 1} and ${num + 1} comes ${num}.`,
    pictureId: 'pic-count-stars',
    countingQuantity: Math.min(10, Math.max(1, num / 5)),
    published: true,
    orderIndex: idx + 1,
  })),
  // Number names 1-10 for LKG
  ...NUMBER_WORDS_1_TO_20.slice(0, 10).map((word, idx) => ({
    id: `fc-lkg-math-name-${idx + 1}`,
    kgClass: 'LKG' as const,
    subject: 'mathematics' as const,
    category: 'number_names' as const,
    deckTitle: 'Number Names (1–10)',
    frontPrimary: String(idx + 1),
    frontSecondary: 'Spell the number name!',
    backTitle: `${idx + 1} = ${word}`,
    backSubtitle: `Count ${idx + 1} ${idx === 0 ? 'Apple' : 'Apples'}`,
    instruction: 'Say the number and spell its name!',
    audioText: `${idx + 1}. ${word.split('').join(' ')}. ${word}.`,
    pictureId: 'pic-count-apples',
    countingQuantity: idx + 1,
    published: true,
    orderIndex: 15 + idx,
  })),
  // Picture addition cards for LKG
  ...[
    { a: 1, b: 1, picId: 'pic-count-apples' },
    { a: 2, b: 1, picId: 'pic-count-stars' },
    { a: 2, b: 2, picId: 'pic-count-balloons' },
    { a: 3, b: 1, picId: 'pic-count-ducks' },
    { a: 3, b: 2, picId: 'pic-count-flowers' },
    { a: 4, b: 1, picId: 'pic-count-apples' },
  ].map((eq, idx) => ({
    id: `fc-lkg-math-add-${idx + 1}`,
    kgClass: 'LKG' as const,
    subject: 'mathematics' as const,
    category: 'addition_subtraction' as const,
    deckTitle: 'Picture Addition Fun',
    frontPrimary: `${eq.a} + ${eq.b} = ?`,
    frontSecondary: `Add ${eq.a} and ${eq.b} together`,
    backTitle: `${eq.a} + ${eq.b} = ${eq.a + eq.b}`,
    backSubtitle: `Total = ${eq.a + eq.b} objects`,
    instruction: 'Count all the pictures together to add!',
    audioText: `${eq.a} plus ${eq.b} equals ${eq.a + eq.b}.`,
    pictureId: eq.picId,
    countingQuantity: eq.a + eq.b,
    published: true,
    orderIndex: 30 + idx,
  })),
];

const UKG_MATH_CARDS: KgFlashcardItem[] = [
  // UKG Numbers 1-100 & Tens/Ones
  ...[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((num, idx) => ({
    id: `fc-ukg-math-tens-${num}`,
    kgClass: 'UKG' as const,
    subject: 'mathematics' as const,
    category: 'numbers' as const,
    deckTitle: 'Counting by Tens (10–100)',
    frontPrimary: String(num),
    frontSecondary: `${num / 10} Tens and 0 Ones`,
    backTitle: `${num} (${num === 100 ? 'One Hundred' : `${num / 10} Tens`})`,
    backSubtitle: `Before: ${num - 1} • After: ${num + 1}`,
    instruction: 'Count by tens up to 100!',
    audioText: `${num}. ${num / 10} tens make ${num}.`,
    pictureId: 'pic-count-stars',
    countingQuantity: Math.min(10, num / 10),
    published: true,
    orderIndex: idx + 1,
  })),
  // UKG Greater, Less & Equal (> < =) cards
  ...[
    { left: 8, right: 3, sym: '>', word: 'is greater than', picId: 'pic-count-apples' },
    { left: 2, right: 7, sym: '<', word: 'is less than', picId: 'pic-count-balloons' },
    { left: 5, right: 5, sym: '=', word: 'is equal to', picId: 'pic-count-stars' },
    { left: 12, right: 9, sym: '>', word: 'is greater than', picId: 'pic-count-ducks' },
    { left: 6, right: 10, sym: '<', word: 'is less than', picId: 'pic-count-flowers' },
  ].map((cmp, idx) => ({
    id: `fc-ukg-math-cmp-${idx + 1}`,
    kgClass: 'UKG' as const,
    subject: 'mathematics' as const,
    category: 'numbers' as const,
    deckTitle: 'Greater, Less & Equal (> < =)',
    frontPrimary: `${cmp.left}  ?  ${cmp.right}`,
    frontSecondary: 'Choose >, < or =',
    backTitle: `${cmp.left} ${cmp.sym} ${cmp.right}`,
    backSubtitle: `${cmp.left} ${cmp.word} ${cmp.right}`,
    instruction: 'Remember: The alligator mouth opens to the bigger number!',
    audioText: `${cmp.left} ${cmp.word} ${cmp.right}.`,
    pictureId: cmp.picId,
    countingQuantity: cmp.left,
    published: true,
    orderIndex: 15 + idx,
  })),
  // UKG Picture Addition & Subtraction cards
  ...[
    { expr: '5 + 3', ans: 8, op: 'Addition', picId: 'pic-count-apples' },
    { expr: '6 + 4', ans: 10, op: 'Addition', picId: 'pic-count-stars' },
    { expr: '7 + 2', ans: 9, op: 'Addition', picId: 'pic-count-balloons' },
    { expr: '6 − 2', ans: 4, op: 'Subtraction', picId: 'pic-count-ducks' },
    { expr: '8 − 3', ans: 5, op: 'Subtraction', picId: 'pic-count-flowers' },
    { expr: '10 − 4', ans: 6, op: 'Subtraction', picId: 'pic-count-apples' },
  ].map((op, idx) => ({
    id: `fc-ukg-math-ops-${idx + 1}`,
    kgClass: 'UKG' as const,
    subject: 'mathematics' as const,
    category: 'addition_subtraction' as const,
    deckTitle: 'Picture Addition & Subtraction',
    frontPrimary: `${op.expr} = ?`,
    frontSecondary: `${op.op} practice`,
    backTitle: `${op.expr} = ${op.ans}`,
    backSubtitle: `Answer is ${op.ans}`,
    instruction: 'Solve with the visual objects, then flip to check!',
    audioText: `${op.expr} equals ${op.ans}.`,
    pictureId: op.picId,
    countingQuantity: op.ans,
    published: true,
    orderIndex: 25 + idx,
  })),
];

export const KG_DEFAULT_FLASHCARDS: KgFlashcardItem[] = [
  ...NURSERY_ENGLISH_CARDS,
  ...LKG_ENGLISH_CARDS,
  ...UKG_ENGLISH_CARDS,
  ...NURSERY_PHONICS_CARDS,
  ...LKG_PHONICS_CARDS,
  ...UKG_PHONICS_CARDS,
  ...NURSERY_MATH_CARDS,
  ...LKG_MATH_CARDS,
  ...UKG_MATH_CARDS,
];

export function getFlashcardsForClassSubject(
  kgClass: KgClassLevel,
  subject: KgSubjectId,
  allCards: KgFlashcardItem[] = KG_DEFAULT_FLASHCARDS,
  includeUnpublished = false
): KgFlashcardItem[] {
  return allCards
    .filter(
      (c) =>
        c.kgClass === kgClass &&
        c.subject === subject &&
        (includeUnpublished || c.published)
    )
    .sort((a, b) => a.orderIndex - b.orderIndex);
}
