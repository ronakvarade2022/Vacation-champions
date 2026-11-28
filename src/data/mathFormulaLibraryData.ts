import type { ClassLevel, EducationBoard } from '../types';

export type MathTopicCategoryId =
  | 'all'
  | 'arithmetic_number'
  | 'fractions_decimals'
  | 'ratio_commercial'
  | 'algebra'
  | 'geometry_mensuration'
  | 'trigonometry'
  | 'coordinate_geometry'
  | 'statistics_probability'
  | 'units_conversions';

export interface MathTopicCategoryMeta {
  id: Exclude<MathTopicCategoryId, 'all'>;
  label: string;
  shortDescription: string;
  chapterMatchKeywords: string[];
}

export interface MathFormulaEntry {
  id: string;
  category: Exclude<MathTopicCategoryId, 'all'>;
  title: string;
  formulaExpression: string;
  definitionOrProperty: string;
  ruleAndUnits: string;
  workedExample: string;
  minClass: number; // 1..10
  maxClass: number; // 1..10
  boards: EducationBoard[];
  keywords: string[];
}

export const MATH_TOPIC_CATEGORIES: MathTopicCategoryMeta[] = [
  {
    id: 'arithmetic_number',
    label: 'Arithmetic & Number System',
    shortDescription: 'Place value, divisibility, HCF/LCM, integers, powers & number laws.',
    chapterMatchKeywords: ['number', 'integer', 'whole', 'hcf', 'lcm', 'rational', 'real', 'power', 'exponent', 'surd'],
  },
  {
    id: 'fractions_decimals',
    label: 'Fractions & Decimals',
    shortDescription: 'Proper/improper fractions, decimals, operations & reciprocal rules.',
    chapterMatchKeywords: ['fraction', 'decimal', 'rational'],
  },
  {
    id: 'ratio_commercial',
    label: 'Ratio, Percentage & Commercial Maths',
    shortDescription: 'Unitary method, proportion, profit/loss, discount, GST, SI & CI.',
    chapterMatchKeywords: ['ratio', 'proportion', 'percentage', 'profit', 'interest', 'financial', 'comparing', 'direct', 'inverse'],
  },
  {
    id: 'algebra',
    label: 'Algebra & Equations',
    shortDescription: 'Algebraic identities, linear & quadratic equations, polynomials & progressions.',
    chapterMatchKeywords: ['algebra', 'equation', 'polynomial', 'linear', 'quadratic', 'arithmetic progression', 'expression', 'factor'],
  },
  {
    id: 'geometry_mensuration',
    label: 'Geometry & Mensuration',
    shortDescription: 'Triangles, circles, perimeter, area, surface area, volume & Pythagoras.',
    chapterMatchKeywords: ['shape', 'angle', 'triangle', 'circle', 'perimeter', 'area', 'volume', 'surface', 'mensuration', 'pythagoras', 'similarity', 'quadrilateral', 'symmetry'],
  },
  {
    id: 'trigonometry',
    label: 'Trigonometry',
    shortDescription: 'Trigonometric ratios, standard angle values & fundamental identities.',
    chapterMatchKeywords: ['trigonometry'],
  },
  {
    id: 'coordinate_geometry',
    label: 'Coordinate Geometry',
    shortDescription: 'Cartesian plane, distance, midpoint, section & slope formulas.',
    chapterMatchKeywords: ['coordinate', 'graph', 'cartesian'],
  },
  {
    id: 'statistics_probability',
    label: 'Statistics & Probability',
    shortDescription: 'Mean, median, mode, grouped data & classical probability.',
    chapterMatchKeywords: ['data', 'statistics', 'probability', 'mean', 'graph'],
  },
  {
    id: 'units_conversions',
    label: 'Units & Conversions',
    shortDescription: 'Metric length, mass, capacity, speed, time & temperature scales.',
    chapterMatchKeywords: ['measure', 'measurement', 'length', 'weight', 'mass', 'capacity', 'time', 'money'],
  },
];

export const ALL_CLASS_LEVELS: ClassLevel[] = [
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

export function classLevelToNumber(level: ClassLevel): number {
  const num = Number(level.replace(/[^0-9]/g, ''));
  return Number.isFinite(num) && num >= 1 ? num : 1;
}

export const MATH_FORMULA_ENTRIES: MathFormulaEntry[] = [
  // Arithmetic & Number System
  {
    id: 'mf-arith-1',
    category: 'arithmetic_number',
    title: 'Commutative & Associative Laws',
    formulaExpression: 'a + b = b + a   |   a × b = b × a   |   (a + b) + c = a + (b + c)',
    definitionOrProperty: 'Order or grouping of terms does not change the sum or product of whole numbers.',
    ruleAndUnits: 'Applies to addition and multiplication; does NOT apply to subtraction or division.',
    workedExample: '25 + 48 + 75 = (25 + 75) + 48 = 100 + 48 = 148.',
    minClass: 1,
    maxClass: 7,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['addition', 'multiplication', 'commutative', 'associative', 'whole numbers'],
  },
  {
    id: 'mf-arith-2',
    category: 'arithmetic_number',
    title: 'Division Algorithm (Euclidean Check)',
    formulaExpression: 'Dividend = (Divisor × Quotient) + Remainder   (0 ≤ Remainder < Divisor)',
    definitionOrProperty: 'Fundamental relationship linking every integer division step.',
    ruleAndUnits: 'Remainder must always be strictly less than the Divisor.',
    workedExample: '87 ÷ 12: Quotient = 7, Remainder = 3 → Check: (12 × 7) + 3 = 84 + 3 = 87.',
    minClass: 3,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['division', 'quotient', 'remainder', 'euclid'],
  },
  {
    id: 'mf-arith-3',
    category: 'arithmetic_number',
    title: 'HCF & LCM Product Property',
    formulaExpression: 'HCF(a, b) × LCM(a, b) = a × b',
    definitionOrProperty: 'For any two positive integers, the product of their Highest Common Factor and Lowest Common Multiple equals their product.',
    ruleAndUnits: 'Valid strictly for TWO positive integers (not directly for three numbers).',
    workedExample: 'For 12 and 18: HCF = 6, LCM = 36 → 6 × 36 = 216 and 12 × 18 = 216.',
    minClass: 5,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['hcf', 'lcm', 'gcd', 'factors', 'multiples'],
  },
  {
    id: 'mf-arith-4',
    category: 'arithmetic_number',
    title: 'Laws of Exponents (Indices)',
    formulaExpression: 'a^m × a^n = a^(m+n)   |   a^m / a^n = a^(m−n)   |   (a^m)^n = a^(mn)   |   a^0 = 1',
    definitionOrProperty: 'Standard power manipulation laws for non-zero base a and integer/rational exponents m, n.',
    ruleAndUnits: 'Base must be non-zero for negative or zero exponents (a ≠ 0).',
    workedExample: '2^3 × 2^4 = 2^(3+4) = 2^7 = 128.',
    minClass: 7,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['exponents', 'indices', 'powers'],
  },

  // Fractions & Decimals
  {
    id: 'mf-frac-1',
    category: 'fractions_decimals',
    title: 'Fraction Addition & Subtraction (Unlike Denominators)',
    formulaExpression: 'a/b ± c/d = (a×d ± c×b) / (b×d)',
    definitionOrProperty: 'Convert fractions to a common denominator (LCM of b and d) before adding or subtracting numerators.',
    ruleAndUnits: 'Always simplify final fraction to its lowest form (HCF = 1).',
    workedExample: '2/3 + 1/4 = (8 + 3) / 12 = 11/12.',
    minClass: 4,
    maxClass: 8,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['fraction', 'numerator', 'denominator', 'lcm'],
  },
  {
    id: 'mf-frac-2',
    category: 'fractions_decimals',
    title: 'Division of Fractions (Reciprocal Rule)',
    formulaExpression: '(a/b) ÷ (c/d) = (a/b) × (d/c)',
    definitionOrProperty: 'Dividing by a non-zero fraction equals multiplying by its multiplicative inverse (reciprocal).',
    ruleAndUnits: 'c ≠ 0, b ≠ 0, d ≠ 0.',
    workedExample: '(3/5) ÷ (9/10) = (3/5) × (10/9) = 30/45 = 2/3.',
    minClass: 5,
    maxClass: 8,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['fraction division', 'reciprocal', 'multiplicative inverse'],
  },

  // Ratio, Percentage & Commercial Maths
  {
    id: 'mf-comm-1',
    category: 'ratio_commercial',
    title: 'Percentage & Percentage Change',
    formulaExpression: 'Percent = (Part / Whole) × 100%   |   % Change = (|New − Old| / Old) × 100%',
    definitionOrProperty: 'Expresses a quantity per hundred parts (%).',
    ruleAndUnits: 'Always divide by the ORIGINAL (Old) base value when computing % increase or decrease.',
    workedExample: 'Marks improved from 40 to 50 → % Increase = (10 / 40) × 100 = 25%.',
    minClass: 5,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['percentage', 'ratio', 'increase', 'decrease'],
  },
  {
    id: 'mf-comm-2',
    category: 'ratio_commercial',
    title: 'Profit, Loss & Discount Formulas',
    formulaExpression: 'Profit % = (Profit / CP) × 100   |   Loss % = (Loss / CP) × 100   |   Discount = MP − SP',
    definitionOrProperty: 'CP = Cost Price, SP = Selling Price, MP = Marked Price.',
    ruleAndUnits: 'Profit/Loss % is always calculated on CP; Discount % is always calculated on Marked Price (MP).',
    workedExample: 'CP = ₹500, SP = ₹575 → Profit = ₹75 → Profit % = (75 / 500) × 100 = 15%.',
    minClass: 6,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['profit', 'loss', 'discount', 'cost price', 'selling price', 'gst'],
  },
  {
    id: 'mf-comm-3',
    category: 'ratio_commercial',
    title: 'Simple Interest & Compound Interest',
    formulaExpression: 'SI = (P × R × T) / 100   |   CI Amount A = P(1 + R/100)^n   |   CI = A − P',
    definitionOrProperty: 'P = Principal, R = Annual Rate %, T or n = Time in years.',
    ruleAndUnits: 'For half-yearly compounding, use R/2 and 2n periods.',
    workedExample: 'P = ₹2000, R = 10%, T = 2 yrs → SI = ₹400; CI = 2000(1.1)² − 2000 = ₹420.',
    minClass: 7,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['simple interest', 'compound interest', 'principal', 'rate'],
  },

  // Algebra & Equations
  {
    id: 'mf-alg-1',
    category: 'algebra',
    title: 'Standard Algebraic Expansion Identities',
    formulaExpression: '(a + b)² = a² + 2ab + b²   |   (a − b)² = a² − 2ab + b²   |   a² − b² = (a + b)(a − b)',
    definitionOrProperty: 'Core polynomial expansion and factorization identities valid for all real numbers.',
    ruleAndUnits: 'Also useful for fast mental arithmetic: 98² = (100 − 2)² = 10000 − 400 + 4 = 9604.',
    workedExample: '53² − 47² = (53 + 47)(53 − 47) = 100 × 6 = 600.',
    minClass: 7,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['algebra', 'identities', 'expansion', 'factorization', 'polynomial'],
  },
  {
    id: 'mf-alg-2',
    category: 'algebra',
    title: 'Cubic Identities',
    formulaExpression: '(a + b)³ = a³ + b³ + 3ab(a + b)   |   a³ + b³ = (a + b)(a² − ab + b²)',
    definitionOrProperty: 'Identities used to expand binomials of degree 3 and factor sum/difference of cubes.',
    ruleAndUnits: 'For (a − b)³ = a³ − b³ − 3ab(a − b) and a³ − b³ = (a − b)(a² + ab + b²).',
    workedExample: '11³ = (10 + 1)³ = 1000 + 1 + 30(11) = 1331.',
    minClass: 8,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['cube', 'polynomial', 'factorization'],
  },
  {
    id: 'mf-alg-3',
    category: 'algebra',
    title: 'Quadratic Formula & Discriminant (Δ)',
    formulaExpression: 'x = (−b ± √(b² − 4ac)) / (2a)   |   Discriminant Δ = b² − 4ac',
    definitionOrProperty: 'Gives exact roots of ax² + bx + c = 0 (a ≠ 0). Δ > 0: 2 real distinct roots; Δ = 0: equal roots; Δ < 0: no real roots.',
    ruleAndUnits: 'Sum of roots = −b/a; Product of roots = c/a.',
    workedExample: 'x² − 5x + 6 = 0: Δ = 25 − 24 = 1 → x = (5 ± 1)/2 → x = 3 or x = 2.',
    minClass: 9,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['quadratic', 'roots', 'discriminant', 'equations'],
  },
  {
    id: 'mf-alg-4',
    category: 'algebra',
    title: 'Arithmetic Progression (A.P.) nth Term & Sum',
    formulaExpression: 't_n = a + (n − 1)d   |   S_n = (n/2)[2a + (n − 1)d] = (n/2)(a + l)',
    definitionOrProperty: 'First term a, common difference d, n = number of terms, l = last term.',
    ruleAndUnits: 'd = t_(k+1) − t_k stays constant throughout the progression.',
    workedExample: 'AP: 3, 7, 11, ... (a=3, d=4) → t₁₀ = 3 + 9(4) = 39.',
    minClass: 10,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['arithmetic progression', 'ap', 'sequence', 'series'],
  },

  // Geometry & Mensuration
  {
    id: 'mf-geo-1',
    category: 'geometry_mensuration',
    title: 'Perimeter & Area of Square and Rectangle',
    formulaExpression: 'Square: P = 4s, A = s²   |   Rectangle: P = 2(l + b), A = l × b',
    definitionOrProperty: 'Perimeter is boundary length around a closed figure; Area is enclosed surface region.',
    ruleAndUnits: 'Perimeter in linear units (cm, m); Area in square units (cm², m²).',
    workedExample: 'Rectangle l = 12 cm, b = 5 cm → P = 2(17) = 34 cm, A = 60 cm².',
    minClass: 2,
    maxClass: 8,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['perimeter', 'area', 'square', 'rectangle'],
  },
  {
    id: 'mf-geo-2',
    category: 'geometry_mensuration',
    title: 'Area of Triangle & Heron’s Formula',
    formulaExpression: 'A = ½ × base × height   |   Heron: A = √[s(s − a)(s − b)(s − c)],  s = (a+b+c)/2',
    definitionOrProperty: 'Calculates area of any triangle using base–altitude or all three side lengths.',
    ruleAndUnits: 'Sum of interior angles of every triangle = 180°.',
    workedExample: 'Right triangle with sides 3, 4, 5: s = 6 → A = √(6×3×2×1) = √36 = 6 sq. units.',
    minClass: 5,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['triangle', 'area', 'heron', 'angles'],
  },
  {
    id: 'mf-geo-3',
    category: 'geometry_mensuration',
    title: 'Pythagoras Theorem',
    formulaExpression: '(Hypotenuse)² = (Base)² + (Perpendicular)²   →   c² = a² + b²',
    definitionOrProperty: 'In every right-angled triangle, the square of the longest side (opposite 90°) equals the sum of squares of the other two sides.',
    ruleAndUnits: 'Common Pythagorean triplets: (3,4,5), (5,12,13), (8,15,17), (7,24,25).',
    workedExample: 'Legs 5 cm and 12 cm → Hypotenuse = √(25 + 144) = √169 = 13 cm.',
    minClass: 7,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['pythagoras', 'right triangle', 'hypotenuse'],
  },
  {
    id: 'mf-geo-4',
    category: 'geometry_mensuration',
    title: 'Circle Circumference, Area & Sector',
    formulaExpression: 'C = 2πr   |   A = πr²   |   Arc Length = (θ/360°)×2πr   |   Sector Area = (θ/360°)×πr²',
    definitionOrProperty: 'r = radius, d = 2r diameter, π ≈ 22/7 or 3.14, θ = central angle in degrees.',
    ruleAndUnits: 'Arc length in cm/m; Area & Sector Area in cm²/m².',
    workedExample: 'r = 7 cm (take π = 22/7) → C = 2×(22/7)×7 = 44 cm; A = (22/7)×49 = 154 cm².',
    minClass: 5,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['circle', 'circumference', 'radius', 'sector', 'arc'],
  },
  {
    id: 'mf-geo-5',
    category: 'geometry_mensuration',
    title: '3D Mensuration: Cylinder, Cone & Sphere',
    formulaExpression: 'Cylinder V = πr²h, TSA = 2πr(r+h) | Cone V = ⅓πr²h, CSA = πrl | Sphere V = 4/3πr³, SA = 4πr²',
    definitionOrProperty: 'Slant height of cone l = √(r² + h²). CSA = Curved Surface Area, TSA = Total Surface Area.',
    ruleAndUnits: 'Volume is measured in cubic units (cm³, m³); 1,000 cm³ = 1 Litre.',
    workedExample: 'Cylinder r = 7 cm, h = 10 cm → V = (22/7)×49×10 = 1,540 cm³.',
    minClass: 8,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['cylinder', 'cone', 'sphere', 'volume', 'surface area', 'mensuration'],
  },

  // Trigonometry
  {
    id: 'mf-trig-1',
    category: 'trigonometry',
    title: 'Fundamental Trigonometric Ratios (SOH-CAH-TOA)',
    formulaExpression: 'sin θ = Opp / Hyp   |   cos θ = Adj / Hyp   |   tan θ = Opp / Adj = sin θ / cos θ',
    definitionOrProperty: 'Defined for an acute angle θ in a right-angled triangle; reciprocals are cosec θ, sec θ, cot θ.',
    ruleAndUnits: 'Ratios are dimensionless pure numbers.',
    workedExample: 'In a 3-4-5 triangle with Opposite = 3, Adjacent = 4, Hyp = 5: sin θ = 3/5, cos θ = 4/5.',
    minClass: 9,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['trigonometry', 'sin', 'cos', 'tan'],
  },
  {
    id: 'mf-trig-2',
    category: 'trigonometry',
    title: 'Pythagorean Trigonometric Identities',
    formulaExpression: 'sin²θ + cos²θ = 1   |   1 + tan²θ = sec²θ   |   1 + cot²θ = cosec²θ',
    definitionOrProperty: 'Fundamental identities true for all angles θ where the ratios are defined.',
    ruleAndUnits: 'Note that cos(90° − θ) = sin θ and sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2.',
    workedExample: 'If sin θ = 5/13 (acute), cos θ = √(1 − 25/169) = √(144/169) = 12/13.',
    minClass: 10,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['trigonometry', 'identities', 'angles'],
  },

  // Coordinate Geometry
  {
    id: 'mf-coord-1',
    category: 'coordinate_geometry',
    title: 'Distance, Midpoint & Section Formulas',
    formulaExpression: 'd = √[(x₂−x₁)² + (y₂−y₁)²]   |   Mid = ((x₁+x₂)/2, (y₁+y₂)/2)',
    definitionOrProperty: 'Internal section point dividing join of (x₁,y₁) and (x₂,y₂) in ratio m:n is ((mx₂+nx₁)/(m+n), (my₂+ny₁)/(m+n)).',
    ruleAndUnits: 'Slope of line m = (y₂ − y₁) / (x₂ − x₁) when x₂ ≠ x₁.',
    workedExample: 'Distance from (1, 2) to (4, 6) = √[(4−1)² + (6−2)²] = √(9 + 16) = 5 units.',
    minClass: 9,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['coordinate', 'distance formula', 'midpoint', 'section', 'slope'],
  },

  // Statistics & Probability
  {
    id: 'mf-stat-1',
    category: 'statistics_probability',
    title: 'Mean, Median & Mode of Data',
    formulaExpression: 'Mean x̄ = (Σ x_i) / N   |   Grouped Mean = (Σ f_i x_i) / (Σ f_i)   |   Mode = 3·Median − 2·Mean',
    definitionOrProperty: 'Measures of central tendency summarising a dataset using average, middle observation, or most frequent score.',
    ruleAndUnits: 'Always arrange raw data in ascending order before finding the Median.',
    workedExample: 'Data: 4, 6, 8, 10, 12 → Mean = 40 / 5 = 8; Median = 8.',
    minClass: 6,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['statistics', 'mean', 'median', 'mode', 'data handling'],
  },
  {
    id: 'mf-stat-2',
    category: 'statistics_probability',
    title: 'Classical Probability Formula',
    formulaExpression: 'P(E) = (Number of favourable outcomes) / (Total number of possible outcomes)',
    definitionOrProperty: 'Quantifies likelihood of event E in a sample space S with equally likely outcomes.',
    ruleAndUnits: '0 ≤ P(E) ≤ 1 always, and P(E) + P(not E) = 1.',
    workedExample: 'Rolling a die: P(even number {2,4,6}) = 3 / 6 = 1 / 2 = 0.5.',
    minClass: 8,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['probability', 'sample space', 'event'],
  },

  // Units & Conversions
  {
    id: 'mf-unit-1',
    category: 'units_conversions',
    title: 'Metric Length, Mass & Capacity Scale',
    formulaExpression: '1 km = 1000 m = 100,000 cm   |   1 kg = 1000 g   |   1 Litre = 1000 mL = 1000 cm³',
    definitionOrProperty: 'Standard decimal prefixes: Kilo (1000), Hecto (100), Deca (10), Base unit, Deci (0.1), Centi (0.01), Milli (0.001).',
    ruleAndUnits: 'Multiply by powers of 10 going down to smaller units; divide going up to larger units.',
    workedExample: '2.45 kg = 2.45 × 1000 = 2,450 g.',
    minClass: 1,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['measurement', 'length', 'weight', 'mass', 'capacity', 'conversions'],
  },
  {
    id: 'mf-unit-2',
    category: 'units_conversions',
    title: 'Speed, Distance, Time & Unit Conversion',
    formulaExpression: 'Speed = Distance / Time   |   km/h × (5/18) = m/s   |   m/s × (18/5) = km/h',
    definitionOrProperty: 'Relates rate of motion to total path travelled and elapsed duration.',
    ruleAndUnits: 'Keep distance & time units consistent before dividing (e.g., metres with seconds or km with hours).',
    workedExample: '72 km/h = 72 × (5/18) = 20 m/s.',
    minClass: 5,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['speed', 'distance', 'time', 'conversion'],
  },
  {
    id: 'mf-arith-5',
    category: 'arithmetic_number',
    title: 'Addition, Subtraction & Inverse Check Rules',
    formulaExpression: 'Minuend − Subtrahend = Difference   →   Check: Difference + Subtrahend = Minuend',
    definitionOrProperty: 'Addition combines quantities into a Total (Sum); Subtraction finds the difference or remaining balance.',
    ruleAndUnits: 'Always align digits strictly by Place Value (Ones, Tens, Hundreds, Thousands) before adding or borrowing.',
    workedExample: '842 − 359 = 483 → Verification: 483 + 359 = 842.',
    minClass: 1,
    maxClass: 6,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['addition', 'subtraction', 'place value', 'carry', 'borrow'],
  },
  {
    id: 'mf-arith-6',
    category: 'arithmetic_number',
    title: 'Factors, Multiples & Prime Divisibility Rules',
    formulaExpression: 'Divisible by 2 (even last digit) | by 3 (sum of digits ÷ 3) | by 5 (ends in 0 or 5) | by 9 (sum of digits ÷ 9)',
    definitionOrProperty: 'A Factor divides a number exactly with zero remainder; a Multiple is obtained by multiplying a number by 1, 2, 3...',
    ruleAndUnits: '1 is a factor of every number; every number is both the greatest factor and smallest multiple of itself.',
    workedExample: 'Factors of 24 = {1, 2, 3, 4, 6, 8, 12, 24}; First 4 Multiples of 24 = 24, 48, 72, 96.',
    minClass: 3,
    maxClass: 8,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['factors', 'multiples', 'prime', 'composite', 'divisibility'],
  },
  {
    id: 'mf-arith-7',
    category: 'arithmetic_number',
    title: 'Integers & Rational Numbers Sign Laws',
    formulaExpression: '(+) × (+) = (+)  |  (−) × (−) = (+)  |  (+) × (−) = (−)  |  Rational = p/q (p, q ∈ ℤ, q ≠ 0)',
    definitionOrProperty: 'Integers include negative whole numbers, 0, and positive whole numbers. Rational numbers are ratios of integers.',
    ruleAndUnits: 'Adding two negatives keeps the negative sign; multiplying or dividing two negatives yields a positive result.',
    workedExample: '(−14) + (+6) = −8  |  (−7) × (−8) = +56  |  (−3/4) + (5/4) = 2/4 = 1/2.',
    minClass: 6,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['integers', 'rational numbers', 'negative', 'number line', 'signs'],
  },
  {
    id: 'mf-frac-3',
    category: 'fractions_decimals',
    title: 'Decimal Place Value, Multiplication & Division',
    formulaExpression: '0.1 = 1/10 (Tenths) | 0.01 = 1/100 (Hundredths) | Multiply by 10^k → Shift decimal k places RIGHT',
    definitionOrProperty: 'Decimals represent fractions whose denominators are powers of 10 (10, 100, 1000).',
    ruleAndUnits: 'When dividing by a decimal, shift the decimal point equally in both dividend and divisor to make the divisor a whole number.',
    workedExample: '3.75 × 100 = 375  |  4.8 ÷ 0.12 = 480 ÷ 12 = 40.',
    minClass: 4,
    maxClass: 8,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['decimals', 'tenths', 'hundredths', 'place value'],
  },
  {
    id: 'mf-comm-4',
    category: 'ratio_commercial',
    title: 'Ratio, Proportion & Unitary Method',
    formulaExpression: 'a : b :: c : d  ⇔  a/b = c/d  ⇔  Product of Extremes (a × d) = Product of Means (b × c)',
    definitionOrProperty: 'Ratio compares two quantities of the same kind and unit; Proportion states that two ratios are equal.',
    ruleAndUnits: 'In the Unitary Method: first divide to find the value of 1 unit, then multiply to find the value of required units.',
    workedExample: 'If 6 notebooks cost ₹180 → 1 notebook = 180 ÷ 6 = ₹30 → 10 notebooks = 30 × 10 = ₹300.',
    minClass: 5,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['ratio', 'proportion', 'unitary method', 'extremes', 'means'],
  },
  {
    id: 'mf-alg-5',
    category: 'algebra',
    title: 'Linear Equations in One & Two Variables',
    formulaExpression: 'ax + b = c  ⇒  x = (c − b) / a   (a ≠ 0)   |   Two variables: a₁x + b₁y = c₁, a₂x + b₂y = c₂',
    definitionOrProperty: 'Transposing a term across "=" reverses its operation (+ ↔ −, × ↔ ÷).',
    ruleAndUnits: 'Always substitute your final value of x back into LHS to verify LHS = RHS.',
    workedExample: '3x − 7 = 14 → 3x = 21 → x = 7. Check: 3(7) − 7 = 21 − 7 = 14.',
    minClass: 6,
    maxClass: 10,
    boards: ['Maharashtra', 'CBSE', 'ICSE'],
    keywords: ['linear equation', 'equations', 'variable', 'transposition'],
  },
];

// ============================================================================
// INTERACTIVE MULTIPLICATION TABLES (1 TO 200)
// ============================================================================
export interface MultiplicationTableRow {
  multiplier: number;
  product: number;
  expression: string;
  spokenEnglish: string;
  spokenMarathi: string;
  spokenHindi: string;
}

export interface MultiplicationTablePacket {
  baseNumber: number;
  rows: MultiplicationTableRow[];
  mentalMathTip: string;
  practiceQuestions: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export function getMultiplicationTableData(num: number): MultiplicationTablePacket {
  const n = Math.max(1, Math.min(200, Math.round(num || 1)));
  const tensPart = Math.floor(n / 10) * 10;
  const unitsPart = n % 10;

  const rows: MultiplicationTableRow[] = Array.from({ length: 10 }, (_, idx) => {
    const m = idx + 1;
    const prod = n * m;
    return {
      multiplier: m,
      product: prod,
      expression: `${n} × ${m} = ${prod}`,
      spokenEnglish: `${n} times ${m} equals ${prod}`,
      spokenMarathi: `${n} गुणिले ${m} बरोबर ${prod}`,
      spokenHindi: `${n} गुणा ${m} बराबर ${prod}`,
    };
  });

  const mentalMathTip =
    n <= 20
      ? `Memorise the core rhythmic multiples of ${n}. Notice that ${n} × 5 = ${n * 5} (half of ${n * 10}) and ${n} × 9 = ${n * 10} − ${n} = ${n * 9}.`
      : unitsPart === 0
      ? `Since ${n} ends in zero, multiply by ${n / 10} first and append a 0 at the end (e.g., ${n} × 7 = (${n / 10} × 7) × 10 = ${n * 7}).`
      : `Split ${n} into (${tensPart} + ${unitsPart}) using the Distributive Law: ${n} × k = (${tensPart} × k) + (${unitsPart} × k). For example, ${n} × 6 = ${tensPart * 6} + ${unitsPart * 6} = ${n * 6}.`;

  const practiceQuestions = [
    {
      id: `tbl-${n}-q1`,
      question: `What is ${n} × 7?`,
      options: [`${n * 6}`, `${n * 7}`, `${n * 7 + n}`, `${n * 8}`],
      correctIndex: 1,
      explanation: `Using place-value decomposition: (${tensPart} × 7) + (${unitsPart} × 7) = ${tensPart * 7} + ${unitsPart * 7} = ${n * 7}.`,
    },
    {
      id: `tbl-${n}-q2`,
      question: `If a school orders 9 boxes with ${n} notebooks in each box, how many notebooks are there in total?`,
      options: [`${n * 8}`, `${n * 9 - 10}`, `${n * 9}`, `${n * 10}`],
      correctIndex: 2,
      explanation: `${n} × 9 = (${n} × 10) − ${n} = ${n * 10} − ${n} = ${n * 9} notebooks.`,
    },
  ];

  return { baseNumber: n, rows, mentalMathTip, practiceQuestions };
}

// ============================================================================
// SQUARES & SQUARE ROOTS (1 TO 100)
// ============================================================================
export interface SquareAndRootEntry {
  n: number;
  square: number;
  squareRootFormatted: string;
  isPerfectSquare: boolean;
  simplifiedRadical: string;
  explanation: string;
  workedExample: string;
}

function getPrimeFactorizationString(num: number): string {
  if (num === 1) return '1';
  let rem = num;
  const factors: number[] = [];
  for (let d = 2; d * d <= rem; d++) {
    while (rem % d === 0) {
      factors.push(d);
      rem = Math.floor(rem / d);
    }
  }
  if (rem > 1) factors.push(rem);
  return factors.join(' × ');
}

function getSimplifiedSquareRadical(num: number): string {
  let largestSquareRoot = 1;
  for (let k = 1; k * k <= num; k++) {
    if (num % (k * k) === 0) {
      largestSquareRoot = k;
    }
  }
  const inside = num / (largestSquareRoot * largestSquareRoot);
  if (inside === 1) return `${largestSquareRoot} (Exact Integer)`;
  if (largestSquareRoot === 1) return `√${num}`;
  return `${largestSquareRoot}√${inside}`;
}

export function getSquareAndRootData(num: number): SquareAndRootEntry {
  const n = Math.max(1, Math.min(100, Math.round(num || 1)));
  const sq = n * n;
  const rootVal = Math.sqrt(n);
  const exactRoot = Math.round(rootVal);
  const isPerfect = exactRoot * exactRoot === n;
  const factorsStr = getPrimeFactorizationString(n);
  const simplifiedRadical = getSimplifiedSquareRadical(n);
  const tens = Math.floor(n / 10) * 10;
  const units = n % 10;

  const explanation = isPerfect
    ? `${n} is a Perfect Square because its prime factorization (${factorsStr}) pairs up completely: √${n} = ${exactRoot}. And the square of ${n} is ${n}² = ${n} × ${n} = ${sq}.`
    : `Square of ${n}: ${n}² = ${n} × ${n} = ${sq}. For √${n}, prime factors are (${factorsStr}), which simplifies to ${simplifiedRadical} ≈ ${rootVal.toFixed(4)} by the Long Division method.`;

  const workedExample =
    n <= 10
      ? `Area of a square with side ${n} cm = ${n}² = ${sq} cm². Conversely, a square of area ${n} cm² has side √${n} ≈ ${isPerfect ? exactRoot : rootVal.toFixed(3)} cm.`
      : `Mental Square using (a + b)²: ${n}² = (${tens} + ${units})² = ${tens * tens} + 2(${tens})(${units}) + ${units * units} = ${sq}.`;

  return {
    n,
    square: sq,
    squareRootFormatted: isPerfect ? `${exactRoot}` : rootVal.toFixed(4),
    isPerfectSquare: isPerfect,
    simplifiedRadical,
    explanation,
    workedExample,
  };
}

export const ALL_SQUARES_AND_ROOTS_1_TO_100: SquareAndRootEntry[] = Array.from(
  { length: 100 },
  (_, idx) => getSquareAndRootData(idx + 1)
);

// ============================================================================
// CUBES & CUBE ROOTS (1 TO 100)
// ============================================================================
export interface CubeAndRootEntry {
  n: number;
  cube: number;
  cubeRootFormatted: string;
  isPerfectCube: boolean;
  explanation: string;
  workedExample: string;
}

export function getCubeAndRootData(num: number): CubeAndRootEntry {
  const n = Math.max(1, Math.min(100, Math.round(num || 1)));
  const cb = n * n * n;
  const cbrtVal = Math.cbrt(n);
  const exactCbrt = Math.round(cbrtVal);
  const isPerfect = exactCbrt * exactCbrt * exactCbrt === n;
  const factorsStr = getPrimeFactorizationString(n);

  const explanation = isPerfect
    ? `${n} is a Perfect Cube! Prime factors (${factorsStr}) form complete triplets, so ∛${n} = ${exactCbrt}. And the cube of ${n} is ${n}³ = ${n} × ${n} × ${n} = ${cb.toLocaleString('en-IN')}.`
    : `Cube of ${n}: ${n}³ = ${n} × ${n} × ${n} = ${cb.toLocaleString('en-IN')} (so ∛${cb.toLocaleString('en-IN')} = ${n}). The cube root of ${n} is ∛${n} ≈ ${cbrtVal.toFixed(4)}.`;

  const workedExample = `Volume of a cube of edge ${n} cm is V = ${n}³ = ${cb.toLocaleString('en-IN')} cm³. Therefore, if a cubical tank has volume ${cb.toLocaleString('en-IN')} cm³, its edge length is ∛${cb.toLocaleString('en-IN')} = ${n} cm.`;

  return {
    n,
    cube: cb,
    cubeRootFormatted: isPerfect ? `${exactCbrt}` : cbrtVal.toFixed(4),
    isPerfectCube: isPerfect,
    explanation,
    workedExample,
  };
}

export const ALL_CUBES_AND_ROOTS_1_TO_100: CubeAndRootEntry[] = Array.from(
  { length: 100 },
  (_, idx) => getCubeAndRootData(idx + 1)
);

export function getMathFormulaPracticeQuestion(entry: MathFormulaEntry): {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
} {
  return {
    id: `quiz-${entry.id}`,
    question: `Identify the correct formula and rule for "${entry.title}":`,
    options: [
      entry.formulaExpression,
      'Multiply all terms by zero and subtract the unit',
      'Divide the perimeter by zero without matching units',
      'Add unrelated units without conversion',
    ],
    correctIndex: 0,
    explanation: `${entry.definitionOrProperty} Worked Example: ${entry.workedExample}`,
  };
}

