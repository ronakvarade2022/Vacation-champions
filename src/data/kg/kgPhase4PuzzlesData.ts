import type { KgClassLevel } from '../../types';

export type KgPuzzleActivityType =
  | 'picture_match'
  | 'jigsaw'
  | 'memory_cards'
  | 'odd_one_out'
  | 'complete_picture'
  | 'shape_match'
  | 'pattern_complete'
  | 'picture_sequence'
  | 'animal_object_match'
  | 'logical_thinking';

export type KgPuzzleDifficulty = 'easy' | 'medium' | 'challenging';

export interface KgPuzzlePairItem {
  id: string;
  leftLabel: string;
  leftPictureId?: string;
  rightLabel: string;
  rightPictureId: string;
}

export interface KgPuzzleOptionItem {
  id: string;
  label: string;
  pictureId?: string;
  isCorrect: boolean;
}

export interface KgPuzzleSequenceStep {
  id: string;
  order: number;
  label: string;
  pictureId: string;
}

export interface KgPuzzleActivityItem {
  id: string;
  kgClass: KgClassLevel;
  puzzleType: KgPuzzleActivityType;
  difficulty: KgPuzzleDifficulty;
  title: string;
  titleHi: string;
  titleMr: string;
  instruction: string;
  instructionHi: string;
  instructionMr: string;
  emoji: string;
  published: boolean;
  orderIndex: number;
  // For option-based puzzles: odd_one_out, complete_picture, pattern_complete, logical_thinking
  promptText?: string;
  promptPictureId?: string;
  patternTokens?: Array<{ label: string; pictureId?: string; isMissing?: boolean }>;
  options?: KgPuzzleOptionItem[];
  // For pair matching puzzles: picture_match, shape_match, animal_object_match
  pairs?: KgPuzzlePairItem[];
  // For jigsaw puzzles
  jigsawPictureId?: string;
  jigsawGridSize?: 2 | 3; // 2 = 2x2 (4 pieces), 3 = 3x3 (9 pieces)
  // For memory flip cards
  memoryPictureIds?: Array<{ id: string; label: string; pictureId: string }>;
  // For picture_sequence
  sequenceSteps?: KgPuzzleSequenceStep[];
}

export const KG_PUZZLE_TYPE_META: Record<
  KgPuzzleActivityType,
  { label: string; emoji: string; badgeCls: string }
> = {
  picture_match: { label: 'Picture Matching', emoji: '🖼️', badgeCls: 'bg-sky-100 text-sky-900 border-sky-300' },
  jigsaw: { label: 'Jigsaw Puzzle', emoji: '🧩', badgeCls: 'bg-amber-100 text-amber-900 border-amber-300' },
  memory_cards: { label: 'Memory Cards', emoji: '🃏', badgeCls: 'bg-pink-100 text-pink-900 border-pink-300' },
  odd_one_out: { label: 'Odd One Out', emoji: '🔎', badgeCls: 'bg-rose-100 text-rose-900 border-rose-300' },
  complete_picture: { label: 'Complete the Picture', emoji: '✨', badgeCls: 'bg-violet-100 text-violet-900 border-violet-300' },
  shape_match: { label: 'Shape Matching', emoji: '🔺', badgeCls: 'bg-orange-100 text-orange-900 border-orange-300' },
  pattern_complete: { label: 'Pattern Completion', emoji: '🔁', badgeCls: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  picture_sequence: { label: 'Picture Sequencing', emoji: '📋', badgeCls: 'bg-indigo-100 text-indigo-900 border-indigo-300' },
  animal_object_match: { label: 'Animal & Object Match', emoji: '🦁', badgeCls: 'bg-lime-100 text-lime-900 border-lime-300' },
  logical_thinking: { label: 'Logical Thinking', emoji: '🧠', badgeCls: 'bg-cyan-100 text-cyan-900 border-cyan-300' },
};

export const KG_PHASE4_PUZZLE_ACTIVITIES: KgPuzzleActivityItem[] = [
  // =========================================================================
  // NURSERY PUZZLES (All 10 Types, Gentle Age 3–4 Complexity, Zero Duplicates)
  // =========================================================================
  {
    id: 'puz-nur-pic-match',
    kgClass: 'Nursery',
    puzzleType: 'picture_match',
    difficulty: 'easy',
    title: 'Match Sweet Fruits',
    titleHi: 'मीठे फलों को मिलाएँ',
    titleMr: 'गोड फळे जुळवा',
    instruction: 'Tap a fruit name on the left, then tap its matching fruit picture!',
    instructionHi: 'बाईं ओर फल का नाम चुनें और सही चित्र से मिलाएँ!',
    instructionMr: 'डावीकडील फळाचे नाव आणि उजवीकडील चित्र जुळवा!',
    emoji: '🍎',
    published: true,
    orderIndex: 1,
    pairs: [
      { id: 'n-pm-1', leftLabel: 'Apple', leftPictureId: 'pic-alpha-a', rightLabel: 'Apple', rightPictureId: 'pic-alpha-a' },
      { id: 'n-pm-2', leftLabel: 'Mango', leftPictureId: 'pic-alpha-m', rightLabel: 'Mango', rightPictureId: 'pic-alpha-m' },
      { id: 'n-pm-3', leftLabel: 'Banana', leftPictureId: 'pic-fruit-banana', rightLabel: 'Banana', rightPictureId: 'pic-fruit-banana' },
    ],
  },
  {
    id: 'puz-nur-jigsaw',
    kgClass: 'Nursery',
    puzzleType: 'jigsaw',
    difficulty: 'easy',
    title: '2×2 Lion Jigsaw Puzzle',
    titleHi: 'शेर की 4-टुकड़ों वाली पहेली',
    titleMr: 'सिंहाचे ४ तुकड्यांचे कोडे',
    instruction: 'Swap two puzzle pieces until the smiling Lion picture looks right!',
    instructionHi: 'सही शेर का चित्र बनाने के लिए दो टुकड़ों को बदलें!',
    instructionMr: 'सिंहाचे चित्र पूर्ण करण्यासाठी तुकड्यांची अदलाबदल करा!',
    emoji: '🦁',
    published: true,
    orderIndex: 2,
    jigsawPictureId: 'pic-alpha-l',
    jigsawGridSize: 2,
  },
  {
    id: 'puz-nur-memory',
    kgClass: 'Nursery',
    puzzleType: 'memory_cards',
    difficulty: 'easy',
    title: 'Toy Memory Flip (3 Pairs)',
    titleHi: 'खिलौनों की मेमोरी कार्ड पहेली',
    titleMr: 'खेळण्यांचा मेमरी खेळ (३ जोड्या)',
    instruction: 'Flip two cards at a time and find all 3 matching Toy pairs!',
    instructionHi: 'एक साथ दो कार्ड पलटें और खिलौनों की 3 जोड़ियाँ खोजें!',
    instructionMr: 'दोन कार्ड उलटवून खेळण्यांच्या ३ सारख्या जोड्या शोधा!',
    emoji: '🧸',
    published: true,
    orderIndex: 3,
    memoryPictureIds: [
      { id: 'mem-nur-1', label: 'Ball', pictureId: 'pic-alpha-b' },
      { id: 'mem-nur-2', label: 'Teddy', pictureId: 'pic-toy-teddy' },
      { id: 'mem-nur-3', label: 'Kite', pictureId: 'pic-alpha-k' },
    ],
  },
  {
    id: 'puz-nur-odd-one',
    kgClass: 'Nursery',
    puzzleType: 'odd_one_out',
    difficulty: 'easy',
    title: 'Find the Odd One Out (Fruits vs Car)',
    titleHi: 'अलग चित्र पहचानें',
    titleMr: 'वेगळे चित्र ओळखा',
    instruction: 'Three pictures are yummy fruits. Which picture is NOT a fruit?',
    instructionHi: 'तीन चित्र फलों के हैं। कौन सा चित्र फल नहीं है?',
    instructionMr: 'तीन चित्रे फळांची आहेत. कोणते चित्र फळ नाही?',
    emoji: '🚗',
    published: true,
    orderIndex: 4,
    options: [
      { id: 'n-oo-1', label: 'Apple', pictureId: 'pic-alpha-a', isCorrect: false },
      { id: 'n-oo-2', label: 'Grapes', pictureId: 'pic-alpha-g', isCorrect: false },
      { id: 'n-oo-3', label: 'Car', pictureId: 'pic-veh-car', isCorrect: true },
      { id: 'n-oo-4', label: 'Banana', pictureId: 'pic-fruit-banana', isCorrect: false },
    ],
  },
  {
    id: 'puz-nur-complete',
    kgClass: 'Nursery',
    puzzleType: 'complete_picture',
    difficulty: 'easy',
    title: 'Complete the Rainy Day Scene',
    titleHi: 'बारिश का चित्र पूरा करें',
    titleMr: 'पावसाचे चित्र पूर्ण करा',
    instruction: 'It is raining! What helps keep us dry in the rain?',
    instructionHi: 'बारिश हो रही है! भीगने से बचने के लिए क्या चाहिए?',
    instructionMr: 'पाऊस पडत आहे! भिजण्यापासून वाचण्यासाठी काय वापरतात?',
    emoji: '☔',
    published: true,
    orderIndex: 5,
    promptPictureId: 'pic-evs-rain',
    promptText: 'Rain Cloud needs a...',
    options: [
      { id: 'n-cp-1', label: 'Umbrella', pictureId: 'pic-alpha-u', isCorrect: true },
      { id: 'n-cp-2', label: 'Bed', pictureId: 'pic-house-bed', isCorrect: false },
      { id: 'n-cp-3', label: 'Carrot', pictureId: 'pic-veg-carrot', isCorrect: false },
    ],
  },
  {
    id: 'puz-nur-shape-match',
    kgClass: 'Nursery',
    puzzleType: 'shape_match',
    difficulty: 'easy',
    title: 'Match Big Shapes',
    titleHi: 'बड़े आकारों को मिलाएँ',
    titleMr: 'मोठे आकार जुळवा',
    instruction: 'Match each shape name with the correct Shape card!',
    instructionHi: 'प्रत्येक आकार के नाम को सही आकार कार्ड से मिलाएँ!',
    instructionMr: 'प्रत्येक आकाराचे नाव योग्य आकाराशी जुळवा!',
    emoji: '🔺',
    published: true,
    orderIndex: 6,
    pairs: [
      { id: 'n-sm-1', leftLabel: 'Circle (Round)', rightLabel: 'Circle', rightPictureId: 'pic-shape-circle' },
      { id: 'n-sm-2', leftLabel: 'Square (4 Equal Sides)', rightLabel: 'Square', rightPictureId: 'pic-shape-square' },
      { id: 'n-sm-3', leftLabel: 'Triangle (3 Corners)', rightLabel: 'Triangle', rightPictureId: 'pic-shape-triangle' },
    ],
  },
  {
    id: 'puz-nur-pattern',
    kgClass: 'Nursery',
    puzzleType: 'pattern_complete',
    difficulty: 'medium',
    title: 'Star & Apple Pattern',
    titleHi: 'तारा और सेब पैटर्न',
    titleMr: 'तारा आणि सफरचंद नमुना',
    instruction: 'Look closely: Star, Apple, Star, ___? Pick the missing picture!',
    instructionHi: 'पैटर्न देखें: तारा, सेब, तारा, ___? आगे क्या आएगा?',
    instructionMr: 'नमुना पहा: तारा, सफरचंद, तारा, ___? पुढे काय येईल?',
    emoji: '⭐',
    published: true,
    orderIndex: 7,
    patternTokens: [
      { label: 'Star', pictureId: 'pic-shape-star' },
      { label: 'Apple', pictureId: 'pic-alpha-a' },
      { label: 'Star', pictureId: 'pic-shape-star' },
      { label: '?', isMissing: true },
    ],
    options: [
      { id: 'n-pat-1', label: 'Apple', pictureId: 'pic-alpha-a', isCorrect: true },
      { id: 'n-pat-2', label: 'Bus', pictureId: 'pic-veh-bus', isCorrect: false },
      { id: 'n-pat-3', label: 'Star', pictureId: 'pic-shape-star', isCorrect: false },
    ],
  },
  {
    id: 'puz-nur-sequence',
    kgClass: 'Nursery',
    puzzleType: 'picture_sequence',
    difficulty: 'medium',
    title: 'Number Order 1 → 2 → 3',
    titleHi: 'क्रम से लगाएँ: 1 → 2 → 3',
    titleMr: 'योग्य क्रमाने लावा: १ → २ → ३',
    instruction: 'Tap the 3 counting cards in order from Smallest (1) to Biggest (3)!',
    instructionHi: '1 से 3 तक सही क्रम में कार्ड चुनें!',
    instructionMr: '१ पासून ३ पर्यंत योग्य क्रमाने कार्ड निवडा!',
    emoji: '🔢',
    published: true,
    orderIndex: 8,
    sequenceSteps: [
      { id: 'n-seq-1', order: 1, label: '1 Sun (First)', pictureId: 'pic-alpha-s' },
      { id: 'n-seq-2', order: 2, label: '2 Hands (Second)', pictureId: 'pic-body-hands' },
      { id: 'n-seq-3', order: 3, label: '3 Toy Blocks (Third)', pictureId: 'pic-toy-blocks' },
    ],
  },
  {
    id: 'puz-nur-animal-match',
    kgClass: 'Nursery',
    puzzleType: 'animal_object_match',
    difficulty: 'medium',
    title: 'Match Animal to What It Loves',
    titleHi: 'जानवर को उनकी पसंद से मिलाएँ',
    titleMr: 'प्राणी आणि त्यांची आवडती वस्तू जुळवा',
    instruction: 'Match each animal with what it loves: Rabbit -> Carrot, Monkey -> Banana, Bird -> Nest!',
    instructionHi: 'खरगोश → गाजर, बंदर → केला, पक्षी → घोंसला मिलाएँ!',
    instructionMr: 'ससा → गाजर, माकड → केळी, पक्षी → घरटे जुळवा!',
    emoji: '🐰',
    published: true,
    orderIndex: 9,
    pairs: [
      { id: 'n-am-1', leftLabel: 'Rabbit', leftPictureId: 'pic-anim-rabbit', rightLabel: 'Carrot', rightPictureId: 'pic-veg-carrot' },
      { id: 'n-am-2', leftLabel: 'Monkey', leftPictureId: 'pic-anim-monkey', rightLabel: 'Banana', rightPictureId: 'pic-fruit-banana' },
      { id: 'n-am-3', leftLabel: 'Parrot', leftPictureId: 'pic-alpha-p', rightLabel: 'Nest', rightPictureId: 'pic-alpha-n' },
    ],
  },
  {
    id: 'puz-nur-logic',
    kgClass: 'Nursery',
    puzzleType: 'logical_thinking',
    difficulty: 'challenging',
    title: 'Night Sky Logic',
    titleHi: 'रात के आसमान का तर्क',
    titleMr: 'रात्रीच्या आकाशाचे कोडे',
    instruction: 'We see the Sun during the daytime. What shines in the sky at night?',
    instructionHi: 'दिन में सूरज चमकता है। रात के आसमान में क्या चमकता है?',
    instructionMr: 'दिवसा सूर्य चमकतो. रात्रीच्या आकाशात काय चमकते?',
    emoji: '🌙',
    published: true,
    orderIndex: 10,
    promptPictureId: 'pic-alpha-s',
    promptText: 'Day has Sun — Night has...?',
    options: [
      { id: 'n-lg-1', label: 'Moon', pictureId: 'pic-evs-moon', isCorrect: true },
      { id: 'n-lg-2', label: 'Bus', pictureId: 'pic-veh-bus', isCorrect: false },
      { id: 'n-lg-3', label: 'Tomato', pictureId: 'pic-veg-tomato', isCorrect: false },
    ],
  },

  // =========================================================================
  // LKG PUZZLES (All 10 Types, Balanced 4-Pair / 2x2-3x3 Challenge)
  // =========================================================================
  {
    id: 'puz-lkg-pic-match',
    kgClass: 'LKG',
    puzzleType: 'picture_match',
    difficulty: 'easy',
    title: 'Classroom & Study Match',
    titleHi: 'कक्षा की वस्तुएँ मिलाएँ',
    titleMr: 'शाळेतील वस्तू जुळवा',
    instruction: 'Match every classroom item name to its correct picture!',
    instructionHi: 'कक्षा की हर चीज़ को उसके सही चित्र से मिलाएँ!',
    instructionMr: 'शाळेतील प्रत्येक वस्तू योग्य चित्राशी जुळवा!',
    emoji: '🎒',
    published: true,
    orderIndex: 1,
    pairs: [
      { id: 'l-pm-1', leftLabel: 'School Bag', leftPictureId: 'pic-class-bag', rightLabel: 'School Bag', rightPictureId: 'pic-class-bag' },
      { id: 'l-pm-2', leftLabel: 'Book', leftPictureId: 'pic-class-book', rightLabel: 'Book', rightPictureId: 'pic-class-book' },
      { id: 'l-pm-3', leftLabel: 'Pencil', leftPictureId: 'pic-class-pencil', rightLabel: 'Pencil', rightPictureId: 'pic-class-pencil' },
      { id: 'l-pm-4', leftLabel: 'Crayons', leftPictureId: 'pic-class-crayons', rightLabel: 'Crayons', rightPictureId: 'pic-class-crayons' },
    ],
  },
  {
    id: 'puz-lkg-jigsaw',
    kgClass: 'LKG',
    puzzleType: 'jigsaw',
    difficulty: 'medium',
    title: '2×2 Butterfly Jigsaw Puzzle',
    titleHi: 'तितली जिगसॉ पहेली',
    titleMr: 'फुलपाखराचे जिगसॉ कोडे',
    instruction: 'Swap tiles to assemble the colourful Butterfly picture!',
    instructionHi: 'रंग-बिरंगी तितली का चित्र बनाने के लिए टुकड़ों को सही जगह रखें!',
    instructionMr: 'रंगीत फुलपाखराचे चित्र जुळवण्यासाठी तुकडे बदला!',
    emoji: '🦋',
    published: true,
    orderIndex: 2,
    jigsawPictureId: 'pic-insect-butterfly',
    jigsawGridSize: 2,
  },
  {
    id: 'puz-lkg-memory',
    kgClass: 'LKG',
    puzzleType: 'memory_cards',
    difficulty: 'medium',
    title: 'Transport Memory Challenge (4 Pairs)',
    titleHi: 'वाहन मेमोरी गेम (4 जोड़ियाँ)',
    titleMr: 'वाहनांचा मेमरी खेळ (४ जोड्या)',
    instruction: 'Remember where each Vehicle hides and match all 4 pairs!',
    instructionHi: 'गाड़ियों के कार्ड याद रखें और चारों जोड़ियाँ मिलाएँ!',
    instructionMr: 'वाहनांची जागा लक्षात ठेवा आणि ४ जोड्या जुळवा!',
    emoji: '🚌',
    published: true,
    orderIndex: 3,
    memoryPictureIds: [
      { id: 'mem-lkg-1', label: 'Bus', pictureId: 'pic-veh-bus' },
      { id: 'mem-lkg-2', label: 'Train', pictureId: 'pic-veh-train' },
      { id: 'mem-lkg-3', label: 'Aeroplane', pictureId: 'pic-veh-plane' },
      { id: 'mem-lkg-4', label: 'Boat', pictureId: 'pic-veh-boat' },
    ],
  },
  {
    id: 'puz-lkg-odd-one',
    kgClass: 'LKG',
    puzzleType: 'odd_one_out',
    difficulty: 'easy',
    title: 'Odd One Out: Sky Flyers vs Boat',
    titleHi: 'इनमें से कौन अलग है?',
    titleMr: 'गटात न बसणारे चित्र ओळखा',
    instruction: 'Parrot, Peacock, and Aeroplane fly in the sky. Which one travels on water?',
    instructionHi: 'तोता, मोर और हवाई जहाज हवा में उड़ते हैं। पानी में कौन चलता है?',
    instructionMr: 'पोपट, मोर आणि विमान आकाशात उडतात. पाण्यात कोण चालते?',
    emoji: '⛵',
    published: true,
    orderIndex: 4,
    options: [
      { id: 'l-oo-1', label: 'Parrot', pictureId: 'pic-alpha-p', isCorrect: false },
      { id: 'l-oo-2', label: 'Aeroplane', pictureId: 'pic-veh-plane', isCorrect: false },
      { id: 'l-oo-3', label: 'Boat', pictureId: 'pic-veh-boat', isCorrect: true },
      { id: 'l-oo-4', label: 'Peacock', pictureId: 'pic-bird-peacock', isCorrect: false },
    ],
  },
  {
    id: 'puz-lkg-complete',
    kgClass: 'LKG',
    puzzleType: 'complete_picture',
    difficulty: 'medium',
    title: 'Complete the Healthy Plate',
    titleHi: 'थाली पूरी करें',
    titleMr: 'जेवणाचे ताट पूर्ण करा',
    instruction: 'After eating warm Roti, which healthy white drink gives strong bones?',
    instructionHi: 'रोटी के साथ कौन-सा सेहतमंद पेय हड्डियाँ मज़बूत करता है?',
    instructionMr: 'पोळीसोबत कोणते आरोग्यदायी पेय हाडे मजबूत करते?',
    emoji: '🥛',
    published: true,
    orderIndex: 5,
    promptPictureId: 'pic-food-roti',
    promptText: 'Roti & Veggies + Healthy...?',
    options: [
      { id: 'l-cp-1', label: 'Glass of Milk', pictureId: 'pic-food-milk', isCorrect: true },
      { id: 'l-cp-2', label: 'Stone', pictureId: 'pic-evs-stone', isCorrect: false },
      { id: 'l-cp-3', label: 'Pin', pictureId: 'pic-house-pin', isCorrect: false },
    ],
  },
  {
    id: 'puz-lkg-shape-match',
    kgClass: 'LKG',
    puzzleType: 'shape_match',
    difficulty: 'medium',
    title: 'Match Real Objects to Shapes',
    titleHi: 'वस्तुओं को उनके आकार से मिलाएँ',
    titleMr: 'वस्तूंना त्यांच्या आकाराशी जुळवा',
    instruction: 'Clock is Circle, Book is Rectangle, Ice Cream Cone is Triangle, Gift Box is Square!',
    instructionHi: 'घड़ी → गोला, किताब → आयत, बॉक्स → चौकोर मिलाएँ!',
    instructionMr: 'घड्याळ → वर्तुळ, पुस्तक → आयत, बॉक्स → चौरस जुळवा!',
    emoji: '🔷',
    published: true,
    orderIndex: 6,
    pairs: [
      { id: 'l-sm-1', leftLabel: 'Wall Clock', leftPictureId: 'pic-house-clock', rightLabel: 'Circle', rightPictureId: 'pic-shape-circle' },
      { id: 'l-sm-2', leftLabel: 'Story Book', leftPictureId: 'pic-class-book', rightLabel: 'Rectangle', rightPictureId: 'pic-shape-rectangle' },
      { id: 'l-sm-3', leftLabel: 'Gift Box', leftPictureId: 'pic-house-box', rightLabel: 'Square', rightPictureId: 'pic-shape-square' },
      { id: 'l-sm-4', leftLabel: 'Egg / Watermelon', leftPictureId: 'pic-fruit-watermelon', rightLabel: 'Oval', rightPictureId: 'pic-shape-oval' },
    ],
  },
  {
    id: 'puz-lkg-pattern',
    kgClass: 'LKG',
    puzzleType: 'pattern_complete',
    difficulty: 'medium',
    title: 'Red–Blue–Yellow Pattern',
    titleHi: 'लाल-नीला-पीला पैटर्न पूरा करें',
    titleMr: 'लाल-निळा-पिवळा नमुना पूर्ण करा',
    instruction: 'Find the next colour in the pattern: Red, Blue, Yellow, Red, Blue, ___?',
    instructionHi: 'आगे कौन-सा रंग आएगा: लाल, नीला, पीला, लाल, नीला, ___?',
    instructionMr: 'पुढचा रंग ओळखा: लाल, निळा, पिवळा, लाल, निळा, ___?',
    emoji: '🎨',
    published: true,
    orderIndex: 7,
    patternTokens: [
      { label: 'Red', pictureId: 'pic-colour-red' },
      { label: 'Blue', pictureId: 'pic-colour-blue' },
      { label: 'Yellow', pictureId: 'pic-colour-yellow' },
      { label: 'Red', pictureId: 'pic-colour-red' },
      { label: 'Blue', pictureId: 'pic-colour-blue' },
      { label: '?', isMissing: true },
    ],
    options: [
      { id: 'l-pat-1', label: 'Yellow', pictureId: 'pic-colour-yellow', isCorrect: true },
      { id: 'l-pat-2', label: 'Green', pictureId: 'pic-colour-green', isCorrect: false },
      { id: 'l-pat-3', label: 'Purple', pictureId: 'pic-colour-purple', isCorrect: false },
    ],
  },
  {
    id: 'puz-lkg-sequence',
    kgClass: 'LKG',
    puzzleType: 'picture_sequence',
    difficulty: 'challenging',
    title: 'Daily School Morning Routine',
    titleHi: 'सुबह स्कूल जाने का सही क्रम',
    titleMr: 'सकाळची शाळेची दिनचर्या क्रमाने लावा',
    instruction: 'Arrange the morning routine from Step 1 to Step 4!',
    instructionHi: 'सुबह से स्कूल जाने तक की 4 बातों को सही क्रम में लगाएँ!',
    instructionMr: 'सकाळपासून शाळेत जाण्यापर्यंत ४ गोष्टी योग्य क्रमाने लावा!',
    emoji: '⏰',
    published: true,
    orderIndex: 8,
    sequenceSteps: [
      { id: 'l-seq-1', order: 1, label: '1. Wash Hands Clean', pictureId: 'pic-evs-clean-hands' },
      { id: 'l-seq-2', order: 2, label: '2. Drink Milk', pictureId: 'pic-food-milk' },
      { id: 'l-seq-3', order: 3, label: '3. Pack School Bag', pictureId: 'pic-class-bag' },
      { id: 'l-seq-4', order: 4, label: '4. Ride School Bus', pictureId: 'pic-veh-bus' },
    ],
  },
  {
    id: 'puz-lkg-animal-match',
    kgClass: 'LKG',
    puzzleType: 'animal_object_match',
    difficulty: 'medium',
    title: 'Helpers & Animal Homes Match',
    titleHi: 'मददगार और जानवरों के घर मिलाएँ',
    titleMr: 'मदतनीस आणि प्राण्यांची घरे जुळवा',
    instruction: 'Match Lion -> Den, Hen -> Nest, Doctor -> Hospital Care, Postman -> Letter!',
    instructionHi: 'शेर → गुफा, मुर्गी → घोंसला, हर एक का सही मिलान करें!',
    instructionMr: 'सिंह → गुहा, कोंबडी → घरटे, प्रत्येक योग्य जोडी जुळवा!',
    emoji: '🏥',
    published: true,
    orderIndex: 9,
    pairs: [
      { id: 'l-am-1', leftLabel: 'Lion', leftPictureId: 'pic-alpha-l', rightLabel: 'Den', rightPictureId: 'pic-evs-den' },
      { id: 'l-am-2', leftLabel: 'Hen', leftPictureId: 'pic-bird-hen', rightLabel: 'Nest', rightPictureId: 'pic-evs-nest' },
      { id: 'l-am-3', leftLabel: 'Teacher', leftPictureId: 'pic-helper-teacher', rightLabel: 'Blackboard', rightPictureId: 'pic-class-board' },
      { id: 'l-am-4', leftLabel: 'Farmer', leftPictureId: 'pic-helper-farmer', rightLabel: 'Peas Crop', rightPictureId: 'pic-veg-peas' },
    ],
  },
  {
    id: 'puz-lkg-logic',
    kgClass: 'LKG',
    puzzleType: 'logical_thinking',
    difficulty: 'challenging',
    title: 'Traffic Signal Safety Brain Game',
    titleHi: 'ट्रैफ़िक लाइट दिमागी पहेली',
    titleMr: 'ट्रॅफिक सिग्नल बुद्धिमत्ता कोडे',
    instruction: 'A School Bus sees a RED Traffic Light ahead. What should the driver do?',
    instructionHi: 'बस को लाल ट्रैफ़िक लाइट दिखी। ड्राइवर को क्या करना चाहिए?',
    instructionMr: 'बसला लाल ट्रॅफिक सिग्नल दिसला. ड्रायव्हरने काय करावे?',
    emoji: '🚦',
    published: true,
    orderIndex: 10,
    promptPictureId: 'pic-evs-traffic-light',
    promptText: 'RED Traffic Light means...?',
    options: [
      { id: 'l-lg-1', label: 'STOP safely & wait', pictureId: 'pic-evs-traffic-light', isCorrect: true },
      { id: 'l-lg-2', label: 'Drive super fast', pictureId: 'pic-veh-car', isCorrect: false },
      { id: 'l-lg-3', label: 'Jump off the bus', pictureId: 'pic-veh-bus', isCorrect: false },
    ],
  },

  // =========================================================================
  // UKG PUZZLES (All 10 Types, 3×3 Jigsaw, 6-Pair Memory, 5-Step Sequences, Logic)
  // =========================================================================
  {
    id: 'puz-ukg-pic-match',
    kgClass: 'UKG',
    puzzleType: 'picture_match',
    difficulty: 'medium',
    title: 'Seasons, Weather & Landmarks Match',
    titleHi: 'मौसम और प्रसिद्ध स्थानों को मिलाएँ',
    titleMr: 'ऋतू आणि प्रसिद्ध ठिकाणे जुळवा',
    instruction: 'Match each Indian symbol, season, or weather item to its picture!',
    instructionHi: 'भारत के प्रतीकों और मौसम कार्ड्स का सही मिलान करें!',
    instructionMr: 'भारताची प्रतीके आणि ऋतू चित्रे योग्य प्रकारे जुळवा!',
    emoji: '🇮🇳',
    published: true,
    orderIndex: 1,
    pairs: [
      { id: 'u-pm-1', leftLabel: 'Tiranga Flag', leftPictureId: 'pic-india-flag', rightLabel: 'National Flag', rightPictureId: 'pic-india-flag' },
      { id: 'u-pm-2', leftLabel: 'Taj Mahal', leftPictureId: 'pic-place-taj', rightLabel: 'Taj Mahal', rightPictureId: 'pic-place-taj' },
      { id: 'u-pm-3', leftLabel: 'Winter Scarf', leftPictureId: 'pic-season-winter', rightLabel: 'Winter Clothes', rightPictureId: 'pic-season-winter' },
      { id: 'u-pm-4', leftLabel: 'Rainbow', leftPictureId: 'pic-weather-rainbow', rightLabel: '7-Colour Arc', rightPictureId: 'pic-weather-rainbow' },
    ],
  },
  {
    id: 'puz-ukg-jigsaw',
    kgClass: 'UKG',
    puzzleType: 'jigsaw',
    difficulty: 'challenging',
    title: '3×3 Taj Mahal Jigsaw Challenge',
    titleHi: 'ताजमहल 9-टुकड़ों की पहेली',
    titleMr: 'ताजमहालचे ९ तुकड्यांचे कोडे',
    instruction: 'Swap tiles in the 3×3 grid until the Taj Mahal monument is complete!',
    instructionHi: 'ताजमहल की पूरी तस्वीर बनाने के लिए 9 टुकड़ों को सही क्रम में रखें!',
    instructionMr: 'ताजमहालचे चित्र पूर्ण करण्यासाठी ३×३ तुकडे योग्य जागी ठेवा!',
    emoji: '🕌',
    published: true,
    orderIndex: 2,
    jigsawPictureId: 'pic-place-taj',
    jigsawGridSize: 3,
  },
  {
    id: 'puz-ukg-memory',
    kgClass: 'UKG',
    puzzleType: 'memory_cards',
    difficulty: 'challenging',
    title: 'Computer & Science Memory (6 Pairs)',
    titleHi: 'कंप्यूटर और विज्ञान मेमोरी (6 जोड़ियाँ)',
    titleMr: 'संगणक आणि विज्ञान मेमरी (६ जोड्या)',
    instruction: 'Sharpen your memory! Find all 6 pairs in as few flips as possible!',
    instructionHi: 'कम से कम चालों में सभी 6 जोड़ियाँ खोजकर दिखाएँ!',
    instructionMr: 'कमीत कमी प्रयत्नांत सर्व ६ जोड्या शोधून दाखवा!',
    emoji: '💻',
    published: true,
    orderIndex: 3,
    memoryPictureIds: [
      { id: 'mem-ukg-1', label: 'Monitor', pictureId: 'pic-comp-monitor' },
      { id: 'mem-ukg-2', label: 'CPU', pictureId: 'pic-comp-cpu' },
      { id: 'mem-ukg-3', label: 'Keyboard', pictureId: 'pic-comp-keyboard' },
      { id: 'mem-ukg-4', label: 'Mouse', pictureId: 'pic-comp-mouse' },
      { id: 'mem-ukg-5', label: 'Laptop', pictureId: 'pic-comp-laptop' },
      { id: 'mem-ukg-6', label: 'Printer', pictureId: 'pic-comp-printer' },
    ],
  },
  {
    id: 'puz-ukg-odd-one',
    kgClass: 'UKG',
    puzzleType: 'odd_one_out',
    difficulty: 'medium',
    title: 'Odd One Out: Living vs Non-Living',
    titleHi: 'सजीव बनाम निर्जीव पहचानें',
    titleMr: 'सजीव आणि निर्जीव यातील वेगळे ओळखा',
    instruction: 'Cow, Mango Tree, and Butterfly are LIVING things. Which one is NON-LIVING?',
    instructionHi: 'गाय, आम का पेड़ और तितली सजीव हैं। इनमें निर्जीव कौन है?',
    instructionMr: 'गाय, आंब्याचे झाड आणि फुलपाखरू सजीव आहेत. निर्जीव कोणते?',
    emoji: '🪨',
    published: true,
    orderIndex: 4,
    options: [
      { id: 'u-oo-1', label: 'Cow', pictureId: 'pic-anim-cow', isCorrect: false },
      { id: 'u-oo-2', label: 'Mango Tree', pictureId: 'pic-tree-mango', isCorrect: false },
      { id: 'u-oo-3', label: 'Stone', pictureId: 'pic-evs-stone', isCorrect: true },
      { id: 'u-oo-4', label: 'Butterfly', pictureId: 'pic-insect-butterfly', isCorrect: false },
    ],
  },
  {
    id: 'puz-ukg-complete',
    kgClass: 'UKG',
    puzzleType: 'complete_picture',
    difficulty: 'medium',
    title: 'Complete the Desktop Computer Setup',
    titleHi: 'कंप्यूटर सेटअप पूरा करें',
    titleMr: 'संगणक संच पूर्ण करा',
    instruction: 'We have a Monitor, CPU, and Keyboard. Which pointing device is missing?',
    instructionHi: 'मॉनिटर, सीपीयू और कीबोर्ड के साथ क्लिक करने के लिए क्या ज़रूरी है?',
    instructionMr: 'मॉनिटर, सीपीयू आणि कीबोर्डसोबत क्लिक करण्यासाठी काय आवश्यक आहे?',
    emoji: '🖱️',
    published: true,
    orderIndex: 5,
    promptPictureId: 'pic-comp-monitor',
    promptText: 'Monitor + CPU + Keyboard + ___?',
    options: [
      { id: 'u-cp-1', label: 'Computer Mouse', pictureId: 'pic-comp-mouse', isCorrect: true },
      { id: 'u-cp-2', label: 'Watermelon', pictureId: 'pic-fruit-watermelon', isCorrect: false },
      { id: 'u-cp-3', label: 'Teddy Bear', pictureId: 'pic-toy-teddy', isCorrect: false },
    ],
  },
  {
    id: 'puz-ukg-shape-match',
    kgClass: 'UKG',
    puzzleType: 'shape_match',
    difficulty: 'medium',
    title: '5-Shape Geometry & Sides Match',
    titleHi: 'ज्यामिति आकार मिलान',
    titleMr: 'भौमितिक आकार आणि बाजू जुळवा',
    instruction: 'Match each shape property on the left to the correct Shape!',
    instructionHi: 'हर आकार की विशेषता को सही आकार से मिलाएँ!',
    instructionMr: 'प्रत्येक आकाराचे वैशिष्ट्य योग्य आकाराशी जुळवा!',
    emoji: '⭐',
    published: true,
    orderIndex: 6,
    pairs: [
      { id: 'u-sm-1', leftLabel: 'No corners, perfectly round', rightLabel: 'Circle', rightPictureId: 'pic-shape-circle' },
      { id: 'u-sm-2', leftLabel: '3 sides & 3 corners', rightLabel: 'Triangle', rightPictureId: 'pic-shape-triangle' },
      { id: 'u-sm-3', leftLabel: '4 equal sides', rightLabel: 'Square', rightPictureId: 'pic-shape-square' },
      { id: 'u-sm-4', leftLabel: '2 long + 2 short sides', rightLabel: 'Rectangle', rightPictureId: 'pic-shape-rectangle' },
      { id: 'u-sm-5', leftLabel: '5 shiny points', rightLabel: 'Star', rightPictureId: 'pic-shape-star' },
    ],
  },
  {
    id: 'puz-ukg-pattern',
    kgClass: 'UKG',
    puzzleType: 'pattern_complete',
    difficulty: 'challenging',
    title: 'ABC Shape Growth Pattern',
    titleHi: 'तर्क पैटर्न पूरा करें',
    titleMr: 'नमुना पूर्ण करा',
    instruction: 'Decode the 3-step cycle: Circle, Triangle, Square, Circle, Triangle, ___?',
    instructionHi: 'पैटर्न पहचानें: गोला, त्रिकोण, चौकोर, गोला, त्रिकोण, ___?',
    instructionMr: 'क्रम ओळखा: वर्तुळ, त्रिकोण, चौरस, वर्तुळ, त्रिकोण, ___?',
    emoji: '🔁',
    published: true,
    orderIndex: 7,
    patternTokens: [
      { label: 'Circle', pictureId: 'pic-shape-circle' },
      { label: 'Triangle', pictureId: 'pic-shape-triangle' },
      { label: 'Square', pictureId: 'pic-shape-square' },
      { label: 'Circle', pictureId: 'pic-shape-circle' },
      { label: 'Triangle', pictureId: 'pic-shape-triangle' },
      { label: '?', isMissing: true },
    ],
    options: [
      { id: 'u-pat-1', label: 'Square', pictureId: 'pic-shape-square', isCorrect: true },
      { id: 'u-pat-2', label: 'Circle', pictureId: 'pic-shape-circle', isCorrect: false },
      { id: 'u-pat-3', label: 'Star', pictureId: 'pic-shape-star', isCorrect: false },
    ],
  },
  {
    id: 'puz-ukg-sequence',
    kgClass: 'UKG',
    puzzleType: 'picture_sequence',
    difficulty: 'challenging',
    title: 'How a Plant Grows (Rain to Fruit)',
    titleHi: 'पौधे के बढ़ने का क्रम',
    titleMr: 'रोपाच्या वाढीचा क्रम लावा',
    instruction: 'Tap the 4 nature cards in the right order: Rain -> Leaf -> Flower -> Apple Fruit!',
    instructionHi: 'बारिश → पत्ता → फूल → फल के सही क्रम में लगाएँ!',
    instructionMr: 'पाऊस → पान → फूल → फळ या योग्य क्रमाने लावा!',
    emoji: '🌱',
    published: true,
    orderIndex: 8,
    sequenceSteps: [
      { id: 'u-seq-1', order: 1, label: '1. Rain Drops Water Soil', pictureId: 'pic-evs-rain' },
      { id: 'u-seq-2', order: 2, label: '2. Green Leaves Grow', pictureId: 'pic-flower-leaf' },
      { id: 'u-seq-3', order: 3, label: '3. Bright Flowers Bloom', pictureId: 'pic-flower-sunflower' },
      { id: 'u-seq-4', order: 4, label: '4. Sweet Apples Grow', pictureId: 'pic-alpha-a' },
    ],
  },
  {
    id: 'puz-ukg-animal-match',
    kgClass: 'UKG',
    puzzleType: 'animal_object_match',
    difficulty: 'challenging',
    title: '5 Community Helpers & Devices Match',
    titleHi: 'सहायक और उनके साधन मिलाएँ',
    titleMr: 'मदतनीस आणि त्यांची साधने जुळवा',
    instruction: 'Connect each person or animal to their special helper object!',
    instructionHi: 'हर व्यक्ति या जीव को उसकी सही चीज़ से मिलाएँ!',
    instructionMr: 'प्रत्येकाला त्यांच्या योग्य साधनाशी जुळवा!',
    emoji: '🧑‍🚒',
    published: true,
    orderIndex: 9,
    pairs: [
      { id: 'u-am-1', leftLabel: 'Firefighter', leftPictureId: 'pic-helper-firefighter', rightLabel: 'Water Hose', rightPictureId: 'pic-evs-water' },
      { id: 'u-am-2', leftLabel: 'Doctor', leftPictureId: 'pic-helper-doctor', rightLabel: 'Clean Hands', rightPictureId: 'pic-evs-clean-hands' },
      { id: 'u-am-3', leftLabel: 'Teacher', leftPictureId: 'pic-helper-teacher', rightLabel: 'Laptop Study', rightPictureId: 'pic-comp-laptop' },
      { id: 'u-am-4', leftLabel: 'Camel (Desert)', leftPictureId: 'pic-anim-camel', rightLabel: 'Hot Sun', rightPictureId: 'pic-season-summer' },
      { id: 'u-am-5', leftLabel: 'Duck (Water)', leftPictureId: 'pic-bird-duck', rightLabel: 'Boat River', rightPictureId: 'pic-veh-boat' },
    ],
  },
  {
    id: 'puz-ukg-logic',
    kgClass: 'UKG',
    puzzleType: 'logical_thinking',
    difficulty: 'challenging',
    title: 'Smart Season & Weather Reasoning',
    titleHi: 'स्मार्ट मौसम तर्क पहेली',
    titleMr: 'हुशार ऋतू विचार कोडे',
    instruction: 'It is chilly and snowy outside in December. Which item keeps you warmest?',
    instructionHi: 'दिसंबर में बहुत ठंड है। आपको सबसे ज़्यादा गरम क्या रखेगा?',
    instructionMr: 'डिसेंबरमध्ये खूप थंडी आहे. तुम्हाला कोणती गोष्ट उबदार ठेवेल?',
    emoji: '🧣',
    published: true,
    orderIndex: 10,
    promptPictureId: 'pic-obj-calendar',
    promptText: 'Cold Winter Month -> Wear...?',
    options: [
      { id: 'u-lg-1', label: 'Warm Woollen Cap & Scarf', pictureId: 'pic-season-winter', isCorrect: true },
      { id: 'u-lg-2', label: 'Summer Cold Drink', pictureId: 'pic-season-summer', isCorrect: false },
      { id: 'u-lg-3', label: 'Rain Umbrella Only', pictureId: 'pic-alpha-u', isCorrect: false },
    ],
  },
];

export function getKgPuzzlesForClass(
  kgClass: KgClassLevel,
  puzzles: KgPuzzleActivityItem[] = KG_PHASE4_PUZZLE_ACTIVITIES
): KgPuzzleActivityItem[] {
  return puzzles
    .filter((p) => p.kgClass === kgClass && p.published)
    .sort((a, b) => a.orderIndex - b.orderIndex);
}
