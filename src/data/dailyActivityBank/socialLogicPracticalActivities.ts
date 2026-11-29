import type { ClassLevel, EducationBoard, InstructionMedium, SubjectName } from '../../types';
import type {
  ActivityDifficulty,
  ActivityDomainGroup,
  DailyActivityItem,
} from '../../types/dailyActivity';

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

function makeItem(params: {
  id: string;
  board?: EducationBoard;
  applicableBoards?: EducationBoard[];
  classLevel: ClassLevel;
  subject: SubjectName;
  domainGroup: ActivityDomainGroup;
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
    domainGroup: params.domainGroup,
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

export function buildCuratedSocialLogicPracticalActivities(): DailyActivityItem[] {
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
    const sstSubject: SubjectName = n >= 6 ? 'Geography' : n <= 2 ? 'General Knowledge' : 'Social Studies';
    const histSubject: SubjectName = n >= 6 ? 'History' : 'Social Studies';
    const compSubject: SubjectName = n >= 9 ? 'Information Technology' : 'Computer Knowledge';

    // 1. Social Science Interactive SVG Map Identification
    if (n <= 4) {
      items.push(
        makeItem({
          id: `daz_sst_map_ind_${n}`,
          classLevel: cls,
          subject: sstSubject,
          domainGroup: 'Social Science',
          chapterOrTopic: 'Our Country India — Regions & Capitals',
          difficulty: 'Easy',
          activityType: 'map_identify',
          title: 'Locate Places on the Map of India',
          prompt: 'Tap each region label and assign it to the correct numbered pin on the India map.',
          interactivePayload: {
            kind: 'map_identify',
            svgSceneKey: 'india_map',
            hotspots: [
              { id: 'mi1', x: 148, y: 45, correctLabel: 'New Delhi (North)' },
              { id: 'mi2', x: 112, y: 118, correctLabel: 'Maharashtra (West)' },
              { id: 'mi3', x: 205, y: 92, correctLabel: 'West Bengal (East)' },
              { id: 'mi4', x: 148, y: 170, correctLabel: 'Tamil Nadu (South)' },
            ],
            labelBank: ['Maharashtra (West)', 'New Delhi (North)', 'Tamil Nadu (South)', 'West Bengal (East)'],
          },
          correctAnswer: {
            mi1: 'New Delhi (North)',
            mi2: 'Maharashtra (West)',
            mi3: 'West Bengal (East)',
            mi4: 'Tamil Nadu (South)',
          },
          explanation:
            'New Delhi lies in northern India, Maharashtra on the western coast, West Bengal in the east, and Tamil Nadu at the southern tip.',
        })
      );
    } else if (n <= 7) {
      items.push(
        makeItem({
          id: `daz_sst_map_mh_${n}`,
          board: 'Maharashtra',
          applicableBoards: ['Maharashtra', 'CBSE', 'ICSE'],
          classLevel: cls,
          subject: sstSubject,
          domainGroup: 'Social Science',
          chapterOrTopic: 'Maharashtra Geography & Historical Forts',
          difficulty: 'Medium',
          activityType: 'map_identify',
          title: 'Maharashtra Map Hotspots',
          prompt: 'Pin each city/belt accurately on the Maharashtra regional map.',
          interactivePayload: {
            kind: 'map_identify',
            svgSceneKey: 'maharashtra_map',
            hotspots: [
              { id: 'mh1', x: 75, y: 112, correctLabel: 'Mumbai (Konkan Coast)' },
              { id: 'mh2', x: 112, y: 122, correctLabel: 'Pune (Western Plateau)' },
              { id: 'mh3', x: 165, y: 102, correctLabel: 'Chh. Sambhajinagar (Marathwada)' },
              { id: 'mh4', x: 225, y: 78, correctLabel: 'Nagpur (Vidarbha)' },
            ],
            labelBank: [
              'Nagpur (Vidarbha)',
              'Pune (Western Plateau)',
              'Mumbai (Konkan Coast)',
              'Chh. Sambhajinagar (Marathwada)',
            ],
          },
          correctAnswer: {
            mh1: 'Mumbai (Konkan Coast)',
            mh2: 'Pune (Western Plateau)',
            mh3: 'Chh. Sambhajinagar (Marathwada)',
            mh4: 'Nagpur (Vidarbha)',
          },
          explanation:
            'Moving west to east across Maharashtra: Mumbai lies on the Konkan coast, Pune on the Desh plateau, Chhatrapati Sambhajinagar in Marathwada, and Nagpur in eastern Vidarbha.',
        })
      );
    } else {
      items.push(
        makeItem({
          id: `daz_sst_map_world_${n}`,
          classLevel: cls,
          subject: 'Geography',
          domainGroup: 'Social Science',
          chapterOrTopic: 'World Continents & Oceans',
          difficulty: 'Medium',
          activityType: 'map_identify',
          title: 'World Map Continental Identification',
          prompt: 'Tap each continent label and match it to its geographic hotspot pin on the World Map.',
          interactivePayload: {
            kind: 'map_identify',
            svgSceneKey: 'world_continents',
            hotspots: [
              { id: 'mw1', x: 75, y: 74, correctLabel: 'North America' },
              { id: 'mw2', x: 155, y: 105, correctLabel: 'Africa' },
              { id: 'mw3', x: 215, y: 76, correctLabel: 'Asia' },
              { id: 'mw4', x: 240, y: 145, correctLabel: 'Australia' },
            ],
            labelBank: ['Asia', 'North America', 'Australia', 'Africa'],
          },
          correctAnswer: {
            mw1: 'North America',
            mw2: 'Africa',
            mw3: 'Asia',
            mw4: 'Australia',
          },
          explanation:
            'North America sits in the north-west hemisphere, Africa straddles the Equator, Asia is the largest continent to the east, and Australia lies in the southern hemisphere.',
        })
      );
    }

    // 2. Social Science Chronological Historical Timeline Ordering (Classes 3–10)
    if (n >= 3) {
      const timelineSpec =
        n <= 5
          ? {
              tiles: [
                'Early Humans Discovered Fire',
                'Invention of the Wheel',
                'Harappan River Cities',
                'Modern Digital Computers',
              ],
              ans: [
                'Early Humans Discovered Fire',
                'Invention of the Wheel',
                'Harappan River Cities',
                'Modern Digital Computers',
              ],
              scrambled: [
                'Modern Digital Computers',
                'Invention of the Wheel',
                'Early Humans Discovered Fire',
                'Harappan River Cities',
              ],
              topic: 'Milestones in Human History',
            }
          : n <= 7
            ? {
                tiles: [],
                scrambled: [
                  'Coronation of Chhatrapati Shivaji Maharaj (1674)',
                  'Mauryan Empire under Ashoka (c. 268 BCE)',
                  'Birth of Shivaji Maharaj at Shivneri (1630)',
                  'Gupta Golden Age (c. 320 CE)',
                ],
                ans: [
                  'Mauryan Empire under Ashoka (c. 268 BCE)',
                  'Gupta Golden Age (c. 320 CE)',
                  'Birth of Shivaji Maharaj at Shivneri (1630)',
                  'Coronation of Chhatrapati Shivaji Maharaj (1674)',
                ],
                topic: 'Ancient to Maratha Timeline',
              }
            : {
                tiles: [],
                scrambled: [
                  'Quit India Movement (1942)',
                  'First War of Independence (1857)',
                  'Indian Constitution Adopted (1950)',
                  'Dandi Salt March (1930)',
                ],
                ans: [
                  'First War of Independence (1857)',
                  'Dandi Salt March (1930)',
                  'Quit India Movement (1942)',
                  'Indian Constitution Adopted (1950)',
                ],
                topic: 'Indian Freedom Struggle Timeline',
              };
      items.push(
        makeItem({
          id: `daz_sst_timeline_${n}`,
          classLevel: cls,
          subject: histSubject,
          domainGroup: 'Social Science',
          chapterOrTopic: timelineSpec.topic,
          difficulty: n <= 5 ? 'Medium' : 'Challenging',
          activityType: 'timeline_order',
          title: 'Historical Timeline Sorter',
          prompt: 'Tap the historical milestones in chronological order from EARLIEST to LATEST.',
          interactivePayload: {
            kind: 'timeline_order',
            tiles: timelineSpec.scrambled,
          },
          correctAnswer: timelineSpec.ans,
          explanation: `Earliest to latest: ${timelineSpec.ans.join(' → ')}.`,
        })
      );
    }

    // 3. Logical Reasoning: Number & Shape Patterns
    const step = n + 2;
    const startNum = n * 3 + 1;
    const seq = [startNum, startNum + step, startNum + step * 2, startNum + step * 3];
    const nextNum = startNum + step * 4;
    items.push(
      makeItem({
        id: `daz_logic_pattern_${n}`,
        classLevel: cls,
        subject: 'Logical Reasoning',
        domainGroup: 'Logical Reasoning',
        chapterOrTopic: 'Number Sequences & Mental Ability',
        difficulty: n <= 4 ? 'Easy' : 'Medium',
        activityType: 'pattern_visual',
        title: 'Find the Next Pattern Number',
        prompt: `Observe the pattern rule: ${seq.join(' , ')} , [ ? ]. Tap or enter the next number in the sequence.`,
        interactivePayload: {
          kind: 'pattern_visual',
          tiles: seq.map(String),
          choices: [
            { id: 'a', label: String(nextNum) },
            { id: 'b', label: String(nextNum + 2) },
            { id: 'c', label: String(nextNum - step + 1) },
            { id: 'd', label: String(nextNum + step) },
          ],
        },
        correctAnswer: 'a',
        explanation: `Each term increases by +${step}. Therefore, ${seq[3]} + ${step} = ${nextNum}.`,
      })
    );

    // 4. Logical Reasoning: Odd One Out
    const oddSpec =
      n <= 3
        ? {
            items: [
              { id: 'o1', label: 'Apple', sublabel: 'Fruit' },
              { id: 'o2', label: 'Mango', sublabel: 'Fruit' },
              { id: 'o3', label: 'Carrot', sublabel: 'Root Vegetable' },
              { id: 'o4', label: 'Banana', sublabel: 'Fruit' },
            ],
            ans: 'o3',
            exp: 'Apple, Mango, and Banana are fruits, whereas Carrot is a root vegetable.',
          }
        : n <= 6
          ? {
              items: [
                { id: 'o1', label: 'Mercury', sublabel: 'Planet' },
                { id: 'o2', label: 'Venus', sublabel: 'Planet' },
                { id: 'o3', label: 'Moon', sublabel: 'Natural Satellite' },
                { id: 'o4', label: 'Mars', sublabel: 'Planet' },
              ],
              ans: 'o3',
              exp: 'Mercury, Venus, and Mars are planets orbiting the Sun, while Moon is Earth’s natural satellite.',
            }
          : {
              items: [
                { id: 'o1', label: 'RAM', sublabel: 'Hardware' },
                { id: 'o2', label: 'CPU', sublabel: 'Hardware' },
                { id: 'o3', label: 'Linux OS', sublabel: 'System Software' },
                { id: 'o4', label: 'SSD Drive', sublabel: 'Hardware' },
              ],
              ans: 'o3',
              exp: 'RAM, CPU, and SSD Drive are physical hardware components, while Linux OS is Software.',
            };
    items.push(
      makeItem({
        id: `daz_logic_odd_${n}`,
        classLevel: cls,
        subject: n >= 7 ? compSubject : 'Logical Reasoning',
        applicableBoards: ['Maharashtra', 'CBSE', 'ICSE'],
        domainGroup: 'Logical Reasoning',
        chapterOrTopic: 'Classification & Odd One Out',
        difficulty: 'Easy',
        activityType: 'odd_one_out',
        title: 'Spot the Odd One Out',
        prompt: 'Three items share a common scientific/logical group. Tap the ONE item that does not belong.',
        interactivePayload: {
          kind: 'odd_one_out',
          choices: oddSpec.items,
        },
        correctAnswer: oddSpec.ans,
        explanation: oddSpec.exp,
      })
    );

    // 5. Memory Flip-and-Match Pairs Challenge
    const memPairs =
      n <= 3
        ? [
            { pairId: 'mp1', left: 'Triangle', right: '3 Sides' },
            { pairId: 'mp2', left: 'Square', right: '4 Equal Sides' },
            { pairId: 'mp3', left: '1 Week', right: '7 Days' },
            { pairId: 'mp4', left: '1 Dozen', right: '12 Items' },
          ]
        : n <= 6
          ? [
              { pairId: 'mp1', left: 'India Capital', right: 'New Delhi' },
              { pairId: 'mp2', left: 'Maharashtra Capital', right: 'Mumbai' },
              { pairId: 'mp3', left: 'Kilometre', right: '1000 Metres' },
              { pairId: 'mp4', left: 'Keyboard', right: 'Input Device' },
            ]
          : [
              { pairId: 'mp1', left: 'H₂O', right: 'Water' },
              { pairId: 'mp2', left: 'NaCl', right: 'Common Salt' },
              { pairId: 'mp3', left: 'HTML', right: 'Web Markup' },
              { pairId: 'mp4', left: 'Newton (N)', right: 'Unit of Force' },
            ];
    items.push(
      makeItem({
        id: `daz_logic_mem_${n}`,
        classLevel: cls,
        subject: 'General Knowledge',
        domainGroup: 'Logical Reasoning',
        chapterOrTopic: 'Memory Recall & Concept Pairs',
        difficulty: 'Medium',
        activityType: 'memory_pairs',
        title: 'Memory Pair Flip Board',
        prompt: 'Flip two cards at a time and match all 4 concept pairs to complete the memory board.',
        interactivePayload: {
          kind: 'memory_pairs',
          pairs: memPairs,
        },
        correctAnswer: 'ALL_MATCHED',
        explanation: memPairs.map((p) => `${p.left} ↔ ${p.right}`).join(' • '),
      })
    );

    // 6. Everyday Practical Skills: Indian Rupee Money & Shopping Calculator
    const targetAmt =
      n <= 2 ? 15 + n * 5 : n <= 5 ? 65 + n * 10 : n <= 8 ? 175 + n * 15 : 285 + n * 20;
    items.push(
      makeItem({
        id: `daz_prac_money_${n}`,
        classLevel: cls,
        subject: 'Financial Literacy & Digital Citizenship',
        applicableBoards: ['Maharashtra', 'CBSE', 'ICSE'],
        domainGroup: 'Everyday Practical Skills',
        chapterOrTopic: 'Money, Indian Currency & Smart Shopping',
        difficulty: n <= 3 ? 'Easy' : 'Medium',
        activityType: 'money_shop',
        title: 'Indian Rupee Cashier Tray',
        prompt: `Tap coins & notes in the Rupee tray to pay the exact bill of ₹${targetAmt}.`,
        interactivePayload: {
          kind: 'money_shop',
          targetAmount: targetAmt,
          denominations: [1, 2, 5, 10, 20, 50, 100, 200, 500],
          itemPriceText: `Stationery & Books Bill: ₹${targetAmt}`,
        },
        correctAnswer: targetAmt,
        explanation: `Using Indian currency denominations carefully adds up to exactly ₹${targetAmt}.`,
      })
    );

    // 7. Everyday Practical Skills: Interactive Analog Clock & Time Reading
    const clockSpecs = [
      { h: 3, m: 0 },
      { h: 7, m: 30 },
      { h: 9, m: 15 },
      { h: 4, m: 45 },
      { h: 10, m: 20 },
      { h: 2, m: 40 },
      { h: 6, m: 55 },
      { h: 11, m: 35 },
      { h: 8, m: 25 },
      { h: 5, m: 50 },
    ];
    const clk = clockSpecs[n - 1];
    const fmtTime = `${clk.h}:${String(clk.m).padStart(2, '0')}`;
    items.push(
      makeItem({
        id: `daz_prac_clock_${n}`,
        classLevel: cls,
        subject: 'Life Skills',
        domainGroup: 'Everyday Practical Skills',
        chapterOrTopic: 'Time Management & Analog Clock Reading',
        difficulty: n <= 3 ? 'Easy' : 'Medium',
        activityType: 'clock_calendar',
        title: 'Interactive Analog Clock Setter',
        prompt: `Adjust the Hour and Minute controls on the interactive clock face to show exactly ${fmtTime}.`,
        interactivePayload: {
          kind: 'clock_calendar',
          targetHour: clk.h,
          targetMinute: clk.m,
        },
        correctAnswer: fmtTime,
        explanation: `On an analog clock, ${fmtTime} puts the hour hand at ${clk.h} (advancing slightly for minutes) and the minute hand at ${clk.m} minutes (mark ${clk.m === 0 ? 12 : clk.m / 5}).`,
      })
    );

    // 8. Computer Studies / IT Classification (especially for ICSE & CBSE)
    if (n <= 8) {
      items.push(
        makeItem({
          id: `daz_comp_io_${n}`,
          board: 'ICSE',
          applicableBoards: ['Maharashtra', 'CBSE', 'ICSE'],
          classLevel: cls,
          subject: 'Computer Studies',
          domainGroup: 'Logical Reasoning',
          chapterOrTopic: 'Computer Input vs Output Devices',
          difficulty: 'Easy',
          activityType: 'classify_buckets',
          title: 'Input vs Output Device Sorter',
          prompt: 'Sort each computer peripheral into the Input Devices or Output Devices bucket.',
          interactivePayload: {
            kind: 'classify_buckets',
            buckets: [
              { id: 'in', label: 'Input Device' },
              { id: 'out', label: 'Output Device' },
            ],
            bucketItems: [
              { id: 'd1', label: 'Scanner', correctBucketId: 'in' },
              { id: 'd2', label: 'Laser Printer', correctBucketId: 'out' },
              { id: 'd3', label: 'Microphone', correctBucketId: 'in' },
              { id: 'd4', label: 'Monitor Screen', correctBucketId: 'out' },
            ],
          },
          correctAnswer: { d1: 'in', d2: 'out', d3: 'in', d4: 'out' },
          explanation:
            'Scanners and Microphones feed data INTO the computer (Input), while Printers and Monitors display results OUT (Output).',
        })
      );
    }
  }

  return items;
}
