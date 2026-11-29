import type { ClassLevel, EducationBoard, InstructionMedium, SubjectName } from '../../types';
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

function makeSciItem(params: {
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
    domainGroup: 'Science',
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

export function buildCuratedScienceEvsActivities(): DailyActivityItem[] {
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
    const n = parseInt(cls.replace('Class ', ''), 10) || 1;
    const sciSubject: SubjectName =
      n <= 2
        ? 'Environmental Studies'
        : n <= 5
          ? 'Science'
          : n <= 8
            ? 'Science'
            : 'Physics';
    const bioSubject: SubjectName =
      n <= 2
        ? 'Environmental Studies'
        : n <= 5
          ? 'Science'
          : n <= 8
            ? 'Biology'
            : 'Biology';
    const chemSubject: SubjectName =
      n <= 2
        ? 'Environmental Studies'
        : n <= 5
          ? 'Science'
          : n <= 8
            ? 'Chemistry'
            : 'Chemistry';

    // 1. Diagram Identification & Interactive SVG Hotspot Labelling
    if (n <= 4) {
      items.push(
        makeSciItem({
          id: `daz_sci_diag_plant_${n}`,
          classLevel: cls,
          subject: n <= 2 ? 'Environmental Studies' : 'Science',
          chapterOrTopic: 'Parts of a Flowering Plant',
          difficulty: 'Easy',
          activityType: 'diagram_label',
          title: 'Label the Plant Diagram',
          prompt: 'Tap a label chip, then tap each numbered pin (1, 2, 3, 4) on the plant diagram to label every part.',
          interactivePayload: {
            kind: 'diagram_label',
            svgSceneKey: 'plant_parts',
            hotspots: [
              { id: 'hp1', x: 150, y: 34, correctLabel: 'Flower' },
              { id: 'hp2', x: 96, y: 92, correctLabel: 'Leaf' },
              { id: 'hp3', x: 150, y: 112, correctLabel: 'Stem' },
              { id: 'hp4', x: 150, y: 170, correctLabel: 'Roots' },
            ],
            labelBank: ['Leaf', 'Roots', 'Flower', 'Stem'],
          },
          correctAnswer: {
            hp1: 'Flower',
            hp2: 'Leaf',
            hp3: 'Stem',
            hp4: 'Roots',
          },
          explanation:
            'Roots absorb water from soil, the Stem supports the plant, Leaves make food by photosynthesis, and the Flower produces seeds.',
        })
      );
    } else if (n <= 7) {
      items.push(
        makeSciItem({
          id: `daz_sci_diag_water_${n}`,
          classLevel: cls,
          subject: sciSubject,
          chapterOrTopic: 'Water Cycle & Atmospheric Processes',
          difficulty: 'Medium',
          activityType: 'diagram_label',
          title: 'Water Cycle Diagram Labeller',
          prompt: 'Assign each stage label (Evaporation, Condensation, Precipitation, Collection) to its pin on the diagram.',
          interactivePayload: {
            kind: 'diagram_label',
            svgSceneKey: 'water_cycle',
            hotspots: [
              { id: 'hw1', x: 75, y: 115, correctLabel: 'Evaporation' },
              { id: 'hw2', x: 150, y: 40, correctLabel: 'Condensation' },
              { id: 'hw3', x: 225, y: 95, correctLabel: 'Precipitation' },
              { id: 'hw4', x: 150, y: 168, correctLabel: 'Collection' },
            ],
            labelBank: ['Collection', 'Evaporation', 'Precipitation', 'Condensation'],
          },
          correctAnswer: {
            hw1: 'Evaporation',
            hw2: 'Condensation',
            hw3: 'Precipitation',
            hw4: 'Collection',
          },
          explanation:
            'Solar heat drives Evaporation of water vapour, cooling high up forms clouds by Condensation, rain falls as Precipitation, and water gathers in rivers/oceans as Collection.',
        })
      );
    } else {
      items.push(
        makeSciItem({
          id: `daz_sci_diag_solar_${n}`,
          classLevel: cls,
          subject: sciSubject,
          chapterOrTopic: n === 8 ? 'Electric Circuit Components' : 'Solar System & Planetary Orbits',
          difficulty: 'Challenging',
          activityType: 'diagram_label',
          title: n === 8 ? 'Label the Electric Circuit' : 'Label the Solar System Orbit Zones',
          prompt:
            n === 8
              ? 'Assign the 4 electrical components (Battery Cell, Switch, Glowing Bulb, Connecting Wire) to their circuit pins.'
              : 'Tap each numbered planetary/solar marker and match it to its correct celestial label.',
          interactivePayload:
            n === 8
              ? {
                  kind: 'diagram_label',
                  svgSceneKey: 'electric_circuit',
                  hotspots: [
                    { id: 'hc1', x: 56, y: 100, correctLabel: 'Battery Cell' },
                    { id: 'hc2', x: 150, y: 40, correctLabel: 'Switch' },
                    { id: 'hc3', x: 244, y: 100, correctLabel: 'Glowing Bulb' },
                    { id: 'hc4', x: 150, y: 162, correctLabel: 'Connecting Wire' },
                  ],
                  labelBank: ['Glowing Bulb', 'Connecting Wire', 'Battery Cell', 'Switch'],
                }
              : {
                  kind: 'diagram_label',
                  svgSceneKey: 'solar_system',
                  hotspots: [
                    { id: 'hs1', x: 45, y: 100, correctLabel: 'Sun (Star)' },
                    { id: 'hs2', x: 118, y: 100, correctLabel: 'Earth' },
                    { id: 'hs3', x: 168, y: 100, correctLabel: 'Mars' },
                    { id: 'hs4', x: 235, y: 100, correctLabel: 'Saturn (Rings)' },
                  ],
                  labelBank: ['Earth', 'Saturn (Rings)', 'Sun (Star)', 'Mars'],
                },
          correctAnswer:
            n === 8
              ? {
                  hc1: 'Battery Cell',
                  hc2: 'Switch',
                  hc3: 'Glowing Bulb',
                  hc4: 'Connecting Wire',
                }
              : {
                  hs1: 'Sun (Star)',
                  hs2: 'Earth',
                  hs3: 'Mars',
                  hs4: 'Saturn (Rings)',
                },
          explanation:
            n === 8
              ? 'A closed loop with Battery Cell (power), Switch (control), Connecting Wire (conductor), and Bulb (load) allows electric current to flow.'
              : 'From the Sun outward: Mercury, Venus, Earth (3rd), Mars (Red Planet), Jupiter, and Saturn with prominent icy rings.',
        })
      );
    }

    // 2. Interactive Bucket Classification Activity (Science / Biology / Chemistry)
    if (n <= 2) {
      items.push(
        makeSciItem({
          id: `daz_sci_classify_living_${n}`,
          classLevel: cls,
          subject: 'Environmental Studies',
          chapterOrTopic: 'Living & Non-Living Things',
          difficulty: 'Easy',
          activityType: 'classify_buckets',
          title: 'Sort Living vs Non-Living',
          prompt: 'Classify each object into either the Living Things or Non-Living Things bucket.',
          interactivePayload: {
            kind: 'classify_buckets',
            buckets: [
              { id: 'living', label: 'Living Things' },
              { id: 'nonliving', label: 'Non-Living Things' },
            ],
            bucketItems: [
              { id: 'b1', label: 'Mango Tree', correctBucketId: 'living' },
              { id: 'b2', label: 'Wooden Chair', correctBucketId: 'nonliving' },
              { id: 'b3', label: 'Butterfly', correctBucketId: 'living' },
              { id: 'b4', label: 'Pebble Stone', correctBucketId: 'nonliving' },
            ],
          },
          correctAnswer: {
            b1: 'living',
            b2: 'nonliving',
            b3: 'living',
            b4: 'nonliving',
          },
          explanation: 'Trees and butterflies grow, breathe, and reproduce (Living), while chairs and stones do not (Non-Living).',
        })
      );
    } else if (n <= 5) {
      items.push(
        makeSciItem({
          id: `daz_sci_classify_matter_${n}`,
          classLevel: cls,
          subject: 'Science',
          chapterOrTopic: 'States of Matter (Solid, Liquid, Gas)',
          difficulty: 'Medium',
          activityType: 'classify_buckets',
          title: 'Sort into Solid, Liquid & Gas',
          prompt: 'Place each everyday substance into its correct state of matter bucket.',
          interactivePayload: {
            kind: 'classify_buckets',
            buckets: [
              { id: 'solid', label: 'Solid' },
              { id: 'liquid', label: 'Liquid' },
              { id: 'gas', label: 'Gas' },
            ],
            bucketItems: [
              { id: 'm1', label: 'Ice Cube', correctBucketId: 'solid' },
              { id: 'm2', label: 'Milk', correctBucketId: 'liquid' },
              { id: 'm3', label: 'Oxygen Air', correctBucketId: 'gas' },
              { id: 'm4', label: 'Steel Spoon', correctBucketId: 'solid' },
              { id: 'm5', label: 'Water Vapour', correctBucketId: 'gas' },
            ],
          },
          correctAnswer: {
            m1: 'solid',
            m2: 'liquid',
            m3: 'gas',
            m4: 'solid',
            m5: 'gas',
          },
          explanation:
            'Solids (ice, spoon) have fixed shape and volume; liquids (milk) flow to fit containers; gases (oxygen, steam) spread freely.',
        })
      );
    } else if (n <= 8) {
      items.push(
        makeSciItem({
          id: `daz_sci_classify_cond_${n}`,
          classLevel: cls,
          subject: chemSubject,
          applicableBoards: ['Maharashtra', 'CBSE', 'ICSE'],
          chapterOrTopic: 'Conductors vs Insulators / Nutrition',
          difficulty: 'Medium',
          activityType: 'classify_buckets',
          title: n % 2 === 0 ? 'Conductors vs Insulators Sorter' : 'Herbivore, Carnivore & Omnivore Sorter',
          prompt:
            n % 2 === 0
              ? 'Sort each material into Electrical Conductor or Insulator.'
              : 'Classify each animal based on its natural feeding habit.',
          interactivePayload:
            n % 2 === 0
              ? {
                  kind: 'classify_buckets',
                  buckets: [
                    { id: 'conductor', label: 'Conductor' },
                    { id: 'insulator', label: 'Insulator' },
                  ],
                  bucketItems: [
                    { id: 'c1', label: 'Copper Wire', correctBucketId: 'conductor' },
                    { id: 'c2', label: 'Rubber Gloves', correctBucketId: 'insulator' },
                    { id: 'c3', label: 'Aluminium Foil', correctBucketId: 'conductor' },
                    { id: 'c4', label: 'Dry Wood', correctBucketId: 'insulator' },
                  ],
                }
              : {
                  kind: 'classify_buckets',
                  buckets: [
                    { id: 'herb', label: 'Herbivore' },
                    { id: 'carn', label: 'Carnivore' },
                    { id: 'omni', label: 'Omnivore' },
                  ],
                  bucketItems: [
                    { id: 'a1', label: 'Cow', correctBucketId: 'herb' },
                    { id: 'a2', label: 'Lion', correctBucketId: 'carn' },
                    { id: 'a3', label: 'Crow', correctBucketId: 'omni' },
                    { id: 'a4', label: 'Deer', correctBucketId: 'herb' },
                  ],
                },
          correctAnswer:
            n % 2 === 0
              ? { c1: 'conductor', c2: 'insulator', c3: 'conductor', c4: 'insulator' }
              : { a1: 'herb', a2: 'carn', a3: 'omni', a4: 'herb' },
          explanation:
            n % 2 === 0
              ? 'Metals like copper and aluminium conduct electricity easily, whereas rubber and dry wood are insulators.'
              : 'Cows and deer eat plants (Herbivores), lions eat meat (Carnivores), and crows eat both plants and small animals (Omnivores).',
        })
      );
    } else {
      // Classes 9-10 Physics/Chemistry/Biology
      items.push(
        makeSciItem({
          id: `daz_sci_classify_chem_${n}`,
          classLevel: cls,
          subject: chemSubject,
          chapterOrTopic: n === 9 ? 'Elements, Compounds & Mixtures' : 'Acids, Bases & Neutral Salts',
          difficulty: 'Challenging',
          activityType: 'classify_buckets',
          title: n === 9 ? 'Classify Pure Substances & Mixtures' : 'Acid, Base & Salt Classifier',
          prompt:
            n === 9
              ? 'Classify each sample accurately as an Element, Compound, or Mixture.'
              : 'Sort each chemical substance into Acidic, Basic, or Neutral Salt.',
          interactivePayload:
            n === 9
              ? {
                  kind: 'classify_buckets',
                  buckets: [
                    { id: 'elem', label: 'Element' },
                    { id: 'comp', label: 'Compound' },
                    { id: 'mix', label: 'Mixture' },
                  ],
                  bucketItems: [
                    { id: 'e1', label: 'Iron (Fe)', correctBucketId: 'elem' },
                    { id: 'e2', label: 'Water (H₂O)', correctBucketId: 'comp' },
                    { id: 'e3', label: 'Sea Water', correctBucketId: 'mix' },
                    { id: 'e4', label: 'Carbon Dioxide (CO₂)', correctBucketId: 'comp' },
                  ],
                }
              : {
                  kind: 'classify_buckets',
                  buckets: [
                    { id: 'acid', label: 'Acid' },
                    { id: 'base', label: 'Base (Alkali)' },
                    { id: 'salt', label: 'Neutral Salt' },
                  ],
                  bucketItems: [
                    { id: 'ab1', label: 'Hydrochloric Acid (HCl)', correctBucketId: 'acid' },
                    { id: 'ab2', label: 'Sodium Hydroxide (NaOH)', correctBucketId: 'base' },
                    { id: 'ab3', label: 'Sodium Chloride (NaCl)', correctBucketId: 'salt' },
                    { id: 'ab4', label: 'Acetic Acid (Vinegar)', correctBucketId: 'acid' },
                  ],
                },
          correctAnswer:
            n === 9
              ? { e1: 'elem', e2: 'comp', e3: 'mix', e4: 'comp' }
              : { ab1: 'acid', ab2: 'base', ab3: 'salt', ab4: 'acid' },
          explanation:
            n === 9
              ? 'Iron contains one type of atom (Element); H₂O and CO₂ are chemically bonded Compounds; Sea water is a physical Mixture.'
              : 'HCl and Acetic acid release H⁺ ions (Acids); NaOH releases OH⁻ ions (Base); NaCl is formed by neutralization (Neutral Salt).',
        })
      );
    }

    // 3. Interactive Science Simulation Lab (Slider / Switch / pH)
    if (n <= 5) {
      items.push(
        makeSciItem({
          id: `daz_sci_sim_water_${n}`,
          classLevel: cls,
          subject: n <= 2 ? 'Environmental Studies' : 'Science',
          chapterOrTopic: 'Heating & Cooling Water (States of Matter)',
          difficulty: 'Medium',
          activityType: 'science_sim',
          title: 'Temperature State-of-Matter Simulator',
          prompt:
            n % 2 === 0
              ? 'Use the live beaker temperature slider to turn Liquid Water into Steam (Water Vapour at 100°C or higher).'
              : 'Cool the water using the live temperature slider until it freezes into solid Ice (0°C or below).',
          interactivePayload: {
            kind: 'science_sim',
            simType: 'states_of_matter',
            simConfig: {
              minVal: -15,
              maxVal: 120,
              step: 5,
              unit: '°C',
              initialVal: 25,
              substanceName: 'Pure Water (H₂O)',
              targetLabel: n % 2 === 0 ? 'Gas / Steam (≥ 100°C)' : 'Solid Ice (≤ 0°C)',
              targetMin: n % 2 === 0 ? 100 : -15,
              targetMax: n % 2 === 0 ? 120 : 0,
            },
          },
          correctAnswer: n % 2 === 0 ? 'STEAM' : 'ICE',
          explanation:
            n % 2 === 0
              ? 'At 100°C (at standard pressure), liquid water boils and changes into gaseous Steam (water vapour).'
              : 'At 0°C or below, liquid water freezes and turns into solid Ice.',
        })
      );
    } else if (n <= 8) {
      items.push(
        makeSciItem({
          id: `daz_sci_sim_circuit_${n}`,
          classLevel: cls,
          subject: n >= 6 ? 'Physics' : 'Science',
          chapterOrTopic: 'Closed vs Open Electric Circuits',
          difficulty: 'Medium',
          activityType: 'science_sim',
          title: 'Interactive Circuit Switch Lab',
          prompt: 'Toggle the switches and bulb connection in the live simulator so the circuit is CLOSED and the bulb glows brightly!',
          interactivePayload: {
            kind: 'science_sim',
            simType: 'circuit_switch',
            simConfig: {
              substanceName: '6V DC Classroom Circuit',
              targetLabel: 'Bulb Glowing (Switch Closed + Copper Bridge)',
              options: ['Open', 'Closed'],
            },
          },
          correctAnswer: 'CLOSED_COPPER',
          explanation:
            'Electric current flows only in a closed loop through a conductor such as Copper; an open switch or plastic gap breaks the circuit.',
        })
      );
    } else {
      items.push(
        makeSciItem({
          id: `daz_sci_sim_ph_${n}`,
          classLevel: cls,
          subject: 'Chemistry',
          chapterOrTopic: 'pH Scale & Litmus Indicator Lab',
          difficulty: 'Challenging',
          activityType: 'science_sim',
          title: 'Interactive pH Indicator Lab',
          prompt:
            n === 9
              ? 'Adjust the solution pH slider to create a NEUTRAL solution (pH = 7) where neither blue nor red litmus changes colour.'
              : 'Slide the pH meter to match strong stomach Hydrochloric Acid (pH between 1 and 2).',
          interactivePayload: {
            kind: 'science_sim',
            simType: 'litmus_ph',
            simConfig: {
              minVal: 0,
              maxVal: 14,
              step: 1,
              unit: 'pH',
              initialVal: 10,
              targetLabel: n === 9 ? 'Neutral (pH = 7)' : 'Strong Acid (pH 1–2)',
              targetMin: n === 9 ? 7 : 1,
              targetMax: n === 9 ? 7 : 2,
            },
          },
          correctAnswer: n === 9 ? 'NEUTRAL_7' : 'ACID_1_2',
          explanation:
            n === 9
              ? 'Pure water has pH = 7 (Neutral). Values below 7 are acidic and above 7 are basic/alkaline.'
              : 'Concentrated gastric HCl is strongly acidic with pH around 1.5–2, turning blue litmus bright red.',
        })
      );
    }

    // 4. Biology Picture Vocab / Organ Match (for Classes 1-10)
    items.push(
      makeSciItem({
        id: `daz_sci_bio_vocab_${n}`,
        classLevel: cls,
        subject: bioSubject,
        chapterOrTopic:
          n <= 4
            ? 'Sense Organs & Healthy Living'
            : n <= 7
              ? 'Plant Photosynthesis & Leaf Structure'
              : 'Human Respiratory & Circulatory Biology',
        difficulty: n <= 3 ? 'Easy' : 'Medium',
        activityType: 'picture_vocab',
        title: n <= 5 ? 'Identify the Leaf Stomata Function' : 'Organ & Gas Exchange Challenge',
        prompt:
          n <= 5
            ? 'Look at the green leaf diagram. Which gas do green leaves absorb during daytime photosynthesis?'
            : 'Look at the heart & lung diagram. Which chamber / vessel carries oxygen-rich blood from the lungs back to the heart?',
        interactivePayload: {
          kind: 'picture_vocab',
          pictureSvgKey: n <= 5 ? 'plant_parts' : 'human_heart',
          choices:
            n <= 5
              ? [
                  { id: 'co2', label: 'Carbon Dioxide (CO₂)' },
                  { id: 'n2', label: 'Nitrogen (N₂)' },
                  { id: 'he', label: 'Helium (He)' },
                  { id: 'ch4', label: 'Methane (CH₄)' },
                ]
              : [
                  { id: 'pv', label: 'Pulmonary Vein' },
                  { id: 'pa', label: 'Pulmonary Artery' },
                  { id: 'vc', label: 'Vena Cava' },
                  { id: 'ao', label: 'Lymphatic Duct' },
                ],
        },
        correctAnswer: n <= 5 ? 'co2' : 'pv',
        explanation:
          n <= 5
            ? 'Green leaves absorb Carbon Dioxide through tiny pores called stomata and release Oxygen during photosynthesis.'
            : 'The Pulmonary Vein carries oxygenated blood from the lungs into the left atrium of the heart.',
      })
    );
  }

  return items;
}
