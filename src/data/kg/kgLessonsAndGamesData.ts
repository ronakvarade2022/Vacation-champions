import type { KgClassLevel } from '../../types';
import type { KgSubjectId } from './kgFlashcardsData';

export type KgGameTypeId =
  | 'match_letter_picture'
  | 'match_word_picture'
  | 'identify_image'
  | 'drag_drop_match'
  | 'find_missing_letter'
  | 'count_objects_select_number'
  | 'match_number_quantity'
  | 'identify_shapes_colours'
  | 'find_odd_picture'
  | 'complete_pattern'
  | 'match_marathi_letter_picture'
  | 'match_hindi_letter_picture'
  | 'match_picture_name'
  | 'match_animal_home'
  | 'match_helper_tool'
  | 'sort_pictures'
  | 'good_vs_bad_habit'
  | 'what_should_i_do';

export interface KgVisualLessonCard {
  label: string;
  subLabel?: string;
  pictureId?: string;
  countingQuantity?: number;
  audioText: string;
  audioLang?: 'en-IN' | 'mr-IN' | 'hi-IN';
  phoneticHint?: string;
}

export interface KgWorksheetTask {
  title: string;
  instructions: string;
  items: string[];
}

export interface KgChapterQaCheck {
  question: string;
  answer: string;
  oralPrompt?: string;
}

export interface KgChapterTeachingGuide {
  term: 'Term 1' | 'Term 2' | 'Term 3';
  monthUnit: string;
  introduction: string;
  learningObjectives: string[];
  teachingExplanation: string;
  keyConcepts: string[];
  everydayExamples: string[];
  teacherGuidedActivities: string[];
  independentExercises: string[];
  worksheet: KgWorksheetTask;
  revisionPoints: string[];
  assessmentChecks: KgChapterQaCheck[];
}

export interface KgLessonItem {
  id: string;
  kgClass: KgClassLevel;
  subject: KgSubjectId;
  term?: 'Term 1' | 'Term 2' | 'Term 3';
  monthUnit?: string;
  title: string;
  subtitle: string;
  objective: string;
  heroPictureId?: string;
  heroEmoji: string;
  audioNarration: string;
  audioLang?: 'en-IN' | 'mr-IN' | 'hi-IN';
  customAudioUrl?: string;
  cards: KgVisualLessonCard[];
  teachingGuide?: KgChapterTeachingGuide;
  published: boolean;
  orderIndex: number;
}

export interface KgListenSoundItem {
  id: string;
  kgClass: KgClassLevel;
  subject: KgSubjectId;
  title: string;
  displayToken: string;
  phoneticHint: string;
  audioText: string;
  audioLang?: 'en-IN' | 'mr-IN' | 'hi-IN';
  pictureId?: string;
  countingQuantity?: number;
}

export interface KgMatchPair {
  id: string;
  promptLabel: string;
  targetPictureId: string;
  targetCount?: number;
  targetCaption: string;
}

export interface KgSortingTask {
  bucketA: { id: string; label: string; emoji: string };
  bucketB: { id: string; label: string; emoji: string };
  items: Array<{
    id: string;
    label: string;
    pictureId: string;
    correctBucket: 'A' | 'B';
  }>;
}

export interface KgGameActivity {
  id: string;
  kgClass: KgClassLevel;
  subject: KgSubjectId;
  gameType: KgGameTypeId;
  title: string;
  instruction: string;
  audioPrompt: string;
  audioLang?: 'en-IN' | 'mr-IN' | 'hi-IN';
  // Option-based games (identify_image, find_missing_letter, count_objects_select_number, identify_shapes_colours, find_odd_picture, complete_pattern)
  promptText?: string;
  promptPictureId?: string;
  promptCount?: number;
  patternSequence?: Array<{ label: string; pictureId?: string; isMissing?: boolean }>;
  options?: Array<{
    id: string;
    label: string;
    pictureId?: string;
    countingQuantity?: number;
    isCorrect: boolean;
  }>;
  // Pair matching / drag-and-drop games
  pairs?: KgMatchPair[];
  // Picture-based two-bucket sorting game
  sortingTask?: KgSortingTask;
}

export interface KgPracticeOrAssessmentQuestion {
  id: string;
  kgClass: KgClassLevel;
  subject: KgSubjectId;
  kind: 'practice' | 'assessment';
  prompt: string;
  audioText: string;
  audioLang?: 'en-IN' | 'mr-IN' | 'hi-IN';
  promptPictureId?: string;
  promptCount?: number;
  options: Array<{
    id: string;
    label: string;
    pictureId?: string;
    countingQuantity?: number;
    isCorrect: boolean;
  }>;
  encouragement: string;
}

// ============================================================================
// 1. AGE-DIFFERENTIATED ILLUSTRATED LESSONS (Nursery vs LKG vs UKG)
// ============================================================================

export const KG_DEFAULT_LESSONS: KgLessonItem[] = [
  // --- NURSERY ENGLISH ---
  {
    id: 'les-nur-eng-1',
    kgClass: 'Nursery',
    subject: 'english',
    title: 'Meet Capital Letters A to F',
    subtitle: 'Big colourful capital letters with matching pictures',
    objective: 'Recognize A, B, C, D, E, F with happy pictures.',
    heroPictureId: 'pic-alpha-a',
    heroEmoji: '🍎',
    audioNarration: 'Hello little star! Today let us meet big capital letters A, B, C, D, E and F with bright pictures!',
    cards: [
      { label: 'A — Apple', subLabel: 'Red crisp Apple', pictureId: 'pic-alpha-a', audioText: 'A for Apple' },
      { label: 'B — Ball', subLabel: 'Bouncy blue Ball', pictureId: 'pic-alpha-b', audioText: 'B for Ball' },
      { label: 'C — Cat', subLabel: 'Meow says the Cat', pictureId: 'pic-alpha-c', audioText: 'C for Cat' },
      { label: 'D — Dog', subLabel: 'Woof says the Dog', pictureId: 'pic-alpha-d', audioText: 'D for Dog' },
      { label: 'E — Elephant', subLabel: 'Gentle big Elephant', pictureId: 'pic-alpha-e', audioText: 'E for Elephant' },
      { label: 'F — Fish', subLabel: 'Swimming little Fish', pictureId: 'pic-alpha-f', audioText: 'F for Fish' },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'les-nur-eng-2',
    kgClass: 'Nursery',
    subject: 'english',
    title: 'Everyday Picture Words: Fruits & Toys',
    subtitle: 'Point, name & listen to familiar objects around us',
    objective: 'Build picture vocabulary from everyday Nursery surroundings.',
    heroPictureId: 'pic-toy-teddy',
    heroEmoji: '🧸',
    audioNarration: 'Let us look at yummy fruits and fun toys! Tap any picture to hear its name.',
    cards: [
      { label: 'Mango', subLabel: 'Sweet yellow fruit', pictureId: 'pic-alpha-m', audioText: 'Mango' },
      { label: 'Banana', subLabel: 'Healthy fruit', pictureId: 'pic-fruit-banana', audioText: 'Banana' },
      { label: 'Teddy Bear', subLabel: 'Soft toy friend', pictureId: 'pic-toy-teddy', audioText: 'Teddy Bear' },
      { label: 'Kite', subLabel: 'Flies high in the sky', pictureId: 'pic-alpha-k', audioText: 'Kite' },
    ],
    published: true,
    orderIndex: 2,
  },
  {
    id: 'les-nur-eng-3',
    kgClass: 'Nursery',
    subject: 'english',
    title: 'Magic Polite Words & Greetings',
    subtitle: 'Please, Thank You, Sorry & Good Morning!',
    objective: 'Use kind greeting and polite words every day.',
    heroPictureId: 'pic-alpha-s',
    heroEmoji: '🌟',
    audioNarration: 'Magic polite words make everyone smile! Good Morning, Please, Thank You and Sorry.',
    cards: [
      { label: 'Good Morning!', subLabel: 'When the Sun wakes up', pictureId: 'pic-alpha-s', audioText: 'Good Morning!' },
      { label: 'Thank You!', subLabel: 'When someone shares a gift', pictureId: 'pic-house-box', audioText: 'Thank You!' },
      { label: 'Please!', subLabel: 'When asking nicely', pictureId: 'pic-house-cup', audioText: 'Please!' },
      { label: 'Well Done!', subLabel: 'Be proud of sharing', pictureId: 'pic-shape-star', audioText: 'Well Done!' },
    ],
    published: true,
    orderIndex: 3,
  },

  // --- LKG ENGLISH ---
  {
    id: 'les-lkg-eng-1',
    kgClass: 'LKG',
    subject: 'english',
    title: 'Capital & Small Friends (Aa – Hh)',
    subtitle: 'Match big Mama letters with small Baby letters',
    objective: 'Pair uppercase and lowercase letters accurately.',
    heroPictureId: 'pic-alpha-c',
    heroEmoji: '🔤',
    audioNarration: 'In Junior KG, every big Capital letter has a little Small letter friend! Let us match A a, B b, C c and more.',
    cards: [
      { label: 'A  •  a', subLabel: 'Apple starts with Aa', pictureId: 'pic-alpha-a', audioText: 'Big A, small a, Apple' },
      { label: 'B  •  b', subLabel: 'Ball starts with Bb', pictureId: 'pic-alpha-b', audioText: 'Big B, small b, Ball' },
      { label: 'C  •  c', subLabel: 'Cat starts with Cc', pictureId: 'pic-alpha-c', audioText: 'Big C, small c, Cat' },
      { label: 'D  •  d', subLabel: 'Duck starts with Dd', pictureId: 'pic-bird-duck', audioText: 'Big D, small d, Duck' },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'les-lkg-eng-2',
    kgClass: 'LKG',
    subject: 'english',
    title: 'First 3-Letter Picture Words',
    subtitle: 'Read simple words using letter buddies',
    objective: 'Recognize common 3-letter words paired with clear illustrations.',
    heroPictureId: 'pic-veh-bus',
    heroEmoji: '🚌',
    audioNarration: 'Let us read easy three-letter words together: C-A-T Cat, B-U-S Bus, S-U-N Sun, C-U-P Cup!',
    cards: [
      { label: 'CAT', subLabel: 'C + A + T', pictureId: 'pic-alpha-c', audioText: 'Cat' },
      { label: 'BUS', subLabel: 'B + U + S', pictureId: 'pic-veh-bus', audioText: 'Bus' },
      { label: 'SUN', subLabel: 'S + U + N', pictureId: 'pic-alpha-s', audioText: 'Sun' },
      { label: 'CUP', subLabel: 'C + U + P', pictureId: 'pic-house-cup', audioText: 'Cup' },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- UKG ENGLISH ---
  {
    id: 'les-ukg-eng-1',
    kgClass: 'UKG',
    subject: 'english',
    title: 'Word Building: Beginning & Ending Sounds',
    subtitle: 'Spot first and last letters in CVC words',
    objective: 'Identify beginning and ending letters to build full words.',
    heroPictureId: 'pic-bird-hen',
    heroEmoji: '🐔',
    audioNarration: 'In Senior KG, we are word detectives! Listen to the beginning and ending letters of Hen, Pot, Bug and Fan.',
    cards: [
      { label: 'H _ N → HEN', subLabel: 'Starts with H, ends with N', pictureId: 'pic-bird-hen', audioText: 'H, e, n, Hen' },
      { label: 'P _ T → POT', subLabel: 'Starts with P, ends with T', pictureId: 'pic-house-pot', audioText: 'P, o, t, Pot' },
      { label: 'B _ G → BUG', subLabel: 'Starts with B, ends with G', pictureId: 'pic-anim-bug', audioText: 'B, u, g, Bug' },
      { label: 'F _ N → FAN', subLabel: 'Starts with F, ends with N', pictureId: 'pic-house-fan', audioText: 'F, a, n, Fan' },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'les-ukg-eng-2',
    kgClass: 'UKG',
    subject: 'english',
    title: 'Sight Words & Short Picture Sentences',
    subtitle: 'Read "I see...", "The sun is...", "This is my..."',
    objective: 'Read 4-word beginner sentences using sight words + picture clues.',
    heroPictureId: 'pic-class-book',
    heroEmoji: '📖',
    audioNarration: 'Let us read real sentences! Tap each picture card to hear the full sentence read slowly.',
    cards: [
      { label: 'I see a cat.', subLabel: 'Sight words: I, see, a', pictureId: 'pic-alpha-c', audioText: 'I see a cat.' },
      { label: 'The sun is yellow.', subLabel: 'Sight words: The, is', pictureId: 'pic-alpha-s', audioText: 'The sun is yellow.' },
      { label: 'This is my bag.', subLabel: 'Sight words: This, is, my', pictureId: 'pic-class-bag', audioText: 'This is my bag.' },
      { label: 'A red rose.', subLabel: 'Colour + flower', pictureId: 'pic-alpha-r', audioText: 'A red rose.' },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- NURSERY PHONICS ---
  {
    id: 'les-nur-pho-1',
    kgClass: 'Nursery',
    subject: 'english-phonics',
    title: 'Happy Letter Sounds Song (/a/, /b/, /c/, /s/)',
    subtitle: 'Listen to how letters sing!',
    objective: 'Hear and imitate gentle beginning phonetic sounds.',
    heroPictureId: 'pic-alpha-a',
    heroEmoji: '🎵',
    audioNarration: 'Every letter has a happy sound! A says a-a Apple! B says buh-buh Ball! S says sss Sun!',
    cards: [
      { label: 'A says /æ/', subLabel: 'a-a-Apple', pictureId: 'pic-alpha-a', audioText: 'A says ah ah Apple' },
      { label: 'B says /b/', subLabel: 'buh-buh-Ball', pictureId: 'pic-alpha-b', audioText: 'B says buh buh Ball' },
      { label: 'C says /k/', subLabel: 'kuh-kuh-Cat', pictureId: 'pic-alpha-c', audioText: 'C says kuh kuh Cat' },
      { label: 'S says /s/', subLabel: 'sss-Sun', pictureId: 'pic-alpha-s', audioText: 'S says sss Sun' },
    ],
    published: true,
    orderIndex: 1,
  },

  // --- LKG PHONICS ---
  {
    id: 'les-lkg-pho-1',
    kgClass: 'LKG',
    subject: 'english-phonics',
    title: 'Beginning Sound Detectives',
    subtitle: 'Hear the first sound of every picture word',
    objective: 'Isolate initial consonant and short vowel sounds.',
    heroPictureId: 'pic-alpha-p',
    heroEmoji: '🦜',
    audioNarration: 'Listen closely to the very first sound! Mango starts with mmm, Parrot starts with puh, Tiger starts with tuh!',
    cards: [
      { label: '/m/ — Mango', subLabel: 'First sound: mmm', pictureId: 'pic-alpha-m', audioText: 'Mmm Mango' },
      { label: '/p/ — Parrot', subLabel: 'First sound: puh', pictureId: 'pic-alpha-p', audioText: 'Puh Parrot' },
      { label: '/t/ — Tiger', subLabel: 'First sound: tuh', pictureId: 'pic-alpha-t', audioText: 'Tuh Tiger' },
      { label: '/r/ — Rabbit', subLabel: 'First sound: rrr', pictureId: 'pic-anim-rabbit', audioText: 'Rrr Rabbit' },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'les-lkg-pho-2',
    kgClass: 'LKG',
    subject: 'english-phonics',
    title: 'Fun Rhyming Word Families',
    subtitle: 'Words that sound alike at the end!',
    objective: 'Recognize rhyming pairs like Cat–Bat and Pen–Hen.',
    heroPictureId: 'pic-toy-bat',
    heroEmoji: '🎶',
    audioNarration: 'Rhyming words have the same ending music! Listen: Cat and Bat! Pen and Hen! Fan and Van!',
    cards: [
      { label: 'Cat  •  Bat', subLabel: 'Both end with -at', pictureId: 'pic-toy-bat', audioText: 'Cat rhymes with Bat' },
      { label: 'Pen  •  Hen', subLabel: 'Both end with -en', pictureId: 'pic-bird-hen', audioText: 'Pen rhymes with Hen' },
      { label: 'Fan  •  Van', subLabel: 'Both end with -an', pictureId: 'pic-alpha-v', audioText: 'Fan rhymes with Van' },
      { label: 'Car  •  Star', subLabel: 'Both end with -ar', pictureId: 'pic-shape-star', audioText: 'Car rhymes with Star' },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- UKG PHONICS ---
  {
    id: 'les-ukg-pho-1',
    kgClass: 'UKG',
    subject: 'english-phonics',
    title: 'Short Vowel CVC Sound Blending (a, e, i, o, u)',
    subtitle: 'Tap 3 sounds and blend them into a word!',
    objective: 'Blend consonant-vowel-consonant sounds smoothly.',
    heroPictureId: 'pic-house-cup',
    heroEmoji: '🔤',
    audioNarration: 'Let us blend three sounds together! Buh-uh-guh makes Bug! Kuh-uh-puh makes Cup! Puh-ih-nuh makes Pin!',
    cards: [
      { label: 'c - a - t → CAT', subLabel: 'Short /æ/ middle vowel', pictureId: 'pic-alpha-c', audioText: 'kuh ah tuh, Cat' },
      { label: 'p - e - n → PEN', subLabel: 'Short /ɛ/ middle vowel', pictureId: 'pic-class-pen', audioText: 'puh eh nuh, Pen' },
      { label: 'p - i - n → PIN', subLabel: 'Short /ɪ/ middle vowel', pictureId: 'pic-house-pin', audioText: 'puh ih nuh, Pin' },
      { label: 'p - o - t → POT', subLabel: 'Short /ɒ/ middle vowel', pictureId: 'pic-house-pot', audioText: 'puh oh tuh, Pot' },
      { label: 'c - u - p → CUP', subLabel: 'Short /ʌ/ middle vowel', pictureId: 'pic-house-cup', audioText: 'kuh uh puh, Cup' },
    ],
    published: true,
    orderIndex: 1,
  },

  // --- NURSERY MATHEMATICS ---
  {
    id: 'les-nur-math-1',
    kgClass: 'Nursery',
    subject: 'mathematics',
    title: 'Count Picture Objects 1 to 10',
    subtitle: 'Point, count slowly & smile!',
    objective: 'Match numbers 1–10 with real visual quantities.',
    heroPictureId: 'pic-count-stars',
    heroEmoji: '⭐',
    audioNarration: 'Let us count bright stars and juicy apples! Touch each picture as you count: One, Two, Three, Four, Five!',
    cards: [
      { label: '1 Apple', subLabel: 'One', pictureId: 'pic-count-apples', countingQuantity: 1, audioText: '1 Apple' },
      { label: '2 Ducks', subLabel: 'One, Two', pictureId: 'pic-count-ducks', countingQuantity: 2, audioText: '1, 2. Two Ducks' },
      { label: '3 Balloons', subLabel: 'One, Two, Three', pictureId: 'pic-count-balloons', countingQuantity: 3, audioText: '1, 2, 3. Three Balloons' },
      { label: '5 Stars', subLabel: 'One to Five', pictureId: 'pic-count-stars', countingQuantity: 5, audioText: '1, 2, 3, 4, 5. Five Stars' },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'les-nur-math-2',
    kgClass: 'Nursery',
    subject: 'mathematics',
    title: 'Happy Shapes & Rainbow Colours',
    subtitle: 'Circle, Square, Triangle & primary colours',
    objective: 'Identify basic geometric shapes and colours visually.',
    heroPictureId: 'pic-shape-circle',
    heroEmoji: '🔺',
    audioNarration: 'Shapes and colours are everywhere! A red Circle is round, a blue Square has four equal sides, and a green Triangle has three sides!',
    cards: [
      { label: 'Red Circle', subLabel: 'Round & round', pictureId: 'pic-shape-circle', audioText: 'Red Circle' },
      { label: 'Blue Square', subLabel: '4 equal sides', pictureId: 'pic-shape-square', audioText: 'Blue Square' },
      { label: 'Green Triangle', subLabel: '3 sides & 3 corners', pictureId: 'pic-shape-triangle', audioText: 'Green Triangle' },
      { label: 'Yellow Star', subLabel: 'Twinkle shape', pictureId: 'pic-shape-star', audioText: 'Yellow Star' },
    ],
    published: true,
    orderIndex: 2,
  },
  {
    id: 'les-nur-math-3',
    kgClass: 'Nursery',
    subject: 'mathematics',
    title: 'Big & Small, More & Less',
    subtitle: 'Pre-math picture comparisons',
    objective: 'Compare sizes and quantities visually.',
    heroPictureId: 'pic-alpha-e',
    heroEmoji: '🐘',
    audioNarration: 'Compare with your eyes! An Elephant is BIG and a Ladybug is SMALL. 5 Apples are MORE and 1 Apple is LESS!',
    cards: [
      { label: 'BIG Elephant', subLabel: 'Large size', pictureId: 'pic-alpha-e', audioText: 'Big Elephant' },
      { label: 'SMALL Bug', subLabel: 'Tiny size', pictureId: 'pic-anim-bug', audioText: 'Small Ladybug' },
      { label: 'MORE (6 Stars)', subLabel: 'Bigger group', pictureId: 'pic-count-stars', countingQuantity: 6, audioText: '6 stars is More' },
      { label: 'LESS (2 Stars)', subLabel: 'Smaller group', pictureId: 'pic-count-stars', countingQuantity: 2, audioText: '2 stars is Less' },
    ],
    published: true,
    orderIndex: 3,
  },

  // --- LKG MATHEMATICS ---
  {
    id: 'les-lkg-math-1',
    kgClass: 'LKG',
    subject: 'mathematics',
    title: 'Before, After & Between (Numbers 1–50)',
    subtitle: 'Number line hopping fun!',
    objective: 'Understand number order from 1 to 50.',
    heroPictureId: 'pic-count-balloons',
    heroEmoji: '🔢',
    audioNarration: 'Let us hop on the number train! Before 10 comes 9. After 10 comes 11. Between 14 and 16 comes 15!',
    cards: [
      { label: '9 → 10 → 11', subLabel: 'Before & After 10', pictureId: 'pic-count-balloons', countingQuantity: 10, audioText: '9, 10, 11' },
      { label: '14 → 15 → 16', subLabel: '15 is Between', pictureId: 'pic-count-stars', countingQuantity: 5, audioText: '15 comes between 14 and 16' },
      { label: '29 → 30 → 31', subLabel: 'Milestone 30', pictureId: 'pic-count-apples', countingQuantity: 6, audioText: '29, 30, 31' },
      { label: '48 → 49 → 50', subLabel: 'Up to 50!', pictureId: 'pic-count-flowers', countingQuantity: 8, audioText: '48, 49, 50' },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'les-lkg-math-2',
    kgClass: 'LKG',
    subject: 'mathematics',
    title: 'Picture Addition Fun (+)',
    subtitle: 'Put two groups of pictures together!',
    objective: 'Add small numbers up to 10 using pictures.',
    heroPictureId: 'pic-count-apples',
    heroEmoji: '➕',
    audioNarration: 'Addition means putting pictures together! 2 apples plus 2 apples make 4 apples! 3 stars plus 2 stars make 5 stars!',
    cards: [
      { label: '2 + 2 = 4 Apples', subLabel: 'Count them all', pictureId: 'pic-count-apples', countingQuantity: 4, audioText: '2 plus 2 equals 4' },
      { label: '3 + 2 = 5 Stars', subLabel: 'Five shining stars', pictureId: 'pic-count-stars', countingQuantity: 5, audioText: '3 plus 2 equals 5' },
      { label: '4 + 2 = 6 Balloons', subLabel: 'Six balloons', pictureId: 'pic-count-balloons', countingQuantity: 6, audioText: '4 plus 2 equals 6' },
    ],
    published: true,
    orderIndex: 2,
  },

  // --- UKG MATHEMATICS ---
  {
    id: 'les-ukg-math-1',
    kgClass: 'UKG',
    subject: 'mathematics',
    title: 'Greater, Less & Equal (> , < , =)',
    subtitle: 'Compare quantities like a smart Math Explorer!',
    objective: 'Use >, < and = symbols accurately.',
    heroPictureId: 'pic-count-ducks',
    heroEmoji: '🐊',
    audioNarration: 'The hungry alligator always opens its wide mouth toward the bigger number! 8 is greater than 3. 2 is less than 7. 5 equals 5!',
    cards: [
      { label: '8  >  3', subLabel: '8 is greater than 3', pictureId: 'pic-count-apples', countingQuantity: 8, audioText: '8 is greater than 3' },
      { label: '2  <  7', subLabel: '2 is less than 7', pictureId: 'pic-count-balloons', countingQuantity: 2, audioText: '2 is less than 7' },
      { label: '5  =  5', subLabel: 'Both sides are equal', pictureId: 'pic-count-stars', countingQuantity: 5, audioText: '5 is equal to 5' },
    ],
    published: true,
    orderIndex: 1,
  },
  {
    id: 'les-ukg-math-2',
    kgClass: 'UKG',
    subject: 'mathematics',
    title: 'Picture Addition & Subtraction (+ and −)',
    subtitle: 'Add together or take away objects',
    objective: 'Solve 1-digit addition and subtraction visually.',
    heroPictureId: 'pic-count-flowers',
    heroEmoji: '➖',
    audioNarration: 'Adding gives more, and subtracting means taking away! 6 flowers plus 4 flowers equals 10. 8 ducks minus 3 ducks leaves 5 ducks!',
    cards: [
      { label: '6 + 4 = 10', subLabel: '10 Flowers altogether', pictureId: 'pic-count-flowers', countingQuantity: 10, audioText: '6 plus 4 equals 10' },
      { label: '8 − 3 = 5', subLabel: '5 Ducks left', pictureId: 'pic-count-ducks', countingQuantity: 5, audioText: '8 minus 3 equals 5' },
      { label: '10 − 4 = 6', subLabel: '6 Apples left', pictureId: 'pic-count-apples', countingQuantity: 6, audioText: '10 minus 4 equals 6' },
    ],
    published: true,
    orderIndex: 2,
  },
];

// ============================================================================
// 2. LISTEN TAB SOUNDBOARD ITEMS
// ============================================================================

export function getListenSoundItems(kgClass: KgClassLevel, subject: KgSubjectId): KgListenSoundItem[] {
  if (subject === 'english') {
    if (kgClass === 'Nursery') {
      return [
        { id: 'lsn-n-e-1', kgClass, subject, title: 'Letter A', displayToken: 'A', phoneticHint: 'A for Apple', audioText: 'A. A for Apple.', pictureId: 'pic-alpha-a' },
        { id: 'lsn-n-e-2', kgClass, subject, title: 'Letter B', displayToken: 'B', phoneticHint: 'B for Ball', audioText: 'B. B for Ball.', pictureId: 'pic-alpha-b' },
        { id: 'lsn-n-e-3', kgClass, subject, title: 'Letter C', displayToken: 'C', phoneticHint: 'C for Cat', audioText: 'C. C for Cat.', pictureId: 'pic-alpha-c' },
        { id: 'lsn-n-e-4', kgClass, subject, title: 'Letter M', displayToken: 'M', phoneticHint: 'M for Mango', audioText: 'M. M for Mango.', pictureId: 'pic-alpha-m' },
        { id: 'lsn-n-e-5', kgClass, subject, title: 'Teddy', displayToken: 'Teddy', phoneticHint: 'Soft toy', audioText: 'Teddy Bear.', pictureId: 'pic-toy-teddy' },
        { id: 'lsn-n-e-6', kgClass, subject, title: 'Bus', displayToken: 'Bus', phoneticHint: 'School Bus', audioText: 'School Bus.', pictureId: 'pic-veh-bus' },
      ];
    }
    if (kgClass === 'LKG') {
      return [
        { id: 'lsn-l-e-1', kgClass, subject, title: 'Capital & Small Aa', displayToken: 'Aa', phoneticHint: 'Apple', audioText: 'Capital A, small a. Apple.', pictureId: 'pic-alpha-a' },
        { id: 'lsn-l-e-2', kgClass, subject, title: 'Capital & Small Ee', displayToken: 'Ee', phoneticHint: 'Elephant', audioText: 'Capital E, small e. Elephant.', pictureId: 'pic-alpha-e' },
        { id: 'lsn-l-e-3', kgClass, subject, title: 'Word: CAT', displayToken: 'CAT', phoneticHint: 'C - A - T', audioText: 'Cat. C, A, T.', pictureId: 'pic-alpha-c' },
        { id: 'lsn-l-e-4', kgClass, subject, title: 'Word: SUN', displayToken: 'SUN', phoneticHint: 'S - U - N', audioText: 'Sun. S, U, N.', pictureId: 'pic-alpha-s' },
        { id: 'lsn-l-e-5', kgClass, subject, title: 'Word: CUP', displayToken: 'CUP', phoneticHint: 'C - U - P', audioText: 'Cup. C, U, P.', pictureId: 'pic-house-cup' },
        { id: 'lsn-l-e-6', kgClass, subject, title: 'Word: BAG', displayToken: 'BAG', phoneticHint: 'B - A - G', audioText: 'Bag. B, A, G.', pictureId: 'pic-class-bag' },
      ];
    }
    return [
      { id: 'lsn-u-e-1', kgClass, subject, title: 'Word: HEN', displayToken: 'HEN', phoneticHint: 'Beginning H, Ending N', audioText: 'Hen. Starts with H, ends with N.', pictureId: 'pic-bird-hen' },
      { id: 'lsn-u-e-2', kgClass, subject, title: 'Word: POT', displayToken: 'POT', phoneticHint: 'Beginning P, Ending T', audioText: 'Pot. Starts with P, ends with T.', pictureId: 'pic-house-pot' },
      { id: 'lsn-u-e-3', kgClass, subject, title: 'Sentence 1', displayToken: 'I see a cat.', phoneticHint: 'Sight word sentence', audioText: 'I see a cat.', pictureId: 'pic-alpha-c' },
      { id: 'lsn-u-e-4', kgClass, subject, title: 'Sentence 2', displayToken: 'The sun is bright.', phoneticHint: 'Sight word sentence', audioText: 'The sun is bright.', pictureId: 'pic-alpha-s' },
      { id: 'lsn-u-e-5', kgClass, subject, title: 'Sentence 3', displayToken: 'This is my bag.', phoneticHint: 'Sight word sentence', audioText: 'This is my bag.', pictureId: 'pic-class-bag' },
      { id: 'lsn-u-e-6', kgClass, subject, title: 'Sentence 4', displayToken: 'A red rose.', phoneticHint: 'Describing phrase', audioText: 'A red rose.', pictureId: 'pic-alpha-r' },
    ];
  }

  if (subject === 'english-phonics') {
    if (kgClass === 'Nursery') {
      return [
        { id: 'lsn-n-p-1', kgClass, subject, title: '/æ/ Sound', displayToken: 'a-a-a', phoneticHint: 'Apple', audioText: 'ah ah Apple', pictureId: 'pic-alpha-a' },
        { id: 'lsn-n-p-2', kgClass, subject, title: '/b/ Sound', displayToken: 'buh-buh', phoneticHint: 'Ball', audioText: 'buh buh Ball', pictureId: 'pic-alpha-b' },
        { id: 'lsn-n-p-3', kgClass, subject, title: '/k/ Sound', displayToken: 'kuh-kuh', phoneticHint: 'Cat', audioText: 'kuh kuh Cat', pictureId: 'pic-alpha-c' },
        { id: 'lsn-n-p-4', kgClass, subject, title: '/s/ Sound', displayToken: 'sss', phoneticHint: 'Sun', audioText: 'sss Sun', pictureId: 'pic-alpha-s' },
        { id: 'lsn-n-p-5', kgClass, subject, title: '/m/ Sound', displayToken: 'mmm', phoneticHint: 'Mango', audioText: 'mmm Mango', pictureId: 'pic-alpha-m' },
        { id: 'lsn-n-p-6', kgClass, subject, title: '/f/ Sound', displayToken: 'fff', phoneticHint: 'Fish', audioText: 'fff Fish', pictureId: 'pic-alpha-f' },
      ];
    }
    if (kgClass === 'LKG') {
      return [
        { id: 'lsn-l-p-1', kgClass, subject, title: 'Beginning /p/', displayToken: 'puh', phoneticHint: 'Parrot', audioText: 'puh Parrot', pictureId: 'pic-alpha-p' },
        { id: 'lsn-l-p-2', kgClass, subject, title: 'Beginning /t/', displayToken: 'tuh', phoneticHint: 'Tiger', audioText: 'tuh Tiger', pictureId: 'pic-alpha-t' },
        { id: 'lsn-l-p-3', kgClass, subject, title: 'Beginning /l/', displayToken: 'lll', phoneticHint: 'Lion', audioText: 'lll Lion', pictureId: 'pic-alpha-l' },
        { id: 'lsn-l-p-4', kgClass, subject, title: 'Rhyme: -at', displayToken: 'CAT / BAT', phoneticHint: 'Rhyming pair', audioText: 'Cat and Bat', pictureId: 'pic-toy-bat' },
        { id: 'lsn-l-p-5', kgClass, subject, title: 'Rhyme: -en', displayToken: 'PEN / HEN', phoneticHint: 'Rhyming pair', audioText: 'Pen and Hen', pictureId: 'pic-bird-hen' },
        { id: 'lsn-l-p-6', kgClass, subject, title: 'Rhyme: -an', displayToken: 'FAN / VAN', phoneticHint: 'Rhyming pair', audioText: 'Fan and Van', pictureId: 'pic-house-fan' },
      ];
    }
    return [
      { id: 'lsn-u-p-1', kgClass, subject, title: 'Short a blend', displayToken: 'c-a-t → CAT', phoneticHint: 'Short a CVC', audioText: 'kuh ah tuh. Cat.', pictureId: 'pic-alpha-c' },
      { id: 'lsn-u-p-2', kgClass, subject, title: 'Short e blend', displayToken: 'b-e-d → BED', phoneticHint: 'Short e CVC', audioText: 'buh eh duh. Bed.', pictureId: 'pic-house-bed' },
      { id: 'lsn-u-p-3', kgClass, subject, title: 'Short i blend', displayToken: 'p-i-n → PIN', phoneticHint: 'Short i CVC', audioText: 'puh ih nuh. Pin.', pictureId: 'pic-house-pin' },
      { id: 'lsn-u-p-4', kgClass, subject, title: 'Short o blend', displayToken: 'p-o-t → POT', phoneticHint: 'Short o CVC', audioText: 'puh oh tuh. Pot.', pictureId: 'pic-house-pot' },
      { id: 'lsn-u-p-5', kgClass, subject, title: 'Short u blend', displayToken: 'b-u-g → BUG', phoneticHint: 'Short u CVC', audioText: 'buh uh guh. Bug.', pictureId: 'pic-anim-bug' },
      { id: 'lsn-u-p-6', kgClass, subject, title: 'Short u cup', displayToken: 'c-u-p → CUP', phoneticHint: 'Short u CVC', audioText: 'kuh uh puh. Cup.', pictureId: 'pic-house-cup' },
    ];
  }

  // Mathematics
  if (kgClass === 'Nursery') {
    return [
      { id: 'lsn-n-m-1', kgClass, subject, title: 'Count 1', displayToken: '1', phoneticHint: 'One Apple', audioText: 'One. 1 Apple.', pictureId: 'pic-count-apples', countingQuantity: 1 },
      { id: 'lsn-n-m-2', kgClass, subject, title: 'Count 3', displayToken: '3', phoneticHint: 'Three Stars', audioText: 'Three. 1, 2, 3 Stars.', pictureId: 'pic-count-stars', countingQuantity: 3 },
      { id: 'lsn-n-m-3', kgClass, subject, title: 'Count 5', displayToken: '5', phoneticHint: 'Five Balloons', audioText: 'Five. 5 Balloons.', pictureId: 'pic-count-balloons', countingQuantity: 5 },
      { id: 'lsn-n-m-4', kgClass, subject, title: 'Shape: Circle', displayToken: 'Circle', phoneticHint: 'Round shape', audioText: 'Circle. Round shape.', pictureId: 'pic-shape-circle' },
      { id: 'lsn-n-m-5', kgClass, subject, title: 'Shape: Triangle', displayToken: 'Triangle', phoneticHint: '3 sides', audioText: 'Triangle. 3 sides.', pictureId: 'pic-shape-triangle' },
      { id: 'lsn-n-m-6', kgClass, subject, title: 'Colour: Yellow', displayToken: 'Yellow', phoneticHint: 'Bright Yellow', audioText: 'Yellow colour.', pictureId: 'pic-colour-yellow' },
    ];
  }
  if (kgClass === 'LKG') {
    return [
      { id: 'lsn-l-m-1', kgClass, subject, title: 'Number 10', displayToken: '10 — Ten', phoneticHint: 'Ten Apples', audioText: 'Number 10. Ten.', pictureId: 'pic-count-apples', countingQuantity: 10 },
      { id: 'lsn-l-m-2', kgClass, subject, title: 'Number 20', displayToken: '20 — Twenty', phoneticHint: 'Double ten', audioText: 'Number 20. Twenty.', pictureId: 'pic-count-stars', countingQuantity: 10 },
      { id: 'lsn-l-m-3', kgClass, subject, title: 'Number 50', displayToken: '50 — Fifty', phoneticHint: 'Half of hundred', audioText: 'Number 50. Fifty.', pictureId: 'pic-count-balloons', countingQuantity: 5 },
      { id: 'lsn-l-m-4', kgClass, subject, title: 'Add: 2 + 1', displayToken: '2 + 1 = 3', phoneticHint: 'Picture Addition', audioText: '2 plus 1 equals 3.', pictureId: 'pic-count-ducks', countingQuantity: 3 },
      { id: 'lsn-l-m-5', kgClass, subject, title: 'Add: 3 + 2', displayToken: '3 + 2 = 5', phoneticHint: 'Picture Addition', audioText: '3 plus 2 equals 5.', pictureId: 'pic-count-flowers', countingQuantity: 5 },
      { id: 'lsn-l-m-6', kgClass, subject, title: 'Shape: Rectangle', displayToken: 'Rectangle', phoneticHint: '2 long, 2 short sides', audioText: 'Rectangle.', pictureId: 'pic-shape-rectangle' },
    ];
  }
  return [
    { id: 'lsn-u-m-1', kgClass, subject, title: 'Hundred', displayToken: '100', phoneticHint: 'One Hundred', audioText: 'One Hundred. 10 tens make 100.', pictureId: 'pic-count-stars', countingQuantity: 10 },
    { id: 'lsn-u-m-2', kgClass, subject, title: 'Greater (>)', displayToken: '8 > 3', phoneticHint: 'Greater than', audioText: '8 is greater than 3.', pictureId: 'pic-count-apples', countingQuantity: 8 },
    { id: 'lsn-u-m-3', kgClass, subject, title: 'Less (<)', displayToken: '2 < 7', phoneticHint: 'Less than', audioText: '2 is less than 7.', pictureId: 'pic-count-balloons', countingQuantity: 2 },
    { id: 'lsn-u-m-4', kgClass, subject, title: 'Equal (=)', displayToken: '5 = 5', phoneticHint: 'Equal to', audioText: '5 is equal to 5.', pictureId: 'pic-count-stars', countingQuantity: 5 },
    { id: 'lsn-u-m-5', kgClass, subject, title: 'Add: 6 + 4', displayToken: '6 + 4 = 10', phoneticHint: 'Make 10', audioText: '6 plus 4 equals 10.', pictureId: 'pic-count-flowers', countingQuantity: 10 },
    { id: 'lsn-u-m-6', kgClass, subject, title: 'Subtract: 8 − 3', displayToken: '8 − 3 = 5', phoneticHint: 'Take away 3', audioText: '8 minus 3 equals 5.', pictureId: 'pic-count-ducks', countingQuantity: 5 },
  ];
}

// ============================================================================
// 3. ALL 10 REQUIRED INTERACTIVE VISUAL GAMES (COVERED CLEANLY PER CLASS/SUBJECT)
// ============================================================================

export const KG_ALL_10_GAME_TYPES: Array<{ id: KgGameTypeId; label: string; emoji: string }> = [
  { id: 'match_letter_picture', label: 'Match Letter with Picture', emoji: '🔤' },
  { id: 'match_word_picture', label: 'Match Word with Picture', emoji: '📝' },
  { id: 'identify_image', label: 'Identify the Correct Image', emoji: '🖼️' },
  { id: 'drag_drop_match', label: 'Drag & Drop Matching', emoji: '🧩' },
  { id: 'find_missing_letter', label: 'Find the Missing Letter', emoji: '🔍' },
  { id: 'count_objects_select_number', label: 'Count Objects & Select Number', emoji: '🔢' },
  { id: 'match_number_quantity', label: 'Match Numbers with Quantities', emoji: '⭐' },
  { id: 'identify_shapes_colours', label: 'Identify Shapes & Colours', emoji: '🔺' },
  { id: 'find_odd_picture', label: 'Find the Odd Picture', emoji: '👀' },
  { id: 'complete_pattern', label: 'Complete Simple Patterns', emoji: '🎨' },
];

export const KG_DEFAULT_GAMES: KgGameActivity[] = [
  // ENGLISH GAMES (Nursery, LKG, UKG)
  {
    id: 'game-nur-eng-match-letter',
    kgClass: 'Nursery',
    subject: 'english',
    gameType: 'match_letter_picture',
    title: 'Match Big Letter with Picture',
    instruction: 'Tap a letter on the left, then tap its matching picture on the right!',
    audioPrompt: 'Match each capital letter with its happy picture!',
    pairs: [
      { id: 'p1', promptLabel: 'A', targetPictureId: 'pic-alpha-a', targetCaption: 'Apple' },
      { id: 'p2', promptLabel: 'B', targetPictureId: 'pic-alpha-b', targetCaption: 'Ball' },
      { id: 'p3', promptLabel: 'C', targetPictureId: 'pic-alpha-c', targetCaption: 'Cat' },
    ],
  },
  {
    id: 'game-nur-eng-identify',
    kgClass: 'Nursery',
    subject: 'english',
    gameType: 'identify_image',
    title: 'Tap the Picture of MANGO',
    instruction: 'Look at the 4 pictures and tap the Mango!',
    audioPrompt: 'Which picture is a sweet yellow Mango?',
    promptText: 'Tap the MANGO!',
    options: [
      { id: 'o1', label: 'Mango', pictureId: 'pic-alpha-m', isCorrect: true },
      { id: 'o2', label: 'Bus', pictureId: 'pic-veh-bus', isCorrect: false },
      { id: 'o3', label: 'Lion', pictureId: 'pic-alpha-l', isCorrect: false },
      { id: 'o4', label: 'Kite', pictureId: 'pic-alpha-k', isCorrect: false },
    ],
  },
  {
    id: 'game-nur-eng-odd',
    kgClass: 'Nursery',
    subject: 'english',
    gameType: 'find_odd_picture',
    title: 'Find the Odd Picture Out',
    instruction: 'Three pictures are Animals. Tap the one that is NOT an animal!',
    audioPrompt: 'Find the odd picture that does not belong with the animals!',
    promptText: 'Which one is NOT an animal?',
    options: [
      { id: 'o1', label: 'Cat', pictureId: 'pic-alpha-c', isCorrect: false },
      { id: 'o2', label: 'Dog', pictureId: 'pic-alpha-d', isCorrect: false },
      { id: 'o3', label: 'Aeroplane', pictureId: 'pic-veh-plane', isCorrect: true },
      { id: 'o4', label: 'Cow', pictureId: 'pic-anim-cow', isCorrect: false },
    ],
  },

  {
    id: 'game-lkg-eng-dragdrop',
    kgClass: 'LKG',
    subject: 'english',
    gameType: 'drag_drop_match',
    title: 'Drag & Drop: Capital to Picture',
    instruction: 'Drag each letter badge (or tap to pair) onto its matching picture!',
    audioPrompt: 'Drag and drop each letter onto the matching picture!',
    pairs: [
      { id: 'd1', promptLabel: 'E e', targetPictureId: 'pic-alpha-e', targetCaption: 'Elephant' },
      { id: 'd2', promptLabel: 'K k', targetPictureId: 'pic-alpha-k', targetCaption: 'Kite' },
      { id: 'd3', promptLabel: 'S s', targetPictureId: 'pic-alpha-s', targetCaption: 'Sun' },
    ],
  },
  {
    id: 'game-lkg-eng-matchword',
    kgClass: 'LKG',
    subject: 'english',
    gameType: 'match_word_picture',
    title: 'Match 3-Letter Word with Picture',
    instruction: 'Pair each 3-letter word with the picture it names!',
    audioPrompt: 'Match the word Bus, Cup, and Hat to their pictures!',
    pairs: [
      { id: 'w1', promptLabel: 'BUS', targetPictureId: 'pic-veh-bus', targetCaption: 'Bus' },
      { id: 'w2', promptLabel: 'CUP', targetPictureId: 'pic-house-cup', targetCaption: 'Cup' },
      { id: 'w3', promptLabel: 'HAT', targetPictureId: 'pic-alpha-h', targetCaption: 'Hat' },
    ],
  },
  {
    id: 'game-lkg-eng-missing',
    kgClass: 'LKG',
    subject: 'english',
    gameType: 'find_missing_letter',
    title: 'Find the Missing First Letter',
    instruction: 'Look at the picture and pick the missing letter!',
    audioPrompt: 'Look at the Sun! What letter goes before U N to spell Sun?',
    promptText: '_ U N',
    promptPictureId: 'pic-alpha-s',
    options: [
      { id: 'm1', label: 'S', isCorrect: true },
      { id: 'm2', label: 'B', isCorrect: false },
      { id: 'm3', label: 'M', isCorrect: false },
      { id: 'm4', label: 'P', isCorrect: false },
    ],
  },

  {
    id: 'game-ukg-eng-missing',
    kgClass: 'UKG',
    subject: 'english',
    gameType: 'find_missing_letter',
    title: 'Find the Missing Middle Vowel',
    instruction: 'Look at the Hen picture and find the missing middle vowel!',
    audioPrompt: 'H blank N spells Hen. Pick the missing middle letter!',
    promptText: 'H _ N',
    promptPictureId: 'pic-bird-hen',
    options: [
      { id: 'u1', label: 'E', isCorrect: true },
      { id: 'u2', label: 'O', isCorrect: false },
      { id: 'u3', label: 'U', isCorrect: false },
      { id: 'u4', label: 'A', isCorrect: false },
    ],
  },
  {
    id: 'game-ukg-eng-matchword',
    kgClass: 'UKG',
    subject: 'english',
    gameType: 'match_word_picture',
    title: 'Match CVC Words & Pictures',
    instruction: 'Match each Senior KG word with its picture!',
    audioPrompt: 'Match Hen, Pot, and Bug to their pictures!',
    pairs: [
      { id: 'u1', promptLabel: 'HEN', targetPictureId: 'pic-bird-hen', targetCaption: 'Hen' },
      { id: 'u2', promptLabel: 'POT', targetPictureId: 'pic-house-pot', targetCaption: 'Pot' },
      { id: 'u3', promptLabel: 'BUG', targetPictureId: 'pic-anim-bug', targetCaption: 'Ladybug' },
    ],
  },
  {
    id: 'game-ukg-eng-dragdrop',
    kgClass: 'UKG',
    subject: 'english',
    gameType: 'drag_drop_match',
    title: 'Drag & Drop Classroom Words',
    instruction: 'Drag each word card onto its everyday classroom picture!',
    audioPrompt: 'Drag Pencil, Book, and Bag onto the right pictures!',
    pairs: [
      { id: 'ud1', promptLabel: 'PENCIL', targetPictureId: 'pic-class-pencil', targetCaption: 'Pencil' },
      { id: 'ud2', promptLabel: 'BOOK', targetPictureId: 'pic-class-book', targetCaption: 'Book' },
      { id: 'ud3', promptLabel: 'BAG', targetPictureId: 'pic-class-bag', targetCaption: 'School Bag' },
    ],
  },

  // PHONICS GAMES (Nursery, LKG, UKG)
  {
    id: 'game-nur-pho-identify',
    kgClass: 'Nursery',
    subject: 'english-phonics',
    gameType: 'identify_image',
    title: 'Sound & Picture: /p/ Parrot',
    instruction: 'Tap the picture that starts with the /p/ sound!',
    audioPrompt: 'Which picture begins with the sound puh?',
    promptText: 'Starts with /p/ (puh)',
    options: [
      { id: 'p1', label: 'Parrot', pictureId: 'pic-alpha-p', isCorrect: true },
      { id: 'p2', label: 'Lion', pictureId: 'pic-alpha-l', isCorrect: false },
      { id: 'p3', label: 'Rose', pictureId: 'pic-alpha-r', isCorrect: false },
      { id: 'p4', label: 'Sun', pictureId: 'pic-alpha-s', isCorrect: false },
    ],
  },
  {
    id: 'game-nur-pho-match',
    kgClass: 'Nursery',
    subject: 'english-phonics',
    gameType: 'match_letter_picture',
    title: 'Match Sound Letter with Picture',
    instruction: 'Match each sound letter to its picture friend!',
    audioPrompt: 'Match /f/, /m/, and /t/ to Fish, Mango, and Tiger!',
    pairs: [
      { id: 'np1', promptLabel: '/f/ — F', targetPictureId: 'pic-alpha-f', targetCaption: 'Fish' },
      { id: 'np2', promptLabel: '/m/ — M', targetPictureId: 'pic-alpha-m', targetCaption: 'Mango' },
      { id: 'np3', promptLabel: '/t/ — T', targetPictureId: 'pic-alpha-t', targetCaption: 'Tiger' },
    ],
  },
  {
    id: 'game-lkg-pho-dragdrop',
    kgClass: 'LKG',
    subject: 'english-phonics',
    gameType: 'drag_drop_match',
    title: 'Drag & Drop Beginning Sounds',
    instruction: 'Drag each phonetic sound onto the matching picture!',
    audioPrompt: 'Drag each beginning sound to the right picture!',
    pairs: [
      { id: 'lp1', promptLabel: '/r/ sound', targetPictureId: 'pic-anim-rabbit', targetCaption: 'Rabbit' },
      { id: 'lp2', promptLabel: '/d/ sound', targetPictureId: 'pic-bird-duck', targetCaption: 'Duck' },
      { id: 'lp3', promptLabel: '/g/ sound', targetPictureId: 'pic-alpha-g', targetCaption: 'Grapes' },
    ],
  },
  {
    id: 'game-lkg-pho-odd',
    kgClass: 'LKG',
    subject: 'english-phonics',
    gameType: 'find_odd_picture',
    title: 'Odd Beginning Sound Out',
    instruction: 'Three pictures start with /b/. Tap the one that starts with a DIFFERENT sound!',
    audioPrompt: 'Which picture does not start with the /b/ sound?',
    promptText: 'Does NOT start with /b/',
    options: [
      { id: 'lo1', label: 'Ball', pictureId: 'pic-alpha-b', isCorrect: false },
      { id: 'lo2', label: 'Banana', pictureId: 'pic-fruit-banana', isCorrect: false },
      { id: 'lo3', label: 'Carrot', pictureId: 'pic-veg-carrot', isCorrect: true },
      { id: 'lo4', label: 'Bus', pictureId: 'pic-veh-bus', isCorrect: false },
    ],
  },
  {
    id: 'game-ukg-pho-missing',
    kgClass: 'UKG',
    subject: 'english-phonics',
    gameType: 'find_missing_letter',
    title: 'CVC Vowel Sound Detective',
    instruction: 'Pick the short vowel that completes the CVC word!',
    audioPrompt: 'Look at the Box! B blank X makes Box. Pick the missing vowel!',
    promptText: 'B _ X',
    promptPictureId: 'pic-house-box',
    options: [
      { id: 'uo1', label: 'O', isCorrect: true },
      { id: 'uo2', label: 'I', isCorrect: false },
      { id: 'uo3', label: 'E', isCorrect: false },
      { id: 'uo4', label: 'A', isCorrect: false },
    ],
  },
  {
    id: 'game-ukg-pho-matchword',
    kgClass: 'UKG',
    subject: 'english-phonics',
    gameType: 'match_word_picture',
    title: 'Blend & Match CVC Words',
    instruction: 'Read each CVC word and match it to its illustration!',
    audioPrompt: 'Blend the sounds in Pin, Fan, and Bed and match them!',
    pairs: [
      { id: 'up1', promptLabel: 'PIN', targetPictureId: 'pic-house-pin', targetCaption: 'Pin' },
      { id: 'up2', promptLabel: 'FAN', targetPictureId: 'pic-house-fan', targetCaption: 'Fan' },
      { id: 'up3', promptLabel: 'BED', targetPictureId: 'pic-house-bed', targetCaption: 'Bed' },
    ],
  },

  // MATHEMATICS GAMES (Nursery, LKG, UKG)
  {
    id: 'game-nur-math-count',
    kgClass: 'Nursery',
    subject: 'mathematics',
    gameType: 'count_objects_select_number',
    title: 'Count the Apples & Pick Number',
    instruction: 'Count every red apple in the picture and tap the right number!',
    audioPrompt: 'Count how many apples are in the box, then tap the matching number!',
    promptText: 'How many Apples?',
    promptPictureId: 'pic-count-apples',
    promptCount: 4,
    options: [
      { id: 'nmo1', label: '2', isCorrect: false },
      { id: 'nmo2', label: '4', isCorrect: true },
      { id: 'nmo3', label: '6', isCorrect: false },
      { id: 'nmo4', label: '3', isCorrect: false },
    ],
  },
  {
    id: 'game-nur-math-shapes',
    kgClass: 'Nursery',
    subject: 'mathematics',
    gameType: 'identify_shapes_colours',
    title: 'Identify the Green Triangle',
    instruction: 'Tap the shape with 3 sides and 3 corners!',
    audioPrompt: 'Tap the Green Triangle!',
    promptText: 'Find the GREEN TRIANGLE',
    options: [
      { id: 'ns1', label: 'Circle', pictureId: 'pic-shape-circle', isCorrect: false },
      { id: 'ns2', label: 'Triangle', pictureId: 'pic-shape-triangle', isCorrect: true },
      { id: 'ns3', label: 'Square', pictureId: 'pic-shape-square', isCorrect: false },
      { id: 'ns4', label: 'Star', pictureId: 'pic-shape-star', isCorrect: false },
    ],
  },
  {
    id: 'game-nur-math-qty',
    kgClass: 'Nursery',
    subject: 'mathematics',
    gameType: 'match_number_quantity',
    title: 'Match Numbers with Quantities',
    instruction: 'Match each number to the exact group of pictures!',
    audioPrompt: 'Match numbers 2, 3, and 5 with the exact picture groups!',
    pairs: [
      { id: 'nq1', promptLabel: '2', targetPictureId: 'pic-count-ducks', targetCount: 2, targetCaption: '2 Ducks' },
      { id: 'nq2', promptLabel: '3', targetPictureId: 'pic-count-balloons', targetCount: 3, targetCaption: '3 Balloons' },
      { id: 'nq3', promptLabel: '5', targetPictureId: 'pic-count-stars', targetCount: 5, targetCaption: '5 Stars' },
    ],
  },

  {
    id: 'game-lkg-math-count',
    kgClass: 'LKG',
    subject: 'mathematics',
    gameType: 'count_objects_select_number',
    title: 'Count the Stars (1–10)',
    instruction: 'Count all the golden stars carefully and select the number!',
    audioPrompt: 'Count all the stars carefully!',
    promptText: 'Count the Stars:',
    promptPictureId: 'pic-count-stars',
    promptCount: 7,
    options: [
      { id: 'lm1', label: '5', isCorrect: false },
      { id: 'lm2', label: '7', isCorrect: true },
      { id: 'lm3', label: '9', isCorrect: false },
      { id: 'lm4', label: '6', isCorrect: false },
    ],
  },
  {
    id: 'game-lkg-math-pattern',
    kgClass: 'LKG',
    subject: 'mathematics',
    gameType: 'complete_pattern',
    title: 'Complete the Shape Pattern',
    instruction: 'Look at the repeating pattern and tap what comes next!',
    audioPrompt: 'Circle, Square, Circle, Square... what shape comes next?',
    promptText: 'What comes next in the pattern?',
    patternSequence: [
      { label: 'Circle', pictureId: 'pic-shape-circle' },
      { label: 'Square', pictureId: 'pic-shape-square' },
      { label: 'Circle', pictureId: 'pic-shape-circle' },
      { label: 'Square', pictureId: 'pic-shape-square' },
      { label: '?', isMissing: true },
    ],
    options: [
      { id: 'lp1', label: 'Circle', pictureId: 'pic-shape-circle', isCorrect: true },
      { id: 'lp2', label: 'Triangle', pictureId: 'pic-shape-triangle', isCorrect: false },
      { id: 'lp3', label: 'Star', pictureId: 'pic-shape-star', isCorrect: false },
      { id: 'lp4', label: 'Heart', pictureId: 'pic-shape-heart', isCorrect: false },
    ],
  },
  {
    id: 'game-lkg-math-drag',
    kgClass: 'LKG',
    subject: 'mathematics',
    gameType: 'drag_drop_match',
    title: 'Drag & Drop Number Names',
    instruction: 'Drag each number to its matching countable group!',
    audioPrompt: 'Drag 4, 6, and 8 onto the matching picture groups!',
    pairs: [
      { id: 'ld1', promptLabel: 'Four (4)', targetPictureId: 'pic-count-apples', targetCount: 4, targetCaption: '4 Apples' },
      { id: 'ld2', promptLabel: 'Six (6)', targetPictureId: 'pic-count-balloons', targetCount: 6, targetCaption: '6 Balloons' },
      { id: 'ld3', promptLabel: 'Eight (8)', targetPictureId: 'pic-count-flowers', targetCount: 8, targetCaption: '8 Flowers' },
    ],
  },

  {
    id: 'game-ukg-math-pattern',
    kgClass: 'UKG',
    subject: 'mathematics',
    gameType: 'complete_pattern',
    title: 'Complete the 3-Shape Pattern',
    instruction: 'Study the 3-part pattern and choose the missing picture!',
    audioPrompt: 'Star, Heart, Triangle, Star, Heart... what comes next?',
    promptText: 'Finish the pattern!',
    patternSequence: [
      { label: 'Star', pictureId: 'pic-shape-star' },
      { label: 'Heart', pictureId: 'pic-shape-heart' },
      { label: 'Triangle', pictureId: 'pic-shape-triangle' },
      { label: 'Star', pictureId: 'pic-shape-star' },
      { label: 'Heart', pictureId: 'pic-shape-heart' },
      { label: '?', isMissing: true },
    ],
    options: [
      { id: 'up1', label: 'Triangle', pictureId: 'pic-shape-triangle', isCorrect: true },
      { id: 'up2', label: 'Circle', pictureId: 'pic-shape-circle', isCorrect: false },
      { id: 'up3', label: 'Square', pictureId: 'pic-shape-square', isCorrect: false },
      { id: 'up4', label: 'Star', pictureId: 'pic-shape-star', isCorrect: false },
    ],
  },
  {
    id: 'game-ukg-math-shapes',
    kgClass: 'UKG',
    subject: 'mathematics',
    gameType: 'identify_shapes_colours',
    title: 'Spot the Purple Oval',
    instruction: 'Tap the egg-shaped Purple Oval!',
    audioPrompt: 'Find the Purple Oval shape!',
    promptText: 'Tap the PURPLE OVAL',
    options: [
      { id: 'us1', label: 'Rectangle', pictureId: 'pic-shape-rectangle', isCorrect: false },
      { id: 'us2', label: 'Oval', pictureId: 'pic-shape-oval', isCorrect: true },
      { id: 'us3', label: 'Circle', pictureId: 'pic-shape-circle', isCorrect: false },
      { id: 'us4', label: 'Heart', pictureId: 'pic-shape-heart', isCorrect: false },
    ],
  },
  {
    id: 'game-ukg-math-qty',
    kgClass: 'UKG',
    subject: 'mathematics',
    gameType: 'match_number_quantity',
    title: 'Match Addition Answers to Pictures',
    instruction: 'Solve each equation and match it with its picture quantity!',
    audioPrompt: 'Match each addition or subtraction card to its answer picture!',
    pairs: [
      { id: 'uq1', promptLabel: '5 + 4 = ?', targetPictureId: 'pic-count-stars', targetCount: 9, targetCaption: '9 Stars' },
      { id: 'uq2', promptLabel: '8 − 2 = ?', targetPictureId: 'pic-count-ducks', targetCount: 6, targetCaption: '6 Ducks' },
      { id: 'uq3', promptLabel: '10 − 7 = ?', targetPictureId: 'pic-count-apples', targetCount: 3, targetCaption: '3 Apples' },
    ],
  },
];

// ============================================================================
// 4. PICTURE-BASED PRACTICE & VISUAL ASSESSMENTS
// ============================================================================

export function getPracticeAndAssessmentQuestions(
  kgClass: KgClassLevel,
  subject: KgSubjectId,
  kind: 'practice' | 'assessment'
): KgPracticeOrAssessmentQuestion[] {
  const all: KgPracticeOrAssessmentQuestion[] = [
    // --- NURSERY ENGLISH ---
    {
      id: 'prac-nur-eng-1',
      kgClass: 'Nursery',
      subject: 'english',
      kind: 'practice',
      prompt: 'Which picture begins with Capital letter A?',
      audioText: 'Which picture begins with capital letter A?',
      options: [
        { id: 'a', label: 'Apple', pictureId: 'pic-alpha-a', isCorrect: true },
        { id: 'b', label: 'Ball', pictureId: 'pic-alpha-b', isCorrect: false },
        { id: 'c', label: 'Cat', pictureId: 'pic-alpha-c', isCorrect: false },
      ],
      encouragement: 'Yay! A is for red Apple!',
    },
    {
      id: 'prac-nur-eng-2',
      kgClass: 'Nursery',
      subject: 'english',
      kind: 'practice',
      prompt: 'Tap the picture that says L for Lion!',
      audioText: 'Tap the picture for L for Lion!',
      options: [
        { id: 'a', label: 'Rose', pictureId: 'pic-alpha-r', isCorrect: false },
        { id: 'b', label: 'Lion', pictureId: 'pic-alpha-l', isCorrect: true },
        { id: 'c', label: 'Fish', pictureId: 'pic-alpha-f', isCorrect: false },
      ],
      encouragement: 'Roar! L is for Lion!',
    },
    {
      id: 'assess-nur-eng-1',
      kgClass: 'Nursery',
      subject: 'english',
      kind: 'assessment',
      prompt: 'Look at the picture. Which big letter does it start with?',
      audioText: 'Look at the colourful Ball! Which letter does Ball start with?',
      promptPictureId: 'pic-alpha-b',
      options: [
        { id: 'a', label: 'B', isCorrect: true },
        { id: 'b', label: 'D', isCorrect: false },
        { id: 'c', label: 'K', isCorrect: false },
      ],
      encouragement: 'Super star! B is for Ball!',
    },
    {
      id: 'assess-nur-eng-2',
      kgClass: 'Nursery',
      subject: 'english',
      kind: 'assessment',
      prompt: 'Tap the picture of a Yellow Banana!',
      audioText: 'Tap the picture of a Yellow Banana!',
      options: [
        { id: 'a', label: 'Grapes', pictureId: 'pic-alpha-g', isCorrect: false },
        { id: 'b', label: 'Banana', pictureId: 'pic-fruit-banana', isCorrect: true },
        { id: 'c', label: 'Tomato', pictureId: 'pic-veg-tomato', isCorrect: false },
      ],
      encouragement: 'Great job! That is a ripe Banana!',
    },
    {
      id: 'assess-nur-eng-3',
      kgClass: 'Nursery',
      subject: 'english',
      kind: 'assessment',
      prompt: 'Which animal says "Moo"?',
      audioText: 'Which farm animal says Moo?',
      options: [
        { id: 'a', label: 'Cow', pictureId: 'pic-anim-cow', isCorrect: true },
        { id: 'b', label: 'Zebra', pictureId: 'pic-alpha-z', isCorrect: false },
        { id: 'c', label: 'Parrot', pictureId: 'pic-alpha-p', isCorrect: false },
      ],
      encouragement: 'Wonderful! A Cow says Moo!',
    },

    // --- LKG ENGLISH ---
    {
      id: 'prac-lkg-eng-1',
      kgClass: 'LKG',
      subject: 'english',
      kind: 'practice',
      prompt: 'Which small letter matches Capital E?',
      audioText: 'Which small letter matches capital E?',
      promptPictureId: 'pic-alpha-e',
      options: [
        { id: 'a', label: 'e', isCorrect: true },
        { id: 'b', label: 'a', isCorrect: false },
        { id: 'c', label: 'c', isCorrect: false },
      ],
      encouragement: 'Awesome! Capital E matches small e!',
    },
    {
      id: 'prac-lkg-eng-2',
      kgClass: 'LKG',
      subject: 'english',
      kind: 'practice',
      prompt: 'Tap the picture that matches the word SUN.',
      audioText: 'Tap the picture for S U N, Sun.',
      options: [
        { id: 'a', label: 'Cup', pictureId: 'pic-house-cup', isCorrect: false },
        { id: 'b', label: 'Sun', pictureId: 'pic-alpha-s', isCorrect: true },
        { id: 'c', label: 'Dog', pictureId: 'pic-alpha-d', isCorrect: false },
      ],
      encouragement: 'Shining bright! That is the Sun!',
    },
    {
      id: 'assess-lkg-eng-1',
      kgClass: 'LKG',
      subject: 'english',
      kind: 'assessment',
      prompt: 'Which 3-letter word names this picture?',
      audioText: 'Which word names this picture?',
      promptPictureId: 'pic-veh-bus',
      options: [
        { id: 'a', label: 'BUS', isCorrect: true },
        { id: 'b', label: 'BAT', isCorrect: false },
        { id: 'c', label: 'BED', isCorrect: false },
      ],
      encouragement: 'Correct! B-U-S spells Bus!',
    },
    {
      id: 'assess-lkg-eng-2',
      kgClass: 'LKG',
      subject: 'english',
      kind: 'assessment',
      prompt: 'Choose the correct beginning letter for KITE:',
      audioText: 'What is the first letter of Kite?',
      promptPictureId: 'pic-alpha-k',
      options: [
        { id: 'a', label: 'R', isCorrect: false },
        { id: 'b', label: 'K', isCorrect: true },
        { id: 'c', label: 'T', isCorrect: false },
      ],
      encouragement: 'Yes! K is for Kite!',
    },

    // --- UKG ENGLISH ---
    {
      id: 'prac-ukg-eng-1',
      kgClass: 'UKG',
      subject: 'english',
      kind: 'practice',
      prompt: 'Complete the sentence with the right picture: "I see a ___."',
      audioText: 'Complete the sentence: I see a...',
      options: [
        { id: 'a', label: 'cat', pictureId: 'pic-alpha-c', isCorrect: true },
        { id: 'b', label: 'pencil', pictureId: 'pic-class-pencil', isCorrect: false },
        { id: 'c', label: 'clock', pictureId: 'pic-house-clock', isCorrect: false },
      ],
      encouragement: 'I see a cat! Brilliant reading!',
    },
    {
      id: 'assess-ukg-eng-1',
      kgClass: 'UKG',
      subject: 'english',
      kind: 'assessment',
      prompt: 'What is the ENDING letter of POT?',
      audioText: 'Look at the Pot. What letter does Pot end with?',
      promptPictureId: 'pic-house-pot',
      options: [
        { id: 'a', label: 'P', isCorrect: false },
        { id: 'b', label: 'T', isCorrect: true },
        { id: 'c', label: 'G', isCorrect: false },
      ],
      encouragement: 'Spot on! P-O-T ends with T!',
    },
    {
      id: 'assess-ukg-eng-2',
      kgClass: 'UKG',
      subject: 'english',
      kind: 'assessment',
      prompt: 'Pick the sentence that matches the picture:',
      audioText: 'Which sentence matches the red apple picture?',
      promptPictureId: 'pic-alpha-a',
      options: [
        { id: 'a', label: 'A red apple.', isCorrect: true },
        { id: 'b', label: 'A blue bus.', isCorrect: false },
        { id: 'c', label: 'A green tree.', isCorrect: false },
      ],
      encouragement: 'Gold star! A red apple!',
    },

    // --- PHONICS PRACTICE & ASSESSMENT ---
    {
      id: 'prac-nur-pho-1',
      kgClass: 'Nursery',
      subject: 'english-phonics',
      kind: 'practice',
      prompt: 'Which picture makes the /s/ (sss) sound at the start?',
      audioText: 'Tap the picture that starts with sss sound!',
      options: [
        { id: 'a', label: 'Sun', pictureId: 'pic-alpha-s', isCorrect: true },
        { id: 'b', label: 'Ball', pictureId: 'pic-alpha-b', isCorrect: false },
        { id: 'c', label: 'Dog', pictureId: 'pic-alpha-d', isCorrect: false },
      ],
      encouragement: 'Sss-Sun! You heard the sound!',
    },
    {
      id: 'assess-nur-pho-1',
      kgClass: 'Nursery',
      subject: 'english-phonics',
      kind: 'assessment',
      prompt: 'Tap the letter that says /m/ (mmm) like Mango!',
      audioText: 'Which letter says mmm like Mango?',
      promptPictureId: 'pic-alpha-m',
      options: [
        { id: 'a', label: 'M', isCorrect: true },
        { id: 'b', label: 'F', isCorrect: false },
        { id: 'c', label: 'T', isCorrect: false },
      ],
      encouragement: 'Mmm-Mango! M is right!',
    },
    {
      id: 'prac-lkg-pho-1',
      kgClass: 'LKG',
      subject: 'english-phonics',
      kind: 'practice',
      prompt: 'Which picture rhymes with CAT?',
      audioText: 'Which word rhymes with Cat?',
      promptPictureId: 'pic-alpha-c',
      options: [
        { id: 'a', label: 'Bat', pictureId: 'pic-toy-bat', isCorrect: true },
        { id: 'b', label: 'Fish', pictureId: 'pic-alpha-f', isCorrect: false },
        { id: 'c', label: 'Cup', pictureId: 'pic-house-cup', isCorrect: false },
      ],
      encouragement: 'Cat and Bat rhyme! Both end with -at!',
    },
    {
      id: 'assess-lkg-pho-1',
      kgClass: 'LKG',
      subject: 'english-phonics',
      kind: 'assessment',
      prompt: 'What is the beginning sound of Parrot?',
      audioText: 'Listen to Parrot. What sound starts Parrot?',
      promptPictureId: 'pic-alpha-p',
      options: [
        { id: 'a', label: '/p/ (P)', isCorrect: true },
        { id: 'b', label: '/r/ (R)', isCorrect: false },
        { id: 'c', label: '/k/ (K)', isCorrect: false },
      ],
      encouragement: 'Puh-Parrot! Great listening!',
    },
    {
      id: 'prac-ukg-pho-1',
      kgClass: 'UKG',
      subject: 'english-phonics',
      kind: 'practice',
      prompt: 'Blend p - i - n. Tap the matching picture!',
      audioText: 'Blend puh ih nuh. Which picture is it?',
      options: [
        { id: 'a', label: 'Pin', pictureId: 'pic-house-pin', isCorrect: true },
        { id: 'b', label: 'Pen', pictureId: 'pic-class-pen', isCorrect: false },
        { id: 'c', label: 'Pot', pictureId: 'pic-house-pot', isCorrect: false },
      ],
      encouragement: 'Yes! P-i-n blends into Pin!',
    },
    {
      id: 'assess-ukg-pho-1',
      kgClass: 'UKG',
      subject: 'english-phonics',
      kind: 'assessment',
      prompt: 'Which short vowel is in the middle of BUG?',
      audioText: 'Say B u g, Bug. Which vowel is in the middle?',
      promptPictureId: 'pic-anim-bug',
      options: [
        { id: 'a', label: 'u', isCorrect: true },
        { id: 'b', label: 'a', isCorrect: false },
        { id: 'c', label: 'e', isCorrect: false },
      ],
      encouragement: 'B-u-g has short u in the middle!',
    },

    // --- MATHEMATICS PRACTICE & ASSESSMENT ---
    {
      id: 'prac-nur-math-1',
      kgClass: 'Nursery',
      subject: 'mathematics',
      kind: 'practice',
      prompt: 'Count the Ducks! How many ducks do you see?',
      audioText: 'Count the yellow ducks and pick the right number!',
      promptPictureId: 'pic-count-ducks',
      promptCount: 3,
      options: [
        { id: 'a', label: '3', isCorrect: true },
        { id: 'b', label: '5', isCorrect: false },
        { id: 'c', label: '1', isCorrect: false },
      ],
      encouragement: '1, 2, 3 Ducks! Fantastic counting!',
    },
    {
      id: 'assess-nur-math-1',
      kgClass: 'Nursery',
      subject: 'mathematics',
      kind: 'assessment',
      prompt: 'Tap the Blue Square!',
      audioText: 'Tap the Blue Square shape!',
      options: [
        { id: 'a', label: 'Circle', pictureId: 'pic-shape-circle', isCorrect: false },
        { id: 'b', label: 'Square', pictureId: 'pic-shape-square', isCorrect: true },
        { id: 'c', label: 'Triangle', pictureId: 'pic-shape-triangle', isCorrect: false },
      ],
      encouragement: 'Well done! Four equal sides make a Square!',
    },
    {
      id: 'assess-nur-math-2',
      kgClass: 'Nursery',
      subject: 'mathematics',
      kind: 'assessment',
      prompt: 'Count the Balloons! How many balloons?',
      audioText: 'Count the colourful balloons!',
      promptPictureId: 'pic-count-balloons',
      promptCount: 5,
      options: [
        { id: 'a', label: '2', isCorrect: false },
        { id: 'b', label: '5', isCorrect: true },
        { id: 'c', label: '4', isCorrect: false },
      ],
      encouragement: 'Yay! 5 bright Balloons!',
    },
    {
      id: 'prac-lkg-math-1',
      kgClass: 'LKG',
      subject: 'mathematics',
      kind: 'practice',
      prompt: 'What number comes AFTER 29?',
      audioText: 'Count: 28, 29... what number comes next?',
      options: [
        { id: 'a', label: '30', isCorrect: true },
        { id: 'b', label: '20', isCorrect: false },
        { id: 'c', label: '28', isCorrect: false },
      ],
      encouragement: '29 then 30! Awesome sequencing!',
    },
    {
      id: 'assess-lkg-math-1',
      kgClass: 'LKG',
      subject: 'mathematics',
      kind: 'assessment',
      prompt: 'Add the Apples: 2 + 3 = ?',
      audioText: 'Count all 2 plus 3 apples together!',
      promptPictureId: 'pic-count-apples',
      promptCount: 5,
      options: [
        { id: 'a', label: '4', isCorrect: false },
        { id: 'b', label: '5', isCorrect: true },
        { id: 'c', label: '6', isCorrect: false },
      ],
      encouragement: '2 + 3 = 5 Apples! Great addition!',
    },
    {
      id: 'prac-ukg-math-1',
      kgClass: 'UKG',
      subject: 'mathematics',
      kind: 'practice',
      prompt: 'Pick the correct sign: 9  ?  4',
      audioText: 'Compare 9 and 4. Is 9 greater than, less than, or equal to 4?',
      options: [
        { id: 'a', label: '> (Greater than)', isCorrect: true },
        { id: 'b', label: '< (Less than)', isCorrect: false },
        { id: 'c', label: '= (Equal to)', isCorrect: false },
      ],
      encouragement: '9 > 4! 9 is greater than 4!',
    },
    {
      id: 'assess-ukg-math-1',
      kgClass: 'UKG',
      subject: 'mathematics',
      kind: 'assessment',
      prompt: 'Solve using the picture: 8 − 3 = ?',
      audioText: 'There were 8 stars and 3 flew away. How many stars remain?',
      promptPictureId: 'pic-count-stars',
      promptCount: 5,
      options: [
        { id: 'a', label: '5', isCorrect: true },
        { id: 'b', label: '6', isCorrect: false },
        { id: 'c', label: '4', isCorrect: false },
      ],
      encouragement: '8 minus 3 equals 5! Super math star!',
    },
  ];

  return all.filter(
    (q) => q.kgClass === kgClass && q.subject === subject && q.kind === kind
  );
}

export function getLessonsForClassSubject(
  kgClass: KgClassLevel,
  subject: KgSubjectId,
  allLessons: KgLessonItem[] = KG_DEFAULT_LESSONS,
  includeUnpublished = false
): KgLessonItem[] {
  return allLessons
    .filter(
      (l) =>
        l.kgClass === kgClass &&
        l.subject === subject &&
        (includeUnpublished || l.published)
    )
    .sort((a, b) => a.orderIndex - b.orderIndex);
}

export function getGamesForClassSubject(
  kgClass: KgClassLevel,
  subject: KgSubjectId
): KgGameActivity[] {
  return KG_DEFAULT_GAMES.filter(
    (g) => g.kgClass === kgClass && g.subject === subject
  );
}
