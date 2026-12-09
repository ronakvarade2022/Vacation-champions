// MyStudyZone Kindergarten – Phase 1 Full Academic-Year Nursery Curriculum (Age 3–4)
// Aligned with Maharashtra Balbharati Early Childhood Care & Education (ECCE) & NCF-FS 2022.
// Preserves all existing Phases 1–5 lessons; adds 46 missing full-year Nursery chapters
// across all 9 lesson-based subjects (Terms 1, 2 & 3), each with complete 12-part teaching material,
// plus 36 new flashcards and 54 new Practice & Assessment questions.

import type { KgFlashcardItem, KgSubjectId } from './kgFlashcardsData';
import type {
  KgChapterTeachingGuide,
  KgLessonItem,
  KgPracticeOrAssessmentQuestion,
  KgVisualLessonCard,
} from './kgLessonsAndGamesData';

interface NurseryChapterSpec {
  id: string;
  subject: KgSubjectId;
  orderIndex: number;
  term: 'Term 1' | 'Term 2' | 'Term 3';
  monthUnit: string;
  title: string;
  subtitle: string;
  objective: string;
  heroPictureId: string;
  heroEmoji: string;
  audioNarration: string;
  audioLang: 'en-IN' | 'mr-IN' | 'hi-IN';
  cards: KgVisualLessonCard[];
  guide: Omit<KgChapterTeachingGuide, 'term' | 'monthUnit'>;
}

function buildNurseryLesson(spec: NurseryChapterSpec): KgLessonItem {
  return {
    id: spec.id,
    kgClass: 'Nursery',
    subject: spec.subject,
    term: spec.term,
    monthUnit: spec.monthUnit,
    title: spec.title,
    subtitle: spec.subtitle,
    objective: spec.objective,
    heroPictureId: spec.heroPictureId,
    heroEmoji: spec.heroEmoji,
    audioNarration: spec.audioNarration,
    audioLang: spec.audioLang,
    cards: spec.cards,
    teachingGuide: {
      term: spec.term,
      monthUnit: spec.monthUnit,
      ...spec.guide,
    },
    published: true,
    orderIndex: spec.orderIndex,
  };
}

const NURSERY_CHAPTER_SPECS: NurseryChapterSpec[] = [
  // ==========================================================================
  // 1. NURSERY ENGLISH (+5 new chapters -> 10 full-year chapters)
  // ==========================================================================
  {
    id: 'les-nur-eng-fy-6',
    subject: 'english',
    orderIndex: 6,
    term: 'Term 1',
    monthUnit: 'June • Pre-Writing Readiness',
    title: 'Standing & Sleeping Lines (Pre-Writing)',
    subtitle: 'Hold crayons gently and trace straight strokes top-to-bottom and left-to-right',
    objective: 'Develop finger grip and trace standing (|) and sleeping (—) strokes smoothly',
    heroPictureId: 'pic-class-crayons',
    heroEmoji: '🖍️',
    audioNarration: 'Let us trace tall standing lines going down like raindrops and flat sleeping lines going across like a quiet bed!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Standing Line |', subLabel: 'Top to Bottom (Raindrop)', pictureId: 'pic-evs-rain', audioText: 'Standing line goes straight down from top to bottom like rain', audioLang: 'en-IN' },
      { label: 'Sleeping Line —', subLabel: 'Left to Right (Bed)', pictureId: 'pic-house-bed', audioText: 'Sleeping line goes flat from left to right like a cozy bed', audioLang: 'en-IN' },
      { label: 'Crayon Grip', subLabel: 'Three happy fingers', pictureId: 'pic-class-crayons', audioText: 'Hold the fat crayon gently with your thumb and two fingers', audioLang: 'en-IN' },
      { label: 'Pencil Trace', subLabel: 'Follow the dotted path', pictureId: 'pic-class-pencil', audioText: 'Move your pencil slowly from the star dot to the finish dot', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Before writing letters like E, F, H, I, L, and T, Nursery learners build strong hand control by tracing straight standing and sleeping lines.',
      learningObjectives: [
        'Hold a thick jumbo crayon comfortably with a relaxed tripod grasp.',
        'Trace vertical standing lines from top to bottom without lifting.',
        'Trace horizontal sleeping lines from left to right along dotted guides.',
      ],
      teachingExplanation: 'Show the child how rain falls straight down from the clouds — that is a Standing Line! Next, show a sleeping pillow or a road stretching across — that is a Sleeping Line! Practice in the air first with big arm movements, then trace in a sand tray or flour plate, and finally trace big dotted lines with a thick crayon.',
      keyConcepts: ['Top-to-bottom directionality', 'Left-to-right hand movement', 'Tripod crayon grip', 'Eye-hand coordination'],
      everydayExamples: ['Straight trunks of tall trees (standing lines)', 'Door frames and window bars', 'Steps of a staircase and table edges (sleeping lines)', 'Stripes on a shirt or notebook margins'],
      teacherGuidedActivities: [
        'Air Drawing Game: Call out "Standing!" (hands move down) and "Sleeping!" (hands slide across).',
        'Sand/Rava Tray Tracing: Let the child draw big straight lines in semolina (rava) with their index finger.',
        'Sticker Path: Stick 4 colourful bindis vertically and join them with a crayon.',
      ],
      independentExercises: [
        'Trace 5 big raindrops falling from cloud to grass.',
        'Help the little toy car drive across 5 sleeping roads from left to right.',
      ],
      worksheet: {
        title: 'Nursery Pre-Writing Worksheet: Straight Strokes',
        instructions: 'Use a blue crayon for standing lines (top to bottom) and an orange crayon for sleeping lines (left to right).',
        items: [
          '1. Trace 6 tall standing raindrop lines from the cloud down to the umbrella.',
          '2. Trace 6 flat sleeping bridge lines to help the cat walk to the milk bowl.',
          '3. Join the dotted vertical and horizontal sticks to complete a big square window.',
        ],
      },
      revisionPoints: ['Standing lines go straight DOWN from top to bottom.', 'Sleeping lines go straight ACROSS from left to right.'],
      assessmentChecks: [
        { question: 'Which direction does a standing line go?', answer: 'From top to bottom.', oralPrompt: 'Show me a standing line in the air with your finger!' },
        { question: 'Which direction does a sleeping line go?', answer: 'From left to right.', oralPrompt: 'Point to a sleeping line on your table.' },
      ],
    },
  },
  {
    id: 'les-nur-eng-fy-7',
    subject: 'english',
    orderIndex: 7,
    term: 'Term 1',
    monthUnit: 'July • Pre-Writing Strokes',
    title: 'Slanting Lines, Curves & Circles',
    subtitle: 'Master zig-zag mountain lines, smiling curves, and round circles for A–Z',
    objective: 'Trace left/right slanting lines, open curves, and full circles smoothly',
    heroPictureId: 'pic-shape-circle',
    heroEmoji: '🌈',
    audioNarration: 'Slide down a slanting line like a playground slide, smile like a rainbow curve, and go round and round like a big bright sun!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Slanting Line / \\', subLabel: 'Like a playground slide', pictureId: 'pic-shape-triangle', audioText: 'Slanting line leans to the side like a triangle roof', audioLang: 'en-IN' },
      { label: 'Rainbow Curve ⌒', subLabel: 'Up and over gently', pictureId: 'pic-weather-rainbow', audioText: 'A curve bends gently like a colourful rainbow in the sky', audioLang: 'en-IN' },
      { label: 'Round Circle ○', subLabel: 'Go round like a ball', pictureId: 'pic-alpha-b', audioText: 'Go round and round to make a circle like a bouncy ball', audioLang: 'en-IN' },
      { label: 'Smiling Wave 〰', subLabel: 'Bumpy ocean waves', pictureId: 'pic-veh-boat', audioText: 'Trace gentle curves like water waves under a little boat', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Slanting strokes build letters like A, K, M, V, W, X, Y, Z, while curves and circles prepare young fingers for B, C, D, G, O, P, Q, R, S, and U.',
      learningObjectives: [
        'Distinguish straight lines from slanting lines and round curves.',
        'Trace zig-zag mountains (up-slant and down-slant).',
        'Draw smooth anticlockwise circles and C-shaped curves.',
      ],
      teachingExplanation: 'Compare slanting lines to a fun slide at the park or the roof of a hut. Compare curves to a rainbow arch, a smiling banana, and a bouncy ball. Guide the child’s hand gently to start circles at the top and curve around smoothly until both ends meet.',
      keyConcepts: ['Left-slant and right-slant lines', 'Open curves (C, U shapes)', 'Closed round circles (O shape)', 'Continuous wrist control'],
      everydayExamples: ['Slanting roof of a house and folded paper kite', 'Curved banana and crescent moon', 'Round roti, bangle, clock, and car wheel'],
      teacherGuidedActivities: [
        'Bangle Tracing: Place a plastic bangle on paper and trace inside and outside.',
        'Clay Snakes: Roll soft playdough into strips and bend them into curves and circles.',
      ],
      independentExercises: [
        'Trace 4 zig-zag mountain tops with a green crayon.',
        'Trace 5 round bubbles floating up into the sky.',
      ],
      worksheet: {
        title: 'Nursery Pre-Writing Worksheet: Slants & Curves',
        instructions: 'Follow the arrows carefully without rushing.',
        items: [
          '1. Trace the slanting roof of 3 little houses.',
          '2. Trace the curved rainbow arches in red, yellow, and blue.',
          '3. Trace 4 round sun circles and draw 4 short sunbeams around each.',
        ],
      },
      revisionPoints: ['Slanting lines lean like a slide.', 'Curves bend like a rainbow and circles go all the way round.'],
      assessmentChecks: [
        { question: 'Which fruit looks like a curved smile?', answer: 'A banana.', oralPrompt: 'Trace a big circle in the air!' },
        { question: 'What shape has two slanting sides meeting at the top?', answer: 'A triangle.', oralPrompt: 'Point to the slanting lines on the triangle.' },
      ],
    },
  },
  {
    id: 'les-nur-eng-fy-8',
    subject: 'english',
    orderIndex: 8,
    term: 'Term 2',
    monthUnit: 'October • Everyday Vocabulary',
    title: 'My Home & Classroom Picture Words',
    subtitle: 'Name familiar objects seen every day at home and in Nursery class',
    objective: 'Identify and speak 10+ everyday home and classroom nouns clearly',
    heroPictureId: 'pic-evs-school',
    heroEmoji: '🎒',
    audioNarration: 'Look around your home and classroom! Let us name our book, bag, chair, cup, clock, and lamp clearly.',
    audioLang: 'en-IN',
    cards: [
      { label: 'School Bag', subLabel: 'Carries books & tiffin', pictureId: 'pic-class-bag', audioText: 'Bag. I carry my school bag every morning.', audioLang: 'en-IN' },
      { label: 'Story Book', subLabel: 'We read pictures', pictureId: 'pic-class-book', audioText: 'Book. I turn book pages gently.', audioLang: 'en-IN' },
      { label: 'Chair', subLabel: 'We sit neatly', pictureId: 'pic-house-chair', audioText: 'Chair. I sit nicely on my chair.', audioLang: 'en-IN' },
      { label: 'Cup & Spoon', subLabel: 'For milk & meals', pictureId: 'pic-house-cup', audioText: 'Cup. I drink warm milk from my cup.', audioLang: 'en-IN' },
      { label: 'Wall Clock', subLabel: 'Tick-tock time', pictureId: 'pic-house-clock', audioText: 'Clock. The clock goes tick-tock.', audioLang: 'en-IN' },
      { label: 'Lamp', subLabel: 'Gives bright light', pictureId: 'pic-house-lamp', audioText: 'Lamp. The lamp lights up my room.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Naming real objects around home and school builds Nursery oral fluency and links spoken English words with visual meaning.',
      learningObjectives: [
        'Recognize and pronounce common home and classroom objects.',
        'Answer simple "What is this?" and "Where do you see it?" questions.',
        'Sort objects into Home items and School items.',
      ],
      teachingExplanation: 'Walk around the room pointing to real objects: "This is a chair. This is a book. This is a bag." Encourage the child to touch each item and speak in a short 3–4 word sentence ("This is my bag").',
      keyConcepts: ['Everyday naming words (nouns)', 'Home vs Classroom categories', 'Speaking in short complete phrases'],
      everydayExamples: ['Packing a pencil and book into a school bag', 'Sitting on a chair at the dining table', 'Looking at the clock before bedtime'],
      teacherGuidedActivities: [
        'I Spy Classroom Game: "I spy something you read — Book!"',
        'Mystery Bag Touch: Put a spoon, crayon, and cup in a cloth bag and guess by touch.',
      ],
      independentExercises: [
        'Point to 4 things in your room and say their English names aloud.',
        'Tap every picture card above and repeat the sentence twice.',
      ],
      worksheet: {
        title: 'Home & Classroom Word Match',
        instructions: 'Say the name of each picture and circle whether you use it at Home or at School.',
        items: [
          '1. Picture of a School Bag — Say "Bag" and match it to School.',
          '2. Picture of a Bed — Say "Bed" and match it to Home.',
          '3. Picture of Crayons — Say "Crayons" and colour the box.',
        ],
      },
      revisionPoints: ['Classroom words: Bag, Book, Pencil, Crayons, Board.', 'Home words: Bed, Chair, Cup, Spoon, Lamp, Clock.'],
      assessmentChecks: [
        { question: 'What do you carry your books and tiffin in?', answer: 'A school bag.' },
        { question: 'Which object on the wall goes tick-tock?', answer: 'A clock.' },
      ],
    },
  },
  {
    id: 'les-nur-eng-fy-9',
    subject: 'english',
    orderIndex: 9,
    term: 'Term 2',
    monthUnit: 'December • Action & Describing Words',
    title: 'Action Words & Simple Opposites',
    subtitle: 'Act out fun movements (Run, Jump, Clap) and spot Big–Small, Hot–Cold',
    objective: 'Understand and demonstrate everyday action words and basic opposites',
    heroPictureId: 'pic-action-jump',
    heroEmoji: '🤸',
    audioNarration: 'Let us move and learn! Jump up high, run in place, feel hot soup and cold ice cream!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Run', subLabel: 'Move feet fast', pictureId: 'pic-action-run', audioText: 'Run! We run and play in the garden.', audioLang: 'en-IN' },
      { label: 'Jump', subLabel: 'Hop up high', pictureId: 'pic-action-jump', audioText: 'Jump! Jump like a happy bunny.', audioLang: 'en-IN' },
      { label: 'Hot & Cold', subLabel: 'Warm milk vs cold ice cream', pictureId: 'pic-opp-hot-cold', audioText: 'Hot and cold! Soup is hot, ice cream is cold.', audioLang: 'en-IN' },
      { label: 'Tall & Short', subLabel: 'Big tree vs small plant', pictureId: 'pic-math-tall-short', audioText: 'Tall and short! A coconut tree is tall, a small plant is short.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Nursery children learn language fastest through movement (TPR — Total Physical Response). Acting out verbs and feeling opposites makes English memorable and joyful.',
      learningObjectives: [
        'Respond physically to action commands: stand, sit, clap, jump, run, smile.',
        'Identify basic opposite pairs: hot–cold, big–small, tall–short, happy–sad.',
      ],
      teachingExplanation: 'Play "Teacher Says" where every word is paired with an action. For opposites, use contrasting real objects — a big ball and a small ball, warm water and cool water — so children experience the meaning directly.',
      keyConcepts: ['Action words (doing words)', 'Opposite word pairs', 'Following 1-step oral instructions'],
      everydayExamples: ['Jumping over a puddle after rain', 'Blowing on hot khichdi vs eating cold ice cream', 'Standing tall like daddy and sitting small like a kitten'],
      teacherGuidedActivities: [
        'Simon Says Action Circle: "Clap your hands!", "Jump two times!", "Wave hello!"',
        'Opposite Freeze: When teacher says "Big", stretch arms wide; when "Small", curl into a tiny ball.',
      ],
      independentExercises: [
        'Act out 4 actions (run, jump, clap, wave) while saying each word aloud.',
        'Find one big toy and one small toy at home.',
      ],
      worksheet: {
        title: 'Actions & Opposites Picture Check',
        instructions: 'Point to the right picture as your teacher or parent reads the word.',
        items: [
          '1. Circle the cold treat: Ice Cream or Hot Tea?',
          '2. Match "Jump" to the leaping child.',
          '3. Colour the tall tree green and circle the short plant.',
        ],
      },
      revisionPoints: ['Action words tell us what we do: run, jump, clap, eat, sleep.', 'Opposites are completely different pairs: hot–cold, big–small, tall–short.'],
      assessmentChecks: [
        { question: 'What is the opposite of Hot?', answer: 'Cold.' },
        { question: 'What is the opposite of Tall?', answer: 'Short.' },
      ],
    },
  },
  {
    id: 'les-nur-eng-fy-10',
    subject: 'english',
    orderIndex: 10,
    term: 'Term 3',
    monthUnit: 'March • Year-End Alphabet & Speaking',
    title: 'A–Z Picture Talk & Simple Sentences',
    subtitle: 'Review A to Z confidently and speak 3-word English sentences about pictures',
    objective: 'Recognize A–Z letters in sequence and speak simple sentences using "I see a..."',
    heroPictureId: 'pic-alpha-a',
    heroEmoji: '🌟',
    audioNarration: 'Wonderful job! You know all 26 capital letters from A to Z! Let us say: I see a red apple, I see a yellow sun!',
    audioLang: 'en-IN',
    cards: [
      { label: 'I see an Apple', subLabel: 'A for Apple (Red)', pictureId: 'pic-alpha-a', audioText: 'A is for Apple. I see a red apple.', audioLang: 'en-IN' },
      { label: 'I see a Sun', subLabel: 'S for Sun (Yellow)', pictureId: 'pic-alpha-s', audioText: 'S is for Sun. I see a bright yellow sun.', audioLang: 'en-IN' },
      { label: 'I see a Tiger', subLabel: 'T for Tiger (Orange)', pictureId: 'pic-alpha-t', audioText: 'T is for Tiger. I see an orange tiger.', audioLang: 'en-IN' },
      { label: 'I see a Zebra', subLabel: 'Z for Zebra (Stripes)', pictureId: 'pic-alpha-z', audioText: 'Z is for Zebra. I see a black and white zebra.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'In Term 3, Nursery learners celebrate knowing all 26 capital letters (A to Z) and begin combining a colour or size word with a picture name in a cheerful spoken sentence.',
      learningObjectives: [
        'Recite and identify capital letters A to Z in order and at random.',
        'Speak simple sentences starting with "This is a..." and "I see a...".',
        'Listen to a short 2-line picture prompt and answer "Who?" or "What?".',
      ],
      teachingExplanation: 'Show any picture card and model a full sentence: "This is a yellow mango." Ask the child to repeat and then pick their favourite card to describe in their own words. Celebrate every spoken attempt warmly!',
      keyConcepts: ['Complete A–Z letter recognition', 'Picture-to-sentence oral expression', 'Listening comprehension readiness for LKG'],
      everydayExamples: ['Saying "I see a blue bus!" while travelling', 'Naming letters on shop signboards and storybooks'],
      teacherGuidedActivities: [
        'Alphabet Treasure Hunt: Call a letter and let the child find its flashcard.',
        'Picture Show-and-Tell: Child holds a toy and says two lines ("This is my teddy. It is soft.").',
      ],
      independentExercises: [
        'Sing the A–Z alphabet song while pointing to letter cards.',
        'Speak 3 sentences starting with "I see a..." using things around your room.',
      ],
      worksheet: {
        title: 'Nursery Year-End A–Z Readiness Check',
        instructions: 'Point, say the letter, and name its picture friend.',
        items: [
          '1. Join letters A → B → C → D → E → F to draw a happy path.',
          '2. Match M to Mango, S to Sun, and Z to Zebra.',
          '3. Say one full sentence about your favourite fruit.',
        ],
      },
      revisionPoints: ['There are 26 letters from A to Z.', 'We can describe pictures using full sentences like "I see a red apple."'],
      assessmentChecks: [
        { question: 'Which letter starts the word Zebra?', answer: 'Letter Z.' },
        { question: 'Say a sentence about the Sun.', answer: 'I see a yellow sun. / The sun is bright.' },
      ],
    },
  },

  // ==========================================================================
  // 2. NURSERY ENGLISH PHONICS (+6 new chapters -> 8 full-year chapters)
  // ==========================================================================
  {
    id: 'les-nur-pho-fy-3',
    subject: 'english-phonics',
    orderIndex: 3,
    term: 'Term 1',
    monthUnit: 'August • Letter Sounds E–M',
    title: 'Letter Sounds E, F, I, J, L & M',
    subtitle: 'Hear clear gentle sounds: /e/ Elephant, /f/ Fish, /i/ Igloo, /j/ Jug, /l/ Lion, /m/ Mango',
    objective: 'Produce clear phonic sounds for E, F, I, J, L, and M with picture cues',
    heroPictureId: 'pic-alpha-e',
    heroEmoji: '🐘',
    audioNarration: 'Listen closely! E says eh like Elephant, F says fff like Fish, L says lll like Lion, and M says mmm like sweet Mango!',
    audioLang: 'en-IN',
    cards: [
      { label: 'E → /e/', subLabel: 'Elephant', pictureId: 'pic-alpha-e', audioText: 'E says eh, eh, Elephant', audioLang: 'en-IN', phoneticHint: '/e/ — short eh' },
      { label: 'F → /f/', subLabel: 'Fish', pictureId: 'pic-alpha-f', audioText: 'F says fff, fff, Fish', audioLang: 'en-IN', phoneticHint: '/f/ — soft wind' },
      { label: 'I → /i/', subLabel: 'Ice Cream / Ink', pictureId: 'pic-alpha-i', audioText: 'I says ih, ih, Ink and Ice Cream', audioLang: 'en-IN', phoneticHint: '/ɪ/ — short ih' },
      { label: 'J → /j/', subLabel: 'Jug', pictureId: 'pic-alpha-j', audioText: 'J says juh, juh, Jug', audioLang: 'en-IN', phoneticHint: '/dʒ/ — bouncy juh' },
      { label: 'L → /l/', subLabel: 'Lion', pictureId: 'pic-alpha-l', audioText: 'L says lll, lll, Lion', audioLang: 'en-IN', phoneticHint: '/l/ — tongue up' },
      { label: 'M → /m/', subLabel: 'Mango', pictureId: 'pic-alpha-m', audioText: 'M says mmm, mmm, yummy Mango', audioLang: 'en-IN', phoneticHint: '/m/ — lips closed hum' },
    ],
    guide: {
      introduction: 'Phonics teaches children the actual sound each letter makes, not just its letter name. Clear pure sounds (like /m/ "mmm" instead of "muh") build effortless early reading.',
      learningObjectives: [
        'Articulate pure sounds /e/, /f/, /ɪ/, /dʒ/, /l/, and /m/.',
        'Connect each sound to a lively picture anchor and hand gesture.',
      ],
      teachingExplanation: 'Rub your tummy and hum "mmm" for M (Mango), blow soft air through teeth "fff" for F (Fish swimming), and swing your arm like an elephant trunk for E! Keep sounds short, pure, and joyful.',
      keyConcepts: ['Pure phonic sounds (no extra "-uh")', 'Mouth & tongue shape awareness', 'Sound-to-picture association'],
      everydayExamples: ['Mmm — milk and mango at breakfast', 'Fff — fan spinning overhead', 'Lll — lemon and lotus flower'],
      teacherGuidedActivities: [
        'Action Phonics: Swim hands for /f/, roar gently for /l/, rub tummy for /m/.',
        'Sound Basket: Place a toy fish, mango, and jug on a mat; child picks the object matching your sound.',
      ],
      independentExercises: [
        'Tap all 6 cards and repeat each letter sound 3 times.',
        'Name one food item at home that begins with /m/.',
      ],
      worksheet: {
        title: 'Phonics Sound Match (E, F, I, J, L, M)',
        instructions: 'Say the picture name aloud, hear its first sound, and circle the right letter.',
        items: [
          '1. Mango → starts with M or L?',
          '2. Fish → starts with F or J?',
          '3. Lion → starts with L or E?',
        ],
      },
      revisionPoints: ['M hums /m/ like Mango; F blows /f/ like Fish; L lifts the tongue /l/ like Lion.'],
      assessmentChecks: [
        { question: 'Which letter makes the /m/ humming sound in Mango?', answer: 'Letter M.' },
        { question: 'Which animal begins with the /l/ sound?', answer: 'Lion.' },
      ],
    },
  },
  {
    id: 'les-nur-pho-fy-4',
    subject: 'english-phonics',
    orderIndex: 4,
    term: 'Term 2',
    monthUnit: 'October • Letter Sounds O–V',
    title: 'Letter Sounds O, P, Q, T, U & V',
    subtitle: 'Pop /p/ for Parrot, tap /t/ for Tiger, open /o/ for Orange, hum /v/ for Van',
    objective: 'Identify and say pure phonic sounds for O, P, Q, T, U, and V',
    heroPictureId: 'pic-alpha-p',
    heroEmoji: '🦜',
    audioNarration: 'Let us pop and buzz! O says aw like Orange, P pops puh like Parrot, T taps tuh like Tiger, U says uh like Umbrella, and V buzzes vvv like Van!',
    audioLang: 'en-IN',
    cards: [
      { label: 'O → /o/', subLabel: 'Orange', pictureId: 'pic-alpha-o', audioText: 'O says aw, aw, Orange', audioLang: 'en-IN', phoneticHint: '/ɒ/ — round lips' },
      { label: 'P → /p/', subLabel: 'Parrot', pictureId: 'pic-alpha-p', audioText: 'P pops p, p, Parrot', audioLang: 'en-IN', phoneticHint: '/p/ — soft pop' },
      { label: 'Q → /kw/', subLabel: 'Queen', pictureId: 'pic-alpha-q', audioText: 'Q says kw, kw, Queen', audioLang: 'en-IN', phoneticHint: '/kw/ — quack sound' },
      { label: 'T → /t/', subLabel: 'Tiger', pictureId: 'pic-alpha-t', audioText: 'T taps t, t, Tiger', audioLang: 'en-IN', phoneticHint: '/t/ — light tongue tap' },
      { label: 'U → /u/', subLabel: 'Umbrella', pictureId: 'pic-alpha-u', audioText: 'U says uh, uh, Umbrella up!', audioLang: 'en-IN', phoneticHint: '/ʌ/ — short uh' },
      { label: 'V → /v/', subLabel: 'Van', pictureId: 'pic-alpha-v', audioText: 'V vibrates vvv, vvv, Van', audioLang: 'en-IN', phoneticHint: '/v/ — gentle lip tickle' },
    ],
    guide: {
      introduction: 'Children love the playful pop of /p/, the tickle of /v/, and opening an imaginary umbrella for /u/. These six sounds unlock dozens of everyday words.',
      learningObjectives: [
        'Hear and pronounce /ɒ/, /p/, /kw/, /t/, /ʌ/, and /v/ accurately.',
        'Distinguish soft /p/ (Parrot) from loud /b/ (Ball) using a tissue puff test.',
      ],
      teachingExplanation: 'Hold a tiny piece of paper near your mouth and puff /p/ — watch it move! Pretend to drive a van making the tickly "vvvv" sound. Pretend to push an umbrella UP when saying /u/ "uh, uh, umbrella!"',
      keyConcepts: ['Air-puff sounds (/p/, /t/)', 'Voiced vibration sound (/v/)', 'Short vowel sounds (/ɒ/, /ʌ/)'],
      everydayExamples: ['P — pencil, potato, parrot', 'T — tomato, tiger, train', 'U — umbrella, up'],
      teacherGuidedActivities: [
        'Tissue Puff Game: Puff /p/ and /t/ gently to wiggle a paper strip.',
        'Umbrella Action: Shout "Uh, uh, Umbrella!" while lifting arms above head.',
      ],
      independentExercises: [
        'Say /v/ while pretending to steer a school van.',
        'Point to 3 things around you starting with /p/ or /t/.',
      ],
      worksheet: {
        title: 'Sound Poppers Worksheet (O, P, Q, T, U, V)',
        instructions: 'Say the first sound of each picture and match it to its letter.',
        items: [
          '1. Orange → O',
          '2. Tiger → T',
          '3. Umbrella → U',
          '4. Van → V',
        ],
      },
      revisionPoints: ['P pops softly like Parrot; T taps like Tiger; U opens up like Umbrella; V buzzes like Van.'],
      assessmentChecks: [
        { question: 'Which letter starts the word Umbrella with the /uh/ sound?', answer: 'Letter U.' },
        { question: 'Which letter makes the /v/ vibrating sound in Van?', answer: 'Letter V.' },
      ],
    },
  },
  {
    id: 'les-nur-pho-fy-5',
    subject: 'english-phonics',
    orderIndex: 5,
    term: 'Term 2',
    monthUnit: 'November • Letter Sounds W–Z',
    title: 'Letter Sounds W, X, Y & Z',
    subtitle: 'Finish the A–Z sound garden with Watch, Xylophone, Yak & buzzing Zebra!',
    objective: 'Complete all 26 single-letter sounds with W, X, Y, and Z',
    heroPictureId: 'pic-alpha-z',
    heroEmoji: '🦓',
    audioNarration: 'We reached the end of the alphabet! W blows wuh like Watch, X goes ks like Box and Xylophone, Y says yuh like Yak, and Z buzzes zzz like Zebra!',
    audioLang: 'en-IN',
    cards: [
      { label: 'W → /w/', subLabel: 'Watch & Water', pictureId: 'pic-alpha-w', audioText: 'W says wuh, wuh, Watch and Water', audioLang: 'en-IN', phoneticHint: '/w/ — round wind' },
      { label: 'X → /ks/', subLabel: 'Box / Xylophone', pictureId: 'pic-alpha-x', audioText: 'X says ks like in Box, and Xylophone', audioLang: 'en-IN', phoneticHint: '/ks/ — crisp ending' },
      { label: 'Y → /y/', subLabel: 'Yak & Yellow', pictureId: 'pic-alpha-y', audioText: 'Y says yuh, yuh, Yellow Yak', audioLang: 'en-IN', phoneticHint: '/j/ — bright yuh' },
      { label: 'Z → /z/', subLabel: 'Zebra', pictureId: 'pic-alpha-z', audioText: 'Z buzzes zzz, zzz, Zebra', audioLang: 'en-IN', phoneticHint: '/z/ — buzzing bee' },
    ],
    guide: {
      introduction: 'Completing W, X, Y, and Z gives Nursery children full exposure to all 26 English phonic sounds before moving into beginning-sound sorting and rhyming.',
      learningObjectives: [
        'Say /w/, /ks/, /y/, and /z/ clearly.',
        'Distinguish buzzing /z/ (Zebra) from hissing /s/ (Sun).',
      ],
      teachingExplanation: 'Let children buzz like a happy bee ("zzzz") with fingers gently on their throat to feel the buzz for Z! Blow gently onto palms like cool wind ("wuh, wuh") for W (Water, Watch).',
      keyConcepts: ['All 26 A–Z sounds completed', 'Voiced /z/ vs unvoiced /s/', 'Ending /ks/ sound in box/fox'],
      everydayExamples: ['W — water, watch, watermelon', 'Y — yellow colour, yummy food', 'Z — zip on a school bag, zebra crossing'],
      teacherGuidedActivities: [
        'Buzzing Bee Freeze: Buzz /z/ while walking; freeze when teacher shows Sun (/s/).',
        'Zip-a-Zip: Pretend to zip a jacket saying "zzz, zip!"',
      ],
      independentExercises: [
        'Touch your throat and compare /s/ (quiet) vs /z/ (buzzy).',
        'Point to something yellow and say "/y/ yellow!"',
      ],
      worksheet: {
        title: 'W, X, Y, Z Sound Check',
        instructions: 'Trace the big letter and name its sound friend.',
        items: [
          '1. W → Watch & Watermelon',
          '2. Y → Yellow & Yak',
          '3. Z → Zebra & Zip',
        ],
      },
      revisionPoints: ['W blows /w/ (Water), Y says /y/ (Yellow), Z buzzes /z/ (Zebra).'],
      assessmentChecks: [
        { question: 'Which letter makes the buzzing sound in Zebra and Zip?', answer: 'Letter Z.' },
        { question: 'Which colour begins with the /y/ sound?', answer: 'Yellow.' },
      ],
    },
  },
  {
    id: 'les-nur-pho-fy-6',
    subject: 'english-phonics',
    orderIndex: 6,
    term: 'Term 2',
    monthUnit: 'December • Phonemic Awareness',
    title: 'Environmental & Listening Sounds',
    subtitle: 'Train little ears to hear loud vs soft sounds, animal voices, and rhythm',
    objective: 'Build careful listening and discriminate everyday, animal, and musical sounds',
    heroPictureId: 'pic-body-ears',
    heroEmoji: '👂',
    audioNarration: 'Close your eyes and wiggle your ears! Can you hear a loud drum, a soft meow, a ringing bell, and clapping hands?',
    audioLang: 'en-IN',
    cards: [
      { label: 'Listening Ears', subLabel: 'Quiet and attentive', pictureId: 'pic-body-ears', audioText: 'My ears help me listen carefully to sounds', audioLang: 'en-IN' },
      { label: 'Loud Drum', subLabel: 'Boom, boom, boom!', pictureId: 'pic-gk-drum', audioText: 'A drum makes a loud boom boom sound', audioLang: 'en-IN' },
      { label: 'Cat & Dog Voices', subLabel: 'Meow and Woof', pictureId: 'pic-alpha-c', audioText: 'Cat says meow, dog says woof woof', audioLang: 'en-IN' },
      { label: 'Raindrops', subLabel: 'Soft pitter-patter', pictureId: 'pic-evs-rain', audioText: 'Raindrops make a soft pitter-patter sound', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'NCF-FS emphasizes auditory discrimination as the true foundation of phonics. Children who can distinguish loud/soft, fast/slow, and animal sounds hear letter sounds much more accurately.',
      learningObjectives: [
        'Differentiate loud sounds from soft sounds.',
        'Copy simple 2-beat and 3-beat clapping rhythms.',
        'Match animal sounds (moo, meow, quack, woof) to pictures.',
      ],
      teachingExplanation: 'Sit in a quiet circle for 20 seconds and ask: "What sounds did you hear?" Clap a simple pattern (clap-clap-pause) and ask children to echo it back like a musical echo.',
      keyConcepts: ['Auditory discrimination', 'Loud vs soft volume', 'Rhythm echo & listening focus'],
      everydayExamples: ['Hearing a school bell or temple bell', 'Distinguishing a cow’s moo from a duck’s quack', 'Whispering softly in a library vs cheering outdoors'],
      teacherGuidedActivities: [
        'Echo Clap Game: Teacher claps 2 or 3 times; children repeat the exact beat.',
        'Guess the Animal Behind the Screen: Teacher makes an animal sound; children point to the right picture.',
      ],
      independentExercises: [
        'Sit quietly for 10 seconds and name 2 sounds you hear around your home.',
        'Make one loud sound (clap) and one soft sound (tiptoe tap).',
      ],
      worksheet: {
        title: 'Listening Detective Activity',
        instructions: 'Listen to each sound clue and circle the matching picture.',
        items: [
          '1. Who says "Quack, Quack"? (Duck / Lion)',
          '2. Which is louder? (Big Drum / Falling Leaf)',
          '3. Which part of our body helps us listen? (Ears / Feet)',
        ],
      },
      revisionPoints: ['Careful listening with our ears helps us hear every sound in words.'],
      assessmentChecks: [
        { question: 'Which animal says "Moo"?', answer: 'Cow.' },
        { question: 'Is a whisper loud or soft?', answer: 'Soft.' },
      ],
    },
  },
  {
    id: 'les-nur-pho-fy-7',
    subject: 'english-phonics',
    orderIndex: 7,
    term: 'Term 3',
    monthUnit: 'January • Beginning Sound Match',
    title: 'Beginning Sound Spotter Game',
    subtitle: 'Listen to a word and spot the very first sound it starts with!',
    objective: 'Identify the initial sound of familiar 1-syllable picture words',
    heroPictureId: 'pic-alpha-b',
    heroEmoji: '🔍',
    audioNarration: 'Be a sound detective! Listen to Ball — buh, buh, Ball! Listen to Sun — sss, sss, Sun! Can you hear the first sound?',
    audioLang: 'en-IN',
    cards: [
      { label: 'Buh — Ball & Banana', subLabel: 'Both start with /b/', pictureId: 'pic-fruit-banana', audioText: 'Ball and Banana both begin with the buh sound, letter B', audioLang: 'en-IN' },
      { label: 'Cuh — Cat & Cup', subLabel: 'Both start with /k/', pictureId: 'pic-house-cup', audioText: 'Cat and Cup both begin with the kuh sound, letter C', audioLang: 'en-IN' },
      { label: 'Sss — Sun & Star', subLabel: 'Both start with /s/', pictureId: 'pic-shape-star', audioText: 'Sun and Star both begin with the sss sound, letter S', audioLang: 'en-IN' },
      { label: 'Mmm — Mango & Milk', subLabel: 'Both start with /m/', pictureId: 'pic-food-milk', audioText: 'Mango and Milk both begin with the mmm sound, letter M', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Once children know individual letter sounds, they learn to stretch the first sound of any spoken word ("ssss-sun") and group words that start the same way.',
      learningObjectives: [
        'Hear and repeat the beginning sound of spoken words.',
        'Group two pictures that begin with the same sound (Ball–Banana, Cat–Cup).',
      ],
      teachingExplanation: 'Bounce or stretch the first sound playfully: "B-b-ball! B-b-banana! Both start with /b/!" Keep pairs visual and concrete so Nursery learners succeed with confidence.',
      keyConcepts: ['Initial phoneme isolation', 'Same-beginning-sound pairing', 'Odd-sound-out listening'],
      everydayExamples: ['Spotting /m/ foods at lunch: Mango, Milk', 'Spotting /b/ objects: Bag, Book, Ball, Bus'],
      teacherGuidedActivities: [
        'Same Sound Twins: Hold up Ball and ask which twin starts the same — Banana or Sun?',
        'My Name Sound: Every child claps the first sound of their own name!',
      ],
      independentExercises: [
        'Find two things at home that start with /b/ or /c/.',
        'Say the first sound of your own name aloud.',
      ],
      worksheet: {
        title: 'Beginning Sound Twins Worksheet',
        instructions: 'Say each picture name slowly and join the two twins that start with the same sound.',
        items: [
          '1. Ball ↔ Banana (both /b/)',
          '2. Cat ↔ Cup (both /k/)',
          '3. Sun ↔ Star (both /s/)',
        ],
      },
      revisionPoints: ['Words like Ball and Banana are sound twins because both start with /b/.'],
      assessmentChecks: [
        { question: 'Which word starts with the same sound as Sun: Star or Cat?', answer: 'Star (both start with /s/).' },
        { question: 'What is the first sound in Milk?', answer: '/m/ (Letter M).' },
      ],
    },
  },
  {
    id: 'les-nur-pho-fy-8',
    subject: 'english-phonics',
    orderIndex: 8,
    term: 'Term 3',
    monthUnit: 'March • Oral Rhyming Fun',
    title: 'Playful Rhyming Sound Pairs',
    subtitle: 'Giggle and clap along with sound-alike pairs: Cat–Hat, Star–Car, Sun–Bun',
    objective: 'Recognize words that sound alike at the end through songs and picture pairs',
    heroPictureId: 'pic-alpha-h',
    heroEmoji: '🎶',
    audioNarration: 'Rhyming words sound like musical friends! Say them with a clap: Cat and Hat! Star and Car! Hen and Pen!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Cat — Hat', subLabel: 'Both end in -at', pictureId: 'pic-alpha-h', audioText: 'Cat rhymes with Hat! Cat, Hat, Bat!', audioLang: 'en-IN' },
      { label: 'Star — Car', subLabel: 'Both end in -ar', pictureId: 'pic-veh-car', audioText: 'Star rhymes with Car! Twinkle Star, Red Car!', audioLang: 'en-IN' },
      { label: 'Hen — Pen', subLabel: 'Both end in -en', pictureId: 'pic-bird-hen', audioText: 'Hen rhymes with Pen! Little Hen, Blue Pen!', audioLang: 'en-IN' },
      { label: 'Pot — Hot', subLabel: 'Both end in -ot', pictureId: 'pic-house-pot', audioText: 'Pot rhymes with Hot! Clay Pot, Soup is Hot!', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Oral rhyming is one of the strongest predictors of reading readiness in LKG and UKG. Nursery children discover rhyming through joyful chants and picture pairs — no spelling required yet.',
      learningObjectives: [
        'Hear when two spoken words end with the same rhyming sound.',
        'Complete a cheerful rhyming pair aloud ("Cat and... Hat!").',
      ],
      teachingExplanation: 'Clap on each rhyming word so the rhythm stands out: "Cat (clap) — Hat (clap) — Bat (clap)!" Then test a silly non-rhyme ("Cat — Bus?") and laugh together when children shout "No!"',
      keyConcepts: ['End-sound musical similarity', 'Oral rhyme recognition', 'Rhythm & word play'],
      everydayExamples: ['Nursery rhymes like Twinkle Star / What you are', 'Playful chants while walking or tidying toys'],
      teacherGuidedActivities: [
        'Thumbs Up Rhymes: Give thumbs up for Cat–Hat and thumbs down for Cat–Cup.',
        'Finish the Rhyme: "I see a little cat wearing a funny ____ (hat)!"',
      ],
      independentExercises: [
        'Say 3 rhyming pairs aloud while clapping your hands.',
        'Sing Twinkle Little Star and point out Star & Are.',
      ],
      worksheet: {
        title: 'Rhyming Friends Match',
        instructions: 'Say the picture names aloud and match the rhyming friends.',
        items: [
          '1. Cat ↔ Hat',
          '2. Star ↔ Car',
          '3. Hen ↔ Pen',
        ],
      },
      revisionPoints: ['Rhyming words have the same ending sound: Cat–Hat, Star–Car, Hen–Pen.'],
      assessmentChecks: [
        { question: 'Which word rhymes with Cat: Hat or Dog?', answer: 'Hat.' },
        { question: 'Which word rhymes with Star: Car or Apple?', answer: 'Car.' },
      ],
    },
  },

  // ==========================================================================
  // 3. NURSERY MATHEMATICS (+6 new chapters -> 10 full-year chapters)
  // ==========================================================================
  {
    id: 'les-nur-math-fy-5',
    subject: 'mathematics',
    orderIndex: 5,
    term: 'Term 1',
    monthUnit: 'July • Pre-Math Spatial Sense',
    title: 'In & Out, Up & Down, Near & Far',
    subtitle: 'Learn where objects are placed using playful everyday position words',
    objective: 'Identify and demonstrate spatial pre-math pairs: In–Out, Up–Down, Near–Far',
    heroPictureId: 'pic-house-box',
    heroEmoji: '📦',
    audioNarration: 'Let us explore space! Put the ball IN the box, take it OUT! Look UP at the sky, look DOWN at your shoes!',
    audioLang: 'en-IN',
    cards: [
      { label: 'In & Out', subLabel: 'Toys in the box / out of box', pictureId: 'pic-house-box', audioText: 'In and out. Keep blocks inside the box, take one ball out.', audioLang: 'en-IN' },
      { label: 'Up & Down', subLabel: 'Sun is up, grass is down', pictureId: 'pic-alpha-s', audioText: 'Up and down. The sun shines up in the sky, our feet touch down on the floor.', audioLang: 'en-IN' },
      { label: 'Near & Far', subLabel: 'Close to me vs far away', pictureId: 'pic-veh-plane', audioText: 'Near and far. Your book is near you; an aeroplane flies far up in the sky.', audioLang: 'en-IN' },
      { label: 'On & Under', subLabel: 'Cup on table, shoes under chair', pictureId: 'pic-house-chair', audioText: 'On and under. Sit on the chair, keep slippers under the bed.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Spatial awareness is a core NCF-FS pre-mathematics foundation that helps children understand geometry, measurement, and following directions.',
      learningObjectives: [
        'Show In/Out, Up/Down, and Near/Far using toys and body movement.',
        'Identify position pairs in illustrated scenes.',
      ],
      teachingExplanation: 'Use a cardboard box and a favourite teddy! Place teddy IN the box, then take teddy OUT. Lift teddy UP high, bring teddy DOWN low. Hold teddy NEAR your nose, then place teddy FAR across the mat.',
      keyConcepts: ['Spatial vocabulary', 'Relative position of objects', 'Hands-on kinesthetic math'],
      everydayExamples: ['Putting pencils IN the pencil box', 'Climbing UP and sliding DOWN a slide', 'Stars shining FAR away in the night sky'],
      teacherGuidedActivities: [
        'Hoop Hop Game: Jump IN the chalk circle when teacher says "In!", jump OUT on "Out!"',
        'Teddy Hide-and-Seek: Place teddy near/far and let children describe where teddy is.',
      ],
      independentExercises: [
        'Put 3 toys IN your toy basket and take 1 toy OUT.',
        'Point to one thing UP high and one thing DOWN low in your room.',
      ],
      worksheet: {
        title: 'Pre-Math Positions Worksheet',
        instructions: 'Point and circle the right picture.',
        items: [
          '1. Circle the bird flying UP in the sky.',
          '2. Tick the apples that are IN the basket.',
          '3. Colour the car that is NEAR the house.',
        ],
      },
      revisionPoints: ['In–Out, Up–Down, and Near–Far tell us WHERE things are.'],
      assessmentChecks: [
        { question: 'Where do the sun and clouds appear — Up or Down?', answer: 'Up in the sky.' },
        { question: 'When you pack your book inside your school bag, is it In or Out?', answer: 'In the bag.' },
      ],
    },
  },
  {
    id: 'les-nur-math-fy-6',
    subject: 'mathematics',
    orderIndex: 6,
    term: 'Term 1',
    monthUnit: 'August • Pre-Math Comparisons',
    title: 'Full & Empty, Same & Different',
    subtitle: 'Spot full cups vs empty cups and find matching or odd pictures',
    objective: 'Compare Full–Empty containers and identify Same vs Different objects',
    heroPictureId: 'pic-house-cup',
    heroEmoji: '🥛',
    audioNarration: 'Look at your milk cup! Before drinking it is FULL; after drinking every drop it is EMPTY! Now find two pictures that look the SAME!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Full Cup', subLabel: 'Filled with yummy milk', pictureId: 'pic-food-milk', audioText: 'Full! The glass is full of fresh milk.', audioLang: 'en-IN' },
      { label: 'Empty Pot', subLabel: 'Nothing inside right now', pictureId: 'pic-house-pot', audioText: 'Empty! Nothing is inside an empty pot.', audioLang: 'en-IN' },
      { label: 'Same Twins', subLabel: 'Two matching red apples', pictureId: 'pic-count-apples', audioText: 'Same! These red apples look the same.', audioLang: 'en-IN' },
      { label: 'Different One', subLabel: 'Spot the odd friend out', pictureId: 'pic-fruit-banana', audioText: 'Different! A yellow banana is different from red apples.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Comparing Full vs Empty introduces early volume awareness, while Same vs Different sharpens logical observation and sorting skills.',
      learningObjectives: [
        'Distinguish a full container from an empty container.',
        'Match identical objects (Same) and spot 1 odd object (Different).',
      ],
      teachingExplanation: 'Fill one transparent plastic cup with water (Full) and leave a second cup dry (Empty). Next, place 3 spoons and 1 crayon on a tray — ask which item is Different and why.',
      keyConcepts: ['Early capacity (Full / Empty)', 'Visual matching (Same)', 'Classification & odd-one-out (Different)'],
      everydayExamples: ['Full water bottle in the morning vs empty bottle after school', 'Matching a pair of same socks', 'Spotting one banana in a bowl of apples'],
      teacherGuidedActivities: [
        'Sand Scoop Station: Fill a cup to the top ("Full!") and pour it out ("Empty!").',
        'Sock Match Race: Mix 3 pairs of socks and match the Same ones.',
      ],
      independentExercises: [
        'Check your tiffin box before and after snack time — say Full or Empty!',
        'Group 3 similar blocks together and place 1 different toy beside them.',
      ],
      worksheet: {
        title: 'Full–Empty & Same–Different Check',
        instructions: 'Observe carefully and circle the answer.',
        items: [
          '1. Circle the glass that is FULL of milk.',
          '2. Put a tick on the two ducks that look the SAME.',
          '3. Cross out the one DIFFERENT picture: Apple, Apple, Car, Apple.',
        ],
      },
      revisionPoints: ['Full means filled up; Empty means nothing inside.', 'Same means matching; Different means not matching.'],
      assessmentChecks: [
        { question: 'After you drink all your water, is the bottle Full or Empty?', answer: 'Empty.' },
        { question: 'In Apple, Apple, Banana, Apple — which one is Different?', answer: 'Banana.' },
      ],
    },
  },
  {
    id: 'les-nur-math-fy-7',
    subject: 'mathematics',
    orderIndex: 7,
    term: 'Term 2',
    monthUnit: 'November • Numbers 11 to 15',
    title: 'Counting Numbers 11 to 15',
    subtitle: 'Count one-by-one beyond 10 with bright stars, apples, and balloons',
    objective: 'Recognize numerals 11 to 15 and count up to 15 objects accurately',
    heroPictureId: 'pic-count-stars',
    heroEmoji: '✨',
    audioNarration: 'After ten comes eleven! Let us count smoothly: eleven, twelve, thirteen, fourteen, fifteen!',
    audioLang: 'en-IN',
    cards: [
      { label: '11 — Eleven', subLabel: '10 and 1 more', pictureId: 'pic-count-stars', countingQuantity: 11, audioText: 'Eleven! One-one makes eleven stars.', audioLang: 'en-IN' },
      { label: '12 — Twelve', subLabel: '10 and 2 more', pictureId: 'pic-count-apples', countingQuantity: 12, audioText: 'Twelve! One-two makes twelve apples.', audioLang: 'en-IN' },
      { label: '13 — Thirteen', subLabel: '10 and 3 more', pictureId: 'pic-count-balloons', countingQuantity: 13, audioText: 'Thirteen! One-three makes thirteen balloons.', audioLang: 'en-IN' },
      { label: '14 — Fourteen', subLabel: '10 and 4 more', pictureId: 'pic-count-flowers', countingQuantity: 14, audioText: 'Fourteen! One-four makes fourteen flowers.', audioLang: 'en-IN' },
      { label: '15 — Fifteen', subLabel: '10 and 5 more', pictureId: 'pic-count-ducks', countingQuantity: 15, audioText: 'Fifteen! One-five makes fifteen ducks.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'After mastering 1 to 10 in Term 1, Nursery learners gently extend counting to 11–15 by seeing each number as "a full hand of 10 plus a few more".',
      learningObjectives: [
        'Count orally in sequence from 1 to 15 without skipping.',
        'Recognize written numerals 11, 12, 13, 14, and 15.',
        'Touch and count 11–15 real objects using one-to-one correspondence.',
      ],
      teachingExplanation: 'Make one bundle of 10 ice-cream sticks tied with a rubber band. Place 1 stick beside it ("11!"), then 2 sticks ("12!"), up to 5 sticks ("15!"). Children quickly notice how 11–15 always start with 1 ten!',
      keyConcepts: ['One-to-one counting beyond 10', 'Teen numeral recognition (11–15)', 'Ten-and-some-more awareness'],
      everydayExamples: ['Counting 12 numbers on a round wall clock', 'Counting 15 stairs or 12 crayons in a crayon pack'],
      teacherGuidedActivities: [
        'Clap & Count to 15: Clap once for each number from 1 up to 15.',
        'Button Tray Count: Place 11 to 15 big buttons into a cupcake tray one by one.',
      ],
      independentExercises: [
        'Count 12 spoons or blocks slowly by touching each one.',
        'Point to numbers 11, 12, 13, 14, and 15 on a number chart.',
      ],
      worksheet: {
        title: 'Numbers 11–15 Counting Sheet',
        instructions: 'Count carefully with your finger and circle the matching number.',
        items: [
          '1. Count 11 stars and trace numeral 11.',
          '2. Count 12 clock numbers around a circle.',
          '3. Join the dots in order: 11 → 12 → 13 → 14 → 15.',
        ],
      },
      revisionPoints: ['After 10 come 11, 12, 13, 14, and 15.', 'Always touch each object once while counting.'],
      assessmentChecks: [
        { question: 'Which number comes right after 11?', answer: '12 (Twelve).' },
        { question: 'Which number comes right after 14?', answer: '15 (Fifteen).' },
      ],
    },
  },
  {
    id: 'les-nur-math-fy-8',
    subject: 'mathematics',
    orderIndex: 8,
    term: 'Term 2',
    monthUnit: 'January • Numbers 16 to 20',
    title: 'Counting Numbers 16 to 20',
    subtitle: 'Count all the way to 20 with cheerful objects and finger-clapping!',
    objective: 'Recognize numerals 16 to 20 and count forward smoothly from 1 to 20',
    heroPictureId: 'pic-count-balloons',
    heroEmoji: '🎈',
    audioNarration: 'You are a counting superstar! Let us count sixteen, seventeen, eighteen, nineteen, and twenty!',
    audioLang: 'en-IN',
    cards: [
      { label: '16 — Sixteen', subLabel: 'One and Six', pictureId: 'pic-count-apples', countingQuantity: 16, audioText: 'Sixteen! One-six makes sixteen.', audioLang: 'en-IN' },
      { label: '17 — Seventeen', subLabel: 'One and Seven', pictureId: 'pic-count-stars', countingQuantity: 17, audioText: 'Seventeen! One-seven makes seventeen.', audioLang: 'en-IN' },
      { label: '18 — Eighteen', subLabel: 'One and Eight', pictureId: 'pic-count-flowers', countingQuantity: 18, audioText: 'Eighteen! One-eight makes eighteen.', audioLang: 'en-IN' },
      { label: '19 — Nineteen', subLabel: 'One and Nine', pictureId: 'pic-count-ducks', countingQuantity: 19, audioText: 'Nineteen! One-nine makes nineteen.', audioLang: 'en-IN' },
      { label: '20 — Twenty', subLabel: 'Two bundles of 10!', pictureId: 'pic-count-balloons', countingQuantity: 20, audioText: 'Twenty! Two-zero makes twenty!', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Reaching 20 is the proud milestone of Nursery numeracy in Maharashtra preschools, preparing children smoothly for LKG numbers up to 50.',
      learningObjectives: [
        'Count orally from 1 to 20 clearly without skipping 16–19.',
        'Recognize written numerals 16, 17, 18, 19, and 20.',
      ],
      teachingExplanation: 'Use both hands (10 fingers) and both feet (10 toes) to show how 10 + 10 makes 20! March in place while counting from 1 to 20, jumping joyfully on 10 and 20.',
      keyConcepts: ['Forward counting 1–20', 'Visual recognition of 16–20', '20 as two tens'],
      everydayExamples: ['10 fingers + 10 toes = 20!', 'Counting 20 steps across a courtyard'],
      teacherGuidedActivities: [
        'Number Hopscotch: Hop along chalk squares marked 11 to 20.',
        'Missing Number Cheer: Say "16, 17, ___, 19, 20!" and let children shout "18!"',
      ],
      independentExercises: [
        'Count 1 to 20 aloud while tapping your knees.',
        'Trace numerals 16, 17, 18, 19, and 20 in sand or on a slate.',
      ],
      worksheet: {
        title: 'Counting to 20 Milestone Sheet',
        instructions: 'Read each number aloud and trace neatly.',
        items: [
          '1. Fill in the missing balloon: 16, 17, ___, 19, 20.',
          '2. Circle numeral 20 among 12, 20, 18, 16.',
          '3. Count 20 cheerful dots from start to finish.',
        ],
      },
      revisionPoints: ['16, 17, 18, 19, 20 complete our Nursery counting journey!'],
      assessmentChecks: [
        { question: 'What number comes right after 19?', answer: '20 (Twenty).' },
        { question: 'What number comes between 16 and 18?', answer: '17 (Seventeen).' },
      ],
    },
  },
  {
    id: 'les-nur-math-fy-9',
    subject: 'mathematics',
    orderIndex: 9,
    term: 'Term 3',
    monthUnit: 'February • Patterns & Sorting',
    title: 'Colour & Shape Patterns (ABAB)',
    subtitle: 'Predict what comes next in joyful repeating patterns!',
    objective: 'Recognize, continue, and create simple alternating ABAB patterns',
    heroPictureId: 'pic-shape-star',
    heroEmoji: '🔁',
    audioNarration: 'Patterns repeat like music! Red, Blue, Red, Blue — what comes next? Red! Circle, Star, Circle, Star — what comes next? Circle!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Red – Blue – Red – Blue', subLabel: 'Alternating Colour Pattern', pictureId: 'pic-colour-red', audioText: 'Red, Blue, Red, Blue! Next comes Red!', audioLang: 'en-IN' },
      { label: 'Circle – Square – Circle – Square', subLabel: 'Alternating Shape Pattern', pictureId: 'pic-shape-square', audioText: 'Circle, Square, Circle, Square! Next comes Circle!', audioLang: 'en-IN' },
      { label: 'Apple – Banana – Apple – Banana', subLabel: 'Fruit Pattern', pictureId: 'pic-alpha-a', audioText: 'Apple, Banana, Apple, Banana! Next comes Apple!', audioLang: 'en-IN' },
      { label: 'Clap – Tap – Clap – Tap', subLabel: 'Sound Rhythm Pattern', pictureId: 'pic-body-hands', audioText: 'Clap, Tap, Clap, Tap! Body rhythm makes a pattern too!', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Patterning is the bridge between playful preschool sorting and real algebraic thinking. Nursery learners master 2-item repeating patterns (A-B-A-B).',
      learningObjectives: [
        'Spot a repeating ABAB colour, shape, or object pattern.',
        'Predict and place the very next item in a sequence.',
      ],
      teachingExplanation: 'Line up blocks in a rhythmic chant: "Red, Yellow, Red, Yellow, Red... what comes next?" Using a sing-song voice helps 3–4-year-olds feel the repeat immediately.',
      keyConcepts: ['Repeating unit (A-B)', 'Predicting the next item', 'Sorting by colour or shape first'],
      everydayExamples: ['Black and white stripes on a zebra', 'Day and night repeating every day', 'Beads on a festival toran garland'],
      teacherGuidedActivities: [
        'Fruit Skewer / Bead String: Thread Red, Green, Red, Green beads on a shoelace.',
        'Movement Pattern: Stand, Sit, Stand, Sit — children guess the next move!',
      ],
      independentExercises: [
        'Arrange spoons and cups in a Spoon–Cup–Spoon–Cup row.',
        'Clap–Stomp–Clap–Stomp 4 times.',
      ],
      worksheet: {
        title: 'Finish the Happy Pattern',
        instructions: 'Say the pattern aloud and circle what comes next.',
        items: [
          '1. Circle, Triangle, Circle, Triangle, ___? (Circle)',
          '2. Red, Yellow, Red, Yellow, ___? (Red)',
          '3. Star, Heart, Star, Heart, ___? (Star)',
        ],
      },
      revisionPoints: ['An ABAB pattern repeats two items again and again in the same order.'],
      assessmentChecks: [
        { question: 'Red, Blue, Red, Blue — what comes next?', answer: 'Red.' },
        { question: 'Apple, Banana, Apple, Banana — what comes next?', answer: 'Apple.' },
      ],
    },
  },
  {
    id: 'les-nur-math-fy-10',
    subject: 'mathematics',
    orderIndex: 10,
    term: 'Term 3',
    monthUnit: 'March • Year-End Numeracy Review',
    title: 'Missing Numbers & Zero Concept (0–20)',
    subtitle: 'Meet Zero (nothing left!) and find missing numbers along the 1–20 trail',
    objective: 'Understand Zero as empty/none and fill missing numbers in 1–20 sequence',
    heroPictureId: 'pic-count-apples',
    heroEmoji: '🏆',
    audioNarration: 'Three apples in a bowl... eat one, two, three — now ZERO apples are left! Zero means none! Now let us fill missing numbers up to twenty!',
    audioLang: 'en-IN',
    cards: [
      { label: '0 — Zero (None)', subLabel: 'Empty plate has 0 apples', pictureId: 'pic-house-pot', audioText: 'Zero means none or empty! An empty bowl has zero apples.', audioLang: 'en-IN' },
      { label: 'Missing 1 to 10', subLabel: '1, 2, ?, 4, 5', pictureId: 'pic-count-stars', countingQuantity: 5, audioText: 'One, two, three, four, five! Three was hiding!', audioLang: 'en-IN' },
      { label: 'Count & Match', subLabel: 'Link number to picture group', pictureId: 'pic-count-ducks', countingQuantity: 7, audioText: 'Count the ducks carefully and match the right number!', audioLang: 'en-IN' },
      { label: 'Shapes & Numbers Mix', subLabel: '3 sides = Triangle, 4 = Square', pictureId: 'pic-shape-triangle', audioText: 'A triangle has three corners, a square has four corners!', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'In the final term of Nursery, children connect the concept of Empty with the numeral 0 (Zero) and strengthen number order from 1 to 20 so they are completely ready for Junior KG.',
      learningObjectives: [
        'Explain that 0 means nothing / none left.',
        'Identify missing numbers in short sequences from 1 to 20.',
        'Count sides of a triangle (3) and square (4).',
      ],
      teachingExplanation: 'Hold 3 biscuits on a plate. Take away 1 ("2 left"), take away 1 ("1 left"), take away the last one ("0 left — Zero!"). Then play "Hide a Number" on flashcards 1–10 so children discover which friend is hiding.',
      keyConcepts: ['Concept of Zero (0)', 'Number sequence recall 1–20', 'Counting corners of basic shapes'],
      everydayExamples: ['0 sweets left in an empty jar', 'Counting 4 wheels on a car and 3 wheels on an auto-rickshaw'],
      teacherGuidedActivities: [
        'Zero Song: "3 little ducks... 2... 1... 0 little ducks left!"',
        'Number Train: Arrange number cards 1–10 on the floor with 2 blanks for children to fix.',
      ],
      independentExercises: [
        'Show 0 with a closed fist, then count fingers 1 to 10.',
        'Find the missing number in: 4, 5, ___, 7.',
      ],
      worksheet: {
        title: 'Nursery Final Numeracy Readiness Worksheet',
        instructions: 'Fill in the missing numbers and count carefully.',
        items: [
          '1. Complete the train: 1, 2, ___, 4, 5, ___, 7.',
          '2. How many apples are on an empty plate? Circle: 0 or 5.',
          '3. Count the corners of a Square and write 4.',
        ],
      },
      revisionPoints: ['Zero (0) means none.', 'Counting carefully in order 1 to 20 helps us spot missing numbers easily.'],
      assessmentChecks: [
        { question: 'If a basket has no fruits at all, how many fruits are inside?', answer: 'Zero (0).' },
        { question: 'Which number is missing in 7, 8, ___, 10?', answer: '9 (Nine).' },
      ],
    },
  },

  // ==========================================================================
  // 4. NURSERY MARATHI (+5 new chapters -> 9 full-year chapters)
  // ==========================================================================
  {
    id: 'les-nur-mar-fy-5',
    subject: 'marathi',
    orderIndex: 5,
    term: 'Term 1',
    monthUnit: 'ऑगस्ट • स्वर ओळख भाग २',
    title: 'मराठी स्वर ओळख: ए, ऐ, ओ, औ',
    subtitle: 'ए एडका, ऐ ऐरण, ओ ओझेवाला, औ औषध — चित्रांसह स्पष्ट उच्चार',
    objective: 'ए, ऐ, ओ आणि औ हे मराठी स्वर ओळखणे व चित्रांशी जोडणे',
    heroPictureId: 'pic-gk-sheep',
    heroEmoji: '🪷',
    audioNarration: 'मुलांनो, आता आपण ए, ऐ, ओ आणि औ हे पुढचे मराठी स्वर चित्रांसह शिकूया!',
    audioLang: 'mr-IN',
    cards: [
      { label: 'ए — एक / एडका', subLabel: 'ए अक्षराचा आवाज', pictureId: 'pic-gk-sheep', audioText: 'ए एडक्याचा, ए एक', audioLang: 'mr-IN' },
      { label: 'ऐ — ऐरण', subLabel: 'ऐ स्वराची ओळख', pictureId: 'pic-evs-stone', audioText: 'ऐ ऐरणीचा, ऐ', audioLang: 'mr-IN' },
      { label: 'ओ — ओठ / ओढणी', subLabel: 'ओ स्वराचा गोल उच्चार', pictureId: 'pic-cloth-frock', audioText: 'ओ ओठाचा, ओ', audioLang: 'mr-IN' },
      { label: 'औ — औषध', subLabel: 'औ स्वराची ओळख', pictureId: 'pic-helper-doctor', audioText: 'औ औषधाचा, औ', audioLang: 'mr-IN' },
    ],
    guide: {
      introduction: 'बालभारती नर्सरी अभ्यासक्रमानुसार अ ते ऊ नंतर ए, ऐ, ओ, औ हे स्वर चित्रांसह ऐकणे व बोलणे अत्यंत महत्त्वाचे आहे.',
      learningObjectives: [
        'ए, ऐ, ओ, औ या स्वरांचे स्पष्ट उच्चार करणे.',
        'स्वर आणि संबंधित चित्र यांची जोडी लावणे.',
      ],
      teachingExplanation: 'प्रत्येक स्वराचा आवाज हळू व स्पष्ट करून मुलांकडून दोनदा म्हणून घ्या — जसे "ए... एक", "ओ... ओठ", "औ... औषध". हाताच्या बोटाने हवेत ए आणि ओ गिरवण्याचा सराव घ्या.',
      keyConcepts: ['मराठी स्वर पूर्ण ओळख (अ ते औ)', 'काना व मात्रा यांचा प्राथमिक दृश्य परिचय', 'स्पष्ट मराठी उच्चार'],
      everydayExamples: ['एक बोट दाखवून "ए — एक" म्हणणे', 'आजारपणात डॉक्टर देतात ते "औ — औषध"'],
      teacherGuidedActivities: [
        'चित्र दाखवून योग्य स्वर ओळखण्याचा खेळ.',
        'रव्याच्या ताटात बोटाने ए आणि ओ काढण्याचा सराव.',
      ],
      independentExercises: [
        'अ ते औ पर्यंतचे स्वर तालासुरात म्हणा.',
        'वरील प्रत्येक चित्रावर क्लिक करून आवाज ऐका व पुन्हा म्हणा.',
      ],
      worksheet: {
        title: 'मराठी स्वर कृतीपत्रिका (ए, ऐ, ओ, औ)',
        instructions: 'स्वर मोठ्याने वाचा आणि योग्य चित्राशी जोडी लावा.',
        items: [
          '१. ए अक्षराभोवती गोल करा: अ, ए, उ, ए.',
          '२. औषध कोणत्या स्वराने सुरू होते? (औ)',
          '३. एक (१) वस्तू दाखवून "ए — एक" म्हणा.',
        ],
      },
      revisionPoints: ['अ, आ, इ, ई, उ, ऊ, ए, ऐ, ओ, औ, अं, अः हे मराठी स्वर आहेत.'],
      assessmentChecks: [
        { question: '"औषध" हा शब्द कोणत्या स्वराने सुरू होतो?', answer: 'औ.' },
        { question: '"एक" या शब्दाचा पहिला स्वर कोणता?', answer: 'ए.' },
      ],
    },
  },
  {
    id: 'les-nur-mar-fy-6',
    subject: 'marathi',
    orderIndex: 6,
    term: 'Term 2',
    monthUnit: 'ऑक्टोबर • भाज्या व घरगुती वस्तू',
    title: 'भाज्या आणि घरातील वस्तू (मराठी)',
    subtitle: 'बटाटा, टोमॅटो, गाजर, वाटाणा तसेच कप, खुर्ची, घड्याळ ओळखा',
    objective: 'रोजच्या भाज्यांची व घरातील वस्तूंची मराठी नावे स्पष्ट सांगणे',
    heroPictureId: 'pic-veg-carrot',
    heroEmoji: '🥕',
    audioNarration: 'चला आपल्या स्वयंपाकघरातील ताज्या भाज्या आणि घरातील वस्तूंची मराठी नावे शिकूया!',
    audioLang: 'mr-IN',
    cards: [
      { label: 'गाजर (Carrot)', subLabel: 'केशरी गोड गाजर', pictureId: 'pic-veg-carrot', audioText: 'गाजर! सशाला गाजर खूप आवडते.', audioLang: 'mr-IN' },
      { label: 'टोमॅटो (Tomato)', subLabel: 'लाल रसरशीत टोमॅटो', pictureId: 'pic-veg-tomato', audioText: 'टोमॅटो! टोमॅटो लाल रंगाचा असतो.', audioLang: 'mr-IN' },
      { label: 'बटाटा (Potato)', subLabel: 'गोल बटाटा', pictureId: 'pic-veg-potato', audioText: 'बटाटा! आई बटाट्याची भाजी करते.', audioLang: 'mr-IN' },
      { label: 'कांदा व वाटाणा', subLabel: 'स्वयंपाकघरातील भाज्या', pictureId: 'pic-veg-onion', audioText: 'कांदा आणि हिरवा वाटाणा!', audioLang: 'mr-IN' },
      { label: 'खुर्ची (Chair)', subLabel: 'बसण्याची खुर्ची', pictureId: 'pic-house-chair', audioText: 'खुर्ची! आपण खुर्चीवर नीट बसतो.', audioLang: 'mr-IN' },
      { label: 'घड्याळ (Clock)', subLabel: 'टिक-टिक घड्याळ', pictureId: 'pic-house-clock', audioText: 'घड्याळ! घड्याळ आपल्याला वेळ सांगते.', audioLang: 'mr-IN' },
    ],
    guide: {
      introduction: 'दररोज घरात दिसणाऱ्या भाज्या व वस्तूंची मातृभाषेतील नावे शिकल्याने मुलांचा शब्दसंग्रह नैसर्गिकरीत्या वाढतो.',
      learningObjectives: [
        'गाजर, टोमॅटो, बटाटा, वाटाणा, कांदा या भाज्या ओळखणे.',
        'खुर्ची, कप, चमचा, घड्याळ या वस्तूंची मराठी नावे सांगणे.',
      ],
      teachingExplanation: 'प्रत्यक्ष भाजीच्या टोपलीतून बटाटा, गाजर व टोमॅटो दाखवा. मुलांना त्यांचा रंग व आकार स्पर्श करून पाहू द्या आणि "हा लाल टोमॅटो आहे" असे छोटे वाक्य म्हणायला प्रोत्साहन द्या.',
      keyConcepts: ['भाज्यांची मराठी नावे', 'घरगुती वस्तूंचा परिचय', 'रंग व वस्तू जोडणी'],
      everydayExamples: ['जेवणाच्या ताटात बटाटा भाजी आणि गाजर कोशिंबीर', 'सकाळी घड्याळ पाहून शाळेची तयारी'],
      teacherGuidedActivities: [
        'भाजी बाजाराचा खेळ: मुले भाजीवाले बनून "ताजे गाजर घ्या, लाल टोमॅटो घ्या!" म्हणतात.',
        'घरातील वस्तू दाखवा: शिक्षक नाव घेतील त्या वस्तूकडे मुले बोट दाखवतील.',
      ],
      independentExercises: [
        'आज घरात कोणत्या भाज्या आणल्या आहेत त्यांची मराठी नावे सांगा.',
        'घरातील ३ वस्तूंची नावे मराठीत म्हणा.',
      ],
      worksheet: {
        title: 'भाज्या व वस्तू ओळख कृतीपत्रिका',
        instructions: 'चित्र पाहून मराठी नाव सांगा व योग्य जोडी लावा.',
        items: [
          '१. लाल रंगाची भाजी कोणती? (टोमॅटो)',
          '२. सशाला कोणती भाजी आवडते? (गाजर)',
          '३. टिक-टिक आवाज करणारी वस्तू कोणती? (घड्याळ)',
        ],
      },
      revisionPoints: ['गाजर, टोमॅटो, बटाटा, वाटाणा, कांदा या पौष्टिक भाज्या आहेत.'],
      assessmentChecks: [
        { question: 'सशाला आवडणारी केशरी भाजी कोणती?', answer: 'गाजर.' },
        { question: 'वेळ दाखवणाऱ्या वस्तूला मराठीत काय म्हणतात?', answer: 'घड्याळ.' },
      ],
    },
  },
  {
    id: 'les-nur-mar-fy-7',
    subject: 'marathi',
    orderIndex: 7,
    term: 'Term 2',
    monthUnit: 'डिसेंबर • माझे शरीर व कुटुंब',
    title: 'शरीराचे अवयव आणि माझे कुटुंब',
    subtitle: 'डोळे, कान, नाक, हात, पाय तसेच आई, बाबा, आजी, आजोबा',
    objective: 'शरीराच्या प्रमुख अवयवांची व कुटुंबातील सदस्यांची मराठी नावे सांगणे',
    heroPictureId: 'pic-evs-family',
    heroEmoji: '👨‍👩‍👧‍👦',
    audioNarration: 'माझे दोन डोळे पाहतात, दोन कान ऐकतात! माझ्या गोड कुटुंबात आई, बाबा, आजी आणि आजोबा आहेत!',
    audioLang: 'mr-IN',
    cards: [
      { label: 'डोळे (Eyes)', subLabel: 'पाहण्यासाठी दोन डोळे', pictureId: 'pic-body-eyes', audioText: 'डोळे! आपण डोळ्यांनी पाहतो.', audioLang: 'mr-IN' },
      { label: 'कान (Ears)', subLabel: 'ऐकण्यासाठी दोन कान', pictureId: 'pic-body-ears', audioText: 'कान! आपण कानांनी ऐकतो.', audioLang: 'mr-IN' },
      { label: 'नाक (Nose)', subLabel: 'वास घेण्यासाठी नाक', pictureId: 'pic-body-nose', audioText: 'नाक! आपण नाकाने फुलांचा वास घेतो.', audioLang: 'mr-IN' },
      { label: 'हात व पाय', subLabel: 'काम व चालण्यासाठी', pictureId: 'pic-body-hands', audioText: 'हात आणि पाय! आपण हातांनी टाळ्या वाजवतो आणि पायांनी चालतो.', audioLang: 'mr-IN' },
      { label: 'माझे कुटुंब', subLabel: 'आई, बाबा, आजी, आजोबा', pictureId: 'pic-evs-family', audioText: 'माझे गोड कुटुंब! आई, बाबा, आजी, आजोबा मला खूप आवडतात.', audioLang: 'mr-IN' },
    ],
    guide: {
      introduction: 'स्वतःची ओळख, शरीराचे अवयव आणि कुटुंबातील नाती मातृभाषेत जाणणे हा नर्सरीतील महत्त्वाचा टप्पा आहे.',
      learningObjectives: [
        'डोळे, कान, नाक, हात, पाय बोट दाखवून ओळखणे.',
        'आई, बाबा, आजी, आजोबा, दादा, ताई ही नाती ओळखणे.',
      ],
      teachingExplanation: 'खेळाच्या रूपात विचारा: "डोळे कुठे आहेत? नाक कुठे आहे?" मुले स्वतःच्या अवयवांना स्पर्श करून मराठीत नाव सांगतील. कुटुंबाचा फोटो पाहून सर्वांची नावे प्रेमाने सांगा.',
      keyConcepts: ['शरीराचे मुख्य अवयव व त्यांचे काम', 'कुटुंबातील सदस्य व आदर', 'स्वत:चे नाव सांगणे'],
      everydayExamples: ['जेवणापूर्वी हात स्वच्छ धुणे', 'सकाळी आई-बाबा व आजी-आजोबांना नमस्कार करणे'],
      teacherGuidedActivities: [
        'अवयव स्पर्श खेळ: "नाकाला हात लावा!", "हातांनी टाळी वाजवा!"',
        'कुटुंब गप्पा: प्रत्येक मूल स्वतःचे व आई-बाबांचे नाव सांगेल.',
      ],
      independentExercises: [
        'आरशात पाहून डोळे, कान, नाक, हात यांची नावे मराठीत म्हणा.',
        'आई व बाबांना "धन्यवाद" म्हणा.',
      ],
      worksheet: {
        title: 'माझे शरीर व कुटुंब कृतीपत्रिका',
        instructions: 'योग्य अवयवावर बोट ठेवा व उत्तर सांगा.',
        items: [
          '१. आपण गाणे कशाने ऐकतो? (कान)',
          '२. आपण टाळ्या कशाने वाजवतो? (हात)',
          '३. घरात आपली काळजी कोण घेते? (आई, बाबा, आजी, आजोबा)',
        ],
      },
      revisionPoints: ['डोळ्यांनी पाहतो, कानांनी ऐकतो, नाकाने वास घेतो आणि हातांनी स्वच्छता ठेवतो.'],
      assessmentChecks: [
        { question: 'आपण फुलांचा सुगंध कशाने घेतो?', answer: 'नाकाने (नाक).' },
        { question: 'आपण चालण्यासाठी कोणता अवयव वापरतो?', answer: 'पाय.' },
      ],
    },
  },
  {
    id: 'les-nur-mar-fy-8',
    subject: 'marathi',
    orderIndex: 8,
    term: 'Term 3',
    monthUnit: 'फेब्रुवारी • शिष्टाचार व संवाद',
    title: 'सोपे मराठी अभिवादन आणि गोड शब्द',
    subtitle: 'नमस्ते, शुभ सकाळ, धन्यवाद, कृपया, माफ करा — गोड मराठी संवाद',
    objective: 'रोजच्या बोलण्यात नम्र मराठी अभिवादन व शिष्टाचाराचे शब्द वापरणे',
    heroPictureId: 'pic-habit-polite',
    heroEmoji: '🙏',
    audioNarration: 'नमस्ते मुलांनो! सकाळी उठल्यावर शुभ सकाळ म्हणा, मदत मिळाल्यावर धन्यवाद म्हणा आणि नेहमी गोड बोला!',
    audioLang: 'mr-IN',
    cards: [
      { label: 'नमस्ते 🙏', subLabel: 'भेटल्यावर हात जोडून', pictureId: 'pic-habit-respect', audioText: 'नमस्ते! मोठ्यांना भेटल्यावर आपण हात जोडून नमस्ते म्हणतो.', audioLang: 'mr-IN' },
      { label: 'धन्यवाद (Thank You)', subLabel: 'मदत केल्यावर', pictureId: 'pic-habit-polite', audioText: 'धन्यवाद! कोणी वस्तू दिल्यावर आपण धन्यवाद म्हणतो.', audioLang: 'mr-IN' },
      { label: 'कृपया (Please)', subLabel: 'नम्रपणे मागताना', pictureId: 'pic-story-sharing', audioText: 'कृपया! काही हवे असल्यास कृपया म्हणा.', audioLang: 'mr-IN' },
      { label: 'शुभ सकाळ / शुभ रात्री', subLabel: 'सकाळी व रात्रीचे अभिवादन', pictureId: 'pic-alpha-s', audioText: 'शुभ सकाळ आणि शुभ रात्री!', audioLang: 'mr-IN' },
    ],
    guide: {
      introduction: 'लहानपणापासूनच नम्र भाषा आणि मराठीतील गोड शिष्टाचार शब्द बोलण्याची सवय मुलांमध्ये चांगले संस्कार रुजवते.',
      learningObjectives: [
        'नमस्ते, शुभ सकाळ, धन्यवाद, कृपया आणि माफ करा हे शब्द योग्य वेळी वापरणे.',
        'दोन-तीन शब्दांची सोपी मराठी वाक्ये बोलणे.',
      ],
      teachingExplanation: 'वर्गात किंवा घरात छोट्या नाटुकलीतून सराव घ्या — मित्राला पेन्सिल देताना "कृपया" आणि घेतल्यावर "धन्यवाद" म्हणा. रोज सकाळी सर्वांना "शुभ सकाळ" म्हणण्याची सवय लावा.',
      keyConcepts: ['नम्र अभिवादन', 'मराठीतील जादूचे गोड शब्द', 'आत्मविश्वासाने संभाषण'],
      everydayExamples: ['शाळेत शिक्षकांना "नमस्ते बाई / सर" म्हणणे', 'पाणी दिल्यावर आईला "धन्यवाद" म्हणणे'],
      teacherGuidedActivities: [
        'गोड शब्दांचा खेळ: चेंडू पास करताना प्रत्येक मूल एक गोड मराठी शब्द म्हणेल.',
        'सकाळचे स्वागत: वर्गात येताना प्रत्येक मूल "शुभ सकाळ" म्हणून बसेल.',
      ],
      independentExercises: [
        'आज घरात तीन वेळा "धन्यवाद" आणि "कृपया" वापरा.',
        'झोपण्यापूर्वी आई-बाबांना "शुभ रात्री" म्हणा.',
      ],
      worksheet: {
        title: 'मराठी गोड शब्द सराव',
        instructions: 'प्रसंगाप्रमाणे कोणता गोड शब्द म्हणाल ते सांगा.',
        items: [
          '१. सकाळी उठल्यावर काय म्हणाल? (शुभ सकाळ)',
          '२. आजीने खाऊ दिल्यावर काय म्हणाल? (धन्यवाद)',
          '३. मोठ्यांना भेटल्यावर हात जोडून काय म्हणाल? (नमस्ते)',
        ],
      },
      revisionPoints: ['नमस्ते, शुभ सकाळ, कृपया, धन्यवाद आणि माफ करा हे आपले गोड शब्द आहेत.'],
      assessmentChecks: [
        { question: 'कोणी आपल्याला मदत केली तर आपण मराठीत काय म्हणतो?', answer: 'धन्यवाद.' },
        { question: 'मोठ्यांना भेटल्यावर आपण हात जोडून काय म्हणतो?', answer: 'नमस्ते.' },
      ],
    },
  },
  {
    id: 'les-nur-mar-fy-9',
    subject: 'marathi',
    orderIndex: 9,
    term: 'Term 3',
    monthUnit: 'मार्च • वार्षिक मराठी उजळणी',
    title: 'मराठी स्वर, वाहने व चित्रवाचन उजळणी',
    subtitle: 'अ–अः स्वर, वाहनांची नावे आणि १–१० अंकांची मजेदार वार्षिक उजळणी',
    objective: 'नर्सरीतील सर्व स्वर, रंग, प्राणी, वाहने व १–१० मराठी अंकांची उजळणी पूर्ण करणे',
    heroPictureId: 'pic-veh-bus',
    heroEmoji: '🚌',
    audioNarration: 'शाब्बास मुलांनो! चला आता अ ते अः स्वर, बस, गाडी, होडी ही वाहने आणि एक ते दहा मराठी अंक पुन्हा म्हणून पाहूया!',
    audioLang: 'mr-IN',
    cards: [
      { label: 'बस आणि गाडी', subLabel: 'रस्त्यावरील वाहने', pictureId: 'pic-veh-bus', audioText: 'बस आणि गाडी रस्त्यावर धावतात.', audioLang: 'mr-IN' },
      { label: 'विमान (Aeroplane)', subLabel: 'आकाशात उडणारे', pictureId: 'pic-veh-plane', audioText: 'विमान उंच आकाशात उडते.', audioLang: 'mr-IN' },
      { label: 'होडी (Boat)', subLabel: 'पाण्यावर तरंगणारी', pictureId: 'pic-veh-boat', audioText: 'होडी पाण्यावर तरंगते.', audioLang: 'mr-IN' },
      { label: 'सायकल (Bicycle)', subLabel: 'दोन चाकांची सायकल', pictureId: 'pic-veh-bicycle', audioText: 'सायकल ट्रिंग-ट्रिंग वाजते.', audioLang: 'mr-IN' },
    ],
    guide: {
      introduction: 'तिसऱ्या सत्राच्या शेवटी नर्सरीतील संपूर्ण मराठी अभ्यासक्रमाची (स्वर, फळे, फुले, भाज्या, प्राणी, वाहने व अंक १–१०) आनंददायी उजळणी करून ज्युनियर केजीसाठी पाया पक्का केला जातो.',
      learningObjectives: [
        'बस, गाडी, आगगाडी, विमान, होडी ही वाहने ओळखणे.',
        'अ ते अः स्वर व १ ते १० मराठी अंक अचूक सांगणे.',
      ],
      teachingExplanation: 'वाहनांचे आवाज काढत सराव घ्या — आगगाडी "झुक-झुक", सायकल "ट्रिंग-ट्रिंग", विमान "भुर्रर्र"! त्यानंतर स्वर व १–१० अंकांच्या कार्ड्सची जलद उजळणी घ्या.',
      keyConcepts: ['वाहनांची मराठी नावे', 'संपूर्ण नर्सरी मराठी उजळणी', 'एलकेजी व्यंजन पूर्वतयारी'],
      everydayExamples: ['रस्त्यावर लाल एस.टी. बस आणि पिवळी स्कूल बस पाहणे', 'कागदाची होडी पाण्यात सोडणे'],
      teacherGuidedActivities: [
        'चित्र ओळखा स्पर्धा: फळे, प्राणी व वाहनांचे कार्ड दाखवून नाव विचारणे.',
        'अंक टाळी खेळ: १ ते १० मराठीत मोजत टाळ्या वाजवणे.',
      ],
      independentExercises: [
        'अ ते अः सर्व मराठी स्वर मोठ्याने म्हणा.',
        'तुम्हाला आवडणाऱ्या २ वाहनांची नावे मराठीत सांगा.',
      ],
      worksheet: {
        title: 'नर्सरी वार्षिक मराठी उजळणी पत्रिका',
        instructions: 'प्रत्येक प्रश्नाचे अचूक उत्तर सांगा व चित्र ओळखा.',
        items: [
          '१. पाण्यावर कोणते वाहन चालते? (होडी)',
          '२. आकाशात कोणते वाहन उडते? (विमान)',
          '३. १ ते १० मराठी अंक क्रमाने म्हणा.',
        ],
      },
      revisionPoints: ['अ ते अः स्वर, १ ते १० अंक आणि आजूबाजूच्या जगाची मराठी नावे आता आपल्याला येतात!'],
      assessmentChecks: [
        { question: 'आकाशात उडणाऱ्या वाहनाला मराठीत काय म्हणतात?', answer: 'विमान.' },
        { question: 'पाण्यावर तरंगणारे वाहन कोणते?', answer: 'होडी.' },
      ],
    },
  },

  // ==========================================================================
  // 5. NURSERY HINDI (+5 new chapters -> 9 full-year chapters)
  // ==========================================================================
  {
    id: 'les-nur-hin-fy-5',
    subject: 'hindi',
    orderIndex: 5,
    term: 'Term 1',
    monthUnit: 'अगस्त • हिंदी स्वर भाग २',
    title: 'हिंदी स्वर: ए, ऐ, ओ, औ और चित्र पहचान',
    subtitle: 'ए से एड़ी, ऐ से ऐनक, ओ से ओखली, औ से औरत/औषधि — मधुर स्वर उच्चारण',
    objective: 'ए, ऐ, ओ और औ स्वरों की पहचान करना और चित्रों से जोड़ना',
    heroPictureId: 'pic-helper-doctor',
    heroEmoji: '🦚',
    audioNarration: 'प्यारे बच्चों, आइए ए, ऐ, ओ और औ इन सुंदर हिंदी स्वरों को चित्रों के साथ बोलना सीखें!',
    audioLang: 'hi-IN',
    cards: [
      { label: 'ए — एक / एड़ी', subLabel: 'ए स्वर की ध्वनि', pictureId: 'pic-body-feet', audioText: 'ए से एड़ी, ए से एक', audioLang: 'hi-IN' },
      { label: 'ऐ — ऐनक', subLabel: 'दादाजी की ऐनक', pictureId: 'pic-body-eyes', audioText: 'ऐ से ऐनक, ऐ से ऐरावत', audioLang: 'hi-IN' },
      { label: 'ओ — ओस / ओखली', subLabel: 'पत्ते पर ओस की बूँद', pictureId: 'pic-flower-leaf', audioText: 'ओ से ओस, ओ से ओखली', audioLang: 'hi-IN' },
      { label: 'औ — औषधि', subLabel: 'सेहत की औषधि', pictureId: 'pic-helper-doctor', audioText: 'औ से औषधि, औ से औरत', audioLang: 'hi-IN' },
    ],
    guide: {
      introduction: 'अ से ऊ सीखने के बाद ए, ऐ, ओ और औ स्वर नर्सरी हिंदी वर्णमाला का अगला सहज चरण हैं।',
      learningObjectives: [
        'ए, ऐ, ओ और औ स्वरों को स्पष्ट रूप से बोलना और पहचानना।',
        'स्वर को उसके चित्र शब्द से जोड़ना।',
      ],
      teachingExplanation: 'ए (एक उँगली दिखाएँ), ऐ (आँखों पर चश्मे जैसा गोला बनाएँ — ऐनक), ओ (मुँह गोल करके बोलें), और औ (दवा/औषधि) — अभिनय के साथ दोहराने पर बच्चे तुरंत स्वर पहचान लेते हैं।',
      keyConcepts: ['हिंदी स्वर (अ से औ)', 'अभिनय द्वारा स्वर स्मरण', 'स्पष्ट देवनागरी उच्चारण'],
      everydayExamples: ['दादाजी की ऐनक (ऐ)', 'सुबह पत्तों पर चमकती ओस की बूँद (ओ)'],
      teacherGuidedActivities: [
        'स्वर अभिनय खेल: शिक्षक स्वर बोलेंगे और बच्चे उसका इशारा करेंगे।',
        'रेत या स्लेट पर उँगली से ए और ओ बनाना।',
      ],
      independentExercises: [
        'अ से अः तक सभी स्वर लय में बोलिए।',
        'ऊपर दिए चारों चित्रों पर टैप कर ध्वनि सुनें।',
      ],
      worksheet: {
        title: 'हिंदी स्वर अभ्यास (ए, ऐ, ओ, औ)',
        instructions: 'स्वर को पहचानिए और सही चित्र से मिलाइए।',
        items: [
          '१. ए अक्षर पर गोला बनाइए: अ, ए, उ, ए।',
          '२. औषधि किस स्वर से शुरू होती है? (औ)',
          '३. एक उँगली दिखाकर "ए से एक" बोलिए।',
        ],
      },
      revisionPoints: ['अ, आ, इ, ई, उ, ऊ, ए, ऐ, ओ, औ, अं, अः हिंदी के स्वर हैं।'],
      assessmentChecks: [
        { question: '"ऐनक" शब्द किस स्वर से शुरू होता है?', answer: 'ऐ।' },
        { question: '"औषधि" किस स्वर से शुरू होती है?', answer: 'औ।' },
      ],
    },
  },
  {
    id: 'les-nur-hin-fy-6',
    subject: 'hindi',
    orderIndex: 6,
    term: 'Term 2',
    monthUnit: 'अक्तूबर • सब्ज़ियाँ और घर की वस्तुएँ',
    title: 'सब्ज़ियाँ और घर की प्यारी वस्तुएँ',
    subtitle: 'आलू, टमाटर, गाजर, मटर और कप, कुर्सी, घड़ी के सरल हिंदी नाम',
    objective: 'रोज़मर्रा की सब्ज़ियों और घर की वस्तुओं के हिंदी नाम बोलना',
    heroPictureId: 'pic-veg-tomato',
    heroEmoji: '🍅',
    audioNarration: 'आओ ताज़ी सब्ज़ियों और अपने घर की चीज़ों के हिंदी नाम सीखें — लाल टमाटर, गोल आलू, मीठी गाजर और टिक-टिक घड़ी!',
    audioLang: 'hi-IN',
    cards: [
      { label: 'टमाटर (Tomato)', subLabel: 'लाल रसीला टमाटर', pictureId: 'pic-veg-tomato', audioText: 'टमाटर! लाल लाल टमाटर सेहत के लिए अच्छा है।', audioLang: 'hi-IN' },
      { label: 'आलू (Potato)', subLabel: 'गोल भूरा आलू', pictureId: 'pic-veg-potato', audioText: 'आलू! आलू सब सब्ज़ियों का राजा है।', audioLang: 'hi-IN' },
      { label: 'गाजर और मटर', subLabel: 'ताज़ी हरी मटर व गाजर', pictureId: 'pic-veg-peas', audioText: 'गाजर और हरे-हरे मटर के दाने!', audioLang: 'hi-IN' },
      { label: 'कुर्सी (Chair)', subLabel: 'बैठने की कुर्सी', pictureId: 'pic-house-chair', audioText: 'कुर्सी! हम कुर्सी पर सीधे बैठते हैं।', audioLang: 'hi-IN' },
      { label: 'घड़ी (Clock)', subLabel: 'टिक-टिक घड़ी', pictureId: 'pic-house-clock', audioText: 'घड़ी! घड़ी हमें सही समय बताती है।', audioLang: 'hi-IN' },
      { label: 'चम्मच व प्याला', subLabel: 'भोजन और दूध के लिए', pictureId: 'pic-house-spoon', audioText: 'चम्मच और प्याला! हम साफ चम्मच से खाना खाते हैं।', audioLang: 'hi-IN' },
    ],
    guide: {
      introduction: 'रसोई और घर की जानी-पहचानी वस्तुओं के हिंदी नाम सीखने से बच्चों की मौखिक हिंदी सहज और समृद्ध होती है।',
      learningObjectives: [
        'टमाटर, आलू, गाजर, मटर, प्याज़ को चित्र देखकर पहचानना।',
        'कुर्सी, घड़ी, चम्मच, प्याला, बिस्तर के हिंदी नाम बोलना।',
      ],
      teachingExplanation: 'असली सब्ज़ियाँ या चित्र कार्ड दिखाकर उनका रंग पूछें — "टमाटर किस रंग का है? लाल!" बच्चों से छोटे वाक्य बुलवाएँ: "यह लाल टमाटर है।"',
      keyConcepts: ['सब्ज़ियों के हिंदी नाम', 'घरेलू वस्तुओं की पहचान', 'सरल हिंदी वाक्य अभ्यास'],
      everydayExamples: ['सब्ज़ी की टोकरी में आलू और टमाटर गिनना', 'सुबह घड़ी देखकर तैयार होना'],
      teacherGuidedActivities: [
        'सब्ज़ी मंडी खेल: बच्चे सब्ज़ी का नाम और रंग बताकर कार्ड चुनेंगे।',
        'रंग-वस्तु जोड़ी: लाल टमाटर, हरा मटर, नारंगी गाजर मिलाएँ।',
      ],
      independentExercises: [
        'अपने घर में रखी ३ वस्तुओं के हिंदी नाम बताइए।',
        'आपकी पसंदीदा सब्ज़ी का नाम हिंदी में बोलिए।',
      ],
      worksheet: {
        title: 'सब्ज़ियाँ और घर की वस्तुएँ कार्यपत्रक',
        instructions: 'चित्र देखिए और सही हिंदी शब्द पहचानिए।',
        items: [
          '१. हरे छोटे दाने किस सब्ज़ी में होते हैं? (मटर)',
          '२. लाल और गोल सब्ज़ी कौन सी है? (टमाटर)',
          '३. समय बताने वाली वस्तु कौन सी है? (घड़ी)',
        ],
      },
      revisionPoints: ['आलू, टमाटर, गाजर, मटर, प्याज़ पौष्टिक सब्ज़ियाँ हैं।'],
      assessmentChecks: [
        { question: 'हरी फली में छोटे गोल दाने किस सब्ज़ी के होते हैं?', answer: 'मटर।' },
        { question: 'हम किस पर बैठते हैं — कुर्सी या घड़ी?', answer: 'कुर्सी।' },
      ],
    },
  },
  {
    id: 'les-nur-hin-fy-7',
    subject: 'hindi',
    orderIndex: 7,
    term: 'Term 2',
    monthUnit: 'दिसंबर • मेरा शरीर और परिवार',
    title: 'शरीर के अंग और मेरा प्यारा परिवार',
    subtitle: 'आँख, कान, नाक, हाथ, पैर और मम्मी, पापा, दादा, दादी',
    objective: 'शरीर के मुख्य अंगों और परिवार के सदस्यों के हिंदी नाम बताना',
    heroPictureId: 'pic-evs-family',
    heroEmoji: '👨‍👩‍👧',
    audioNarration: 'मेरी दो आँखें देखती हैं, दो कान सुनते हैं! मेरे प्यारे परिवार में मम्मी, पापा, दादाजी और दादीजी हैं!',
    audioLang: 'hi-IN',
    cards: [
      { label: 'आँखें (Eyes)', subLabel: 'देखने के लिए', pictureId: 'pic-body-eyes', audioText: 'आँखें! हम आँखों से रंग-बिरंगी दुनिया देखते हैं।', audioLang: 'hi-IN' },
      { label: 'कान (Ears)', subLabel: 'सुनने के लिए', pictureId: 'pic-body-ears', audioText: 'कान! हम कानों से मीठे गीत सुनते हैं।', audioLang: 'hi-IN' },
      { label: 'नाक (Nose)', subLabel: 'सूँघने के लिए', pictureId: 'pic-body-nose', audioText: 'नाक! हम नाक से फूल की खुशबू सूँघते हैं।', audioLang: 'hi-IN' },
      { label: 'हाथ और पैर', subLabel: 'काम व चलने के लिए', pictureId: 'pic-body-feet', audioText: 'हाथ और पैर! हाथों से ताली, पैरों से चलना।', audioLang: 'hi-IN' },
      { label: 'मेरा परिवार', subLabel: 'माता, पिता, दादा, दादी', pictureId: 'pic-evs-family', audioText: 'मेरा प्यारा परिवार! हम सब मिलकर प्यार से रहते हैं।', audioLang: 'hi-IN' },
    ],
    guide: {
      introduction: 'अपने शरीर के अंगों और परिवार के सदस्यों का परिचय बच्चों में आत्म-जागरूकता और पारिवारिक स्नेह बढ़ाता है।',
      learningObjectives: [
        'आँख, कान, नाक, हाथ और पैर की पहचान हिंदी में करना।',
        'माता-पिता, दादा-दादी और भाई-बहन के रिश्ते समझना।',
      ],
      teachingExplanation: 'गीत की तरह खेलें: "छूओ अपनी नाक, छूओ अपने कान, बजाओ दोनों हाथ से ताली!" हर बच्चे से उसके परिवार के सदस्यों के बारे में दो प्यारी बातें पूछें।',
      keyConcepts: ['शरीर के अंग और कार्य', 'परिवार के प्रति प्रेम व सम्मान', 'सरल आत्म-परिचय'],
      everydayExamples: ['खाने से पहले साबुन से हाथ धोना', 'बड़ों को सुबह नमस्ते कहना'],
      teacherGuidedActivities: [
        'अंग पहचान खेल: शिक्षक अंग का नाम बोलेंगे, बच्चे उस अंग को छुएँगे।',
        'परिवार वृत्त: हर बच्चा बताएगा कि उसे दादा-दादी के साथ क्या करना पसंद है।',
      ],
      independentExercises: [
        'अपने ५ शरीर के अंगों के नाम हिंदी में बोलिए।',
        'अपने माता-पिता को एक प्यारी मुस्कान और धन्यवाद दीजिए।',
      ],
      worksheet: {
        title: 'मेरा शरीर और परिवार अभ्यास',
        instructions: 'प्रश्न सुनकर सही अंग या सदस्य बताइए।',
        items: [
          '१. हम किताब के चित्र किससे देखते हैं? (आँखों से)',
          '२. हम फूल की खुशबू किससे लेते हैं? (नाक से)',
          '३. हम ताली किससे बजाते हैं? (हाथों से)',
        ],
      },
      revisionPoints: ['आँख से देखना, कान से सुनना, नाक से सूँघना और परिवार का सम्मान करना ज़रूरी है।'],
      assessmentChecks: [
        { question: 'हम संगीत और कविता किस अंग से सुनते हैं?', answer: 'कान।' },
        { question: 'हम दौड़ने के लिए कौन सा अंग उपयोग करते हैं?', answer: 'पैर।' },
      ],
    },
  },
  {
    id: 'les-nur-hin-fy-8',
    subject: 'hindi',
    orderIndex: 8,
    term: 'Term 3',
    monthUnit: 'फ़रवरी • शिष्टाचार और मीठे बोल',
    title: 'सरल हिंदी अभिवादन और शिष्टाचार शब्द',
    subtitle: 'नमस्ते, सुप्रभात, धन्यवाद, कृपया, क्षमा कीजिए — प्यारे हिंदी बोल',
    objective: 'दैनिक जीवन में विनम्र हिंदी अभिवादन और शिष्टाचार शब्दों का प्रयोग करना',
    heroPictureId: 'pic-habit-respect',
    heroEmoji: '🙏',
    audioNarration: 'नमस्ते बच्चों! सुबह सबको सुप्रभात बोलिए, मदद मिलने पर धन्यवाद बोलिए और हमेशा मीठी बोली बोलिए!',
    audioLang: 'hi-IN',
    cards: [
      { label: 'नमस्ते 🙏', subLabel: 'बड़ों का आदर', pictureId: 'pic-habit-respect', audioText: 'नमस्ते! बड़ों से मिलने पर दोनों हाथ जोड़कर नमस्ते कहें।', audioLang: 'hi-IN' },
      { label: 'धन्यवाद (Thank You)', subLabel: 'आभार जताना', pictureId: 'pic-habit-polite', audioText: 'धन्यवाद! जब कोई मदद करे तो मुस्कुराकर धन्यवाद कहें।', audioLang: 'hi-IN' },
      { label: 'कृपया (Please)', subLabel: 'विनम्र निवेदन', pictureId: 'pic-story-sharing', audioText: 'कृपया! कोई चीज़ माँगते समय कृपया कहें।', audioLang: 'hi-IN' },
      { label: 'सुप्रभात / शुभ रात्रि', subLabel: 'सुबह और रात का अभिवादन', pictureId: 'pic-evs-moon', audioText: 'सुप्रभात और शुभ रात्रि!', audioLang: 'hi-IN' },
    ],
    guide: {
      introduction: 'नर्सरी की उम्र में ही विनम्र अभिवादन और मीठे बोल सिखाने से बच्चे सबके प्रिय और आत्मविश्वासी बनते हैं।',
      learningObjectives: [
        'नमस्ते, सुप्रभात, धन्यवाद और कृपया का सही अवसर पर उपयोग करना।',
        'स्पष्ट और मधुर स्वर में छोटे हिंदी संवाद बोलना।',
      ],
      teachingExplanation: 'कक्षा में छोटे अभिनय से अभ्यास कराएँ — एक बच्चा दूसरे को खिलौना दे और दूसरा मुस्कुराकर "धन्यवाद!" कहे।',
      keyConcepts: ['विनम्र हिंदी अभिवादन', 'शिष्टाचार के जादुई शब्द', 'बड़ों का सम्मान'],
      everydayExamples: ['स्कूल पहुँचकर अध्यापिका को "सुप्रभात" कहना', 'भोजन देने पर माँ को "धन्यवाद" कहना'],
      teacherGuidedActivities: [
        'जादुई शब्द पास-द-बॉल: गेंद पकड़ने वाला बच्चा एक मीठा शब्द बोलेगा।',
        'नमस्ते स्वागत: हर सुबह मुस्कान के साथ नमस्ते अभ्यास।',
      ],
      independentExercises: [
        'आज घर में तीन बार "धन्यवाद" और "कृपया" बोलिए।',
        'रात को सोने से पहले "शुभ रात्रि" कहिए।',
      ],
      worksheet: {
        title: 'मीठे बोल कार्यपत्रक',
        instructions: 'बताइए किस समय कौन सा मीठा शब्द बोलेंगे।',
        items: [
          '१. सुबह उठकर क्या बोलेंगे? (सुप्रभात / नमस्ते)',
          '२. मित्र ने पेंसिल दी तो क्या बोलेंगे? (धन्यवाद)',
          '३. पानी माँगते समय क्या बोलेंगे? (कृपया)',
        ],
      },
      revisionPoints: ['नमस्ते, सुप्रभात, कृपया और धन्यवाद हमारे सबसे प्यारे शब्द हैं।'],
      assessmentChecks: [
        { question: 'कोई उपहार या मदद मिलने पर हम हिंदी में क्या कहते हैं?', answer: 'धन्यवाद।' },
        { question: 'बड़ों से मिलने पर हाथ जोड़कर क्या कहते हैं?', answer: 'नमस्ते।' },
      ],
    },
  },
  {
    id: 'les-nur-hin-fy-9',
    subject: 'hindi',
    orderIndex: 9,
    term: 'Term 3',
    monthUnit: 'मार्च • वार्षिक हिंदी पुनरावृत्ति',
    title: 'हिंदी स्वर, वाहन और चित्र-शब्द पुनरावृत्ति',
    subtitle: 'अ–अः स्वर, बस–रेल–नाव–हवाई जहाज़ और १–१० हिंदी गिनती का पूरा अभ्यास',
    objective: 'नर्सरी के सभी स्वर, गिनती (१–१०) और यातायात वाहनों की पुनरावृत्ति करना',
    heroPictureId: 'pic-veh-train',
    heroEmoji: '🚂',
    audioNarration: 'बहुत बढ़िया! आइए अ से अः स्वर, छुक-छुक रेलगाड़ी, नाव, हवाई जहाज़ और एक से दस हिंदी गिनती दोहराएँ!',
    audioLang: 'hi-IN',
    cards: [
      { label: 'रेलगाड़ी (Train)', subLabel: 'छुक-छुक पटरी पर', pictureId: 'pic-veh-train', audioText: 'रेलगाड़ी छुक-छुक करती हुई पटरी पर चलती है।', audioLang: 'hi-IN' },
      { label: 'बस और कार', subLabel: 'सड़क के वाहन', pictureId: 'pic-veh-car', audioText: 'बस और कार सड़क पर चलते हैं।', audioLang: 'hi-IN' },
      { label: 'हवाई जहाज़', subLabel: 'आसमान में उड़ता है', pictureId: 'pic-veh-plane', audioText: 'हवाई जहाज़ ऊँचे आसमान में उड़ता है।', audioLang: 'hi-IN' },
      { label: 'नाव (Boat)', subLabel: 'पानी में तैरती है', pictureId: 'pic-veh-boat', audioText: 'नाव नदी के पानी में तैरती है।', audioLang: 'hi-IN' },
    ],
    guide: {
      introduction: 'वार्षिक पुनरावृत्ति में नर्सरी के बच्चे सभी हिंदी स्वर, १–१० गिनती, रंग, फल-सब्ज़ी और वाहनों के नाम आत्मविश्वास से दोहराते हैं।',
      learningObjectives: [
        'रेलगाड़ी, बस, कार, नाव और हवाई जहाज़ के हिंदी नाम बताना।',
        'अ से अः स्वर और १ से १० हिंदी गिनती क्रम से बोलना।',
      ],
      teachingExplanation: 'छुक-छुक रेलगाड़ी बनाकर कक्षा में घूमते हुए १ से १० गिनती और अ से अः स्वर गाएँ। हर वाहन कहाँ चलता है (सड़क, पानी, आसमान) पूछें।',
      keyConcepts: ['वाहनों के हिंदी नाम', 'वार्षिक स्वर व गिनती अभ्यास', 'एलकेजी व्यंजन तैयारी'],
      everydayExamples: ['सड़क पर स्कूल बस देखना', 'बारिश में कागज़ की नाव तैराना'],
      teacherGuidedActivities: [
        'कहाँ चलता है खेल: नाव (पानी), हवाई जहाज़ (आसमान), कार (सड़क)।',
        'चित्र-स्वर मेला: सभी फल, फूल व पशुओं के नाम जल्दी-जल्दी बोलना।',
      ],
      independentExercises: [
        '१ से १० हिंदी गिनती ताली बजाकर गिनिए।',
        'अ से अः तक सभी स्वर सुनाइए।',
      ],
      worksheet: {
        title: 'नर्सरी वार्षिक हिंदी जाँच पत्रक',
        instructions: 'चित्र देखकर सही उत्तर बताइए।',
        items: [
          '१. पानी में कौन सा वाहन तैरता है? (नाव)',
          '२. छुक-छुक कौन चलती है? (रेलगाड़ी)',
          '३. अ से अः तक सभी स्वर बोलिए।',
        ],
      },
      revisionPoints: ['हमने अ–अः स्वर, १–१० गिनती और सभी रोज़मर्रा के हिंदी शब्द सीख लिए!'],
      assessmentChecks: [
        { question: 'आसमान में उड़ने वाले वाहन को हिंदी में क्या कहते हैं?', answer: 'हवाई जहाज़।' },
        { question: 'पानी में तैरने वाले वाहन का नाम क्या है?', answer: 'नाव।' },
      ],
    },
  },

  // ==========================================================================
  // 6. NURSERY EVS (+6 new chapters -> 9 full-year chapters)
  // ==========================================================================
  {
    id: 'les-nur-evs-fy-4',
    subject: 'environmental-studies',
    orderIndex: 4,
    term: 'Term 1',
    monthUnit: 'July • My Senses & Clean Body',
    title: 'My Five Senses & Keeping Clean',
    subtitle: 'See with eyes, hear with ears, smell with nose, taste yummy fruit, touch soft toys',
    objective: 'Connect Eyes, Ears, Nose, Tongue, and Hands with daily sensory experiences',
    heroPictureId: 'pic-body-eyes',
    heroEmoji: '👀',
    audioNarration: 'We have five wonderful sense friends! Eyes to see, ears to hear, nose to smell, tongue to taste, and hands to feel!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Eyes — See', subLabel: 'See rainbow & books', pictureId: 'pic-body-eyes', audioText: 'I see bright colours and picture books with my eyes', audioLang: 'en-IN' },
      { label: 'Ears — Hear', subLabel: 'Hear rhymes & birds', pictureId: 'pic-body-ears', audioText: 'I hear music and chirping birds with my ears', audioLang: 'en-IN' },
      { label: 'Nose — Smell', subLabel: 'Smell fresh flowers', pictureId: 'pic-body-nose', audioText: 'I smell sweet roses with my nose', audioLang: 'en-IN' },
      { label: 'Hands — Touch', subLabel: 'Feel soft teddy & wash clean', pictureId: 'pic-evs-clean-hands', audioText: 'I feel soft toys with my hands and wash them with soap', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Preschoolers explore the entire world through their five senses. Learning what each sense organ does builds curiosity and self-care.',
      learningObjectives: [
        'Name Eyes, Ears, Nose, Tongue, and Hands/Skin.',
        'Match each sense organ to one everyday experience.',
      ],
      teachingExplanation: 'Give children a real sensory mini-tour: look at a colourful picture (eyes), shake a rattle (ears), smell a fresh lemon or rose (nose), touch a soft teddy vs a smooth stone (hands).',
      keyConcepts: ['Five senses awareness', 'Safe sensory exploration', 'Washing hands after sensory play'],
      everydayExamples: ['Smelling warm food cooking in the kitchen', 'Listening to a lullaby at bedtime', 'Feeling cool water while washing hands'],
      teacherGuidedActivities: [
        'Sensory Mystery Box: Feel a soft teddy or smooth ball inside a box and guess.',
        'Smell & Smile: Sniff a rose petal or orange peel with eyes closed.',
      ],
      independentExercises: [
        'Point to your eyes, ears, nose, and hands and say what each one does.',
        'Wash your hands neatly before snack time.',
      ],
      worksheet: {
        title: 'My Five Senses Picture Match',
        instructions: 'Match the body part to what it helps us enjoy.',
        items: [
          '1. Eyes ↔ Rainbow / Book',
          '2. Ears ↔ Drum / Song',
          '3. Nose ↔ Rose Flower',
        ],
      },
      revisionPoints: ['Eyes see, ears hear, nose smells, tongue tastes, and hands/skin feel!'],
      assessmentChecks: [
        { question: 'Which body part helps us smell a sweet rose?', answer: 'Nose.' },
        { question: 'Which body part helps us see pictures in a book?', answer: 'Eyes.' },
      ],
    },
  },
  {
    id: 'les-nur-evs-fy-5',
    subject: 'environmental-studies',
    orderIndex: 5,
    term: 'Term 1',
    monthUnit: 'August • My Home & Rooms',
    title: 'My Sweet Home & Daily Routine',
    subtitle: 'Meet the rooms of our home: bedroom, kitchen, dining area, and bath',
    objective: 'Identify familiar rooms in a home and connect them to daily activities',
    heroPictureId: 'pic-house-bed',
    heroEmoji: '🏠',
    audioNarration: 'Home is where our family lives safely together! We sleep in the bedroom, cook in the kitchen, and bathe in the bathroom.',
    audioLang: 'en-IN',
    cards: [
      { label: 'Bedroom', subLabel: 'Cozy bed for sleep', pictureId: 'pic-house-bed', audioText: 'Bedroom! We rest and sleep peacefully on our bed at night.', audioLang: 'en-IN' },
      { label: 'Kitchen & Meals', subLabel: 'Healthy roti & milk', pictureId: 'pic-food-roti', audioText: 'Kitchen! Fresh roti, dal, and warm milk are made in the kitchen.', audioLang: 'en-IN' },
      { label: 'Bath & Cleanliness', subLabel: 'Soap, water & towel', pictureId: 'pic-habit-bath', audioText: 'Bathroom! We brush our teeth and take a fresh bath every morning.', audioLang: 'en-IN' },
      { label: 'Tidy Living Room', subLabel: 'Keep toys in place', pictureId: 'pic-habit-tidy', audioText: 'Living room! We sit with family and keep our toys neat.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'A child’s home is their first environment. Naming rooms and linking them with daily routines helps Nursery learners organize their day and care for their belongings.',
      learningObjectives: [
        'Name bedroom, kitchen, bathroom, and living room.',
        'Tell what we do in each room and how to keep it neat.',
      ],
      teachingExplanation: 'Take a cheerful "Home Tour" with picture cards or walk through rooms at home asking: "Where do we sleep? Where do we cook food? Where do we put our toys away?"',
      keyConcepts: ['Rooms of a house', 'Morning-to-night daily routine', 'Keeping our home tidy'],
      everydayExamples: ['Brushing teeth in the bathroom each morning', 'Putting toys back into the basket after playtime'],
      teacherGuidedActivities: [
        'Room Sorting: Match Pillow → Bedroom, Spoon → Kitchen, Toothbrush → Bathroom.',
        'My Morning Routine Act: Wake up → Brush → Bath → Eat breakfast → Go to school!',
      ],
      independentExercises: [
        'Walk to two rooms in your home and name them aloud.',
        'Put your toys back neatly after playing today.',
      ],
      worksheet: {
        title: 'My Home Rooms Match',
        instructions: 'Match each object to the right room of the house.',
        items: [
          '1. Bed → Bedroom',
          '2. Cooking Pot → Kitchen',
          '3. Toothbrush & Soap → Bathroom',
        ],
      },
      revisionPoints: ['Every room in our home has a special job, and keeping it clean makes everyone happy.'],
      assessmentChecks: [
        { question: 'In which room of the house is food cooked?', answer: 'Kitchen.' },
        { question: 'Where do we sleep at night?', answer: 'Bedroom (on our bed).' },
      ],
    },
  },
  {
    id: 'les-nur-evs-fy-6',
    subject: 'environmental-studies',
    orderIndex: 6,
    term: 'Term 2',
    monthUnit: 'October • My School & Friends',
    title: 'My School, Classroom & Happy Friends',
    subtitle: 'Explore our classroom board, teacher, books, crayons, and sharing with friends',
    objective: 'Feel confident about school spaces, classroom objects, and kind friendship',
    heroPictureId: 'pic-evs-school',
    heroEmoji: '🏫',
    audioNarration: 'Welcome to school! We greet our teacher, learn with books and crayons, share with friends, and keep our classroom tidy!',
    audioLang: 'en-IN',
    cards: [
      { label: 'My School', subLabel: 'A happy place to learn', pictureId: 'pic-evs-school', audioText: 'School! I love going to school to learn and play.', audioLang: 'en-IN' },
      { label: 'My Teacher', subLabel: 'Guides us with love', pictureId: 'pic-helper-teacher', audioText: 'Teacher! My teacher teaches me rhymes, stories, and numbers.', audioLang: 'en-IN' },
      { label: 'Classroom Board', subLabel: 'Letters & drawings', pictureId: 'pic-class-board', audioText: 'Board! Our teacher draws pictures on the classroom board.', audioLang: 'en-IN' },
      { label: 'Sharing with Friends', subLabel: 'Care and take turns', pictureId: 'pic-story-sharing', audioText: 'Sharing! Good friends share crayons and take turns on the slide.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'School is a Nursery child’s very first community outside home. Positive familiarity with teachers, classmates, and classroom items builds emotional security and joy.',
      learningObjectives: [
        'Name school places (classroom, playground) and people (teacher, friends).',
        'Identify classroom tools (board, book, bag, crayons) and practice sharing.',
      ],
      teachingExplanation: 'Talk warmly about what happens at school: singing rhymes, colouring with crayons, listening to picture stories, eating healthy tiffin, and using the dustbin.',
      keyConcepts: ['School community belonging', 'Classroom objects & care', 'Sharing & taking turns'],
      everydayExamples: ['Greeting "Good Morning Teacher!"', 'Putting pencil shavings into the classroom dustbin'],
      teacherGuidedActivities: [
        'Friend Compliment Circle: Say one kind thing about a classmate.',
        'Tidy Classroom Race: Put books and crayons neatly into boxes.',
      ],
      independentExercises: [
        'Pack your school bag with a book and crayon box neatly.',
        'Name your favourite activity at school.',
      ],
      worksheet: {
        title: 'My School & Classroom Sheet',
        instructions: 'Circle the items you find in your classroom.',
        items: [
          '1. Circle: Board, Crayons, Book (not Bed).',
          '2. Who teaches us rhymes and stories at school? (Teacher)',
          '3. Where do we throw paper scraps? (Dustbin)',
        ],
      },
      revisionPoints: ['At school we learn with our teacher, share with friends, and keep our classroom clean.'],
      assessmentChecks: [
        { question: 'Who teaches us rhymes and letters at school?', answer: 'Our Teacher.' },
        { question: 'Where should we throw waste paper in class?', answer: 'In the dustbin.' },
      ],
    },
  },
  {
    id: 'les-nur-evs-fy-7',
    subject: 'environmental-studies',
    orderIndex: 7,
    term: 'Term 2',
    monthUnit: 'December • Seasons & Clothes',
    title: 'Clothes We Wear & Three Seasons',
    subtitle: 'Cool cotton in Summer, umbrellas in Rainy season, warm clothes in Winter!',
    objective: 'Match Summer, Rainy, and Winter weather with appropriate clothes and habits',
    heroPictureId: 'pic-season-rainy',
    heroEmoji: '☔',
    audioNarration: 'Weather changes through the year! Summer is sunny and warm, Rainy season brings umbrellas, and Winter feels chilly and cozy!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Summer Season', subLabel: 'Bright sun & cotton shirt', pictureId: 'pic-season-summer', audioText: 'Summer! In summer the sun is hot, so we wear light cotton clothes and drink plenty of water.', audioLang: 'en-IN' },
      { label: 'Rainy Season', subLabel: 'Clouds, rain & umbrella', pictureId: 'pic-season-rainy', audioText: 'Rainy season! When raindrops fall, we open our colourful umbrella.', audioLang: 'en-IN' },
      { label: 'Winter Season', subLabel: 'Cool air & warm woollens', pictureId: 'pic-season-winter', audioText: 'Winter! In winter we feel cold, so we wear warm sweaters and caps.', audioLang: 'en-IN' },
      { label: 'Everyday Clothes', subLabel: 'Clean shirt & frock', pictureId: 'pic-cloth-shirt', audioText: 'We wear clean, neat shirts and frocks every day.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Maharashtra has three very distinct seasons — Summer (Unhala), Rainy Monsoon (Pavsala), and Winter (Hiwala). Nursery learners relate directly to what they wear and feel in each season.',
      learningObjectives: [
        'Identify Summer, Rainy, and Winter weather pictures.',
        'Choose the right clothing or accessory (umbrella, cotton shirt, warm coat) for each season.',
      ],
      teachingExplanation: 'Look outside the window together and ask: "Is today sunny, rainy, or cool?" Connect real experiences: juicy mangoes and fans in Summer, puddles and umbrellas in Monsoon, warm sweaters in Winter.',
      keyConcepts: ['Three main Indian seasons', 'Seasonal clothing choices', 'Staying comfortable & healthy in all weather'],
      everydayExamples: ['Carrying an umbrella during monsoon rains', 'Drinking cool water in summer', 'Wearing a sweater on chilly winter mornings'],
      teacherGuidedActivities: [
        'Dress for the Weather Game: Call out "Rainy!" — children pretend to open umbrellas!',
        'Season Sorting Mat: Match Umbrella → Rainy, Sun → Summer, Sweater → Winter.',
      ],
      independentExercises: [
        'Look outside today and say what season or weather it feels like.',
        'Name one thing we use when it rains.',
      ],
      worksheet: {
        title: 'Seasons & Clothes Match',
        instructions: 'Match each season to what we use.',
        items: [
          '1. Rainy Season ↔ Umbrella',
          '2. Summer Season ↔ Light Cotton Shirt & Water',
          '3. Winter Season ↔ Warm Sweater',
        ],
      },
      revisionPoints: ['Summer = hot sun, Rainy = clouds & umbrella, Winter = cool air & warm clothes.'],
      assessmentChecks: [
        { question: 'What do we carry to stay dry in the rainy season?', answer: 'An umbrella (or raincoat).' },
        { question: 'In which season do we wear warm sweaters?', answer: 'Winter.' },
      ],
    },
  },
  {
    id: 'les-nur-evs-fy-8',
    subject: 'environmental-studies',
    orderIndex: 8,
    term: 'Term 3',
    monthUnit: 'January • Vehicles Around Us',
    title: 'Vehicles on Road, Water & Sky',
    subtitle: 'Cars and buses roll on roads, boats float on water, aeroplanes fly in the sky!',
    objective: 'Identify common vehicles and group them by where they travel (land, water, air)',
    heroPictureId: 'pic-veh-car',
    heroEmoji: '🚗',
    audioNarration: 'Vroom, chug, whoosh! Cars, buses, bicycles, and trains travel on land, boats sail on water, and aeroplanes fly high in the sky!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Car & Bus', subLabel: 'Travel on roads', pictureId: 'pic-veh-bus', audioText: 'Bus and Car roll smoothly on wheels on the road.', audioLang: 'en-IN' },
      { label: 'Train', subLabel: 'Chug-chug on tracks', pictureId: 'pic-veh-train', audioText: 'Train runs on long railway tracks.', audioLang: 'en-IN' },
      { label: 'Boat', subLabel: 'Floats on water', pictureId: 'pic-veh-boat', audioText: 'Boat floats and sails gently on rivers and lakes.', audioLang: 'en-IN' },
      { label: 'Aeroplane', subLabel: 'Flies high in the sky', pictureId: 'pic-veh-plane', audioText: 'Aeroplane flies high above the clouds in the sky.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Children are naturally fascinated by moving vehicles. Categorizing them into Road, Water, and Sky builds early EVS classification skills.',
      learningObjectives: [
        'Name car, bus, bicycle, train, boat, and aeroplane.',
        'Tell whether each vehicle moves on land, water, or in the sky.',
      ],
      teachingExplanation: 'Use three coloured strips on the floor — brown/grey for Road, blue for Water, light sky-blue for Sky — and place toy vehicles or picture cards on the right strip!',
      keyConcepts: ['Land, Water, and Air vehicles', 'Wheels vs wings vs floating hulls', 'Safe passenger habits (sit nicely, hold hands)'],
      everydayExamples: ['Spotting a yellow school bus or bicycle on the street', 'Seeing an aeroplane streak across the sky'],
      teacherGuidedActivities: [
        'Vehicle Movement Parade: Pretend to drive a bus, row a boat, and spread wings like an aeroplane.',
        'Sound Quiz: "Chug-chug!" (Train), "Tring-tring!" (Bicycle), "Beep-beep!" (Car).',
      ],
      independentExercises: [
        'Name two vehicles that move on the road.',
        'Tell which vehicle flies in the sky.',
      ],
      worksheet: {
        title: 'Where Do Vehicles Go?',
        instructions: 'Match each vehicle to Road, Water, or Sky.',
        items: [
          '1. Bus → Road',
          '2. Boat → Water',
          '3. Aeroplane → Sky',
        ],
      },
      revisionPoints: ['Car, Bus, Bicycle, Train = Land; Boat = Water; Aeroplane = Sky.'],
      assessmentChecks: [
        { question: 'Which vehicle floats on water?', answer: 'Boat.' },
        { question: 'Which vehicle flies high in the sky?', answer: 'Aeroplane.' },
      ],
    },
  },
  {
    id: 'les-nur-evs-fy-9',
    subject: 'environmental-studies',
    orderIndex: 9,
    term: 'Term 3',
    monthUnit: 'March • Helpers & Loving Nature',
    title: 'Kind Helpers & Caring for Nature',
    subtitle: 'Thank our doctor, teacher, farmer, and keep water, trees, and animals safe!',
    objective: 'Recognize key community helpers and practice simple eco-friendly care habits',
    heroPictureId: 'pic-helper-farmer',
    heroEmoji: '🌱',
    audioNarration: 'So many kind people help us every day — teachers, doctors, and farmers! Let us also care for plants, save water, and love animals!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Doctor', subLabel: 'Helps us feel healthy', pictureId: 'pic-helper-doctor', audioText: 'Doctor! The doctor checks us gently when we are unwell.', audioLang: 'en-IN' },
      { label: 'Farmer', subLabel: 'Grows fruits & grains', pictureId: 'pic-helper-farmer', audioText: 'Farmer! The farmer grows yummy fruits, vegetables, and grains.', audioLang: 'en-IN' },
      { label: 'Water & Plants', subLabel: 'Save every drop', pictureId: 'pic-habit-plant-care', audioText: 'We water little plants and never waste clean drinking water.', audioLang: 'en-IN' },
      { label: 'Be Kind to Animals', subLabel: 'Gentle hands for pets & birds', pictureId: 'pic-habit-animal-care', audioText: 'We give water to birds and treat all animals gently.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Closing the Nursery EVS year with gratitude for community helpers and kindness toward nature nurtures empathy and responsible citizenship from age 3.',
      learningObjectives: [
        'Identify Doctor, Teacher, Police Officer, and Farmer.',
        'Practice two simple nature-care habits: watering plants and closing taps.',
      ],
      teachingExplanation: 'Tell children a short thank-you story: "Who grew the sweet mango on our plate? The farmer! Who keeps our garden green? Sunlight, water, and our caring hands!"',
      keyConcepts: ['Community helpers gratitude', 'Water conservation', 'Kindness to plants and birds'],
      everydayExamples: ['Keeping a small water bowl for sparrows in summer', 'Turning off the tap while soaping hands'],
      teacherGuidedActivities: [
        'Plant a Seed Cup: Sprout moong beans in wet cotton and watch roots grow!',
        'Thank You Helpers Roleplay: Pretend to be a kind doctor or farmer.',
      ],
      independentExercises: [
        'Help water one potted plant at home with a parent.',
        'Check that the tap is tightly closed after washing your hands.',
      ],
      worksheet: {
        title: 'Helpers & Nature Friends Sheet',
        instructions: 'Say who helps us and circle the good nature habit.',
        items: [
          '1. Who grows grains, fruits, and vegetables? (Farmer)',
          '2. Who helps us get better when we have a fever? (Doctor)',
          '3. Good habit: Water a plant or pluck all leaves? (Water a plant)',
        ],
      },
      revisionPoints: ['We thank our helpers and take loving care of water, plants, and animals.'],
      assessmentChecks: [
        { question: 'Who grows healthy fruits and vegetables for us?', answer: 'Farmer.' },
        { question: 'Should we leave the water tap running while brushing?', answer: 'No, we should turn off the tap to save water.' },
      ],
    },
  },

  // ==========================================================================
  // 7. NURSERY GENERAL KNOWLEDGE (+5 new chapters -> 8 full-year chapters)
  // ==========================================================================
  {
    id: 'les-nur-gk-fy-4',
    subject: 'general-knowledge',
    orderIndex: 4,
    term: 'Term 1',
    monthUnit: 'August • Healthy Food Bowl',
    title: 'Fruits, Vegetables & Healthy Meals',
    subtitle: 'Know sweet fruits, crunchy veggies, warm roti, and milk that make us strong',
    objective: 'Identify common Indian fruits, vegetables, and everyday nutritious foods',
    heroPictureId: 'pic-fruit-watermelon',
    heroEmoji: '🍉',
    audioNarration: 'Healthy food helps us grow tall and strong! Mango, watermelon, banana, carrot, peas, roti, and milk give us energy!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Watermelon & Mango', subLabel: 'Juicy sweet fruits', pictureId: 'pic-fruit-watermelon', audioText: 'Watermelon is green outside and juicy red inside!', audioLang: 'en-IN' },
      { label: 'Pomegranate & Banana', subLabel: 'Energy fruits', pictureId: 'pic-fruit-pomegranate', audioText: 'Pomegranate has shiny red ruby seeds!', audioLang: 'en-IN' },
      { label: 'Carrot, Peas & Onion', subLabel: 'Crunchy vegetables', pictureId: 'pic-veg-carrot', audioText: 'Carrots and green peas keep our eyes and body strong!', audioLang: 'en-IN' },
      { label: 'Roti & Milk', subLabel: 'Wholesome daily meal', pictureId: 'pic-food-roti', audioText: 'Soft warm roti and a glass of milk make a healthy meal!', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'General Knowledge in Nursery starts with the child’s daily plate — naming familiar fruits, vegetables, and wholesome home meals.',
      learningObjectives: [
        'Distinguish fruits from vegetables.',
        'Name at least 4 fruits and 4 vegetables accurately.',
      ],
      teachingExplanation: 'Show real fruits and veggies from the kitchen. Talk about colours and tastes — sweet banana, juicy watermelon, crunchy carrot — and remind children to wash fruits before eating.',
      keyConcepts: ['Fruits vs Vegetables', 'Healthy Indian home meals', 'Washing produce before eating'],
      everydayExamples: ['Eating a banana or apple in school tiffin', 'Drinking milk for strong bones and teeth'],
      teacherGuidedActivities: [
        'Fruit or Veggie Jump: Jump left for Fruit, jump right for Vegetable!',
        'Rainbow Plate Drawing: Name one red, one yellow, and one green healthy food.',
      ],
      independentExercises: [
        'Name 3 fruits and 2 vegetables you ate this week.',
      ],
      worksheet: {
        title: 'Healthy Food GK Check',
        instructions: 'Identify each food and say Fruit or Vegetable.',
        items: [
          '1. Watermelon → Fruit',
          '2. Carrot → Vegetable',
          '3. Milk → Healthy Drink',
        ],
      },
      revisionPoints: ['Fresh fruits, vegetables, roti, and milk help us grow strong and stay happy.'],
      assessmentChecks: [
        { question: 'Which fruit is green outside and red inside?', answer: 'Watermelon.' },
        { question: 'Name one crunchy orange vegetable.', answer: 'Carrot.' },
      ],
    },
  },
  {
    id: 'les-nur-gk-fy-5',
    subject: 'general-knowledge',
    orderIndex: 5,
    term: 'Term 2',
    monthUnit: 'October • Animals & Birds World',
    title: 'Domestic Animals, Wild Animals & Birds',
    subtitle: 'Meet gentle cows and hens on farms, mighty lions in forests, and colourful peacocks!',
    objective: 'Recognize common farm animals, forest animals, and birds with their sounds',
    heroPictureId: 'pic-bird-peacock',
    heroEmoji: '🦚',
    audioNarration: 'Cows and sheep live near homes and farms, lions and elephants live in the forest, and peacocks and ducks are wonderful birds!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Cow & Sheep', subLabel: 'Gentle farm friends', pictureId: 'pic-anim-cow', audioText: 'Cow gives us milk and says Moo! Sheep gives us soft wool.', audioLang: 'en-IN' },
      { label: 'Lion & Elephant', subLabel: 'Wild forest animals', pictureId: 'pic-alpha-l', audioText: 'Lion is the king of the jungle and Elephant has a long trunk!', audioLang: 'en-IN' },
      { label: 'Peacock & Parrot', subLabel: 'Colourful Indian birds', pictureId: 'pic-bird-peacock', audioText: 'Peacock dances in the rain! Parrot has bright green feathers.', audioLang: 'en-IN' },
      { label: 'Butterfly & Frog', subLabel: 'Garden & pond friends', pictureId: 'pic-insect-butterfly', audioText: 'Butterfly flutters on flowers and Frog hops near ponds!', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Sorting living creatures into gentle farm/pet friends, wild forest animals, and flying birds sparks wonder and builds structured GK knowledge.',
      learningObjectives: [
        'Name 3 farm/pet animals, 3 wild animals, and 3 birds.',
        'Match animals with one fun trait (elephant trunk, peacock feathers, cow milk).',
      ],
      teachingExplanation: 'Ask fun clues: "Who has a long trunk? Elephant! Who dances with colourful feathers when it rains? Peacock! Who gives us milk? Cow!"',
      keyConcepts: ['Domestic/farm vs wild animals', 'Birds have wings and feathers', 'Animal sounds and traits'],
      everydayExamples: ['Seeing pigeons and sparrows on balconies', 'Spotting butterflies in a park'],
      teacherGuidedActivities: [
        'Animal Walk Game: Hop like a rabbit, flap like a bird, stomp like an elephant!',
      ],
      independentExercises: [
        'Name one animal that gives us milk and one bird with green feathers.',
      ],
      worksheet: {
        title: 'Animals & Birds GK Match',
        instructions: 'Match the clue to the right animal or bird.',
        items: [
          '1. Gives us milk → Cow',
          '2. King of the jungle → Lion',
          '3. Dances in the rain → Peacock',
        ],
      },
      revisionPoints: ['Cow & Sheep are domestic animals; Lion & Tiger are wild animals; Peacock & Duck are birds.'],
      assessmentChecks: [
        { question: 'Which bird has a beautiful fan of colourful feathers?', answer: 'Peacock.' },
        { question: 'Which farm animal gives us milk?', answer: 'Cow.' },
      ],
    },
  },
  {
    id: 'les-nur-gk-fy-6',
    subject: 'general-knowledge',
    orderIndex: 6,
    term: 'Term 2',
    monthUnit: 'December • Sky & Days',
    title: 'Sun, Moon, Stars & Days of the Week',
    subtitle: 'Spot daytime sunshine, nighttime moon and stars, and sing the 7 days of the week!',
    objective: 'Distinguish Day vs Night sky objects and recite the 7 days of the week',
    heroPictureId: 'pic-evs-moon',
    heroEmoji: '🌙',
    audioNarration: 'The golden sun shines in the daytime! The silver moon and twinkling stars shine at night! And there are seven happy days in every week!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Daytime Sun', subLabel: 'Warm bright morning', pictureId: 'pic-alpha-s', audioText: 'The sun rises in the morning and brings bright daytime light.', audioLang: 'en-IN' },
      { label: 'Night Moon & Stars', subLabel: 'Peaceful bedtime sky', pictureId: 'pic-evs-moon', audioText: 'The moon and twinkling stars shine in the dark night sky.', audioLang: 'en-IN' },
      { label: 'Rainbow', subLabel: 'Seven colours after rain', pictureId: 'pic-weather-rainbow', audioText: 'A rainbow appears in the sky with seven bright colours!', audioLang: 'en-IN' },
      { label: '7 Days of the Week', subLabel: 'Sunday to Saturday', pictureId: 'pic-obj-calendar', audioText: 'Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday — seven days in a week!', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Observing the sky and singing the 7 days of the week gives Nursery children their first joyful sense of natural cycles and time.',
      learningObjectives: [
        'Tell what we see in the Day sky (Sun, clouds) vs Night sky (Moon, stars).',
        'Sing all 7 days of the week in order.',
      ],
      teachingExplanation: 'Start every morning by saying today’s day ("Today is Monday!") and pointing to the sun outside. Sing the 7-day song with clapping on Sunday (fun holiday!).',
      keyConcepts: ['Day vs Night sky', 'Rainbow colours in nature', '7 days make 1 week'],
      everydayExamples: ['Waking up when the sun shines', 'Seeing the moon from the balcony before dinner', 'Sunday holiday with family'],
      teacherGuidedActivities: [
        'Day & Night Freeze: Stretch like a sun on "Day!", pretend to sleep on "Night!"',
        '7-Day Clap Song: Clap once for each day from Sunday to Saturday.',
      ],
      independentExercises: [
        'Ask a parent what day of the week today is and repeat it twice.',
      ],
      worksheet: {
        title: 'Sky & Week GK Check',
        instructions: 'Point to the right picture or answer aloud.',
        items: [
          '1. What shines in the sky during the day? (Sun)',
          '2. What twinkles in the night sky? (Stars & Moon)',
          '3. How many days are in one week? (7 days)',
        ],
      },
      revisionPoints: ['Sun shines by day; Moon and stars shine at night; there are 7 days in a week.'],
      assessmentChecks: [
        { question: 'How many days are there in a week?', answer: '7 days.' },
        { question: 'When do we see the Moon and stars clearly?', answer: 'At night.' },
      ],
    },
  },
  {
    id: 'les-nur-gk-fy-7',
    subject: 'general-knowledge',
    orderIndex: 7,
    term: 'Term 3',
    monthUnit: 'February • Joyful Indian Festivals',
    title: 'Festivals of Joy & Our Flag',
    subtitle: 'Celebrate Diwali diyas, colourful Holi, and salute our proud Indian Tiranga!',
    objective: 'Recognize Diwali, Holi, and the Indian National Flag with cultural pride',
    heroPictureId: 'pic-fest-diya',
    heroEmoji: '🪔',
    audioNarration: 'India celebrates joyful festivals! We light bright diyas on Diwali, play safely with colours on Holi, and love our tricolour Tiranga flag!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Diwali — Festival of Lights', subLabel: 'Glowing clay diyas & sweets', pictureId: 'pic-fest-diya', audioText: 'Diwali is the festival of lights! We light clay diyas and share sweets.', audioLang: 'en-IN' },
      { label: 'Holi — Festival of Colours', subLabel: 'Natural joyful colours', pictureId: 'pic-fest-holi', audioText: 'Holi is the festival of colours! We wish everyone Happy Holi.', audioLang: 'en-IN' },
      { label: 'Indian Flag (Tiranga)', subLabel: 'Saffron, White, Green', pictureId: 'pic-india-flag', audioText: 'Our National Flag is the Tiranga — Saffron, White with blue chakra, and Green!', audioLang: 'en-IN' },
      { label: 'Lotus & Peacock', subLabel: 'National Flower & Bird', pictureId: 'pic-flower-lotus', audioText: 'Lotus is our national flower and Peacock is our national bird!', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Early cultural awareness helps Indian preschoolers connect classroom learning with family celebrations and love for our country.',
      learningObjectives: [
        'Recognize Diwali (lights) and Holi (colours).',
        'Name the three colours of the Indian Tiranga (Saffron, White, Green).',
      ],
      teachingExplanation: 'Show pictures of a glowing diya, colourful gulal, and the Tiranga. Talk about sharing sweets with neighbours, staying safe near diyas, and standing respectfully for our flag.',
      keyConcepts: ['Indian festivals of joy', 'National Flag colours (Tiranga)', 'Respect and celebration'],
      everydayExamples: ['Lighting diyas on Diwali evening with elders', 'Flag hoisting on Independence Day and Republic Day'],
      teacherGuidedActivities: [
        'Paper Diya Craft: Colour a paper diya yellow and orange.',
        'Tiranga Colour Hunt: Find saffron/orange, white, and green objects in the room.',
      ],
      independentExercises: [
        'Name the three colours in our Indian National Flag.',
      ],
      worksheet: {
        title: 'Festivals & India GK Sheet',
        instructions: 'Match each picture to its festival or symbol.',
        items: [
          '1. Festival of Lights → Diwali (Diya)',
          '2. Festival of Colours → Holi',
          '3. Our National Flower → Lotus',
        ],
      },
      revisionPoints: ['Diwali = Festival of Lights, Holi = Festival of Colours, Tiranga = Our National Flag.'],
      assessmentChecks: [
        { question: 'Which festival is called the Festival of Lights?', answer: 'Diwali.' },
        { question: 'What is our National Flower?', answer: 'Lotus.' },
      ],
    },
  },
  {
    id: 'les-nur-gk-fy-8',
    subject: 'general-knowledge',
    orderIndex: 8,
    term: 'Term 3',
    monthUnit: 'March • Smart Safety & World Review',
    title: 'Traffic Light & Everyday Smart Safety',
    subtitle: 'Red says Stop, Yellow says Wait, Green says Go — plus safe home habits!',
    objective: 'Know the 3 traffic light colours and key child-safety rules at home and road',
    heroPictureId: 'pic-evs-traffic-light',
    heroEmoji: '🚦',
    audioNarration: 'Look at the traffic light! Red means Stop, Yellow means Wait, and Green means Go! Always hold an elder’s hand on the road!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Traffic Light', subLabel: 'Red Stop, Yellow Wait, Green Go', pictureId: 'pic-evs-traffic-light', audioText: 'Red says Stop! Yellow says Wait! Green says Go!', audioLang: 'en-IN' },
      { label: 'Zebra Crossing', subLabel: 'Black & white safe stripes', pictureId: 'pic-habit-zebra', audioText: 'Always cross the road at the zebra crossing holding an adult hand.', audioLang: 'en-IN' },
      { label: 'Police & Firefighter', subLabel: 'Keep our town safe', pictureId: 'pic-helper-police', audioText: 'Police officers and firefighters keep everyone safe.', audioLang: 'en-IN' },
      { label: 'Safe Choices', subLabel: 'Stay away from fire & plugs', pictureId: 'pic-habit-safe-unsafe', audioText: 'Never touch electric sockets, sharp knives, or hot stoves.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Practical safety knowledge empowers even 3–4-year-olds to recognize traffic lights, hold an adult’s hand near roads, and stay away from household hazards.',
      learningObjectives: [
        'State what Red, Yellow, and Green traffic lights mean.',
        'Recall that children always hold an elder’s hand while crossing roads.',
      ],
      teachingExplanation: 'Play "Red Light, Green Light!" Hold up a red card (everyone freezes!), yellow card (march slowly), green card (walk happily!). Repeat the zebra crossing rule warmly.',
      keyConcepts: ['Traffic light colours', 'Zebra crossing safety', 'Home hazard awareness'],
      everydayExamples: ['Spotting traffic signals while riding in a car or auto', 'Holding mom or dad’s hand in a busy market'],
      teacherGuidedActivities: [
        'Red Light, Green Light Game in the classroom or courtyard.',
      ],
      independentExercises: [
        'Tell a parent what Red, Yellow, and Green traffic lights mean.',
      ],
      worksheet: {
        title: 'Safety Smart GK Check',
        instructions: 'Colour the traffic light and answer aloud.',
        items: [
          '1. Top circle = Red (Stop)',
          '2. Middle circle = Yellow (Wait)',
          '3. Bottom circle = Green (Go)',
        ],
      },
      revisionPoints: ['Red = Stop, Yellow = Wait, Green = Go. Always hold an elder’s hand near roads.'],
      assessmentChecks: [
        { question: 'What does the Red traffic light tell us to do?', answer: 'Stop.' },
        { question: 'What does the Green traffic light mean?', answer: 'Go.' },
      ],
    },
  },

  // ==========================================================================
  // 8. NURSERY COMPUTER BASICS (+4 new chapters -> 6 full-year chapters)
  // ==========================================================================
  {
    id: 'les-nur-comp-fy-3',
    subject: 'computer-basics',
    orderIndex: 3,
    term: 'Term 1',
    monthUnit: 'August • Screen & Keys',
    title: 'Meet the Monitor & Keyboard',
    subtitle: 'Monitor shows bright pictures like a TV; Keyboard has letter & number buttons',
    objective: 'Identify the Monitor and Keyboard and describe their simple jobs',
    heroPictureId: 'pic-comp-monitor',
    heroEmoji: '🖥️',
    audioNarration: 'The monitor looks like a TV screen and shows cartoons and rhymes! The keyboard has neat little buttons called keys!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Monitor', subLabel: 'Shows pictures & rhymes', pictureId: 'pic-comp-monitor', audioText: 'Monitor! The monitor looks like a TV screen and shows pictures.', audioLang: 'en-IN' },
      { label: 'Keyboard', subLabel: 'Has many letter & number keys', pictureId: 'pic-comp-keyboard', audioText: 'Keyboard! We press keys gently on the keyboard to type.', audioLang: 'en-IN' },
      { label: 'CPU Box', subLabel: 'The helper brain box', pictureId: 'pic-comp-cpu', audioText: 'CPU! The CPU helps the computer think and work.', audioLang: 'en-IN' },
      { label: 'Gentle Fingers', subLabel: 'Tap softly, never bang!', pictureId: 'pic-comp-safety', audioText: 'Always press keyboard keys very softly with clean dry hands.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Nursery children naturally see screens and keyboards around them. Teaching accurate names (Monitor, Keyboard, CPU) and gentle handling builds early digital confidence.',
      learningObjectives: [
        'Point to and name the Monitor, Keyboard, and CPU.',
        'Practice gentle finger tapping rather than banging keys.',
      ],
      teachingExplanation: 'Compare the Monitor to a TV screen that shows rhymes and drawings. Let the child notice that the Keyboard has the very same A–Z letters and 1–9 numbers they are learning in class!',
      keyConcepts: ['Monitor displays visuals', 'Keyboard has buttons called keys', 'Gentle care of devices'],
      everydayExamples: ['Watching rhymes on a monitor or Smart TV', 'Seeing parents type letters on a keyboard'],
      teacherGuidedActivities: [
        'Point & Name: Show flashcards of Monitor, Keyboard, and CPU and let children shout the names.',
      ],
      independentExercises: [
        'Point to the screen you are using now and say "Monitor / Screen".',
      ],
      worksheet: {
        title: 'Monitor & Keyboard Match',
        instructions: 'Match each part to its simple job.',
        items: [
          '1. Monitor → Shows pictures like a TV',
          '2. Keyboard → Has letter and number keys',
          '3. CPU → Helper brain of the computer',
        ],
      },
      revisionPoints: ['Monitor shows pictures; Keyboard has keys for letters and numbers.'],
      assessmentChecks: [
        { question: 'Which computer part looks like a TV screen?', answer: 'Monitor.' },
        { question: 'Which part has many small buttons called keys?', answer: 'Keyboard.' },
      ],
    },
  },
  {
    id: 'les-nur-comp-fy-4',
    subject: 'computer-basics',
    orderIndex: 4,
    term: 'Term 2',
    monthUnit: 'November • Mouse & Pointing',
    title: 'Meet the Computer Mouse & Clicking',
    subtitle: 'The small mouse fits in our hand and moves the little arrow on the screen!',
    objective: 'Recognize a computer mouse and understand pointing and gentle clicking',
    heroPictureId: 'pic-comp-mouse',
    heroEmoji: '🖱️',
    audioNarration: 'Squeak, squeak! A computer mouse has a cute name because it is small and moves a little pointer arrow on the screen!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Computer Mouse', subLabel: 'Fits nicely in your hand', pictureId: 'pic-comp-mouse', audioText: 'Computer mouse! It helps us point and click pictures on the screen.', audioLang: 'en-IN' },
      { label: 'Click & Point', subLabel: 'Tap softly to pick a picture', pictureId: 'pic-comp-mouse-actions', audioText: 'One gentle click selects a colour or plays a rhyme!', audioLang: 'en-IN' },
      { label: 'Speakers', subLabel: 'Play music & rhymes', pictureId: 'pic-comp-speakers', audioText: 'Speakers let us hear songs, stories, and voices.', audioLang: 'en-IN' },
      { label: 'Headphones', subLabel: 'Listen quietly at soft volume', pictureId: 'pic-comp-headphones', audioText: 'Headphones help us listen softly without disturbing others.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Understanding the computer mouse (and touch tapping on tablets) helps young learners interact intentionally with educational games and colouring studios.',
      learningObjectives: [
        'Identify the Computer Mouse, Speakers, and Headphones.',
        'Understand that clicking/tapping selects an item on screen.',
      ],
      teachingExplanation: 'Show how moving a mouse slides the little arrow across the monitor, just like moving a finger across a tablet. Remind children to keep sound volume soft to protect their ears!',
      keyConcepts: ['Mouse points and clicks', 'Speakers & headphones play sound', 'Safe ear-friendly volume'],
      everydayExamples: ['Tapping a picture card to hear a rhyme', 'Listening to music through speakers'],
      teacherGuidedActivities: [
        'Gentle Click Practice: Tap 3 picture cards in MyStudyZone with one soft tap each.',
      ],
      independentExercises: [
        'Point to Speakers or Headphones and say what they help us hear.',
      ],
      worksheet: {
        title: 'Mouse & Sound Friends Check',
        instructions: 'Choose the right computer helper.',
        items: [
          '1. Which small part helps us click pictures? (Mouse)',
          '2. Which part plays rhyme music aloud? (Speakers)',
          '3. Should headphone volume be soft or too loud? (Soft)',
        ],
      },
      revisionPoints: ['Mouse helps us point and click; Speakers and Headphones let us hear sounds.'],
      assessmentChecks: [
        { question: 'Which computer part shares its name with a tiny animal?', answer: 'Mouse.' },
        { question: 'Which part lets us hear songs from a computer?', answer: 'Speakers (or Headphones).' },
      ],
    },
  },
  {
    id: 'les-nur-comp-fy-5',
    subject: 'computer-basics',
    orderIndex: 5,
    term: 'Term 2',
    monthUnit: 'January • Smart Devices Around Us',
    title: 'Laptop, Tablet & Smart Screens',
    subtitle: 'Computers come in many shapes — desktop, folding laptop, and touch tablet!',
    objective: 'Recognize desktop computer, laptop, and tablet as smart learning machines',
    heroPictureId: 'pic-comp-laptop',
    heroEmoji: '💻',
    audioNarration: 'Computers come in different sizes! A desktop sits on a desk, a laptop folds like a book, and a tablet works with a gentle finger touch!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Desktop Computer', subLabel: 'Sits on a study table', pictureId: 'pic-comp-computer', audioText: 'Desktop computer stays neatly on a table.', audioLang: 'en-IN' },
      { label: 'Laptop', subLabel: 'Folds neatly to carry', pictureId: 'pic-comp-laptop', audioText: 'Laptop folds shut like a notebook so we can carry it.', audioLang: 'en-IN' },
      { label: 'Tablet', subLabel: 'Touch screen with clean fingers', pictureId: 'pic-comp-tablet', audioText: 'Tablet has a smooth touch screen for drawing and learning.', audioLang: 'en-IN' },
      { label: 'Printer', subLabel: 'Prints our drawings on paper', pictureId: 'pic-comp-printer', audioText: 'Printer prints colourful worksheets and drawings onto paper.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Today’s preschoolers interact with tablets, laptops, desktops, and Smart TVs. Naming each device clearly helps them connect school concepts to home life.',
      learningObjectives: [
        'Identify Desktop, Laptop, Tablet, and Printer.',
        'Tell one fun thing we can do on a computer (draw, learn rhymes, watch stories).',
      ],
      teachingExplanation: 'Compare sizes and portability: a Desktop stays on a desk, a Laptop folds and fits in a bag, and a Tablet has a touch screen you hold with both hands.',
      keyConcepts: ['Desktop vs Laptop vs Tablet', 'Printer outputs on paper', 'Learning uses of devices'],
      everydayExamples: ['Doing MyStudyZone colouring on a tablet or laptop', 'Printing a worksheet on paper'],
      teacherGuidedActivities: [
        'Device Match: Point to Desktop, Laptop, Tablet, and Printer pictures.',
      ],
      independentExercises: [
        'Say the name of the device you are using right now to study MyStudyZone!',
      ],
      worksheet: {
        title: 'Smart Devices Picture Match',
        instructions: 'Say the device name aloud and match it to its clue.',
        items: [
          '1. Folds like a book → Laptop',
          '2. Works by touching the screen → Tablet',
          '3. Prints pictures on paper → Printer',
        ],
      },
      revisionPoints: ['Desktop, Laptop, and Tablet are all types of computers that help us learn.'],
      assessmentChecks: [
        { question: 'Which computer folds shut so you can carry it?', answer: 'Laptop.' },
        { question: 'Which machine prints your drawing onto paper?', answer: 'Printer.' },
      ],
    },
  },
  {
    id: 'les-nur-comp-fy-6',
    subject: 'computer-basics',
    orderIndex: 6,
    term: 'Term 3',
    monthUnit: 'March • Healthy Digital Habits',
    title: 'Healthy Eyes, Clean Hands & Screen Breaks',
    subtitle: 'Sit straight, keep snacks away, ask elders before clicking, and play outdoors too!',
    objective: 'Follow 4 age-appropriate computer safety and healthy screen-time habits',
    heroPictureId: 'pic-comp-habits',
    heroEmoji: '🛡️',
    audioNarration: 'Smart kids stay safe with screens! Sit straight, keep water and snacks away, ask parents for help, and rest your eyes to play outside!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Clean Dry Hands', subLabel: 'No food or water near devices', pictureId: 'pic-comp-safety', audioText: 'Keep water bottles and snacks away from the computer so nothing spills.', audioLang: 'en-IN' },
      { label: 'Sit Straight & Blink', subLabel: 'Keep safe eye distance', pictureId: 'pic-comp-habits', audioText: 'Sit back comfortably from the screen and blink your eyes often.', audioLang: 'en-IN' },
      { label: 'Ask an Elder', subLabel: 'Never touch electric wires', pictureId: 'pic-evs-family', audioText: 'Always ask mom, dad, or teacher to plug in wires and turn on devices.', audioLang: 'en-IN' },
      { label: 'Outdoor Play Time', subLabel: 'Balance screen with play!', pictureId: 'pic-action-run', audioText: 'After short learning time, run and play outdoors in fresh air!', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Healthy digital citizenship starts in Nursery: protecting little eyes, avoiding electrical cords, keeping liquids away, and balancing screen learning with active play.',
      learningObjectives: [
        'State why we never touch electrical wires or eat near a computer.',
        'Practice sitting at a safe distance and taking eye-rest breaks.',
      ],
      teachingExplanation: 'Teach the happy "20-20 Smile Break": after learning, look away from the screen at something green outside, blink 5 times, and stretch your arms!',
      keyConcepts: ['Electrical safety around devices', 'Healthy posture & eye distance', 'Balanced screen & outdoor play'],
      everydayExamples: ['Asking dad to plug in the charger', 'Drinking water away from the laptop table'],
      teacherGuidedActivities: [
        'Good vs Not-Good Habit Thumbs: "Drinking juice over the keyboard?" (Thumbs down!), "Sitting straight?" (Thumbs up!).',
      ],
      independentExercises: [
        'Do a 5-second blink-and-stretch eye break right now!',
      ],
      worksheet: {
        title: 'Happy Computer Habits Check',
        instructions: 'Tick the safe digital habits.',
        items: [
          '1. Keep water and snacks away from the keyboard. (Safe ✓)',
          '2. Touch electric plugs by yourself. (Unsafe ✗)',
          '3. Play outside after short learning time. (Safe ✓)',
        ],
      },
      revisionPoints: ['Clean dry hands, safe eye distance, elder help with wires, and outdoor play keep us healthy!'],
      assessmentChecks: [
        { question: 'Should we keep water or juice right next to the keyboard?', answer: 'No, spills can damage the computer.' },
        { question: 'Who should plug in computer wires?', answer: 'A parent or teacher (an elder).' },
      ],
    },
  },

  // ==========================================================================
  // 9. NURSERY GOOD HABITS & LIFE SKILLS (+4 new chapters -> 8 full-year chapters)
  // ==========================================================================
  {
    id: 'les-nur-hab-fy-5',
    subject: 'good-habits',
    orderIndex: 5,
    term: 'Term 1',
    monthUnit: 'August • Personal Hygiene',
    title: 'Brushing, Bathing & Clean Nails Routine',
    subtitle: 'Brush morning & night, take a daily bath, trim nails, and comb hair neatly!',
    objective: 'Practice daily self-care hygiene habits cheerfully every morning and night',
    heroPictureId: 'pic-habit-brush',
    heroEmoji: '🪥',
    audioNarration: 'Brush, brush, brush your teeth every morning and night! Take a refreshing bath and keep little nails clean and short!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Brush Twice Daily', subLabel: 'Morning & before bedtime', pictureId: 'pic-habit-brush', audioText: 'Brush your teeth gently in the morning and before sleeping at night!', audioLang: 'en-IN' },
      { label: 'Daily Bath', subLabel: 'Fresh soap & clean clothes', pictureId: 'pic-habit-bath', audioText: 'A daily bath washes away sweat and germs and keeps us fresh!', audioLang: 'en-IN' },
      { label: 'Trimmed Clean Nails', subLabel: 'No dirt under nails', pictureId: 'pic-habit-nails', audioText: 'Ask parents to trim your nails neatly every week so germs cannot hide.', audioLang: 'en-IN' },
      { label: 'Wash Hands with Soap', subLabel: 'Before meals & after play', pictureId: 'pic-evs-clean-hands', audioText: 'Rub soapy hands together for 20 seconds before eating and after playing.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Consistent personal hygiene habits in Nursery protect children from common colds and tummy aches while building proud independence.',
      learningObjectives: [
        'Remember to brush teeth twice a day (morning and night).',
        'Explain why washing hands with soap and keeping nails short keeps germs away.',
      ],
      teachingExplanation: 'Act out brushing in little circles (up-down, round-and-round) and sing a 20-second handwashing chant while rubbing palms, backs of hands, and thumbs.',
      keyConcepts: ['Twice-daily tooth brushing', 'Daily bathing & clean clothes', 'Short clean nails & soapy handwashing'],
      everydayExamples: ['Brushing after dinner so sugar does not hurt teeth', 'Washing muddy hands right after coming home from the park'],
      teacherGuidedActivities: [
        '20-Second Bubble Wash Dance: Pretend to soap palms, fingers, and thumbs together.',
      ],
      independentExercises: [
        'Check your fingernails today — are they clean and short?',
      ],
      worksheet: {
        title: 'Sparkling Clean Me Checklist',
        instructions: 'Put a star next to every habit you do every day!',
        items: [
          '1. Brushed teeth in the morning and before bed ⭐',
          '2. Washed hands with soap before eating ⭐',
          '3. Wore neat clean clothes after bath ⭐',
        ],
      },
      revisionPoints: ['Brush twice daily, bathe daily, wash hands with soap, and keep nails trim and clean.'],
      assessmentChecks: [
        { question: 'How many times a day should we brush our teeth?', answer: 'Twice a day (morning and night).' },
        { question: 'What should we do before eating meals?', answer: 'Wash our hands well with soap and water.' },
      ],
    },
  },
  {
    id: 'les-nur-hab-fy-6',
    subject: 'good-habits',
    orderIndex: 6,
    term: 'Term 2',
    monthUnit: 'November • Healthy Eating & Water',
    title: 'Mealtime Manners & Clean Drinking Water',
    subtitle: 'Chew slowly, finish healthy food without wasting, and drink plenty of clean water!',
    objective: 'Develop mindful eating manners, choose fresh foods, and hydrate well',
    heroPictureId: 'pic-food-milk',
    heroEmoji: '🥗',
    audioNarration: 'Sit nicely while eating, chew your food well, say no to too much junk food, and drink clean water every day!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Healthy Home Food', subLabel: 'Fruits, veggies, dal & roti', pictureId: 'pic-food-roti', audioText: 'Eat colourful fruits, vegetables, and fresh home food to grow strong!', audioLang: 'en-IN' },
      { label: 'Clean Drinking Water', subLabel: 'Stay hydrated & fresh', pictureId: 'pic-evs-water', audioText: 'Drink clean, safe water throughout the day to stay energetic!', audioLang: 'en-IN' },
      { label: 'Avoid Junk Snacks', subLabel: 'Chips & fizzy drinks hurt tummies', pictureId: 'pic-habit-junk-food', audioText: 'Too many chips and candies can give tummy aches and hurt teeth.', audioLang: 'en-IN' },
      { label: 'Zero Food Waste', subLabel: 'Take only what you can eat', pictureId: 'pic-house-spoon', audioText: 'Chew slowly with mouth closed and finish the food on your plate.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Teaching joyful table manners and healthy food awareness early prevents picky eating and teaches children to respect the food farmers grow for us.',
      learningObjectives: [
        'Sit neatly while eating and chew food thoroughly.',
        'Choose fresh fruits and clean water over junk snacks.',
      ],
      teachingExplanation: 'Make mealtime positive! Praise children for trying a colourful vegetable bite ("Rainbow Bite!") and explain that clean water helps our brain and body run smoothly like fuel for a car.',
      keyConcepts: ['Sitting calmly during meals', 'Chewing well without talking with a full mouth', 'Healthy foods vs junk snacks'],
      everydayExamples: ['Taking a small serving first so nothing is wasted', 'Carrying a clean water bottle to school'],
      teacherGuidedActivities: [
        'Healthy Tiffin Star: Celebrate every fruit or home-cooked item in tiffins.',
      ],
      independentExercises: [
        'Sit at the table without screens during one meal today and chew slowly.',
      ],
      worksheet: {
        title: 'Healthy Tummy Sorting Check',
        instructions: 'Circle the healthy choices for your body.',
        items: [
          '1. Mango & Milk or Too Many Candies? (Mango & Milk)',
          '2. Clean Water or Fizzy Soda? (Clean Water)',
          '3. Finish your plate or waste food? (Finish your plate)',
        ],
      },
      revisionPoints: ['Sit neatly, chew well, drink clean water, and love fresh fruits and home meals.'],
      assessmentChecks: [
        { question: 'Why should we avoid eating too many candies and chips?', answer: 'They can hurt our teeth and tummy.' },
        { question: 'Should we waste food on our plate?', answer: 'No, we should take only what we can eat and finish it.' },
      ],
    },
  },
  {
    id: 'les-nur-hab-fy-7',
    subject: 'good-habits',
    orderIndex: 7,
    term: 'Term 2',
    monthUnit: 'January • Kindness & Sharing',
    title: 'Sharing, Taking Turns & Magic Words',
    subtitle: 'Please, Thank You, Sorry, Excuse Me — building warm friendships everywhere!',
    objective: 'Use polite magic words, share toys gladly, and respect elders and friends',
    heroPictureId: 'pic-story-sharing',
    heroEmoji: '🤝',
    audioNarration: 'Kind hearts make happy rooms! Share your toys, wait your turn in line, and use Please, Thank You, and Sorry every day!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Share & Take Turns', subLabel: 'Playing together is more fun', pictureId: 'pic-story-sharing', audioText: 'Sharing toys and taking turns on the swing makes everyone smile!', audioLang: 'en-IN' },
      { label: 'Magic Words', subLabel: 'Please, Thank You, Sorry', pictureId: 'pic-habit-polite', audioText: 'Say Please when asking, Thank You when receiving, and Sorry if you bump someone.', audioLang: 'en-IN' },
      { label: 'Help at Home', subLabel: 'Put away toys & shoes', pictureId: 'pic-habit-help-home', audioText: 'Little helpers put their own shoes and toys back neatly!', audioLang: 'en-IN' },
      { label: 'Respect Elders', subLabel: 'Listen lovingly to grandparents', pictureId: 'pic-habit-respect', audioText: 'Greet parents, teachers, and grandparents warmly and listen kindly.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Social-emotional learning (SEL) is a pillar of NCF-FS. Learning to share, wait patiently, and speak politely helps Nursery children thrive with peers and family.',
      learningObjectives: [
        'Use Please, Thank You, and Sorry appropriately.',
        'Practice waiting in a queue and sharing classroom toys.',
      ],
      teachingExplanation: 'Model politeness every moment: say "Please" and "Thank you" to the child yourself! When two children want the same toy, coach them gently: "May I have a turn when you finish, please?"',
      keyConcepts: ['Four magic polite words', 'Sharing & turn-taking', 'Helping family with tiny chores'],
      everydayExamples: ['Waiting calmly for a turn on the playground slide', 'Putting slippers neatly near the door'],
      teacherGuidedActivities: [
        'Magic Word Puppet Show: Use a teddy puppet who forgets "Please" and let children teach him!',
      ],
      independentExercises: [
        'Help put away your toys and shoes neatly this evening.',
      ],
      worksheet: {
        title: 'Kind Friend Choices',
        instructions: 'Say which magic word fits each moment.',
        items: [
          '1. You want a crayon from a friend → Say "Please".',
          '2. Grandma gives you a mango → Say "Thank You".',
          '3. You accidentally bump a friend → Say "Sorry".',
        ],
      },
      revisionPoints: ['Sharing, taking turns, helping at home, and using magic words make us wonderful friends.'],
      assessmentChecks: [
        { question: 'What magic word should you say if you accidentally bump into a friend?', answer: 'Sorry.' },
        { question: 'What should we do after we finish playing with toys?', answer: 'Put them back neatly in their place.' },
      ],
    },
  },
  {
    id: 'les-nur-hab-fy-8',
    subject: 'good-habits',
    orderIndex: 8,
    term: 'Term 3',
    monthUnit: 'March • Safe Child & Loving Earth',
    title: 'Personal Safety & Caring for Our Earth',
    subtitle: 'Say No to strangers, use dustbins, save water, and love plants & animals!',
    objective: 'Practice basic stranger/home safety and earth-care habits daily',
    heroPictureId: 'pic-habit-save-water',
    heroEmoji: '🌍',
    audioNarration: 'Be a safe little star and a friend of Mother Earth! Stay close to parents, throw trash in the dustbin, save water, and care for trees!',
    audioLang: 'en-IN',
    cards: [
      { label: 'Stranger Safety', subLabel: 'Never take treats from strangers', pictureId: 'pic-habit-stranger', audioText: 'Never go anywhere or take sweets from a stranger. Always stay with your parents!', audioLang: 'en-IN' },
      { label: 'Use the Dustbin', subLabel: 'Never throw wrappers on ground', pictureId: 'pic-habit-clean-class', audioText: 'Always drop wrappers and peels into the dustbin to keep Earth clean!', audioLang: 'en-IN' },
      { label: 'Save Water', subLabel: 'Close taps tightly', pictureId: 'pic-habit-save-water', audioText: 'Turn off the tap while brushing so precious water is never wasted!', audioLang: 'en-IN' },
      { label: 'Love Plants & Animals', subLabel: 'Gentle hands for all life', pictureId: 'pic-habit-animal-care', audioText: 'Water plants gently and be kind to dogs, cats, cows, and birds.', audioLang: 'en-IN' },
    ],
    guide: {
      introduction: 'Closing Nursery Life Skills with gentle personal safety (stranger awareness) and caring for our environment gives children lifelong protective and compassionate habits.',
      learningObjectives: [
        'Know never to accept sweets or walk away with strangers.',
        'Always use a dustbin and never litter.',
        'Close taps tightly and care gently for plants and animals.',
      ],
      teachingExplanation: 'Teach safety calmly without fear: "Only mom, dad, or your teacher can give you treats or take you home." Pair this with joyful Earth-care actions like putting banana peels into the bin.',
      keyConcepts: ['Stranger safety rule', 'No littering (Clean India / Swachhata)', 'Water & nature stewardship'],
      everydayExamples: ['Holding mom’s hand in crowded shops', 'Throwing a biscuit wrapper into a dustbin instead of the road'],
      teacherGuidedActivities: [
        'Green Earth Pledge: Raise hands and promise "I will use the dustbin, save water, and love plants!"',
      ],
      independentExercises: [
        'Check your home or school area and put any stray paper into the dustbin.',
      ],
      worksheet: {
        title: 'Safe Star & Earth Friend Check',
        instructions: 'Say Yes (Good Habit) or No (Unsafe/Bad Habit).',
        items: [
          '1. Take candy from an unknown stranger? (No!)',
          '2. Put fruit peels into the dustbin? (Yes!)',
          '3. Turn off the tap after washing hands? (Yes!)',
        ],
      },
      revisionPoints: ['Stay safe with trusted elders, use the dustbin, save water, and love nature!'],
      assessmentChecks: [
        { question: 'Should you ever take sweets from a stranger?', answer: 'No, never.' },
        { question: 'Where should we throw empty wrappers?', answer: 'In the dustbin.' },
      ],
    },
  },
];

export const KG_NURSERY_FULL_YEAR_LESSONS: KgLessonItem[] = NURSERY_CHAPTER_SPECS.map(buildNurseryLesson);

// ============================================================================
// NURSERY FULL-YEAR FLASHCARDS (+36 targeted flashcards across all 9 subjects)
// ============================================================================
export const KG_NURSERY_FULL_YEAR_FLASHCARDS: KgFlashcardItem[] = [
  // English (4)
  { id: 'fc-nur-fy-eng-1', kgClass: 'Nursery', subject: 'english', category: 'vocabulary_picture', deckTitle: 'Home & Classroom Words', frontPrimary: 'Bag', frontSecondary: 'School Bag', backTitle: 'School Bag', backSubtitle: 'I carry my books in my bag', instruction: 'Tap and say Bag!', audioText: 'Bag! School bag!', audioLang: 'en-IN', pictureId: 'pic-class-bag', published: true, orderIndex: 61 },
  { id: 'fc-nur-fy-eng-2', kgClass: 'Nursery', subject: 'english', category: 'vocabulary_picture', deckTitle: 'Home & Classroom Words', frontPrimary: 'Clock', frontSecondary: 'Tick-Tock', backTitle: 'Clock', backSubtitle: 'Shows us the time', instruction: 'Tap and say Clock!', audioText: 'Clock! The clock goes tick-tock!', audioLang: 'en-IN', pictureId: 'pic-house-clock', published: true, orderIndex: 62 },
  { id: 'fc-nur-fy-eng-3', kgClass: 'Nursery', subject: 'english', category: 'vocabulary_picture', deckTitle: 'Actions & Opposites', frontPrimary: 'Jump', frontSecondary: 'Action Word', backTitle: 'Jump', backSubtitle: 'Hop up high!', instruction: 'Jump and say Jump!', audioText: 'Jump! Jump up high!', audioLang: 'en-IN', pictureId: 'pic-action-jump', published: true, orderIndex: 63 },
  { id: 'fc-nur-fy-eng-4', kgClass: 'Nursery', subject: 'english', category: 'vocabulary_picture', deckTitle: 'Actions & Opposites', frontPrimary: 'Hot & Cold', frontSecondary: 'Opposites', backTitle: 'Hot & Cold', backSubtitle: 'Warm soup vs cold ice cream', instruction: 'Say Hot and Cold!', audioText: 'Hot and cold! Soup is hot, ice cream is cold.', audioLang: 'en-IN', pictureId: 'pic-opp-hot-cold', published: true, orderIndex: 64 },
  // Phonics (4)
  { id: 'fc-nur-fy-pho-1', kgClass: 'Nursery', subject: 'english-phonics', category: 'letter_sound', deckTitle: 'Pure Letter Sounds E–Z', frontPrimary: 'M → /m/', frontSecondary: 'Mango', backTitle: '/m/ as in Mango', backSubtitle: 'Hum mmm softly', instruction: 'Rub tummy and say /m/!', audioText: 'M says mmm, Mango!', audioLang: 'en-IN', phoneticPronunciation: '/m/', pictureId: 'pic-alpha-m', published: true, orderIndex: 61 },
  { id: 'fc-nur-fy-pho-2', kgClass: 'Nursery', subject: 'english-phonics', category: 'letter_sound', deckTitle: 'Pure Letter Sounds E–Z', frontPrimary: 'P → /p/', frontSecondary: 'Parrot', backTitle: '/p/ as in Parrot', backSubtitle: 'Soft lip pop', instruction: 'Pop /p/ softly!', audioText: 'P says p, Parrot!', audioLang: 'en-IN', phoneticPronunciation: '/p/', pictureId: 'pic-alpha-p', published: true, orderIndex: 62 },
  { id: 'fc-nur-fy-pho-3', kgClass: 'Nursery', subject: 'english-phonics', category: 'letter_sound', deckTitle: 'Pure Letter Sounds E–Z', frontPrimary: 'Z → /z/', frontSecondary: 'Zebra', backTitle: '/z/ as in Zebra', backSubtitle: 'Buzz like a bee', instruction: 'Buzz zzz like a bee!', audioText: 'Z says zzz, Zebra!', audioLang: 'en-IN', phoneticPronunciation: '/z/', pictureId: 'pic-alpha-z', published: true, orderIndex: 63 },
  { id: 'fc-nur-fy-pho-4', kgClass: 'Nursery', subject: 'english-phonics', category: 'rhyming_words', deckTitle: 'Rhyming Friends', frontPrimary: 'Cat – Hat', frontSecondary: '-at rhyme', backTitle: 'Cat & Hat Rhyme!', backSubtitle: 'Same ending sound', instruction: 'Clap and say Cat, Hat!', audioText: 'Cat rhymes with Hat!', audioLang: 'en-IN', pictureId: 'pic-alpha-h', published: true, orderIndex: 64 },
  // Mathematics (4)
  { id: 'fc-nur-fy-math-1', kgClass: 'Nursery', subject: 'mathematics', category: 'numbers', deckTitle: 'Numbers 11–20 & Zero', frontPrimary: '0', frontSecondary: 'Zero', backTitle: 'Zero (None)', backSubtitle: 'Empty bowl has 0', instruction: 'Say Zero means none!', audioText: 'Zero! Zero means none!', audioLang: 'en-IN', pictureId: 'pic-house-pot', published: true, orderIndex: 61 },
  { id: 'fc-nur-fy-math-2', kgClass: 'Nursery', subject: 'mathematics', category: 'counting_picture', deckTitle: 'Numbers 11–20 & Zero', frontPrimary: '12', frontSecondary: 'Twelve', backTitle: '12 — Twelve', backSubtitle: 'Count 12 apples', instruction: 'Count up to 12!', audioText: 'Twelve! One-two makes twelve!', audioLang: 'en-IN', pictureId: 'pic-count-apples', countingQuantity: 12, published: true, orderIndex: 62 },
  { id: 'fc-nur-fy-math-3', kgClass: 'Nursery', subject: 'mathematics', category: 'counting_picture', deckTitle: 'Numbers 11–20 & Zero', frontPrimary: '15', frontSecondary: 'Fifteen', backTitle: '15 — Fifteen', backSubtitle: 'Count 15 stars', instruction: 'Count up to 15!', audioText: 'Fifteen! One-five makes fifteen!', audioLang: 'en-IN', pictureId: 'pic-count-stars', countingQuantity: 15, published: true, orderIndex: 63 },
  { id: 'fc-nur-fy-math-4', kgClass: 'Nursery', subject: 'mathematics', category: 'counting_picture', deckTitle: 'Numbers 11–20 & Zero', frontPrimary: '20', frontSecondary: 'Twenty', backTitle: '20 — Twenty', backSubtitle: 'Two bundles of 10!', instruction: 'Cheer for Twenty!', audioText: 'Twenty! Two-zero makes twenty!', audioLang: 'en-IN', pictureId: 'pic-count-balloons', countingQuantity: 20, published: true, orderIndex: 64 },
  // Marathi (4)
  { id: 'fc-nur-fy-mar-1', kgClass: 'Nursery', subject: 'marathi', category: 'marathi_swar', deckTitle: 'स्वर ए–औ व भाज्या', frontPrimary: 'ए', frontSecondary: 'एक / एडका', backTitle: 'ए — एडका', backSubtitle: 'मराठी स्वर ए', instruction: 'स्पष्ट म्हणा: ए!', audioText: 'ए एडक्याचा, ए एक', audioLang: 'mr-IN', pictureId: 'pic-gk-sheep', published: true, orderIndex: 61 },
  { id: 'fc-nur-fy-mar-2', kgClass: 'Nursery', subject: 'marathi', category: 'marathi_swar', deckTitle: 'स्वर ए–औ व भाज्या', frontPrimary: 'औ', frontSecondary: 'औषध', backTitle: 'औ — औषध', backSubtitle: 'मराठी स्वर औ', instruction: 'स्पष्ट म्हणा: औ!', audioText: 'औ औषधाचा', audioLang: 'mr-IN', pictureId: 'pic-helper-doctor', published: true, orderIndex: 62 },
  { id: 'fc-nur-fy-mar-3', kgClass: 'Nursery', subject: 'marathi', category: 'marathi_words', deckTitle: 'भाज्या व वाहने (मराठी)', frontPrimary: 'गाजर', frontSecondary: 'Carrot', backTitle: 'गाजर', backSubtitle: 'केशरी गोड भाजी', instruction: 'म्हणा: गाजर!', audioText: 'गाजर! केशरी गाजर!', audioLang: 'mr-IN', pictureId: 'pic-veg-carrot', published: true, orderIndex: 63 },
  { id: 'fc-nur-fy-mar-4', kgClass: 'Nursery', subject: 'marathi', category: 'marathi_words', deckTitle: 'भाज्या व वाहने (मराठी)', frontPrimary: 'विमान', frontSecondary: 'Aeroplane', backTitle: 'विमान', backSubtitle: 'आकाशात उडणारे वाहन', instruction: 'म्हणा: विमान!', audioText: 'विमान आकाशात उडते', audioLang: 'mr-IN', pictureId: 'pic-veh-plane', published: true, orderIndex: 64 },
  // Hindi (4)
  { id: 'fc-nur-fy-hin-1', kgClass: 'Nursery', subject: 'hindi', category: 'hindi_swar', deckTitle: 'स्वर ए–औ व सब्ज़ियाँ', frontPrimary: 'ए', frontSecondary: 'एक / एड़ी', backTitle: 'ए — एड़ी', backSubtitle: 'हिंदी स्वर ए', instruction: 'बोलिए: ए!', audioText: 'ए से एड़ी, ए से एक', audioLang: 'hi-IN', pictureId: 'pic-body-feet', published: true, orderIndex: 61 },
  { id: 'fc-nur-fy-hin-2', kgClass: 'Nursery', subject: 'hindi', category: 'hindi_swar', deckTitle: 'स्वर ए–औ व सब्ज़ियाँ', frontPrimary: 'औ', frontSecondary: 'औषधि', backTitle: 'औ — औषधि', backSubtitle: 'हिंदी स्वर औ', instruction: 'बोलिए: औ!', audioText: 'औ से औषधि', audioLang: 'hi-IN', pictureId: 'pic-helper-doctor', published: true, orderIndex: 62 },
  { id: 'fc-nur-fy-hin-3', kgClass: 'Nursery', subject: 'hindi', category: 'hindi_words', deckTitle: 'सब्ज़ियाँ व वाहन (हिंदी)', frontPrimary: 'टमाटर', frontSecondary: 'Tomato', backTitle: 'टमाटर', backSubtitle: 'लाल रसीली सब्ज़ी', instruction: 'बोलिए: टमाटर!', audioText: 'टमाटर! लाल टमाटर!', audioLang: 'hi-IN', pictureId: 'pic-veg-tomato', published: true, orderIndex: 63 },
  { id: 'fc-nur-fy-hin-4', kgClass: 'Nursery', subject: 'hindi', category: 'hindi_words', deckTitle: 'सब्ज़ियाँ व वाहन (हिंदी)', frontPrimary: 'नाव', frontSecondary: 'Boat', backTitle: 'नाव', backSubtitle: 'पानी में तैरती है', instruction: 'बोलिए: नाव!', audioText: 'नाव पानी में तैरती है', audioLang: 'hi-IN', pictureId: 'pic-veh-boat', published: true, orderIndex: 64 },
  // EVS (4)
  { id: 'fc-nur-fy-evs-1', kgClass: 'Nursery', subject: 'environmental-studies', category: 'evs_nature_seasons', deckTitle: 'Seasons & Transport', frontPrimary: 'Rainy Season', frontSecondary: 'Umbrella time', backTitle: 'Rainy Season', backSubtitle: 'Carry an umbrella!', instruction: 'Say Rainy Season!', audioText: 'Rainy season brings cool raindrops and umbrellas!', audioLang: 'en-IN', pictureId: 'pic-season-rainy', published: true, orderIndex: 61 },
  { id: 'fc-nur-fy-evs-2', kgClass: 'Nursery', subject: 'environmental-studies', category: 'evs_nature_seasons', deckTitle: 'Seasons & Transport', frontPrimary: 'Winter', frontSecondary: 'Warm sweater', backTitle: 'Winter Season', backSubtitle: 'Wear warm woollens', instruction: 'Say Winter!', audioText: 'Winter is cool, so we wear warm sweaters!', audioLang: 'en-IN', pictureId: 'pic-season-winter', published: true, orderIndex: 62 },
  { id: 'fc-nur-fy-evs-3', kgClass: 'Nursery', subject: 'environmental-studies', category: 'evs_helpers_safety', deckTitle: 'Helpers & Vehicles', frontPrimary: 'Farmer', frontSecondary: 'Grows our food', backTitle: 'Farmer', backSubtitle: 'Grows grains & veggies', instruction: 'Thank our Farmer!', audioText: 'The farmer grows healthy fruits and vegetables for us.', audioLang: 'en-IN', pictureId: 'pic-helper-farmer', published: true, orderIndex: 63 },
  { id: 'fc-nur-fy-evs-4', kgClass: 'Nursery', subject: 'environmental-studies', category: 'evs_helpers_safety', deckTitle: 'Helpers & Vehicles', frontPrimary: 'Aeroplane', frontSecondary: 'Air transport', backTitle: 'Aeroplane', backSubtitle: 'Flies in the sky', instruction: 'Say Aeroplane!', audioText: 'Aeroplane flies high in the sky!', audioLang: 'en-IN', pictureId: 'pic-veh-plane', published: true, orderIndex: 64 },
  // GK (4)
  { id: 'fc-nur-fy-gk-1', kgClass: 'Nursery', subject: 'general-knowledge', category: 'gk_india_festivals', deckTitle: 'Festivals & India', frontPrimary: 'Diwali', frontSecondary: 'Festival of Lights', backTitle: 'Diwali', backSubtitle: 'Clay diyas & sweets', instruction: 'Say Happy Diwali!', audioText: 'Diwali is the festival of lights!', audioLang: 'en-IN', pictureId: 'pic-fest-diya', published: true, orderIndex: 61 },
  { id: 'fc-nur-fy-gk-2', kgClass: 'Nursery', subject: 'general-knowledge', category: 'gk_india_festivals', deckTitle: 'Festivals & India', frontPrimary: 'Tiranga', frontSecondary: 'National Flag', backTitle: 'Indian Flag', backSubtitle: 'Saffron, White, Green', instruction: 'Salute the Tiranga!', audioText: 'Our National Flag is the Tiranga!', audioLang: 'en-IN', pictureId: 'pic-india-flag', published: true, orderIndex: 62 },
  { id: 'fc-nur-fy-gk-3', kgClass: 'Nursery', subject: 'general-knowledge', category: 'gk_safety_objects', deckTitle: 'Safety & Sky', frontPrimary: 'Traffic Light', frontSecondary: 'Red, Yellow, Green', backTitle: 'Traffic Light', backSubtitle: 'Stop, Wait, Go', instruction: 'Say Red Stop, Green Go!', audioText: 'Red means Stop, Yellow means Wait, Green means Go!', audioLang: 'en-IN', pictureId: 'pic-evs-traffic-light', published: true, orderIndex: 63 },
  { id: 'fc-nur-fy-gk-4', kgClass: 'Nursery', subject: 'general-knowledge', category: 'gk_nature_weather_time', deckTitle: 'Safety & Sky', frontPrimary: '7 Days', frontSecondary: 'One Week', backTitle: '7 Days of the Week', backSubtitle: 'Sunday to Saturday', instruction: 'Count 7 days!', audioText: 'There are seven days in a week!', audioLang: 'en-IN', pictureId: 'pic-obj-calendar', published: true, orderIndex: 64 },
  // Computer Basics (4)
  { id: 'fc-nur-fy-comp-1', kgClass: 'Nursery', subject: 'computer-basics', category: 'comp_parts', deckTitle: 'Computer Friends', frontPrimary: 'Monitor', frontSecondary: 'TV-like screen', backTitle: 'Monitor', backSubtitle: 'Shows pictures & videos', instruction: 'Tap Monitor!', audioText: 'Monitor shows pictures like a TV screen.', audioLang: 'en-IN', pictureId: 'pic-comp-monitor', published: true, orderIndex: 61 },
  { id: 'fc-nur-fy-comp-2', kgClass: 'Nursery', subject: 'computer-basics', category: 'comp_parts', deckTitle: 'Computer Friends', frontPrimary: 'Mouse', frontSecondary: 'Point & Click', backTitle: 'Computer Mouse', backSubtitle: 'Moves the pointer', instruction: 'Click gently!', audioText: 'A computer mouse helps us point and click!', audioLang: 'en-IN', pictureId: 'pic-comp-mouse', published: true, orderIndex: 62 },
  { id: 'fc-nur-fy-comp-3', kgClass: 'Nursery', subject: 'computer-basics', category: 'comp_devices', deckTitle: 'Smart Devices', frontPrimary: 'Tablet', frontSecondary: 'Touch Screen', backTitle: 'Tablet', backSubtitle: 'Touch gently to learn', instruction: 'Say Tablet!', audioText: 'A tablet works with a gentle finger touch.', audioLang: 'en-IN', pictureId: 'pic-comp-tablet', published: true, orderIndex: 63 },
  { id: 'fc-nur-fy-comp-4', kgClass: 'Nursery', subject: 'computer-basics', category: 'comp_safety_habits', deckTitle: 'Safe Screen Habits', frontPrimary: 'Keep Dry', frontSecondary: 'No water near PC', backTitle: 'Safe & Dry', backSubtitle: 'Keep snacks away', instruction: 'Keep devices dry!', audioText: 'Keep water and snacks away from computers.', audioLang: 'en-IN', pictureId: 'pic-comp-safety', published: true, orderIndex: 64 },
  // Good Habits (4)
  { id: 'fc-nur-fy-hab-1', kgClass: 'Nursery', subject: 'good-habits', category: 'habits_hygiene', deckTitle: 'Daily Self-Care', frontPrimary: 'Brush Twice', frontSecondary: 'Morning & Night', backTitle: 'Sparkling Teeth', backSubtitle: 'Brush twice daily', instruction: 'Smile bright!', audioText: 'Brush your teeth every morning and night!', audioLang: 'en-IN', pictureId: 'pic-habit-brush', published: true, orderIndex: 61 },
  { id: 'fc-nur-fy-hab-2', kgClass: 'Nursery', subject: 'good-habits', category: 'habits_food_tidiness', deckTitle: 'Healthy Eating', frontPrimary: 'Clean Water', frontSecondary: 'Drink daily', backTitle: 'Clean Water', backSubtitle: 'Keeps body fresh', instruction: 'Drink clean water!', audioText: 'Drink plenty of clean water every day.', audioLang: 'en-IN', pictureId: 'pic-evs-water', published: true, orderIndex: 62 },
  { id: 'fc-nur-fy-hab-3', kgClass: 'Nursery', subject: 'good-habits', category: 'habits_manners_respect', deckTitle: 'Kind Manners', frontPrimary: 'Share Toys', frontSecondary: 'Take turns', backTitle: 'Sharing is Caring', backSubtitle: 'Happy friends share', instruction: 'Share kindly!', audioText: 'Sharing toys and taking turns makes friends happy.', audioLang: 'en-IN', pictureId: 'pic-story-sharing', published: true, orderIndex: 63 },
  { id: 'fc-nur-fy-hab-4', kgClass: 'Nursery', subject: 'good-habits', category: 'habits_safety_earth', deckTitle: 'Earth Care', frontPrimary: 'Use Dustbin', frontSecondary: 'No littering', backTitle: 'Clean Earth', backSubtitle: 'Throw trash in bin', instruction: 'Always use the dustbin!', audioText: 'Throw wrappers into the dustbin to keep Earth clean!', audioLang: 'en-IN', pictureId: 'pic-habit-clean-class', published: true, orderIndex: 64 },
];

// ============================================================================
// NURSERY FULL-YEAR PRACTICE & ASSESSMENT QUESTIONS (+54 unique questions)
// Ensures every single Nursery subject has at least 6–10 Practice & Assessment items!
// ============================================================================
export const KG_NURSERY_FULL_YEAR_QUESTIONS: KgPracticeOrAssessmentQuestion[] = [
  // English (6)
  { id: 'q-nur-fy-eng-1', kgClass: 'Nursery', subject: 'english', kind: 'practice', prompt: 'Which stroke goes straight DOWN like falling rain?', audioText: 'Which stroke goes straight down like falling rain?', audioLang: 'en-IN', promptPictureId: 'pic-evs-rain', options: [{ id: 'a', label: 'Standing Line |', isCorrect: true }, { id: 'b', label: 'Circle ○', isCorrect: false }, { id: 'c', label: 'Sleeping Line —', isCorrect: false }], encouragement: 'Yay! A standing line goes straight down!' },
  { id: 'q-nur-fy-eng-2', kgClass: 'Nursery', subject: 'english', kind: 'practice', prompt: 'What do you carry your books and tiffin in?', audioText: 'What do you carry your books and tiffin in?', audioLang: 'en-IN', promptPictureId: 'pic-class-bag', options: [{ id: 'a', label: 'School Bag', pictureId: 'pic-class-bag', isCorrect: true }, { id: 'b', label: 'Bed', pictureId: 'pic-house-bed', isCorrect: false }, { id: 'c', label: 'Pot', pictureId: 'pic-house-pot', isCorrect: false }], encouragement: 'Super! We carry books in a School Bag!' },
  { id: 'q-nur-fy-eng-3', kgClass: 'Nursery', subject: 'english', kind: 'practice', prompt: 'What is the opposite of HOT?', audioText: 'What is the opposite of hot?', audioLang: 'en-IN', promptPictureId: 'pic-opp-hot-cold', options: [{ id: 'a', label: 'Cold', pictureId: 'pic-alpha-i', isCorrect: true }, { id: 'b', label: 'Tall', pictureId: 'pic-math-tall-short', isCorrect: false }, { id: 'c', label: 'Fast', pictureId: 'pic-action-run', isCorrect: false }], encouragement: 'Awesome! Ice cream is Cold, the opposite of Hot!' },
  { id: 'q-nur-fy-eng-4', kgClass: 'Nursery', subject: 'english', kind: 'assessment', prompt: 'Which object on the wall goes "Tick-Tock"?', audioText: 'Which object on the wall goes tick-tock?', audioLang: 'en-IN', promptPictureId: 'pic-house-clock', options: [{ id: 'a', label: 'Clock', pictureId: 'pic-house-clock', isCorrect: true }, { id: 'b', label: 'Chair', pictureId: 'pic-house-chair', isCorrect: false }, { id: 'c', label: 'Spoon', pictureId: 'pic-house-spoon', isCorrect: false }], encouragement: 'Correct! The Clock goes tick-tock!' },
  { id: 'q-nur-fy-eng-5', kgClass: 'Nursery', subject: 'english', kind: 'assessment', prompt: 'Which letter starts the word Zebra?', audioText: 'Which letter starts the word Zebra?', audioLang: 'en-IN', promptPictureId: 'pic-alpha-z', options: [{ id: 'a', label: 'Z', isCorrect: true }, { id: 'b', label: 'A', isCorrect: false }, { id: 'c', label: 'M', isCorrect: false }], encouragement: 'Bravo! Z is for Zebra!' },
  { id: 'q-nur-fy-eng-6', kgClass: 'Nursery', subject: 'english', kind: 'assessment', prompt: 'Which picture shows the action word "Jump"?', audioText: 'Which picture shows the action word jump?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Jump', pictureId: 'pic-action-jump', isCorrect: true }, { id: 'b', label: 'Bed', pictureId: 'pic-house-bed', isCorrect: false }, { id: 'c', label: 'Cup', pictureId: 'pic-house-cup', isCorrect: false }], encouragement: 'Great jump! You know your action words!' },

  // English Phonics (6)
  { id: 'q-nur-fy-pho-1', kgClass: 'Nursery', subject: 'english-phonics', kind: 'practice', prompt: 'Which picture begins with the humming /m/ sound?', audioText: 'Which picture begins with the mmm sound?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Mango', pictureId: 'pic-alpha-m', isCorrect: true }, { id: 'b', label: 'Sun', pictureId: 'pic-alpha-s', isCorrect: false }, { id: 'c', label: 'Fish', pictureId: 'pic-alpha-f', isCorrect: false }], encouragement: 'Yummy! /m/ is for Mango!' },
  { id: 'q-nur-fy-pho-2', kgClass: 'Nursery', subject: 'english-phonics', kind: 'practice', prompt: 'Which picture begins with the soft pop /p/ sound?', audioText: 'Which picture begins with the p sound?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Parrot', pictureId: 'pic-alpha-p', isCorrect: true }, { id: 'b', label: 'Lion', pictureId: 'pic-alpha-l', isCorrect: false }, { id: 'c', label: 'Van', pictureId: 'pic-alpha-v', isCorrect: false }], encouragement: 'Pop! /p/ is for Parrot!' },
  { id: 'q-nur-fy-pho-3', kgClass: 'Nursery', subject: 'english-phonics', kind: 'practice', prompt: 'Which word rhymes with CAT?', audioText: 'Which word rhymes with cat?', audioLang: 'en-IN', promptPictureId: 'pic-alpha-c', options: [{ id: 'a', label: 'Hat', pictureId: 'pic-alpha-h', isCorrect: true }, { id: 'b', label: 'Dog', pictureId: 'pic-alpha-d', isCorrect: false }, { id: 'c', label: 'Cup', pictureId: 'pic-house-cup', isCorrect: false }], encouragement: 'Musical ears! Cat rhymes with Hat!' },
  { id: 'q-nur-fy-pho-4', kgClass: 'Nursery', subject: 'english-phonics', kind: 'assessment', prompt: 'Which letter makes the buzzing /z/ sound in Zebra?', audioText: 'Which letter makes the buzzing zzz sound in Zebra?', audioLang: 'en-IN', promptPictureId: 'pic-alpha-z', options: [{ id: 'a', label: 'Z', isCorrect: true }, { id: 'b', label: 'T', isCorrect: false }, { id: 'c', label: 'U', isCorrect: false }], encouragement: 'Bzzz! Letter Z makes the /z/ sound!' },
  { id: 'q-nur-fy-pho-5', kgClass: 'Nursery', subject: 'english-phonics', kind: 'assessment', prompt: 'Which word begins with the same /s/ sound as SUN?', audioText: 'Which word begins with the same sss sound as Sun?', audioLang: 'en-IN', promptPictureId: 'pic-alpha-s', options: [{ id: 'a', label: 'Star', pictureId: 'pic-shape-star', isCorrect: true }, { id: 'b', label: 'Ball', pictureId: 'pic-alpha-b', isCorrect: false }, { id: 'c', label: 'Cat', pictureId: 'pic-alpha-c', isCorrect: false }], encouragement: 'Shining star! Sun and Star both start with /s/!' },
  { id: 'q-nur-fy-pho-6', kgClass: 'Nursery', subject: 'english-phonics', kind: 'assessment', prompt: 'Which word rhymes with STAR?', audioText: 'Which word rhymes with star?', audioLang: 'en-IN', promptPictureId: 'pic-shape-star', options: [{ id: 'a', label: 'Car', pictureId: 'pic-veh-car', isCorrect: true }, { id: 'b', label: 'Book', pictureId: 'pic-class-book', isCorrect: false }, { id: 'c', label: 'Hen', pictureId: 'pic-bird-hen', isCorrect: false }], encouragement: 'Star and Car rhyme beautifully!' },

  // Mathematics (6)
  { id: 'q-nur-fy-math-1', kgClass: 'Nursery', subject: 'mathematics', kind: 'practice', prompt: 'Where does the bright Sun shine — Up or Down?', audioText: 'Where does the bright sun shine, up or down?', audioLang: 'en-IN', promptPictureId: 'pic-alpha-s', options: [{ id: 'a', label: 'Up in the sky', isCorrect: true }, { id: 'b', label: 'Down under the bed', isCorrect: false }], encouragement: 'Yes! The Sun shines UP in the sky!' },
  { id: 'q-nur-fy-math-2', kgClass: 'Nursery', subject: 'mathematics', kind: 'practice', prompt: 'Which number comes right after 11?', audioText: 'Which number comes right after eleven?', audioLang: 'en-IN', options: [{ id: 'a', label: '12', isCorrect: true }, { id: 'b', label: '10', isCorrect: false }, { id: 'c', label: '15', isCorrect: false }], encouragement: 'Great counting! 12 comes after 11!' },
  { id: 'q-nur-fy-math-3', kgClass: 'Nursery', subject: 'mathematics', kind: 'practice', prompt: 'Red, Blue, Red, Blue — which colour comes next?', audioText: 'Red, blue, red, blue. Which colour comes next?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Red', pictureId: 'pic-colour-red', isCorrect: true }, { id: 'b', label: 'Green', pictureId: 'pic-colour-green', isCorrect: false }, { id: 'c', label: 'Yellow', pictureId: 'pic-colour-yellow', isCorrect: false }], encouragement: 'Pattern champ! Red comes next!' },
  { id: 'q-nur-fy-math-4', kgClass: 'Nursery', subject: 'mathematics', kind: 'assessment', prompt: 'An empty plate has NO apples. Which number shows NONE?', audioText: 'An empty plate has no apples. Which number shows none?', audioLang: 'en-IN', promptPictureId: 'pic-house-pot', options: [{ id: 'a', label: '0 (Zero)', isCorrect: true }, { id: 'b', label: '5', isCorrect: false }, { id: 'c', label: '10', isCorrect: false }], encouragement: 'Spot on! Zero (0) means none!' },
  { id: 'q-nur-fy-math-5', kgClass: 'Nursery', subject: 'mathematics', kind: 'assessment', prompt: 'Which number comes right after 19?', audioText: 'Which number comes right after nineteen?', audioLang: 'en-IN', options: [{ id: 'a', label: '20', isCorrect: true }, { id: 'b', label: '18', isCorrect: false }, { id: 'c', label: '14', isCorrect: false }], encouragement: 'Hurray! 20 comes after 19!' },
  { id: 'q-nur-fy-math-6', kgClass: 'Nursery', subject: 'mathematics', kind: 'assessment', prompt: 'Find the missing number: 13, 14, ___, 16', audioText: 'Find the missing number: thirteen, fourteen, blank, sixteen.', audioLang: 'en-IN', options: [{ id: 'a', label: '15', isCorrect: true }, { id: 'b', label: '12', isCorrect: false }, { id: 'c', label: '17', isCorrect: false }], encouragement: 'Wonderful! 15 sits between 14 and 16!' },

  // Marathi (6)
  { id: 'q-nur-fy-mar-1', kgClass: 'Nursery', subject: 'marathi', kind: 'practice', prompt: '"औषध" हा शब्द कोणत्या मराठी स्वराने सुरू होतो?', audioText: 'औषध हा शब्द कोणत्या मराठी स्वराने सुरू होतो?', audioLang: 'mr-IN', promptPictureId: 'pic-helper-doctor', options: [{ id: 'a', label: 'औ', isCorrect: true }, { id: 'b', label: 'अ', isCorrect: false }, { id: 'c', label: 'उ', isCorrect: false }], encouragement: 'शाब्बास! औ औषधाचा!' },
  { id: 'q-nur-fy-mar-2', kgClass: 'Nursery', subject: 'marathi', kind: 'practice', prompt: 'सशाला कोणती केशरी भाजी खूप आवडते?', audioText: 'सशाला कोणती केशरी भाजी खूप आवडते?', audioLang: 'mr-IN', options: [{ id: 'a', label: 'गाजर', pictureId: 'pic-veg-carrot', isCorrect: true }, { id: 'b', label: 'खुर्ची', pictureId: 'pic-house-chair', isCorrect: false }, { id: 'c', label: 'घड्याळ', pictureId: 'pic-house-clock', isCorrect: false }], encouragement: 'छान! गाजर ही केशरी गोड भाजी आहे!' },
  { id: 'q-nur-fy-mar-3', kgClass: 'Nursery', subject: 'marathi', kind: 'practice', prompt: 'आपण गाणे कशाने ऐकतो?', audioText: 'आपण गाणे कशाने ऐकतो?', audioLang: 'mr-IN', options: [{ id: 'a', label: 'कान', pictureId: 'pic-body-ears', isCorrect: true }, { id: 'b', label: 'पाय', pictureId: 'pic-body-feet', isCorrect: false }, { id: 'c', label: 'नाक', pictureId: 'pic-body-nose', isCorrect: false }], encouragement: 'बरोबर! आपण कानांनी ऐकतो!' },
  { id: 'q-nur-fy-mar-4', kgClass: 'Nursery', subject: 'marathi', kind: 'assessment', prompt: 'कोणी मदत केली तर आपण कोणता गोड मराठी शब्द म्हणतो?', audioText: 'कोणी मदत केली तर आपण कोणता गोड मराठी शब्द म्हणतो?', audioLang: 'mr-IN', promptPictureId: 'pic-habit-polite', options: [{ id: 'a', label: 'धन्यवाद', isCorrect: true }, { id: 'b', label: 'बस', isCorrect: false }, { id: 'c', label: 'बटाटा', isCorrect: false }], encouragement: 'खूप सुंदर! आपण धन्यवाद म्हणतो!' },
  { id: 'q-nur-fy-mar-5', kgClass: 'Nursery', subject: 'marathi', kind: 'assessment', prompt: 'आकाशात उडणारे वाहन कोणते?', audioText: 'आकाशात उडणारे वाहन कोणते?', audioLang: 'mr-IN', options: [{ id: 'a', label: 'विमान', pictureId: 'pic-veh-plane', isCorrect: true }, { id: 'b', label: 'होडी', pictureId: 'pic-veh-boat', isCorrect: false }, { id: 'c', label: 'सायकल', pictureId: 'pic-veh-bicycle', isCorrect: false }], encouragement: 'वाह! विमान उंच आकाशात उडते!' },
  { id: 'q-nur-fy-mar-6', kgClass: 'Nursery', subject: 'marathi', kind: 'assessment', prompt: 'पाण्यावर तरंगणारे वाहन कोणते?', audioText: 'पाण्यावर तरंगणारे वाहन कोणते?', audioLang: 'mr-IN', options: [{ id: 'a', label: 'होडी', pictureId: 'pic-veh-boat', isCorrect: true }, { id: 'b', label: 'बस', pictureId: 'pic-veh-bus', isCorrect: false }, { id: 'c', label: 'कार', pictureId: 'pic-veh-car', isCorrect: false }], encouragement: 'अचूक उत्तर! होडी पाण्यावर तरंगते!' },

  // Hindi (6)
  { id: 'q-nur-fy-hin-1', kgClass: 'Nursery', subject: 'hindi', kind: 'practice', prompt: '"ऐनक" किस हिंदी स्वर से शुरू होता है?', audioText: 'ऐनक किस हिंदी स्वर से शुरू होता है?', audioLang: 'hi-IN', promptPictureId: 'pic-body-eyes', options: [{ id: 'a', label: 'ऐ', isCorrect: true }, { id: 'b', label: 'आ', isCorrect: false }, { id: 'c', label: 'उ', isCorrect: false }], encouragement: 'शाबाश! ऐ से ऐनक!' },
  { id: 'q-nur-fy-hin-2', kgClass: 'Nursery', subject: 'hindi', kind: 'practice', prompt: 'इनमें से लाल रंग की सब्ज़ी कौन सी है?', audioText: 'इनमें से लाल रंग की सब्ज़ी कौन सी है?', audioLang: 'hi-IN', options: [{ id: 'a', label: 'टमाटर', pictureId: 'pic-veg-tomato', isCorrect: true }, { id: 'b', label: 'मटर', pictureId: 'pic-veg-peas', isCorrect: false }, { id: 'c', label: 'कुर्सी', pictureId: 'pic-house-chair', isCorrect: false }], encouragement: 'वाह! टमाटर लाल रंग का होता है!' },
  { id: 'q-nur-fy-hin-3', kgClass: 'Nursery', subject: 'hindi', kind: 'practice', prompt: 'हम फूल की खुशबू किस अंग से सूँघते हैं?', audioText: 'हम फूल की खुशबू किस अंग से सूँघते हैं?', audioLang: 'hi-IN', options: [{ id: 'a', label: 'नाक', pictureId: 'pic-body-nose', isCorrect: true }, { id: 'b', label: 'कान', pictureId: 'pic-body-ears', isCorrect: false }, { id: 'c', label: 'पैर', pictureId: 'pic-body-feet', isCorrect: false }], encouragement: 'बहुत अच्छे! हम नाक से सूँघते हैं!' },
  { id: 'q-nur-fy-hin-4', kgClass: 'Nursery', subject: 'hindi', kind: 'assessment', prompt: 'बड़ों से मिलने पर हाथ जोड़कर क्या कहते हैं?', audioText: 'बड़ों से मिलने पर हाथ जोड़कर क्या कहते हैं?', audioLang: 'hi-IN', promptPictureId: 'pic-habit-respect', options: [{ id: 'a', label: 'नमस्ते', isCorrect: true }, { id: 'b', label: 'नाव', isCorrect: false }, { id: 'c', label: 'आलू', isCorrect: false }], encouragement: 'प्यारे बच्चे! हम नमस्ते कहते हैं!' },
  { id: 'q-nur-fy-hin-5', kgClass: 'Nursery', subject: 'hindi', kind: 'assessment', prompt: 'पटरी पर छुक-छुक कौन चलती है?', audioText: 'पटरी पर छुक-छुक कौन चलती है?', audioLang: 'hi-IN', options: [{ id: 'a', label: 'रेलगाड़ी', pictureId: 'pic-veh-train', isCorrect: true }, { id: 'b', label: 'नाव', pictureId: 'pic-veh-boat', isCorrect: false }, { id: 'c', label: 'हवाई जहाज़', pictureId: 'pic-veh-plane', isCorrect: false }], encouragement: 'छुक-छुक रेलगाड़ी! बिल्कुल सही!' },
  { id: 'q-nur-fy-hin-6', kgClass: 'Nursery', subject: 'hindi', kind: 'assessment', prompt: 'पानी में तैरने वाले वाहन का नाम क्या है?', audioText: 'पानी में तैरने वाले वाहन का नाम क्या है?', audioLang: 'hi-IN', options: [{ id: 'a', label: 'नाव', pictureId: 'pic-veh-boat', isCorrect: true }, { id: 'b', label: 'कार', pictureId: 'pic-veh-car', isCorrect: false }, { id: 'c', label: 'बस', pictureId: 'pic-veh-bus', isCorrect: false }], encouragement: 'शाबाश! नाव पानी में तैरती है!' },

  // EVS (6)
  { id: 'q-nur-fy-evs-1', kgClass: 'Nursery', subject: 'environmental-studies', kind: 'practice', prompt: 'Which sense organ helps us SEE colourful picture books?', audioText: 'Which sense organ helps us see colourful picture books?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Eyes', pictureId: 'pic-body-eyes', isCorrect: true }, { id: 'b', label: 'Feet', pictureId: 'pic-body-feet', isCorrect: false }, { id: 'c', label: 'Ears', pictureId: 'pic-body-ears', isCorrect: false }], encouragement: 'Yes! Our Eyes help us see!' },
  { id: 'q-nur-fy-evs-2', kgClass: 'Nursery', subject: 'environmental-studies', kind: 'practice', prompt: 'Where in our home do we sleep peacefully at night?', audioText: 'Where in our home do we sleep peacefully at night?', audioLang: 'en-IN', promptPictureId: 'pic-house-bed', options: [{ id: 'a', label: 'Bedroom', pictureId: 'pic-house-bed', isCorrect: true }, { id: 'b', label: 'Road', pictureId: 'pic-veh-bus', isCorrect: false }, { id: 'c', label: 'Pond', pictureId: 'pic-veh-boat', isCorrect: false }], encouragement: 'Cozy! We sleep in the Bedroom!' },
  { id: 'q-nur-fy-evs-3', kgClass: 'Nursery', subject: 'environmental-studies', kind: 'practice', prompt: 'What do we carry in the Rainy Season to stay dry?', audioText: 'What do we carry in the rainy season to stay dry?', audioLang: 'en-IN', promptPictureId: 'pic-season-rainy', options: [{ id: 'a', label: 'Umbrella', pictureId: 'pic-alpha-u', isCorrect: true }, { id: 'b', label: 'Drum', pictureId: 'pic-gk-drum', isCorrect: false }, { id: 'c', label: 'Toy Car', pictureId: 'pic-veh-car', isCorrect: false }], encouragement: 'Smart! An Umbrella keeps us dry in the rain!' },
  { id: 'q-nur-fy-evs-4', kgClass: 'Nursery', subject: 'environmental-studies', kind: 'assessment', prompt: 'Which vehicle flies high in the sky?', audioText: 'Which vehicle flies high in the sky?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Aeroplane', pictureId: 'pic-veh-plane', isCorrect: true }, { id: 'b', label: 'Boat', pictureId: 'pic-veh-boat', isCorrect: false }, { id: 'c', label: 'Bicycle', pictureId: 'pic-veh-bicycle', isCorrect: false }], encouragement: 'Whoosh! Aeroplanes fly in the sky!' },
  { id: 'q-nur-fy-evs-5', kgClass: 'Nursery', subject: 'environmental-studies', kind: 'assessment', prompt: 'Who grows fresh fruits and vegetables on farms?', audioText: 'Who grows fresh fruits and vegetables on farms?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Farmer', pictureId: 'pic-helper-farmer', isCorrect: true }, { id: 'b', label: 'Teacher', pictureId: 'pic-helper-teacher', isCorrect: false }, { id: 'c', label: 'Postman', pictureId: 'pic-helper-postman', isCorrect: false }], encouragement: 'Thank you, Farmer!' },
  { id: 'q-nur-fy-evs-6', kgClass: 'Nursery', subject: 'environmental-studies', kind: 'assessment', prompt: 'Who teaches us rhymes and letters at school?', audioText: 'Who teaches us rhymes and letters at school?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Teacher', pictureId: 'pic-helper-teacher', isCorrect: true }, { id: 'b', label: 'Cow', pictureId: 'pic-anim-cow', isCorrect: false }, { id: 'c', label: 'Boat', pictureId: 'pic-veh-boat', isCorrect: false }], encouragement: 'Yay! Our Teacher helps us learn!' },

  // GK (6)
  { id: 'q-nur-fy-gk-1', kgClass: 'Nursery', subject: 'general-knowledge', kind: 'practice', prompt: 'Which juicy fruit is green outside and red inside?', audioText: 'Which juicy fruit is green outside and red inside?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Watermelon', pictureId: 'pic-fruit-watermelon', isCorrect: true }, { id: 'b', label: 'Banana', pictureId: 'pic-fruit-banana', isCorrect: false }, { id: 'c', label: 'Potato', pictureId: 'pic-veg-potato', isCorrect: false }], encouragement: 'Juicy and sweet — Watermelon!' },
  { id: 'q-nur-fy-gk-2', kgClass: 'Nursery', subject: 'general-knowledge', kind: 'practice', prompt: 'Which bird dances with colourful feathers in the rain?', audioText: 'Which bird dances with colourful feathers in the rain?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Peacock', pictureId: 'pic-bird-peacock', isCorrect: true }, { id: 'b', label: 'Cow', pictureId: 'pic-anim-cow', isCorrect: false }, { id: 'c', label: 'Lion', pictureId: 'pic-alpha-l', isCorrect: false }], encouragement: 'Beautiful! The Peacock is our National Bird!' },
  { id: 'q-nur-fy-gk-3', kgClass: 'Nursery', subject: 'general-knowledge', kind: 'practice', prompt: 'How many days are there in one week?', audioText: 'How many days are there in one week?', audioLang: 'en-IN', promptPictureId: 'pic-obj-calendar', options: [{ id: 'a', label: '7 Days', isCorrect: true }, { id: 'b', label: '3 Days', isCorrect: false }, { id: 'c', label: '2 Days', isCorrect: false }], encouragement: 'Correct! Sunday to Saturday makes 7 days!' },
  { id: 'q-nur-fy-gk-4', kgClass: 'Nursery', subject: 'general-knowledge', kind: 'assessment', prompt: 'Which festival is celebrated by lighting bright clay diyas?', audioText: 'Which festival is celebrated by lighting bright clay diyas?', audioLang: 'en-IN', promptPictureId: 'pic-fest-diya', options: [{ id: 'a', label: 'Diwali', pictureId: 'pic-fest-diya', isCorrect: true }, { id: 'b', label: 'Rainy Day', pictureId: 'pic-season-rainy', isCorrect: false }, { id: 'c', label: 'School Bus', pictureId: 'pic-veh-bus', isCorrect: false }], encouragement: 'Happy Diwali! Festival of Lights!' },
  { id: 'q-nur-fy-gk-5', kgClass: 'Nursery', subject: 'general-knowledge', kind: 'assessment', prompt: 'What does the RED traffic light tell vehicles to do?', audioText: 'What does the red traffic light tell vehicles to do?', audioLang: 'en-IN', promptPictureId: 'pic-evs-traffic-light', options: [{ id: 'a', label: 'Stop', isCorrect: true }, { id: 'b', label: 'Run fast', isCorrect: false }, { id: 'c', label: 'Sleep', isCorrect: false }], encouragement: 'Safety star! Red means Stop!' },
  { id: 'q-nur-fy-gk-6', kgClass: 'Nursery', subject: 'general-knowledge', kind: 'assessment', prompt: 'Which flower is the National Flower of India?', audioText: 'Which flower is the national flower of India?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Lotus', pictureId: 'pic-flower-lotus', isCorrect: true }, { id: 'b', label: 'Onion', pictureId: 'pic-veg-onion', isCorrect: false }, { id: 'c', label: 'Carrot', pictureId: 'pic-veg-carrot', isCorrect: false }], encouragement: 'Bravo! Lotus is our National Flower!' },

  // Computer Basics (6)
  { id: 'q-nur-fy-comp-1', kgClass: 'Nursery', subject: 'computer-basics', kind: 'practice', prompt: 'Which computer part looks like a TV screen?', audioText: 'Which computer part looks like a TV screen?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Monitor', pictureId: 'pic-comp-monitor', isCorrect: true }, { id: 'b', label: 'Mouse', pictureId: 'pic-comp-mouse', isCorrect: false }, { id: 'c', label: 'Keyboard', pictureId: 'pic-comp-keyboard', isCorrect: false }], encouragement: 'Yes! The Monitor shows bright pictures!' },
  { id: 'q-nur-fy-comp-2', kgClass: 'Nursery', subject: 'computer-basics', kind: 'practice', prompt: 'Which small part helps us point and click on pictures?', audioText: 'Which small part helps us point and click on pictures?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Mouse', pictureId: 'pic-comp-mouse', isCorrect: true }, { id: 'b', label: 'Printer', pictureId: 'pic-comp-printer', isCorrect: false }, { id: 'c', label: 'Speakers', pictureId: 'pic-comp-speakers', isCorrect: false }], encouragement: 'Click! That is the Computer Mouse!' },
  { id: 'q-nur-fy-comp-3', kgClass: 'Nursery', subject: 'computer-basics', kind: 'practice', prompt: 'Which computer folds neatly like a book so you can carry it?', audioText: 'Which computer folds neatly like a book so you can carry it?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Laptop', pictureId: 'pic-comp-laptop', isCorrect: true }, { id: 'b', label: 'CPU Box', pictureId: 'pic-comp-cpu', isCorrect: false }, { id: 'c', label: 'Printer', pictureId: 'pic-comp-printer', isCorrect: false }], encouragement: 'Super! A Laptop folds neatly!' },
  { id: 'q-nur-fy-comp-4', kgClass: 'Nursery', subject: 'computer-basics', kind: 'assessment', prompt: 'Which part lets us hear rhyme songs aloud?', audioText: 'Which part lets us hear rhyme songs aloud?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Speakers', pictureId: 'pic-comp-speakers', isCorrect: true }, { id: 'b', label: 'Keyboard', pictureId: 'pic-comp-keyboard', isCorrect: false }, { id: 'c', label: 'Mouse', pictureId: 'pic-comp-mouse', isCorrect: false }], encouragement: 'Musical! Speakers play clear sound!' },
  { id: 'q-nur-fy-comp-5', kgClass: 'Nursery', subject: 'computer-basics', kind: 'assessment', prompt: 'Which machine prints our drawings onto paper?', audioText: 'Which machine prints our drawings onto paper?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Printer', pictureId: 'pic-comp-printer', isCorrect: true }, { id: 'b', label: 'Headphones', pictureId: 'pic-comp-headphones', isCorrect: false }, { id: 'c', label: 'Mouse', pictureId: 'pic-comp-mouse', isCorrect: false }], encouragement: 'Awesome! A Printer prints on paper!' },
  { id: 'q-nur-fy-comp-6', kgClass: 'Nursery', subject: 'computer-basics', kind: 'assessment', prompt: 'Is it safe to keep water glasses right on top of the keyboard?', audioText: 'Is it safe to keep water glasses right on top of the keyboard?', audioLang: 'en-IN', promptPictureId: 'pic-comp-safety', options: [{ id: 'a', label: 'No, keep water away', isCorrect: true }, { id: 'b', label: 'Yes, spill it', isCorrect: false }], encouragement: 'Smart digital star! Always keep liquids away from computers!' },

  // Good Habits (6)
  { id: 'q-nur-fy-hab-1', kgClass: 'Nursery', subject: 'good-habits', kind: 'practice', prompt: 'How many times should we brush our teeth every day?', audioText: 'How many times should we brush our teeth every day?', audioLang: 'en-IN', promptPictureId: 'pic-habit-brush', options: [{ id: 'a', label: 'Twice (Morning & Night)', isCorrect: true }, { id: 'b', label: 'Never', isCorrect: false }], encouragement: 'Sparkling smile! Brush morning and night!' },
  { id: 'q-nur-fy-hab-2', kgClass: 'Nursery', subject: 'good-habits', kind: 'practice', prompt: 'Which drink keeps our body healthy and fresh all day?', audioText: 'Which drink keeps our body healthy and fresh all day?', audioLang: 'en-IN', options: [{ id: 'a', label: 'Clean Water & Milk', pictureId: 'pic-evs-water', isCorrect: true }, { id: 'b', label: 'Dirty puddle water', pictureId: 'pic-habit-bad-litter', isCorrect: false }], encouragement: 'Healthy choice! Clean water keeps us fresh!' },
  { id: 'q-nur-fy-hab-3', kgClass: 'Nursery', subject: 'good-habits', kind: 'practice', prompt: 'What magic word do we say when asking for a crayon?', audioText: 'What magic word do we say when asking for a crayon?', audioLang: 'en-IN', promptPictureId: 'pic-habit-polite', options: [{ id: 'a', label: 'Please', isCorrect: true }, { id: 'b', label: 'Give now!', isCorrect: false }], encouragement: 'So polite! "Please" is a wonderful magic word!' },
  { id: 'q-nur-fy-hab-4', kgClass: 'Nursery', subject: 'good-habits', kind: 'assessment', prompt: 'Where should we drop empty wrappers and fruit peels?', audioText: 'Where should we drop empty wrappers and fruit peels?', audioLang: 'en-IN', options: [{ id: 'a', label: 'In the Dustbin', pictureId: 'pic-habit-clean-class', isCorrect: true }, { id: 'b', label: 'On the road', pictureId: 'pic-habit-bad-litter', isCorrect: false }], encouragement: 'Earth Hero! Always use the dustbin!' },
  { id: 'q-nur-fy-hab-5', kgClass: 'Nursery', subject: 'good-habits', kind: 'assessment', prompt: 'If an unknown stranger offers you candy, what should you do?', audioText: 'If an unknown stranger offers you candy, what should you do?', audioLang: 'en-IN', promptPictureId: 'pic-habit-stranger', options: [{ id: 'a', label: 'Say No & stay with parents', isCorrect: true }, { id: 'b', label: 'Go with them', isCorrect: false }], encouragement: 'Very safe choice! Always stay with trusted elders!' },
  { id: 'q-nur-fy-hab-6', kgClass: 'Nursery', subject: 'good-habits', kind: 'assessment', prompt: 'What should we do with the tap while brushing our teeth?', audioText: 'What should we do with the tap while brushing our teeth?', audioLang: 'en-IN', promptPictureId: 'pic-habit-save-water', options: [{ id: 'a', label: 'Turn it off to save water', isCorrect: true }, { id: 'b', label: 'Leave it running', isCorrect: false }], encouragement: 'Water saver! Every drop counts!' },
];
