import type { ClassLevel, EducationBoard, InstructionMedium } from '../../types';
import type {
  ActivityDifficulty,
  DailyActivityItem,
} from '../../types/dailyActivity';

const NOW_ISO = '2026-04-01T00:00:00.000Z';

function cNum(cls: ClassLevel): number {
  return parseInt(cls.replace('Class ', ''), 10) || 1;
}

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

function buildMathItem(params: {
  id: string;
  board?: EducationBoard;
  applicableBoards?: EducationBoard[];
  classLevel: ClassLevel;
  subject?: DailyActivityItem['subject'];
  chapterOrTopic: string;
  difficulty: ActivityDifficulty;
  activityType: DailyActivityItem['activityType'];
  title: string;
  prompt: string;
  interactivePayload: DailyActivityItem['interactivePayload'];
  correctAnswer: DailyActivityItem['correctAnswer'];
  explanation: string;
  medium?: InstructionMedium;
  applicableMediums?: InstructionMedium[];
}): DailyActivityItem {
  const board = params.board || 'Maharashtra';
  const applicableBoards = params.applicableBoards || ['Maharashtra', 'CBSE', 'ICSE'];
  const subject = params.subject || 'Mathematics';
  const medium = params.medium || 'English';
  const applicableMediums = params.applicableMediums || ['English', 'Semi-English', 'Marathi', 'Hindi'];
  return {
    id: params.id,
    signatureHash: makeHash([board, params.classLevel, subject, params.activityType, params.prompt]),
    board,
    applicableBoards,
    classLevel: params.classLevel,
    medium,
    applicableMediums,
    subject,
    domainGroup: 'Mathematics',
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

/**
 * Generates deeply curated, class-accurate, non-MCQ interactive Mathematics activities
 * across Classes 1–10 and Maharashtra, CBSE, ICSE boards.
 */
export function buildCuratedMathActivities(): DailyActivityItem[] {
  const items: DailyActivityItem[] = [];

  const allClasses: ClassLevel[] = [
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
    const n = cNum(cls);
    const isStd10MHAlgebra = cls === 'Class 10';
    const mathSubject = (cls === 'Class 10' ? 'Mathematics' : 'Mathematics') as DailyActivityItem['subject'];

    // 1. Live Calculation (scaled genuinely per grade!)
    if (n <= 2) {
      const a = 6 + n * 3;
      const b = 4 + n * 2;
      const sum = a + b;
      items.push(
        buildMathItem({
          id: `daz_math_calc_${n}_1`,
          classLevel: cls,
          subject: mathSubject,
          chapterOrTopic: n === 1 ? 'Addition within 20' : 'Two-Digit Addition',
          difficulty: 'Easy',
          activityType: 'math_calc',
          title: 'Live Number Sum',
          prompt: `Add the two numbers on your interactive keypad: ${a} + ${b} = ?`,
          interactivePayload: {
            kind: 'math_calc',
            expression: `${a} + ${b} = ?`,
            numericPlaceholder: 'Enter sum',
          },
          correctAnswer: sum,
          explanation: `Count on ${b} steps forward from ${a}: ${a} + ${b} = ${sum}.`,
        })
      );
      const big = 18 + n * 5;
      const small = 7 + n;
      items.push(
        buildMathItem({
          id: `daz_math_calc_${n}_2`,
          classLevel: cls,
          subject: mathSubject,
          chapterOrTopic: 'Subtraction Practice',
          difficulty: 'Medium',
          activityType: 'math_calc',
          title: 'Quick Take-Away',
          prompt: `Subtract carefully using the number pad: ${big} - ${small} = ?`,
          interactivePayload: {
            kind: 'math_calc',
            expression: `${big} - ${small} = ?`,
            numericPlaceholder: 'Enter difference',
          },
          correctAnswer: big - small,
          explanation: `Taking ${small} away from ${big} leaves ${big - small} (${big - small} + ${small} = ${big}).`,
        })
      );
    } else if (n <= 5) {
      const mulA = 12 + n * 3;
      const mulB = n + 3;
      const ans = mulA * mulB;
      items.push(
        buildMathItem({
          id: `daz_math_calc_${n}_1`,
          classLevel: cls,
          subject: mathSubject,
          chapterOrTopic: 'Multiplication Algorithms',
          difficulty: 'Medium',
          activityType: 'math_calc',
          title: 'Mental Product Challenge',
          prompt: `Compute the product: ${mulA} × ${mulB} = ?`,
          interactivePayload: {
            kind: 'math_calc',
            expression: `${mulA} × ${mulB} = ?`,
            numericPlaceholder: 'Type product',
          },
          correctAnswer: ans,
          explanation: `Break ${mulA} into (${mulA - (mulA % 10)} + ${mulA % 10}): (${mulA - (mulA % 10)} × ${mulB}) + (${mulA % 10} × ${mulB}) = ${(mulA - (mulA % 10)) * mulB} + ${(mulA % 10) * mulB} = ${ans}.`,
        })
      );
      const divQ = 14 + n * 4;
      const divD = n + 2;
      items.push(
        buildMathItem({
          id: `daz_math_calc_${n}_2`,
          classLevel: cls,
          subject: mathSubject,
          chapterOrTopic: 'Division & Equal Sharing',
          difficulty: 'Challenging',
          activityType: 'math_calc',
          title: 'Fair Share Division',
          prompt: `${divQ * divD} notebooks are packed equally into ${divD} boxes. How many notebooks are in each box?`,
          interactivePayload: {
            kind: 'math_calc',
            expression: `${divQ * divD} ÷ ${divD} = ?`,
            unitLabel: 'notebooks',
            numericPlaceholder: 'Enter quotient',
          },
          correctAnswer: divQ,
          explanation: `Divide total notebooks by boxes: ${divQ * divD} ÷ ${divD} = ${divQ} notebooks per box.`,
        })
      );
    } else if (n <= 8) {
      const pct = n === 6 ? 25 : n === 7 ? 15 : 20;
      const base = n === 6 ? 240 : n === 7 ? 400 : 650;
      const res = (pct * base) / 100;
      items.push(
        buildMathItem({
          id: `daz_math_calc_${n}_1`,
          classLevel: cls,
          subject: mathSubject,
          chapterOrTopic: 'Percentage & Ratio Application',
          difficulty: 'Medium',
          activityType: 'math_calc',
          title: 'Percentage Calculator Lab',
          prompt: `Find the exact value of ${pct}% of ${base}.`,
          interactivePayload: {
            kind: 'math_calc',
            expression: `${pct}% of ${base} = ?`,
            numericPlaceholder: 'Enter value',
          },
          correctAnswer: res,
          explanation: `${pct}% of ${base} = (${pct} / 100) × ${base} = ${res}.`,
        })
      );
      const negA = -12 - n;
      const posB = 28 + n * 2;
      items.push(
        buildMathItem({
          id: `daz_math_calc_${n}_2`,
          classLevel: cls,
          subject: mathSubject,
          chapterOrTopic: 'Integers & Directed Numbers',
          difficulty: 'Easy',
          activityType: 'math_calc',
          title: 'Integer Temperature Jump',
          prompt: `A cold chamber is at ${negA}°C. Temperature rises by ${posB}°C. What is the new temperature?`,
          interactivePayload: {
            kind: 'math_calc',
            expression: `(${negA}) + ${posB} = ?`,
            unitLabel: '°C',
            numericPlaceholder: 'New °C',
          },
          correctAnswer: negA + posB,
          explanation: `Start at ${negA} on the number line and move ${posB} units right: ${negA} + ${posB} = ${negA + posB}°C.`,
        })
      );
    } else {
      // Class 9 & 10 real algebraic / AP / GST computation
      if (n === 9) {
        items.push(
          buildMathItem({
            id: `daz_math_calc_9_1`,
            classLevel: 'Class 9',
            subject: mathSubject,
            chapterOrTopic: 'Polynomials & Algebraic Identities',
            difficulty: 'Challenging',
            activityType: 'math_calc',
            title: 'Identity Fast Evaluator',
            prompt: `Using (a + b)(a - b) = a² - b², compute the exact value of 53² - 47².`,
            interactivePayload: {
              kind: 'math_calc',
              expression: '53² - 47² = (53 + 47)(53 - 47)',
              numericPlaceholder: 'Enter result',
            },
            correctAnswer: 600,
            explanation: `53² - 47² = (53 + 47)(53 - 47) = 100 × 6 = 600.`,
          })
        );
      } else {
        items.push(
          buildMathItem({
            id: `daz_math_calc_10_1`,
            classLevel: 'Class 10',
            subject: isStd10MHAlgebra ? 'Mathematics – Algebra' : 'Mathematics',
            board: 'Maharashtra',
            applicableBoards: ['Maharashtra'],
            chapterOrTopic: 'Arithmetic Progression (AP)',
            difficulty: 'Challenging',
            activityType: 'math_calc',
            title: 'Nth Term of Arithmetic Progression',
            prompt: `In the AP: 5, 11, 17, 23, ... find the 10th term (t₁₀) using tₙ = a + (n - 1)d.`,
            interactivePayload: {
              kind: 'math_calc',
              expression: 'a = 5, d = 6, n = 10 → t₁₀ = ?',
              numericPlaceholder: 'Enter t₁₀',
            },
            correctAnswer: 59,
            explanation: `First term a = 5, common difference d = 11 - 5 = 6. t₁₀ = 5 + (10 - 1)×6 = 5 + 54 = 59.`,
          })
        );
        items.push(
          buildMathItem({
            id: `daz_math_calc_10_cbse_icse`,
            classLevel: 'Class 10',
            subject: 'Mathematics',
            board: 'CBSE',
            applicableBoards: ['CBSE', 'ICSE', 'Maharashtra'],
            chapterOrTopic: 'Quadratic Equations & Discriminant',
            difficulty: 'Challenging',
            activityType: 'math_calc',
            title: 'Quadratic Discriminant Finder',
            prompt: `Find the discriminant Δ = b² - 4ac for the quadratic equation 2x² - 7x + 3 = 0.`,
            interactivePayload: {
              kind: 'math_calc',
              expression: 'Δ = (-7)² - 4(2)(3) = ?',
              numericPlaceholder: 'Enter Δ',
            },
            correctAnswer: 25,
            explanation: `Here a = 2, b = -7, c = 3. So Δ = (-7)² - 4×2×3 = 49 - 24 = 25 (two distinct real roots).`,
          })
        );
      }
    }

    // 2. Missing Number Equation
    const missAns = n <= 3 ? 5 + n : n <= 6 ? 12 + n : 9 + n;
    const lhsRight = n <= 3 ? 9 : n <= 6 ? 18 : 25;
    const totalEq = missAns + lhsRight;
    items.push(
      buildMathItem({
        id: `daz_math_missing_${n}`,
        classLevel: cls,
        subject: n === 10 ? 'Mathematics' : mathSubject,
        chapterOrTopic: n <= 4 ? 'Number Bonds & Missing Addends' : 'Linear Equations & Balance',
        difficulty: n <= 3 ? 'Easy' : 'Medium',
        activityType: 'missing_number',
        title: 'Fill the Missing Number',
        prompt:
          n <= 5
            ? `Balance the equation by finding the missing box value: [ ? ] + ${lhsRight} = ${totalEq}`
            : `Solve for the unknown box value: 2 × [ ? ] + 6 = ${2 * missAns + 6}`,
        interactivePayload: {
          kind: 'missing_number',
          expression:
            n <= 5
              ? `[ ? ] + ${lhsRight} = ${totalEq}`
              : `2 × [ ? ] + 6 = ${2 * missAns + 6}`,
          numericPlaceholder: 'Missing value',
        },
        correctAnswer: missAns,
        explanation:
          n <= 5
            ? `Subtract ${lhsRight} from ${totalEq}: ${totalEq} - ${lhsRight} = ${missAns}.`
            : `Subtract 6 first: 2 × [?] = ${2 * missAns}. Divide by 2: [?] = ${missAns}.`,
      })
    );

    // 3. Number Arrangement (Interactive Tap-to-Order Ascending/Descending)
    const rawNums =
      n <= 2
        ? [19, 7, 24, 13]
        : n <= 5
          ? [408, 195, 812, 340]
          : n <= 7
            ? [-9, 4, -2, 11]
            : [0.75, 0.08, 0.5, 0.92];
    const ascSorted = [...rawNums].sort((a, b) => a - b).map(String);
    const dir = n % 2 === 0 ? 'desc' : 'asc';
    const expectedOrder = dir === 'desc' ? [...ascSorted].reverse() : ascSorted;
    items.push(
      buildMathItem({
        id: `daz_math_sort_${n}`,
        classLevel: cls,
        subject: mathSubject,
        chapterOrTopic:
          n <= 2
            ? 'Ordering Numbers'
            : n <= 5
              ? '3-Digit Place Value Ordering'
              : n <= 7
                ? 'Comparing Negative & Positive Integers'
                : 'Ordering Decimals',
        difficulty: 'Easy',
        activityType: 'number_sort',
        title: dir === 'asc' ? 'Arrange Smallest to Largest' : 'Arrange Largest to Smallest',
        prompt: `Tap the number tiles in ${dir === 'asc' ? 'ascending (smallest → largest)' : 'descending (largest → smallest)'} order.`,
        interactivePayload: {
          kind: 'number_sort',
          tiles: rawNums.map(String),
          sortDirection: dir,
        },
        correctAnswer: expectedOrder,
        explanation: `Correct ${dir === 'asc' ? 'ascending' : 'descending'} order is: ${expectedOrder.join(' , ')}.`,
      })
    );

    // 4. Tables / Powers Interactive Pair Sprint
    const tableBase = Math.min(12, n + 2);
    const pairs =
      n <= 7
        ? [
            { pairId: 'p1', left: `${tableBase} × 4`, right: `${tableBase * 4}` },
            { pairId: 'p2', left: `${tableBase} × 6`, right: `${tableBase * 6}` },
            { pairId: 'p3', left: `${tableBase} × 8`, right: `${tableBase * 8}` },
            { pairId: 'p4', left: `${tableBase} × 9`, right: `${tableBase * 9}` },
          ]
        : [
            { pairId: 'p1', left: `${n + 3}²`, right: `${(n + 3) * (n + 3)}` },
            { pairId: 'p2', left: `${n + 5}²`, right: `${(n + 5) * (n + 5)}` },
            { pairId: 'p3', left: `√${(n + 6) * (n + 6)}`, right: `${n + 6}` },
            { pairId: 'p4', left: `4³`, right: `64` },
          ];
    items.push(
      buildMathItem({
        id: `daz_math_tables_${n}`,
        classLevel: cls,
        subject: mathSubject,
        chapterOrTopic: n <= 7 ? `Multiplication Table of ${tableBase}` : 'Squares & Square Roots',
        difficulty: n <= 3 ? 'Easy' : 'Medium',
        activityType: 'tables_sprint',
        title: n <= 7 ? `Table of ${tableBase} Match Sprint` : 'Squares & Roots Match Sprint',
        prompt: 'Tap each expression on the left and pair it with its exact value on the right.',
        interactivePayload: {
          kind: 'tables_sprint',
          pairs,
        },
        correctAnswer: Object.fromEntries(pairs.map((p) => [p.pairId, p.right])),
        explanation: pairs.map((p) => `${p.left} = ${p.right}`).join(' • '),
      })
    );

    // 5. Visual Fraction Builder (Clickable SVG slices/bars)
    const fracSpecs = [
      { total: 4, target: 1, mode: 'circle' as const },
      { total: 4, target: 3, mode: 'bar' as const },
      { total: 5, target: 2, mode: 'bar' as const },
      { total: 6, target: 5, mode: 'circle' as const },
      { total: 8, target: 3, mode: 'bar' as const },
      { total: 8, target: 5, mode: 'circle' as const },
      { total: 10, target: 7, mode: 'bar' as const },
      { total: 8, target: 6, mode: 'bar' as const },
      { total: 12, target: 5, mode: 'bar' as const },
      { total: 10, target: 3, mode: 'circle' as const },
    ];
    const fSpec = fracSpecs[n - 1];
    items.push(
      buildMathItem({
        id: `daz_math_frac_${n}`,
        classLevel: cls,
        subject: mathSubject,
        chapterOrTopic: n <= 4 ? 'Half, Quarter & Visual Fractions' : 'Fractions & Equivalent Parts',
        difficulty: n <= 3 ? 'Easy' : 'Medium',
        activityType: 'fraction_builder',
        title: 'Shade the Visual Fraction',
        prompt: `Click the shaded segments so that exactly ${fSpec.target}/${fSpec.total} of the shape is highlighted.`,
        interactivePayload: {
          kind: 'fraction_builder',
          totalParts: fSpec.total,
          targetParts: fSpec.target,
          shapeMode: fSpec.mode,
        },
        correctAnswer: fSpec.target,
        explanation: `Out of ${fSpec.total} equal parts, shading ${fSpec.target} parts represents the fraction ${fSpec.target}/${fSpec.total}.`,
      })
    );

    // 6. Geometry & Measurement Interactive Builder
    if (n <= 4) {
      items.push(
        buildMathItem({
          id: `daz_math_geom_${n}`,
          classLevel: cls,
          subject: mathSubject,
          chapterOrTopic: 'Basic Shapes, Perimeter & Right Angles',
          difficulty: 'Medium',
          activityType: 'geometry_builder',
          title: 'Shape Corner & Angle Lab',
          prompt:
            n <= 2
              ? 'Look at the highlighted geometric shape. How many sides does a Triangle have?'
              : 'Look at the rectangle (Length = 8 cm, Breadth = 5 cm). Calculate its perimeter in cm.',
          interactivePayload: {
            kind: 'geometry_builder',
            geometrySvgKey: n <= 2 ? 'triangle' : 'rectangle',
            unitLabel: n <= 2 ? 'sides' : 'cm',
            numericPlaceholder: n <= 2 ? 'Number of sides' : 'Perimeter in cm',
          },
          correctAnswer: n <= 2 ? 3 : 26,
          explanation:
            n <= 2
              ? 'A triangle always has 3 straight sides and 3 corners (vertices).'
              : 'Perimeter of a rectangle = 2 × (Length + Breadth) = 2 × (8 + 5) = 26 cm.',
        })
      );
    } else if (n <= 8) {
      items.push(
        buildMathItem({
          id: `daz_math_geom_${n}`,
          classLevel: cls,
          subject: mathSubject,
          chapterOrTopic: 'Angles & Triangle Angle-Sum Property',
          difficulty: 'Challenging',
          activityType: 'geometry_builder',
          title: 'Missing Triangle Angle Explorer',
          prompt:
            n === 5
              ? 'A right angle measures how many degrees?'
              : 'In the triangle shown, two interior angles are 65° and 55°. Calculate the third angle in degrees.',
          interactivePayload: {
            kind: 'geometry_builder',
            geometrySvgKey: n === 5 ? 'right_angle' : 'triangle',
            unitLabel: '°',
            numericPlaceholder: 'Degrees',
          },
          correctAnswer: n === 5 ? 90 : 60,
          explanation:
            n === 5
              ? 'A right angle (L-corner) always measures exactly 90°.'
              : 'Sum of interior angles of a triangle = 180°. Third angle = 180° - (65° + 55°) = 180° - 120° = 60°.',
        })
      );
    } else {
      items.push(
        buildMathItem({
          id: `daz_math_geom_${n}`,
          classLevel: cls,
          subject: n === 10 ? 'Mathematics – Geometry' : mathSubject,
          board: n === 10 ? 'Maharashtra' : 'Maharashtra',
          applicableBoards: ['Maharashtra', 'CBSE', 'ICSE'],
          chapterOrTopic: 'Pythagoras Theorem & Mensuration',
          difficulty: 'Challenging',
          activityType: 'geometry_builder',
          title: 'Pythagorean Hypotenuse & Circle Lab',
          prompt:
            n === 9
              ? 'In a right-angled triangle, the two perpendicular sides are 6 cm and 8 cm. Find the hypotenuse length (cm).'
              : 'A circle has diameter 28 cm. Find its radius (cm) used for area & circumference formulas.',
          interactivePayload: {
            kind: 'geometry_builder',
            geometrySvgKey: n === 9 ? 'right_angle' : 'circle_radius',
            unitLabel: 'cm',
            numericPlaceholder: 'Length in cm',
          },
          correctAnswer: n === 9 ? 10 : 14,
          explanation:
            n === 9
              ? 'By Pythagoras Theorem: √(6² + 8²) = √(36 + 64) = √100 = 10 cm.'
              : 'Radius = Diameter ÷ 2 = 28 ÷ 2 = 14 cm.',
        })
      );
      if (n === 10) {
        items.push(
          buildMathItem({
            id: `daz_math_geom_10_cbse_icse`,
            classLevel: 'Class 10',
            subject: 'Mathematics',
            board: 'CBSE',
            applicableBoards: ['CBSE', 'ICSE'],
            chapterOrTopic: 'Coordinate Geometry & Distance Formula',
            difficulty: 'Challenging',
            activityType: 'geometry_builder',
            title: 'Distance Between Two Points',
            prompt: 'Find the distance between the origin (0, 0) and point P(5, 12) on the coordinate plane.',
            interactivePayload: {
              kind: 'geometry_builder',
              geometrySvgKey: 'right_angle',
              unitLabel: 'units',
              numericPlaceholder: 'Distance',
            },
            correctAnswer: 13,
            explanation: 'Distance from origin = √(5² + 12²) = √(25 + 144) = √169 = 13 units.',
          })
        );
      }
    }
  }

  return items;
}
