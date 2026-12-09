import type { KgClassLevel } from '../../types';
import type { KgSubjectId } from './kgFlashcardsData';
import type { KgPracticeOrAssessmentQuestion } from './kgLessonsAndGamesData';

export type KgPhase5ChallengeFormat =
  | 'mcq'
  | 'picture_id'
  | 'matching'
  | 'listen_identify'
  | 'counting_letters'
  | 'sequencing'
  | 'reasoning'
  | 'practical_drawing';

export interface KgRevisionSubjectMeta {
  subjectId: KgSubjectId;
  label: string;
  emoji: string;
  accentGradient: string;
  shortDesc: string;
}

export const KG_13_CURRICULUM_SUBJECTS: KgRevisionSubjectMeta[] = [
  { subjectId: 'english', label: 'English', emoji: '🔤', accentGradient: 'from-sky-500 to-blue-600', shortDesc: 'Letters, vocabulary & sight words' },
  { subjectId: 'english-phonics', label: 'English Phonics', emoji: '🔊', accentGradient: 'from-indigo-500 to-violet-600', shortDesc: 'Letter sounds, rhymes & CVC blends' },
  { subjectId: 'mathematics', label: 'Mathematics', emoji: '🔢', accentGradient: 'from-amber-500 to-orange-600', shortDesc: 'Numbers, counting, shapes & sums' },
  { subjectId: 'marathi', label: 'Marathi', emoji: '🪷', accentGradient: 'from-orange-500 to-rose-500', shortDesc: 'मराठी स्वर, व्यंजने व शब्द' },
  { subjectId: 'hindi', label: 'Hindi', emoji: '🪁', accentGradient: 'from-rose-500 to-pink-600', shortDesc: 'हिन्दी वर्णमाला व चित्र शब्द' },
  { subjectId: 'environmental-studies', label: 'EVS', emoji: '🌿', accentGradient: 'from-emerald-500 to-teal-600', shortDesc: 'Body, family, nature & seasons' },
  { subjectId: 'general-knowledge', label: 'General Knowledge', emoji: '🌍', accentGradient: 'from-cyan-500 to-sky-600', shortDesc: 'Helpers, India, festivals & wonders' },
  { subjectId: 'rhymes', label: 'Rhymes', emoji: '🎵', accentGradient: 'from-fuchsia-500 to-pink-600', shortDesc: 'English, Hindi & Marathi rhymes' },
  { subjectId: 'stories', label: 'Picture Stories', emoji: '📖', accentGradient: 'from-purple-500 to-indigo-600', shortDesc: 'Story morals & picture sequence' },
  { subjectId: 'drawing-colouring', label: 'Drawing & Colouring', emoji: '🎨', accentGradient: 'from-pink-500 to-amber-500', shortDesc: 'Colours, shapes & drawing recall' },
  { subjectId: 'puzzles-games', label: 'Puzzles & Brain Games', emoji: '🧩', accentGradient: 'from-violet-500 to-purple-600', shortDesc: 'Patterns, odd-one-out & logic' },
  { subjectId: 'computer-basics', label: 'Computer Basics', emoji: '💻', accentGradient: 'from-blue-500 to-cyan-600', shortDesc: 'Parts, mouse, keyboard & care' },
  { subjectId: 'good-habits', label: 'Good Habits & Life Skills', emoji: '🌟', accentGradient: 'from-teal-500 to-emerald-600', shortDesc: 'Hygiene, manners, safety & Earth' },
];

export interface KgChallengeOption {
  id: string;
  label: string;
  pictureId?: string;
  countingQuantity?: number;
  isCorrect: boolean;
}

export interface KgChallengeMatchPair {
  id: string;
  leftLabel: string;
  rightLabel: string;
  pictureId?: string;
}

export interface KgRevisionActivityItem {
  id: string;
  kgClass: KgClassLevel;
  subject: KgSubjectId; // Specific subject from the 13 subjects; 'mixed-challenge' filter aggregates across subjects
  isMixedChallenge?: boolean;
  activityType: KgPhase5ChallengeFormat;
  title: string;
  prompt: string;
  audioText: string;
  audioLang?: 'en-IN' | 'hi-IN' | 'mr-IN';
  customAudioUrl?: string;
  promptPictureId?: string;
  promptCount?: number;
  sequenceSteps?: string[];
  matchingPairs?: KgChallengeMatchPair[];
  options: KgChallengeOption[];
  encouragement: string;
  drawingTemplateHintId?: string;
  published: boolean;
  orderIndex: number;
}

export interface KgFinalAssessmentItem {
  id: string;
  kgClass: KgClassLevel;
  subject: KgSubjectId;
  questionFormat: KgPhase5ChallengeFormat;
  title: string;
  prompt: string;
  audioText: string;
  audioLang?: 'en-IN' | 'hi-IN' | 'mr-IN';
  customAudioUrl?: string;
  promptPictureId?: string;
  promptCount?: number;
  sequenceSteps?: string[];
  matchingPairs?: KgChallengeMatchPair[];
  options: KgChallengeOption[];
  encouragement: string;
  published: boolean;
  orderIndex: number;
}

// Unified runner item used by both Revision & Final Assessment UI components
export interface KgUnifiedChallengeItem {
  id: string;
  source: 'built_in_subject_bank' | 'revision_activity' | 'final_assessment_item';
  kgClass: KgClassLevel;
  subject: KgSubjectId;
  format: KgPhase5ChallengeFormat;
  title: string;
  prompt: string;
  audioText: string;
  audioLang: 'en-IN' | 'hi-IN' | 'mr-IN';
  customAudioUrl?: string;
  promptPictureId?: string;
  promptCount?: number;
  sequenceSteps?: string[];
  matchingPairs?: KgChallengeMatchPair[];
  options: KgChallengeOption[];
  encouragement: string;
  drawingTemplateHintId?: string;
}

// ============================================================================
// 1. BUILT-IN REVISION ACTIVITIES (Filling Rhymes, Stories, Drawing, Puzzles,
//    plus Mixed-Subject, Pattern, Memory & Sequencing Challenges)
// ============================================================================

export const KG_PHASE5_REVISION_ACTIVITIES: KgRevisionActivityItem[] = [
  // ---------------- NURSERY ----------------
  {
    id: 'rev-nur-rhyme-1',
    kgClass: 'Nursery',
    subject: 'rhymes',
    activityType: 'listen_identify',
    title: 'Rhymes Quick Recall',
    prompt: 'Listen to the rhyme clue: "Twinkle, twinkle, little..." Which sky picture shines in the poem?',
    audioText: 'Twinkle twinkle little star! Which bright picture shines in the night rhyme?',
    audioLang: 'en-IN',
    promptPictureId: 'pic-count-stars',
    options: [
      { id: 'a', label: 'Shining Star', pictureId: 'pic-count-stars', isCorrect: true },
      { id: 'b', label: 'School Bus', pictureId: 'pic-veh-bus', isCorrect: false },
      { id: 'c', label: 'Potato', pictureId: 'pic-veg-potato', isCorrect: false },
    ],
    encouragement: 'Twinkle, twinkle! You remember the rhyme beautifully!',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rev-nur-rhyme-2',
    kgClass: 'Nursery',
    subject: 'rhymes',
    activityType: 'mcq',
    title: 'Marathi Balgeet Recall',
    prompt: 'Which cute animal loves to hop fast in "ये रे ये रे पावसा / ससा तो ससा"?',
    audioText: 'Which cute white animal hops quickly in the Marathi rhyme?',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Rabbit (ससा)', pictureId: 'pic-anim-rabbit', isCorrect: true },
      { id: 'b', label: 'Desktop Computer', pictureId: 'pic-comp-computer', isCorrect: false },
    ],
    encouragement: 'Hop, hop! What a cheerful memory!',
    published: true,
    orderIndex: 2,
  },
  {
    id: 'rev-nur-story-1',
    kgClass: 'Nursery',
    subject: 'stories',
    activityType: 'picture_id',
    title: 'Picture Story Lesson',
    prompt: 'In our Sharing & Kindness story, what makes two friends smile together?',
    audioText: 'In our picture story, what makes two friends smile happily together?',
    audioLang: 'en-IN',
    promptPictureId: 'pic-story-sharing',
    options: [
      { id: 'a', label: 'Sharing fruit & helping kindly', pictureId: 'pic-story-sharing', isCorrect: true },
      { id: 'b', label: 'Littering wrappers', pictureId: 'pic-habit-bad-litter', isCorrect: false },
    ],
    encouragement: 'Sharing makes every story sweet!',
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rev-nur-draw-1',
    kgClass: 'Nursery',
    subject: 'drawing-colouring',
    isMixedChallenge: true,
    activityType: 'practical_drawing',
    title: 'Drawing Colour Revision',
    prompt: 'When colouring a bright Sunflower or Sun drawing, which cheerful colour matches best?',
    audioText: 'Which bright colour matches a sunny Sunflower drawing?',
    audioLang: 'en-IN',
    promptPictureId: 'pic-flower-sunflower',
    drawingTemplateHintId: 'draw-nur-1',
    options: [
      { id: 'a', label: 'Sunny Yellow', pictureId: 'pic-colour-yellow', isCorrect: true },
      { id: 'b', label: 'Purple', pictureId: 'pic-colour-purple', isCorrect: false },
      { id: 'c', label: 'Blue', pictureId: 'pic-colour-blue', isCorrect: false },
    ],
    encouragement: 'Bright sunny artist! Try colouring in the Drawing Studio too!',
    published: true,
    orderIndex: 4,
  },
  {
    id: 'rev-nur-puz-1',
    kgClass: 'Nursery',
    subject: 'puzzles-games',
    isMixedChallenge: true,
    activityType: 'sequencing',
    title: 'Pattern Puzzle Revision',
    prompt: 'Complete the happy shape pattern: Circle 🔴, Square 🟦, Circle 🔴, ...?',
    audioText: 'Look at the pattern: Circle, Square, Circle. Which shape comes next?',
    audioLang: 'en-IN',
    sequenceSteps: ['Circle 🔴', 'Square 🟦', 'Circle 🔴', '?'],
    options: [
      { id: 'a', label: 'Square 🟦', pictureId: 'pic-shape-square', isCorrect: true },
      { id: 'b', label: 'Triangle 🔺', pictureId: 'pic-shape-triangle', isCorrect: false },
    ],
    encouragement: 'Pattern detective! Circle, Square, Circle, Square!',
    published: true,
    orderIndex: 5,
  },
  {
    id: 'rev-nur-mix-match-1',
    kgClass: 'Nursery',
    subject: 'good-habits',
    isMixedChallenge: true,
    activityType: 'matching',
    title: 'Mixed Daily Stars Matching',
    prompt: 'Match each daily good habit with its matching picture card!',
    audioText: 'Match each daily habit or nature friend with its right picture!',
    audioLang: 'en-IN',
    matchingPairs: [
      { id: 'm1', leftLabel: 'Brush Teeth Twice', rightLabel: 'Toothbrush & Clean Tooth', pictureId: 'pic-habit-brush' },
      { id: 'm2', leftLabel: 'Magic Words', rightLabel: 'Please & Thank You', pictureId: 'pic-habit-polite' },
      { id: 'm3', leftLabel: 'Save Water', rightLabel: 'Close the Tap', pictureId: 'pic-habit-save-water' },
    ],
    options: [],
    encouragement: 'Superstar! All 3 mixed matches paired cleanly!',
    published: true,
    orderIndex: 6,
  },

  // ---------------- LKG ----------------
  {
    id: 'rev-lkg-rhyme-1',
    kgClass: 'LKG',
    subject: 'rhymes',
    activityType: 'listen_identify',
    title: 'Rainbow & Rain Rhymes Recall',
    prompt: 'When rain falls from clouds in "Rain, Rain, Go Away", what seven-colour arch can appear with sun?',
    audioText: 'When raindrops meet bright sunshine, which seven-colour arch appears in the sky?',
    audioLang: 'en-IN',
    promptPictureId: 'pic-evs-rain',
    options: [
      { id: 'a', label: 'Rainbow (7 Colours)', pictureId: 'pic-weather-rainbow', isCorrect: true },
      { id: 'b', label: 'Train Engine', pictureId: 'pic-veh-train', isCorrect: false },
      { id: 'c', label: 'Lamp', pictureId: 'pic-house-lamp', isCorrect: false },
    ],
    encouragement: 'Splendid! A seven-colour Rainbow!',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rev-lkg-story-1',
    kgClass: 'LKG',
    subject: 'stories',
    activityType: 'sequencing',
    title: 'Story Order & Moral Recall',
    prompt: 'What happens at the end of a kindness story when friends help each other?',
    audioText: 'What is the moral of our Sharing & Kindness picture story?',
    audioLang: 'en-IN',
    sequenceSteps: ['Friend drops or needs help', 'Kind friend helps & shares', 'Both feel happy!'],
    promptPictureId: 'pic-story-sharing',
    options: [
      { id: 'a', label: 'Kindness and sharing make everyone happy', pictureId: 'pic-story-sharing', isCorrect: true },
      { id: 'b', label: 'Never share anything', isCorrect: false },
    ],
    encouragement: 'Storyteller star! Kindness always wins!',
    published: true,
    orderIndex: 2,
  },
  {
    id: 'rev-lkg-draw-1',
    kgClass: 'LKG',
    subject: 'drawing-colouring',
    isMixedChallenge: true,
    activityType: 'practical_drawing',
    title: 'Shape & Colour Revision Studio',
    prompt: 'Which shape has 3 straight sides and 3 corners like a party hat or mountain peak?',
    audioText: 'Which drawing shape has 3 sides and 3 corners?',
    audioLang: 'en-IN',
    drawingTemplateHintId: 'draw-lkg-1',
    options: [
      { id: 'a', label: 'Triangle 🔺', pictureId: 'pic-shape-triangle', isCorrect: true },
      { id: 'b', label: 'Circle 🔴', pictureId: 'pic-shape-circle', isCorrect: false },
      { id: 'c', label: 'Oval', pictureId: 'pic-shape-oval', isCorrect: false },
    ],
    encouragement: 'Three sides, three corners — Triangle! Great shape recall!',
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rev-lkg-puz-1',
    kgClass: 'LKG',
    subject: 'puzzles-games',
    isMixedChallenge: true,
    activityType: 'reasoning',
    title: 'Odd One Out Brain Challenge',
    prompt: 'Find the ODD ONE OUT: Mango, Banana, Apple, School Bus!',
    audioText: 'Find the odd one out: Mango, Banana, Apple, or School Bus!',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'School Bus (it is a vehicle, not a fruit)', pictureId: 'pic-veh-bus', isCorrect: true },
      { id: 'b', label: 'Mango', pictureId: 'pic-alpha-m', isCorrect: false },
      { id: 'c', label: 'Banana', pictureId: 'pic-fruit-banana', isCorrect: false },
    ],
    encouragement: 'Brilliant brain detective! Bus is a vehicle!',
    published: true,
    orderIndex: 4,
  },
  {
    id: 'rev-lkg-mix-match-1',
    kgClass: 'LKG',
    subject: 'general-knowledge',
    isMixedChallenge: true,
    activityType: 'matching',
    title: 'Mixed Subjects Quick Match (LKG)',
    prompt: 'Pair each tool or symbol from EVS, Computer Basics & Good Habits!',
    audioText: 'Match each subject item with its matching picture card!',
    audioLang: 'en-IN',
    matchingPairs: [
      { id: 'm1', leftLabel: 'Monitor (Shows Pictures)', rightLabel: 'Computer Screen', pictureId: 'pic-comp-monitor' },
      { id: 'm2', leftLabel: 'Doctor Helper', rightLabel: 'Stethoscope & Care', pictureId: 'pic-helper-doctor' },
      { id: 'm3', leftLabel: 'Traffic Light', rightLabel: 'Red Stop · Green Go', pictureId: 'pic-evs-traffic-light' },
    ],
    options: [],
    encouragement: 'Awesome LKG mixed revision match!',
    published: true,
    orderIndex: 5,
  },

  // ---------------- UKG ----------------
  {
    id: 'rev-ukg-rhyme-1',
    kgClass: 'UKG',
    subject: 'rhymes',
    activityType: 'listen_identify',
    title: 'Multilingual Rhymes Comprehension',
    prompt: 'In Marathi and Hindi nature rhymes ("छान आमची शाळा" / "मछली जल की रानी"), where does a fish live safely?',
    audioText: 'Where does the fish live happily in the rhyme Machli Jal Ki Rani Hai?',
    audioLang: 'en-IN',
    promptPictureId: 'pic-alpha-f',
    options: [
      { id: 'a', label: 'Clean Water', pictureId: 'pic-evs-water', isCorrect: true },
      { id: 'b', label: 'Dry Road', pictureId: 'pic-habit-zebra', isCorrect: false },
      { id: 'c', label: 'Wooden Box', pictureId: 'pic-house-box', isCorrect: false },
    ],
    encouragement: 'Machli lives in clean water! Great listening & recall!',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'rev-ukg-story-1',
    kgClass: 'UKG',
    subject: 'stories',
    activityType: 'sequencing',
    title: 'Story Sequence Challenge (UKG)',
    prompt: 'Arrange the morning routine story step in order: Wake up → Brush teeth → Wash hands → Eat healthy breakfast!',
    audioText: 'Which habit comes right after waking up and BEFORE eating healthy breakfast?',
    audioLang: 'en-IN',
    sequenceSteps: ['1. Wake up fresh', '2. Brush teeth & wash hands', '3. Eat healthy breakfast'],
    promptPictureId: 'pic-habit-brush',
    options: [
      { id: 'a', label: 'Brush teeth & wash hands cleanly', pictureId: 'pic-habit-brush', isCorrect: true },
      { id: 'b', label: 'Throw school books away', pictureId: 'pic-habit-bad-litter', isCorrect: false },
    ],
    encouragement: 'Perfect daily sequence order!',
    published: true,
    orderIndex: 2,
  },
  {
    id: 'rev-ukg-draw-1',
    kgClass: 'UKG',
    subject: 'drawing-colouring',
    isMixedChallenge: true,
    activityType: 'practical_drawing',
    title: 'Tiranga Colours & Art Recall',
    prompt: 'For drawing India’s National Flag (Tiranga), which three colours go from top to bottom?',
    audioText: 'Which three colours make our National Flag Tiranga from top to bottom?',
    audioLang: 'en-IN',
    promptPictureId: 'pic-india-flag',
    drawingTemplateHintId: 'draw-ukg-1',
    options: [
      { id: 'a', label: 'Saffron, White (Navy Chakra) & Green', pictureId: 'pic-india-flag', isCorrect: true },
      { id: 'b', label: 'Pink, Purple & Grey', pictureId: 'pic-colour-pink', isCorrect: false },
    ],
    encouragement: 'Proud and accurate artist! Saffron, White, Green!',
    published: true,
    orderIndex: 3,
  },
  {
    id: 'rev-ukg-puz-1',
    kgClass: 'UKG',
    subject: 'puzzles-games',
    isMixedChallenge: true,
    activityType: 'sequencing',
    title: 'Skip & Number Pattern Puzzle',
    prompt: 'Complete the UKG number pattern: 2, 4, 6, 8, ...?',
    audioText: 'Look at the number pattern: 2, 4, 6, 8. Which even number comes next?',
    audioLang: 'en-IN',
    sequenceSteps: ['2', '4', '6', '8', '?'],
    options: [
      { id: 'a', label: '10', isCorrect: true },
      { id: 'b', label: '9', isCorrect: false },
      { id: 'c', label: '5', isCorrect: false },
    ],
    encouragement: 'Math & pattern whiz! 2, 4, 6, 8, 10!',
    published: true,
    orderIndex: 4,
  },
  {
    id: 'rev-ukg-mix-match-1',
    kgClass: 'UKG',
    subject: 'computer-basics',
    isMixedChallenge: true,
    activityType: 'matching',
    title: 'UKG Cross-Subject Memory Match',
    prompt: 'Match each subject star across Computer, Good Habits, EVS & GK!',
    audioText: 'Match every clue to its correct picture!',
    audioLang: 'en-IN',
    matchingPairs: [
      { id: 'm1', leftLabel: 'CPU (Computer Brain)', rightLabel: 'System Tower Box', pictureId: 'pic-comp-cpu' },
      { id: 'm2', leftLabel: 'Zebra Crossing', rightLabel: 'Safe White Road Stripes', pictureId: 'pic-habit-zebra' },
      { id: 'm3', leftLabel: 'Taj Mahal', rightLabel: 'Agra Monument', pictureId: 'pic-place-taj' },
    ],
    options: [],
    encouragement: 'Unstoppable UKG scholar! Every match paired!',
    published: true,
    orderIndex: 5,
  },
  {
    id: 'rev-nur-exp-compare',
    kgClass: 'Nursery',
    subject: 'mathematics',
    isMixedChallenge: true,
    activityType: 'picture_id',
    title: 'Nursery Tall & Short Revision',
    prompt: 'Look closely at the trees! Which picture shows TALL and SHORT side by side?',
    audioText: 'Find the picture that shows a tall tree next to a short plant!',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Tall Tree & Short Plant', pictureId: 'pic-math-tall-short', isCorrect: true },
      { id: 'b', label: 'Clock', pictureId: 'pic-math-clock-3', isCorrect: false },
    ],
    encouragement: 'Awesome height comparison!',
    published: true,
    orderIndex: 10,
  },
  {
    id: 'rev-lkg-exp-plants',
    kgClass: 'LKG',
    subject: 'environmental-studies',
    isMixedChallenge: true,
    activityType: 'picture_id',
    title: 'LKG Parts of a Plant Revision',
    prompt: 'Which picture clearly shows roots under soil, stem, green leaves, and a flower?',
    audioText: 'Tap the picture showing the parts of a plant!',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Parts of a Plant', pictureId: 'pic-evs-plant-parts', isCorrect: true },
      { id: 'b', label: 'Musical Drum', pictureId: 'pic-gk-drum', isCorrect: false },
      { id: 'c', label: 'Boat', pictureId: 'pic-veh-boat', isCorrect: false },
    ],
    encouragement: 'Super young botanist!',
    published: true,
    orderIndex: 10,
  },
  {
    id: 'rev-ukg-exp-time-money',
    kgClass: 'UKG',
    subject: 'mathematics',
    isMixedChallenge: true,
    activityType: 'matching',
    title: 'UKG Time, Coins & Blends Match',
    prompt: 'Match each real-world UKG concept to its picture!',
    audioText: 'Match clock time, Indian coin, and plant parts!',
    audioLang: 'en-IN',
    matchingPairs: [
      { id: 'm1', leftLabel: "3 O'Clock", rightLabel: 'Short Hand on 3', pictureId: 'pic-math-clock-3' },
      { id: 'm2', leftLabel: '₹5 Rupee Coin', rightLabel: 'Indian Money Coin', pictureId: 'pic-math-coin' },
      { id: 'm3', leftLabel: 'Roots, Stem & Leaf', rightLabel: 'Parts of a Plant', pictureId: 'pic-evs-plant-parts' },
    ],
    options: [],
    encouragement: 'Brilliant UKG full-year mastery!',
    published: true,
    orderIndex: 10,
  },
];

// ============================================================================
// 2. DEDICATED KINDERGARTEN FINAL ASSESSMENT BANK (Uncovered Subjects +
//    Multimodal Sequencing / Listening / Reasoning / Matching Formats)
// ============================================================================

export const KG_PHASE5_FINAL_ASSESSMENT_ITEMS: KgFinalAssessmentItem[] = [
  // ---------------- NURSERY FINAL ASSESSMENT SUPPLEMENTS ----------------
  {
    id: 'fa-nur-rhyme-1',
    kgClass: 'Nursery',
    subject: 'rhymes',
    questionFormat: 'listen_identify',
    title: 'Rhymes Listening Check',
    prompt: 'Listen carefully: "Baa, baa, black sheep" and "Rain, rain, go away" use clouds and sky. Which picture shows Rain from a cloud?',
    audioText: 'Which picture shows raindrops falling from a cloud in our nursery rhyme?',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Rain & Clouds', pictureId: 'pic-evs-rain', isCorrect: true },
      { id: 'b', label: 'Red Apple', pictureId: 'pic-alpha-a', isCorrect: false },
    ],
    encouragement: 'Lovely listening!',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'fa-nur-story-1',
    kgClass: 'Nursery',
    subject: 'stories',
    questionFormat: 'picture_id',
    title: 'Story Value Check',
    prompt: 'Which picture from our stories shows friends being kind and sharing happily?',
    audioText: 'Tap the picture that shows friends sharing happily together!',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Sharing & Kindness', pictureId: 'pic-story-sharing', isCorrect: true },
      { id: 'b', label: 'Messy Litter on Floor', pictureId: 'pic-habit-bad-litter', isCorrect: false },
    ],
    encouragement: 'Such a warm, kind heart!',
    published: true,
    orderIndex: 2,
  },
  {
    id: 'fa-nur-draw-1',
    kgClass: 'Nursery',
    subject: 'drawing-colouring',
    questionFormat: 'picture_id',
    title: 'Drawing Colours Check',
    prompt: 'Look at the bright crayons. Which colour splash is GREEN like a fresh leaf?',
    audioText: 'Find the Green colour splash like a fresh green leaf!',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Green', pictureId: 'pic-colour-green', isCorrect: true },
      { id: 'b', label: 'Red', pictureId: 'pic-colour-red', isCorrect: false },
      { id: 'c', label: 'Blue', pictureId: 'pic-colour-blue', isCorrect: false },
    ],
    encouragement: 'Green like a fresh leaf!',
    published: true,
    orderIndex: 3,
  },
  {
    id: 'fa-nur-puz-1',
    kgClass: 'Nursery',
    subject: 'puzzles-games',
    questionFormat: 'sequencing',
    title: 'Shape Sequence Puzzle',
    prompt: 'What comes next in the shape train: Star ⭐, Heart 💖, Star ⭐, ...?',
    audioText: 'Look at the pattern: Star, Heart, Star. What comes next?',
    audioLang: 'en-IN',
    sequenceSteps: ['Star ⭐', 'Heart 💖', 'Star ⭐', '?'],
    options: [
      { id: 'a', label: 'Heart 💖', pictureId: 'pic-shape-heart', isCorrect: true },
      { id: 'b', label: 'Circle 🔴', pictureId: 'pic-shape-circle', isCorrect: false },
    ],
    encouragement: 'Star, Heart, Star, Heart — spot on!',
    published: true,
    orderIndex: 4,
  },

  // ---------------- LKG FINAL ASSESSMENT SUPPLEMENTS ----------------
  {
    id: 'fa-lkg-rhyme-1',
    kgClass: 'LKG',
    subject: 'rhymes',
    questionFormat: 'listen_identify',
    title: 'Rhyme & Nature Listening',
    prompt: 'Which glowing night friend shines alongside stars in our English and Hindi lullaby rhymes?',
    audioText: 'Which glowing night friend shines alongside stars in our bedtime rhymes?',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Moon & Stars', pictureId: 'pic-evs-moon', isCorrect: true },
      { id: 'b', label: 'Printer', pictureId: 'pic-comp-printer', isCorrect: false },
    ],
    encouragement: 'Chandamama Moon! Lovely rhyme memory!',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'fa-lkg-story-1',
    kgClass: 'LKG',
    subject: 'stories',
    questionFormat: 'reasoning',
    title: 'Story Moral Check',
    prompt: 'In our animal & friendship stories, why should we help someone who is smaller or thirsty?',
    audioText: 'Why should we help little friends and animals who need care?',
    audioLang: 'en-IN',
    promptPictureId: 'pic-habit-animal-care',
    options: [
      { id: 'a', label: 'Helping & kindness make our world happy and safe', pictureId: 'pic-story-sharing', isCorrect: true },
      { id: 'b', label: 'We should ignore everyone', isCorrect: false },
    ],
    encouragement: 'You learned the best lesson from our stories!',
    published: true,
    orderIndex: 2,
  },
  {
    id: 'fa-lkg-draw-1',
    kgClass: 'LKG',
    subject: 'drawing-colouring',
    questionFormat: 'matching',
    title: 'Drawing & Shapes Match',
    prompt: 'Match each shape or colour clue to draw your picture!',
    audioText: 'Match each drawing shape and colour clue cleanly!',
    audioLang: 'en-IN',
    matchingPairs: [
      { id: 'p1', leftLabel: 'Sun / Wheel Shape', rightLabel: 'Round Circle', pictureId: 'pic-shape-circle' },
      { id: 'p2', leftLabel: 'Lotus Flower Colour', rightLabel: 'Bright Pink', pictureId: 'pic-colour-pink' },
      { id: 'p3', leftLabel: 'Box / Window Shape', rightLabel: '4 Equal Sides Square', pictureId: 'pic-shape-square' },
    ],
    options: [],
    encouragement: 'All drawing shapes and colours matched!',
    published: true,
    orderIndex: 3,
  },
  {
    id: 'fa-lkg-puz-1',
    kgClass: 'LKG',
    subject: 'puzzles-games',
    questionFormat: 'reasoning',
    title: 'Thinking Puzzle Check',
    prompt: 'Three items are birds with wings, and one is NOT a bird. Spot the non-bird!',
    audioText: 'Find the one picture that is NOT a bird!',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Lion (Wild Animal)', pictureId: 'pic-alpha-l', isCorrect: true },
      { id: 'b', label: 'Parrot', pictureId: 'pic-alpha-p', isCorrect: false },
      { id: 'c', label: 'Duck', pictureId: 'pic-bird-duck', isCorrect: false },
    ],
    encouragement: 'Sharp puzzle thinker! Lion walks on land!',
    published: true,
    orderIndex: 4,
  },

  // ---------------- UKG FINAL ASSESSMENT SUPPLEMENTS ----------------
  {
    id: 'fa-ukg-rhyme-1',
    kgClass: 'UKG',
    subject: 'rhymes',
    questionFormat: 'listen_identify',
    title: 'Multilingual Rhyme Check',
    prompt: 'Which cheerful yellow spring/morning flower faces the sun and appears in nature rhymes?',
    audioText: 'Which bright yellow flower follows the sun in nature rhymes?',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Sunflower', pictureId: 'pic-flower-sunflower', isCorrect: true },
      { id: 'b', label: 'Keyboard', pictureId: 'pic-comp-keyboard', isCorrect: false },
      { id: 'c', label: 'Onion', pictureId: 'pic-veg-onion', isCorrect: false },
    ],
    encouragement: 'Bright as a Sunflower!',
    published: true,
    orderIndex: 1,
  },
  {
    id: 'fa-ukg-story-1',
    kgClass: 'UKG',
    subject: 'stories',
    questionFormat: 'sequencing',
    title: 'Story Beginning-Middle-End Check',
    prompt: 'How do good stories help us in real life? Pick the wisest story lesson!',
    audioText: 'Which wise lesson comes from our illustrated kindergarten stories?',
    audioLang: 'en-IN',
    sequenceSteps: ['Beginning: Meet a challenge', 'Middle: Work patiently & share', 'End: Kindness & effort win!'],
    promptPictureId: 'pic-class-book',
    options: [
      { id: 'a', label: 'Try patiently, speak truthfully, and help friends', pictureId: 'pic-story-sharing', isCorrect: true },
      { id: 'b', label: 'Give up right away without trying', isCorrect: false },
    ],
    encouragement: 'Thoughtful UKG reader!',
    published: true,
    orderIndex: 2,
  },
  {
    id: 'fa-ukg-draw-1',
    kgClass: 'UKG',
    subject: 'drawing-colouring',
    questionFormat: 'matching',
    title: 'Drawing Tools & Colours Match',
    prompt: 'Match each art object with its true colour or shape!',
    audioText: 'Match each drawing tool, shape, or colour neatly!',
    audioLang: 'en-IN',
    matchingPairs: [
      { id: 'p1', leftLabel: 'Crayons', rightLabel: 'Colouring Sticks Box', pictureId: 'pic-class-crayons' },
      { id: 'p2', leftLabel: 'Rectangle', rightLabel: '2 Long + 2 Short Sides', pictureId: 'pic-shape-rectangle' },
      { id: 'p3', leftLabel: 'Orange Fruit', rightLabel: 'Orange Colour', pictureId: 'pic-colour-orange' },
    ],
    options: [],
    encouragement: 'Colour & geometry artist!',
    published: true,
    orderIndex: 3,
  },
  {
    id: 'fa-ukg-puz-1',
    kgClass: 'UKG',
    subject: 'puzzles-games',
    questionFormat: 'sequencing',
    title: 'Number & Logic Sequence',
    prompt: 'Look at the pattern: 5, 10, 15, ...? Which number completes the skip-count by 5?',
    audioText: 'Count by fives: 5, 10, 15. Which number comes next?',
    audioLang: 'en-IN',
    sequenceSteps: ['5', '10', '15', '?'],
    options: [
      { id: 'a', label: '20', isCorrect: true },
      { id: 'b', label: '16', isCorrect: false },
      { id: 'c', label: '25', isCorrect: false },
    ],
    encouragement: '5, 10, 15, 20! Amazing logic puzzle skill!',
    published: true,
    orderIndex: 4,
  },
  {
    id: 'fa-nur-exp-action',
    kgClass: 'Nursery',
    subject: 'english',
    questionFormat: 'picture_id',
    title: 'Action Word Check',
    prompt: 'Which picture shows the happy action word JUMP?',
    audioText: 'Tap the picture that shows JUMP!',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Jump', pictureId: 'pic-action-jump', isCorrect: true },
      { id: 'b', label: 'Bed', pictureId: 'pic-house-bed', isCorrect: false },
    ],
    encouragement: 'Yay! Jump up high!',
    published: true,
    orderIndex: 10,
  },
  {
    id: 'fa-lkg-exp-season',
    kgClass: 'LKG',
    subject: 'environmental-studies',
    questionFormat: 'picture_id',
    title: 'Rainy Season Check',
    prompt: 'Which picture shows the RAINY monsoon season with raindrops and an umbrella?',
    audioText: 'Which picture shows the rainy season with an umbrella?',
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: 'Rainy Season', pictureId: 'pic-season-rainy', isCorrect: true },
      { id: 'b', label: 'Diamond Shape', pictureId: 'pic-shape-diamond', isCorrect: false },
      { id: 'c', label: 'Clock', pictureId: 'pic-math-clock-3', isCorrect: false },
    ],
    encouragement: 'Monsoon umbrella champion!',
    published: true,
    orderIndex: 10,
  },
  {
    id: 'fa-ukg-exp-money',
    kgClass: 'UKG',
    subject: 'mathematics',
    questionFormat: 'picture_id',
    title: 'Clock & Coin Check',
    prompt: "Which picture shows the round clock set exactly to 3 O'Clock?",
    audioText: "Find the clock showing exactly 3 o'clock!",
    audioLang: 'en-IN',
    options: [
      { id: 'a', label: "3 O'Clock", pictureId: 'pic-math-clock-3', isCorrect: true },
      { id: 'b', label: '₹5 Rupee Coin', pictureId: 'pic-math-coin', isCorrect: false },
      { id: 'c', label: 'Diamond', pictureId: 'pic-shape-diamond', isCorrect: false },
    ],
    encouragement: 'Right on time! 3 O’Clock!',
    published: true,
    orderIndex: 10,
  },
];

// ============================================================================
// 3. DEDUPLICATING COMPOSERS (REUSE PHASE 1-4 + GOOD HABITS CLEANLY)
// ============================================================================

function normalizePromptSignature(prompt: string): string {
  return prompt
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F]+/g, ' ')
    .trim();
}

function fromSubjectQuestion(q: KgPracticeOrAssessmentQuestion): KgUnifiedChallengeItem {
  const format: KgPhase5ChallengeFormat =
    q.promptCount && q.promptCount > 0
      ? 'counting_letters'
      : q.promptPictureId
      ? 'picture_id'
      : 'mcq';

  const meta = KG_13_CURRICULUM_SUBJECTS.find((s) => s.subjectId === q.subject);
  return {
    id: q.id,
    source: 'built_in_subject_bank',
    kgClass: q.kgClass,
    subject: q.subject,
    format,
    title: `${meta?.label || q.subject} Check`,
    prompt: q.prompt,
    audioText: q.audioText || q.prompt,
    audioLang: q.audioLang || 'en-IN',
    promptPictureId: q.promptPictureId,
    promptCount: q.promptCount,
    options: q.options,
    encouragement: q.encouragement,
  };
}

function fromRevisionActivity(r: KgRevisionActivityItem): KgUnifiedChallengeItem {
  return {
    id: r.id,
    source: 'revision_activity',
    kgClass: r.kgClass,
    subject: r.subject,
    format: r.activityType,
    title: r.title,
    prompt: r.prompt,
    audioText: r.audioText || r.prompt,
    audioLang: r.audioLang || 'en-IN',
    customAudioUrl: r.customAudioUrl,
    promptPictureId: r.promptPictureId,
    promptCount: r.promptCount,
    sequenceSteps: r.sequenceSteps,
    matchingPairs: r.matchingPairs,
    options: r.options,
    encouragement: r.encouragement,
    drawingTemplateHintId: r.drawingTemplateHintId,
  };
}

function fromFinalAssessmentItem(f: KgFinalAssessmentItem): KgUnifiedChallengeItem {
  return {
    id: f.id,
    source: 'final_assessment_item',
    kgClass: f.kgClass,
    subject: f.subject,
    format: f.questionFormat,
    title: f.title,
    prompt: f.prompt,
    audioText: f.audioText || f.prompt,
    audioLang: f.audioLang || 'en-IN',
    customAudioUrl: f.customAudioUrl,
    promptPictureId: f.promptPictureId,
    promptCount: f.promptCount,
    sequenceSteps: f.sequenceSteps,
    matchingPairs: f.matchingPairs,
    options: f.options,
    encouragement: f.encouragement,
  };
}

export function buildDeduplicatedRevisionSet(
  kgClass: KgClassLevel,
  mode: KgSubjectId | 'mixed-challenge',
  mergedQuestions: KgPracticeOrAssessmentQuestion[],
  mergedRevisionActivities: KgRevisionActivityItem[]
): KgUnifiedChallengeItem[] {
  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();
  const out: KgUnifiedChallengeItem[] = [];

  const tryAdd = (item: KgUnifiedChallengeItem): boolean => {
    if (item.kgClass !== kgClass) return false;
    const sig = normalizePromptSignature(item.prompt);
    if (seenIds.has(item.id) || (sig && seenPrompts.has(sig))) return false;
    // Every challenge must have either matching pairs OR >= 2 options
    const validMatch =
      item.format === 'matching' && Array.isArray(item.matchingPairs) && item.matchingPairs.length >= 2;
    const validOptions = Array.isArray(item.options) && item.options.length >= 2;
    if (!validMatch && !validOptions) return false;

    seenIds.add(item.id);
    if (sig) seenPrompts.add(sig);
    out.push(item);
    return true;
  };

  if (mode === 'mixed-challenge') {
    // Include curated mixed revision challenges + 1 item from every covered subject cleanly
    for (const r of mergedRevisionActivities) {
      if (r.kgClass === kgClass && r.isMixedChallenge) {
        tryAdd(fromRevisionActivity(r));
      }
    }
    for (const sub of KG_13_CURRICULUM_SUBJECTS) {
      const revForSub = mergedRevisionActivities.find(
        (r) => r.kgClass === kgClass && r.subject === sub.subjectId && !seenIds.has(r.id)
      );
      if (revForSub) {
        tryAdd(fromRevisionActivity(revForSub));
        continue;
      }
      const qForSub = mergedQuestions.find(
        (q) => q.kgClass === kgClass && q.subject === sub.subjectId && !seenIds.has(q.id)
      );
      if (qForSub) {
        tryAdd(fromSubjectQuestion(qForSub));
      }
    }
    return out;
  }

  // Subject-specific revision: combine dedicated revision activities + subject practice/assessment bank
  for (const r of mergedRevisionActivities) {
    if (r.kgClass === kgClass && r.subject === mode) {
      tryAdd(fromRevisionActivity(r));
    }
  }
  const classSubjectQuestions = mergedQuestions.filter(
    (q) => q.kgClass === kgClass && q.subject === mode
  );
  // Put practice items first for gentle revision, followed by assessment items
  const orderedQuestions = [
    ...classSubjectQuestions.filter((q) => q.kind === 'practice'),
    ...classSubjectQuestions.filter((q) => q.kind === 'assessment'),
  ];
  for (const q of orderedQuestions) {
    tryAdd(fromSubjectQuestion(q));
  }
  return out;
}

export function buildFinalAssessmentPaper(
  kgClass: KgClassLevel,
  scope: KgSubjectId | 'all-13-subjects',
  mergedQuestions: KgPracticeOrAssessmentQuestion[],
  mergedFinalItems: KgFinalAssessmentItem[]
): KgUnifiedChallengeItem[] {
  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();
  const out: KgUnifiedChallengeItem[] = [];

  const tryAdd = (item: KgUnifiedChallengeItem): boolean => {
    if (item.kgClass !== kgClass) return false;
    const sig = normalizePromptSignature(item.prompt);
    if (seenIds.has(item.id) || (sig && seenPrompts.has(sig))) return false;
    const validMatch =
      item.format === 'matching' && Array.isArray(item.matchingPairs) && item.matchingPairs.length >= 2;
    const validOptions = Array.isArray(item.options) && item.options.length >= 2;
    if (!validMatch && !validOptions) return false;

    seenIds.add(item.id);
    if (sig) seenPrompts.add(sig);
    out.push(item);
    return true;
  };

  const getPoolForSubject = (subId: KgSubjectId): KgUnifiedChallengeItem[] => {
    const dedicated = mergedFinalItems
      .filter((f) => f.kgClass === kgClass && f.subject === subId)
      .map(fromFinalAssessmentItem);
    const assessments = mergedQuestions
      .filter((q) => q.kgClass === kgClass && q.subject === subId && q.kind === 'assessment')
      .map(fromSubjectQuestion);
    const practices = mergedQuestions
      .filter((q) => q.kgClass === kgClass && q.subject === subId && q.kind === 'practice')
      .map(fromSubjectQuestion);
    return [...dedicated, ...assessments, ...practices];
  };

  if (scope !== 'all-13-subjects') {
    for (const item of getPoolForSubject(scope)) {
      tryAdd(item);
    }
    return out;
  }

  // Complete Kindergarten Final Assessment across all 13 subject areas!
  // Nursery: 13 items (1 per subject, gentle & short); LKG: up to 20; UKG: up to 26 (2 per subject where available)
  const targetPerSubject = kgClass === 'Nursery' ? 1 : 2;
  const maxTotal = kgClass === 'Nursery' ? 13 : kgClass === 'LKG' ? 20 : 26;

  // Pass 1: Guarantee 1 item from EVERY ONE of the 13 subjects first
  for (const sub of KG_13_CURRICULUM_SUBJECTS) {
    const pool = getPoolForSubject(sub.subjectId);
    for (const candidate of pool) {
      if (tryAdd(candidate)) break;
    }
  }

  // Pass 2: Add a 2nd item per subject for LKG / UKG up to maxTotal
  if (targetPerSubject > 1) {
    for (const sub of KG_13_CURRICULUM_SUBJECTS) {
      if (out.length >= maxTotal) break;
      const pool = getPoolForSubject(sub.subjectId);
      for (const candidate of pool) {
        if (tryAdd(candidate)) break;
      }
    }
  }

  return out;
}
