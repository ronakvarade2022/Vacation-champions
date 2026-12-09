import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type { ChapterStudyMaterial, ClassLevel, EducationBoard, SubjectName } from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';
import { speechService, type SpeechParagraphState, type StoryLanguage } from '../services/speechService';

export type VisualDiagramKind =
  | 'plant_cell'
  | 'water_cycle'
  | 'electric_circuit'
  | 'human_heart_respiration'
  | 'number_line_fractions'
  | 'geometry_triangle'
  | 'india_map_pins'
  | 'timeline_history'
  | 'grammar_structure'
  | 'primary_alphabet_phonics'
  | 'primary_rainbow_weather'
  | 'primary_family_habits'
  | 'primary_story_scene'
  | 'primary_number_objects'
  | 'primary_ten_bundle'
  | 'primary_shapes_motion'
  | 'primary_coins_notes'
  | 'primary_clock_calendar'
  | 'primary_marathi_akshara';

interface DiagramHotspot {
  id: string;
  label: string;
  detail: string;
}

const DIAGRAM_HOTSPOTS: Record<VisualDiagramKind, { title: string; subtitle: string; items: DiagramHotspot[] }> = {
  plant_cell: {
    title: 'Leaf & Plant Transport Diagram',
    subtitle: 'Tap a part below to inspect structure and exam function',
    items: [
      { id: 'xylem', label: 'Xylem Vessels', detail: 'Transports water and dissolved minerals upward from roots to leaves.' },
      { id: 'phloem', label: 'Phloem Tubes', detail: 'Distributes prepared sugar/food from leaves to growing parts.' },
      { id: 'stomata', label: 'Stomata Pores', detail: 'Microscopic leaf openings for CO₂ intake, O₂ release & transpiration.' },
      { id: 'chloroplast', label: 'Chloroplast', detail: 'Contains green chlorophyll pigment that traps sunlight for photosynthesis.' },
    ],
  },
  water_cycle: {
    title: 'Hydrological Water Cycle Diagram',
    subtitle: 'Follow water states from surface evaporation back to rainfall',
    items: [
      { id: 'evap', label: '1. Evaporation', detail: 'Solar heat changes surface water from rivers and oceans into water vapour.' },
      { id: 'cond', label: '2. Condensation', detail: 'Warm vapour rises, cools in the upper atmosphere, and forms cloud droplets.' },
      { id: 'prec', label: '3. Precipitation', detail: 'Heavy cloud droplets fall back to Earth as rain, sleet, or snow.' },
      { id: 'coll', label: '4. Collection & Recharge', detail: 'Rainwater flows into rivers or seeps underground to recharge groundwater.' },
    ],
  },
  electric_circuit: {
    title: 'Simple Closed Electric Circuit Diagram',
    subtitle: 'Trace conventional current from positive terminal through load to negative terminal',
    items: [
      { id: 'cell', label: 'Electric Cell / Battery', detail: 'Provides potential difference (voltage) to push electrons through the loop.' },
      { id: 'switch', label: 'Control Switch', detail: 'Opens (breaks) or closes (completes) the conducting loop safely.' },
      { id: 'bulb', label: 'Load / Bulb Filament', detail: 'Converts electrical energy into light and heat energy when current flows.' },
      { id: 'wire', label: 'Copper Connecting Wire', detail: 'Low-resistance insulated metallic conductor joining all components.' },
    ],
  },
  human_heart_respiration: {
    title: 'Human Respiration & Circulation Flowchart',
    subtitle: 'Observe how oxygen enters blood in alveoli and circulates via the heart',
    items: [
      { id: 'trachea', label: 'Trachea & Bronchi', detail: 'Cartilage-ringed windpipe guiding filtered air cleanly into both lungs.' },
      { id: 'alveoli', label: 'Alveoli Air Sacs', detail: 'Thin-walled air sacs where O₂ diffuses into blood and CO₂ exits.' },
      { id: 'heart', label: 'Four-Chambered Heart', detail: 'Right side pumps deoxygenated blood to lungs; left side pumps O₂-rich blood to body.' },
    ],
  },
  number_line_fractions: {
    title: 'Number Line & Fraction Partition Model',
    subtitle: 'Compare integers and equal fractional parts between 0 and 1',
    items: [
      { id: 'zero', label: 'Origin (0)', detail: 'Reference point separating negative numbers (left) from positive numbers (right).' },
      { id: 'half', label: 'Midpoint (1/2 = 50%)', detail: 'Divides the whole unit segment into 2 equal halves (0.5).' },
      { id: 'threeq', label: 'Three Quarters (3/4 = 75%)', detail: 'Three equal quarter-parts out of 4; equivalent to 6/8 and 9/12.' },
    ],
  },
  geometry_triangle: {
    title: 'Right-Angled Triangle & Pythagoras Theorem',
    subtitle: 'Visual relation between Base (b), Height (h), and Hypotenuse (c)',
    items: [
      { id: 'hyp', label: 'Hypotenuse (c)', detail: 'Longest side opposite the 90° right angle; c² = a² + b².' },
      { id: 'angle', label: 'Right Angle (90°)', detail: 'Perpendicular junction between Base and Height; remaining angles sum to 90°.' },
      { id: 'area', label: 'Area = 1/2 × Base × Height', detail: 'Half of the enclosing rectangle constructed on the same base and height.' },
    ],
  },
  india_map_pins: {
    title: 'India & Maharashtra Physical Landmarks Diagram',
    subtitle: 'Explore major river systems, western coastline, and plateau zones',
    items: [
      { id: 'sahyadri', label: 'Sahyadri / Western Ghats', detail: 'North-South mountain range separating Konkan coast from Deccan plateau.' },
      { id: 'godavari', label: 'Godavari Basin', detail: 'Longest peninsular river originating at Trimbakeshwar (Maharashtra).' },
      { id: 'deccan', label: 'Deccan Lava Plateau', detail: 'Rich black regur soil region ideal for cotton, jowar, and pulses.' },
    ],
  },
  timeline_history: {
    title: 'Historical Chronology & Era Flow',
    subtitle: 'Identify cause-and-effect progression across verified chapters',
    items: [
      { id: 'era1', label: 'Primary Causes / Background', detail: 'Social, economic, or political conditions preceding major historical change.' },
      { id: 'era2', label: 'Key Turning Point', detail: 'Central event, treaty, charter, or movement highlighted in textbook.' },
      { id: 'era3', label: 'Lasting Outcome', detail: 'Institutional reforms, cultural milestones, and constitutional impact.' },
    ],
  },
  grammar_structure: {
    title: 'Sentence Structure & Grammar Flow',
    subtitle: 'Subject + Helping/Main Verb + Object + Modifier building blocks',
    items: [
      { id: 'subj', label: 'Subject (कर्ता)', detail: 'Person, place, or thing performing or described by the action.' },
      { id: 'verb', label: 'Verb & Tense (क्रिया व काळ)', detail: 'Shows action or state and anchors Past / Present / Future time.' },
      { id: 'obj', label: 'Object & Modifiers (कर्म व विशेषण)', detail: 'Receives the action and adds precision through adjectives and adverbs.' },
    ],
  },
  primary_alphabet_phonics: {
    title: 'Phonics, Letter Sounds & Picture-Word Explorer',
    subtitle: 'Tap any sound card or letter tile to hear and practise blending words',
    items: [
      { id: 'short_a', label: 'Short Vowel /æ/ — c-a-t, b-a-t', detail: 'Keep your tongue low and say "a" as in cat, bat, mat, cap, and bag.' },
      { id: 'short_e_i', label: 'Short Vowels /e/ & /ɪ/ — p-e-n, p-i-n', detail: 'Blend "p + e + n = pen" and "p + i + n = pin". Notice the crisp middle sound!' },
      { id: 'short_o_u', label: 'Short Vowels /ɒ/ & /ʌ/ — d-o-g, s-u-n', detail: 'Round your lips gently for "dog, pot, top" and open slightly for "sun, cup, bus".' },
      { id: 'magic_e', label: 'Magic "e" Rule — cake, kite, bone', detail: 'When silent "e" sits at the end, the middle vowel says its own alphabet name (a-e, i-e, o-e).' },
    ],
  },
  primary_rainbow_weather: {
    title: 'Colours, Flowers & Rainbow Nature Scene',
    subtitle: 'Tap any colour band, sun, cloud, or flower to explore nature words',
    items: [
      { id: 'sun_sky', label: 'Golden Sun & Blue Sky', detail: 'Sunlight shines through tiny raindrops in the sky to form a bright rainbow!' },
      { id: 'rainbow', label: '7 Rainbow Colours', detail: 'Red, Orange, Yellow, Green, Blue, Indigo, and Violet curve softly across the clouds.' },
      { id: 'rain_garden', label: 'Raindrops & Blooming Flowers', detail: 'Fresh rain waters the soil so flowers bloom and leaves turn bright green.' },
    ],
  },
  primary_family_habits: {
    title: 'Polite Greetings, Names & Everyday Life Picture Board',
    subtitle: 'Tap each scene tile to practise polite words, introductions, and daily habits',
    items: [
      { id: 'greet', label: 'Good Morning & Magic Words', detail: 'Say "Please" when asking, "Thank you" when helped, and "Sorry" when you make a mistake.' },
      { id: 'names', label: 'Everyone Has a Name', detail: 'People, pets, places, and things all have special names — start your own name with a Capital letter!' },
      { id: 'routine', label: 'Healthy Daily Routine', detail: 'Wake up early, brush your teeth, eat breakfast, pack your school bag, and play with friends.' },
    ],
  },
  primary_story_scene: {
    title: 'Picture Story, Actions & Position Scene',
    subtitle: 'Tap the tree, pond, birds, and seed stages to follow what happens step by step',
    items: [
      { id: 'stage_start', label: '1. Beginning (Seed / Morning)', detail: 'Notice where each character is: above, below, inside, or beside the big garden tree.' },
      { id: 'stage_mid', label: '2. Action (Water, Sun & Care)', detail: 'Small steps every day — watering a seed, helping a friend, or listening carefully — bring big change.' },
      { id: 'stage_end', label: '3. Happy Ending (Bloom / Lesson)', detail: 'Say what happened first, next, and last in your own simple sentences.' },
    ],
  },
  primary_number_objects: {
    title: 'Std 1 Interactive Picture Counting Lab',
    subtitle: 'Tap the + / − buttons to count objects one-by-one and compare Less–More',
    items: [
      { id: 'one_to_one', label: '1. Count One-by-One', detail: 'Touch each fruit or flower once as you say 1, 2, 3, 4, 5 — the last number tells "how many".' },
      { id: 'zero_concept', label: '2. Zero (0) Means None Left', detail: 'When all apples or birds fly away from the plate, 0 items remain.' },
      { id: 'add_sub', label: '3. Put Together (+) & Take Away (−)', detail: 'Putting two groups together gives More (+ Addition); taking objects out leaves Less (− Subtraction).' },
    ],
  },
  primary_ten_bundle: {
    title: 'Interactive Tens-Bundle & Units Counter',
    subtitle: 'Tap +1 Unit or +1 Bundle (10) to watch 10 loose sticks snap into 1 Ten!',
    items: [
      { id: 'bundle10', label: '10 Units = 1 Ten Bundle', detail: 'Tie 10 single sticks together to make 1 neat bundle of Ten. Now counting big numbers is super fast!' },
      { id: 'tens_units', label: 'Tens Left, Units Right', detail: 'Example: 2 bundles of Ten and 4 single sticks makes 24 (Twenty-Four).' },
      { id: 'before_after', label: 'Before, Middle & After', detail: 'Add 1 stick for the next number (After) and take away 1 stick for the previous number (Before).' },
    ],
  },
  primary_shapes_motion: {
    title: '3D Classroom Shapes & Roll / Slide Tester',
    subtitle: 'Tap any object to test whether it Rolls, Slides, or does both!',
    items: [
      { id: 'sphere', label: 'Ball (Round Shape — Rolls)', detail: 'A round ball has a curved surface all around, so it rolls smoothly across the floor.' },
      { id: 'cube', label: 'Box (Flat Faces — Slides)', detail: 'A box or book has flat sides and corners, so it slides on a slope without rolling.' },
      { id: 'cylinder', label: 'Drum / Bottle (Rolls & Slides)', detail: 'Stands flat to slide on its circular end, and rolls smoothly when placed on its curved side!' },
      { id: 'cone', label: 'Birthday Cap (Cone)', detail: 'Has one flat circle base and a pointed tip, just like an ice-cream cone.' },
    ],
  },
  primary_coins_notes: {
    title: 'Indian Coins & Currency Notes Counter',
    subtitle: 'Tap coins and notes to add rupees and match classroom shop prices!',
    items: [
      { id: 'coins', label: 'Indian Coins (₹1, ₹2, ₹5, ₹10)', detail: 'Count coin values carefully: five ₹1 coins OR one ₹5 coin both make ₹5!' },
      { id: 'notes', label: 'Currency Notes (₹10, ₹20, ₹50, ₹100)', detail: 'Two ₹10 notes make ₹20, and five ₹10 notes equal one ₹50 note.' },
      { id: 'change', label: 'Making ₹10 in Different Ways', detail: 'Try ₹5 + ₹5, or ₹5 + ₹2 + ₹2 + ₹1, or one ₹10 coin — different coins, same total!' },
    ],
  },
  primary_clock_calendar: {
    title: 'Days of the Week, Time & Measurement Explorer',
    subtitle: 'Tap days in order and compare Morning, Afternoon, Evening & Night routines',
    items: [
      { id: 'weekdays', label: '7 Days of the Week', detail: 'Monday → Tuesday → Wednesday → Thursday → Friday → Saturday → Sunday, repeating every week!' },
      { id: 'daily_order', label: 'Earlier & Later Sequence', detail: 'First we wake up in the morning, study at noon, play in the evening, and sleep at night.' },
      { id: 'span', label: 'Handspan & Footspan Measuring', detail: 'Measure your desk or mat using equal handspans — compare longer vs shorter objects.' },
    ],
  },
  primary_marathi_akshara: {
    title: 'मराठी मुळाक्षरे, काना–मात्रा व चित्रशब्द फळा',
    subtitle: 'अक्षरांवर किंवा बटनांवर स्पर्श करून आवाज, खूण आणि सोपे शब्द शिका',
    items: [
      { id: 'akshar_mul', label: '१. मुळाक्षरांचा ओळख-गट (क म ल घ र ब न)', detail: 'बोलताना आकार बोटांच्या चिमटीत ठेवून लिहा व चित्रशब्दांशी जोडा: क-कमळ, म-मासा, ल-लसूण, घ-घर.' },
      { id: 'kana_velanti', label: '२. काना (ा), वेलांटी (ि / ी), उकार (ु / ू)', detail: 'काना लावला की "आ", पहिली वेलांटी "इ", दुसरी वेलांटी "ई", आणि उकार लावल्यास "उ / ऊ" आवाज होतो!' },
      { id: 'matra_chaukadi', label: '३. एक मात्रा (े), दोन मात्रे (ै), अनुस्वार (ं)', detail: 'एक मात्रा "ए" (केळी, पेरू), दोन मात्रे "ऐ" (बैल, पैसा) आणि अनुस्वाराचा ठ ठसठशीत उच्चार सराव करा.' },
    ],
  },
};

export function inferDiagramKindForChapter(
  subject: SubjectName,
  chapterTitle: string,
  classLevel?: ClassLevel
): VisualDiagramKind {
  const s = subject.toLowerCase();
  const c = chapterTitle.toLowerCase();

  if (classLevel === 'Class 1') {
    if (s.includes('marathi')) {
      return 'primary_marathi_akshara';
    }
    if (s.includes('math') || s.includes('algebra') || s.includes('geometry')) {
      if (c.includes('shape') || c.includes('rolling') || c.includes('sliding')) {
        return 'primary_shapes_motion';
      }
      if (c.includes('coin') || c.includes('currency') || c.includes('note')) {
        return 'primary_coins_notes';
      }
      if (c.includes('time') || c.includes('measurement') || c.includes('day')) {
        return 'primary_clock_calendar';
      }
      if (
        c.includes('introducing 10') ||
        c.includes('11 to 20') ||
        c.includes('21 to 30') ||
        c.includes('31 to 99') ||
        c.includes('number song') ||
        c.includes('place')
      ) {
        return 'primary_ten_bundle';
      }
      return 'primary_number_objects';
    }
    if (s.includes('english')) {
      if (
        c.includes('rainbow') ||
        c.includes('flower') ||
        c.includes('nature') ||
        c.includes('rain') ||
        c.includes('colour') ||
        c.includes('color') ||
        c.includes('sky') ||
        c.includes('weather') ||
        c.includes('fruit') ||
        c.includes('vegetable')
      ) {
        return 'primary_rainbow_weather';
      }
      if (
        c.includes('name') ||
        c.includes('first day') ||
        c.includes('family') ||
        c.includes('magic word') ||
        c.includes('greeting') ||
        c.includes('friend') ||
        c.includes('day') ||
        c.includes('school') ||
        c.includes('shop') ||
        c.includes('market')
      ) {
        return 'primary_family_habits';
      }
      if (
        c.includes('seed') ||
        c.includes('bina') ||
        c.includes('story') ||
        c.includes('mouse') ||
        c.includes('duck') ||
        c.includes('cat') ||
        c.includes('bird') ||
        c.includes('tree') ||
        c.includes('garden') ||
        c.includes('frog') ||
        c.includes('picnic')
      ) {
        return 'primary_story_scene';
      }
      return 'primary_alphabet_phonics';
    }
  }

  if (s.includes('science') || s === 'physics' || s === 'chemistry' || s === 'biology' || s.includes('environmental')) {
    if (c.includes('electric') || c.includes('circuit') || c.includes('magnet') || c.includes('current')) {
      return 'electric_circuit';
    }
    if (c.includes('water') || c.includes('weather') || c.includes('air') || c.includes('climate')) {
      return 'water_cycle';
    }
    if (c.includes('heart') || c.includes('respir') || c.includes('body') || c.includes('blood') || c.includes('organ')) {
      return 'human_heart_respiration';
    }
    return 'plant_cell';
  }
  if (s.includes('math') || s.includes('algebra') || s.includes('geometry')) {
    if (c.includes('triang') || c.includes('angle') || c.includes('geom') || c.includes('area') || c.includes('perimeter') || c.includes('circle')) {
      return 'geometry_triangle';
    }
    return 'number_line_fractions';
  }
  if (s.includes('geography') || c.includes('map') || c.includes('india') || c.includes('maharashtra')) {
    return 'india_map_pins';
  }
  if (s.includes('history') || s.includes('civic') || s.includes('social') || s.includes('political')) {
    return c.includes('earth') || c.includes('river') || c.includes('climate') ? 'india_map_pins' : 'timeline_history';
  }
  return 'grammar_structure';
}

interface SubjectVisualDiagramProps {
  subject: SubjectName;
  chapterTitle: string;
  classLevel?: ClassLevel;
  chapterLabels?: string[];
  visualTitle?: string;
  visualDescription?: string;
  narrationLanguage?: StoryLanguage;
  forcedKind?: VisualDiagramKind;
  compact?: boolean;
}

const MARATHI_SYLLABLE_BUTTONS = [
  { ch: 'क', word: 'क — कमळ (Lotus)', speak: 'क, कमळ' },
  { ch: 'म', word: 'म — मासा (Fish)', speak: 'म, मासा' },
  { ch: 'ल', word: 'ल — लसूण (Garlic)', speak: 'ल, लसूण' },
  { ch: 'घ', word: 'घ — घर (House)', speak: 'घ, घर' },
  { ch: 'ब', word: 'ब — बदक (Duck)', speak: 'ब, बदक' },
  { ch: 'र', word: 'र — रथ (Chariot)', speak: 'र, रथ' },
  { ch: 'न', word: 'न — नळ (Tap)', speak: 'न, नळ' },
  { ch: 'स', word: 'स — ससा (Rabbit)', speak: 'स, ससा' },
];

export const SubjectVisualDiagramCard: React.FC<SubjectVisualDiagramProps> = ({
  subject,
  chapterTitle,
  classLevel,
  chapterLabels,
  visualTitle,
  visualDescription,
  narrationLanguage,
  forcedKind,
  compact = false,
}) => {
  const kind = forcedKind || inferDiagramKindForChapter(subject, chapterTitle, classLevel);
  const spec = DIAGRAM_HOTSPOTS[kind];
  const [activeId, setActiveId] = useState<string>(spec.items[0]?.id || '');
  // Interactive mini-lab states for Std 1 visual cards
  const [objectCount, setObjectCount] = useState<number>(5);
  const [bundleTens, setBundleTens] = useState<number>(2);
  const [bundleUnits, setBundleUnits] = useState<number>(4);
  const [selectedShapeId, setSelectedShapeId] = useState<'sphere' | 'cube' | 'cylinder' | 'cone'>('sphere');
  const [coinTotal, setCoinTotal] = useState<number>(7);
  const [activeCoinSteps, setActiveCoinSteps] = useState<number[]>([5, 2]);
  const [activeDayIdx, setActiveDayIdx] = useState<number>(0);
  const [activeMarathiIdx, setActiveMarathiIdx] = useState<number>(0);

  useEffect(() => {
    setActiveId(spec.items[0]?.id || '');
  }, [kind, spec.items]);

  const activeItem = spec.items.find((i) => i.id === activeId) || spec.items[0];
  const displayTitle = classLevel === 'Class 1' && visualTitle ? visualTitle : spec.title;
  const displaySubtitle = classLevel === 'Class 1' && visualDescription ? visualDescription : spec.subtitle;

  const speakShortText = (text: string) => {
    if (!speechService.isSupported()) return;
    const lang: StoryLanguage =
      narrationLanguage ||
      (subject.toLowerCase().includes('marathi') ? 'Marathi' : 'English');
    void speechService.startStoryNarration([text], lang, () => {});
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-xs sm:text-sm font-black text-slate-900">{displayTitle}</h4>
          <p className="text-[11px] text-slate-600">{displaySubtitle}</p>
        </div>
        <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-lg">
          {classLevel === 'Class 1' ? 'Interactive Picture Lab' : 'Interactive Vector Diagram'}
        </span>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'} gap-4 p-4 items-center`}>
        {/* Crisp Interactive Vector SVG Canvas */}
        <div className={`${compact ? '' : 'lg:col-span-7'} bg-slate-950 rounded-xl p-3 flex flex-col items-center justify-center gap-2.5`}>
          {kind === 'water_cycle' && (
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={displayTitle}>
              <rect width="420" height="220" rx="12" fill="#0f172a" />
              <circle cx="62" cy="48" r="22" fill="#facc15" />
              <text x="62" y="84" textAnchor="middle" fill="#fde047" fontSize="10" fontWeight="bold">Solar Heat</text>
              <path d="M 0 175 Q 110 165 220 175 L 220 220 L 0 220 Z" fill="#0284c7" />
              <path d="M 210 175 L 300 120 L 420 140 L 420 220 L 210 220 Z" fill="#15803d" />
              <g onClick={() => setActiveId('cond')} className="cursor-pointer">
                <ellipse cx="265" cy="54" rx="46" ry="20" fill={activeId === 'cond' ? '#38bdf8' : '#e2e8f0'} />
                <ellipse cx="295" cy="60" rx="34" ry="16" fill={activeId === 'cond' ? '#7dd3fc' : '#cbd5e1'} />
                <text x="275" y="58" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="bold">Condensation</text>
              </g>
              <g onClick={() => setActiveId('evap')} className="cursor-pointer">
                <line x1="95" y1="162" x2="120" y2="92" stroke={activeId === 'evap' ? '#fbbf24' : '#38bdf8'} strokeWidth="3" strokeDasharray="5,4" />
                <line x1="145" y1="162" x2="175" y2="92" stroke={activeId === 'evap' ? '#fbbf24' : '#38bdf8'} strokeWidth="3" strokeDasharray="5,4" />
                <text x="132" y="132" textAnchor="middle" fill="#bae6fd" fontSize="10" fontWeight="bold">Evaporation ↑</text>
              </g>
              <g onClick={() => setActiveId('prec')} className="cursor-pointer">
                <line x1="280" y1="78" x2="280" y2="115" stroke="#60a5fa" strokeWidth="2.5" strokeDasharray="4,3" />
                <line x1="305" y1="78" x2="305" y2="120" stroke="#60a5fa" strokeWidth="2.5" strokeDasharray="4,3" />
                <text x="342" y="102" textAnchor="middle" fill="#93c5fd" fontSize="10" fontWeight="bold">Rain ↓</text>
              </g>
              <g onClick={() => setActiveId('coll')} className="cursor-pointer">
                <path d="M 300 140 Q 250 155 215 174" fill="none" stroke="#38bdf8" strokeWidth="4" />
                <text x="315" y="195" textAnchor="middle" fill="#bbf7d0" fontSize="10" fontWeight="bold">Collection &amp; Soil Recharge</text>
              </g>
            </svg>
          )}

          {kind === 'electric_circuit' && (
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={displayTitle}>
              <rect width="420" height="220" rx="12" fill="#0f172a" />
              <rect x="75" y="48" width="270" height="125" rx="14" fill="none" stroke="#38bdf8" strokeWidth="4" onClick={() => setActiveId('wire')} className="cursor-pointer" />
              <g onClick={() => setActiveId('cell')} className="cursor-pointer">
                <rect x="52" y="88" width="46" height="44" rx="6" fill="#1e293b" stroke="#facc15" strokeWidth="2" />
                <line x1="65" y1="102" x2="85" y2="102" stroke="#facc15" strokeWidth="4" />
                <line x1="70" y1="114" x2="80" y2="114" stroke="#f87171" strokeWidth="3" />
                <text x="75" y="148" textAnchor="middle" fill="#fde047" fontSize="10" fontWeight="bold">Cell (+ / −)</text>
              </g>
              <g onClick={() => setActiveId('switch')} className="cursor-pointer">
                <rect x="172" y="34" width="76" height="28" rx="6" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
                <text x="210" y="52" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="bold">Switch (ON)</text>
              </g>
              <g onClick={() => setActiveId('bulb')} className="cursor-pointer">
                <circle cx="345" cy="110" r="24" fill="#fef08a" stroke="#f59e0b" strokeWidth="3" />
                <text x="345" y="114" textAnchor="middle" fill="#78350f" fontSize="10" fontWeight="bold">Bulb</text>
              </g>
              <text x="210" y="196" textAnchor="middle" fill="#cbd5e1" fontSize="10">Closed Loop → Continuous Electric Current Flow</text>
            </svg>
          )}

          {(kind === 'plant_cell' || kind === 'human_heart_respiration') && (
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={displayTitle}>
              <rect width="420" height="220" rx="12" fill="#0f172a" />
              <rect x="34" y="28" width="352" height="164" rx="16" fill="#064e3b" stroke="#34d399" strokeWidth="2.5" />
              <circle cx="130" cy="110" r="42" fill="#047857" stroke="#a7f3d0" strokeWidth="2" onClick={() => setActiveId(spec.items[0].id)} className="cursor-pointer" />
              <text x="130" y="114" textAnchor="middle" fill="#ecfdf5" fontSize="11" fontWeight="bold">{spec.items[0].label}</text>
              <rect x="210" y="50" width="145" height="50" rx="10" fill="#0284c7" stroke="#bae6fd" strokeWidth="2" onClick={() => setActiveId(spec.items[1].id)} className="cursor-pointer" />
              <text x="282" y="79" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">{spec.items[1].label}</text>
              <rect x="210" y="118" width="145" height="50" rx="10" fill="#d97706" stroke="#fde68a" strokeWidth="2" onClick={() => setActiveId(spec.items[2].id)} className="cursor-pointer" />
              <text x="282" y="147" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">{spec.items[2].label}</text>
            </svg>
          )}

          {kind === 'number_line_fractions' && (
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={displayTitle}>
              <rect width="420" height="220" rx="12" fill="#0f172a" />
              <line x1="40" y1="78" x2="380" y2="78" stroke="#e2e8f0" strokeWidth="3" />
              {[0, 0.25, 0.5, 0.75, 1].map((v, i) => {
                const x = 60 + v * 300;
                return (
                  <g key={i}>
                    <line x1={x} y1="68" x2={x} y2="88" stroke="#38bdf8" strokeWidth="2.5" />
                    <text x={x} y="106" textAnchor="middle" fill="#bae6fd" fontSize="10" fontWeight="bold">
                      {v === 0 ? '0' : v === 1 ? '1' : `${i}/4`}
                    </text>
                  </g>
                );
              })}
              <rect x="60" y="132" width="75" height="32" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
              <rect x="135" y="132" width="75" height="32" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
              <rect x="210" y="132" width="75" height="32" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
              <rect x="285" y="132" width="75" height="32" fill="#1e293b" stroke="#ffffff" strokeWidth="1.5" />
              <text x="210" y="192" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="bold">Shaded: 3/4 = 0.75 = 75%</text>
            </svg>
          )}

          {kind === 'geometry_triangle' && (
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={displayTitle}>
              <rect width="420" height="220" rx="12" fill="#0f172a" />
              <polygon points="95,170 305,170 95,48" fill="#1e3a8a" stroke="#38bdf8" strokeWidth="3" />
              <rect x="95" y="152" width="18" height="18" fill="none" stroke="#fde047" strokeWidth="2" />
              <text x="72" y="112" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="bold">Height (h)</text>
              <text x="200" y="190" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="bold">Base (b)</text>
              <text x="225" y="102" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="bold">Hypotenuse (c)</text>
              <text x="315" y="64" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontWeight="bold">c² = h² + b²</text>
            </svg>
          )}

          {(kind === 'india_map_pins' || kind === 'timeline_history' || kind === 'grammar_structure') && (
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={displayTitle}>
              <rect width="420" height="220" rx="12" fill="#0f172a" />
              <line x1="48" y1="110" x2="372" y2="110" stroke="#64748b" strokeWidth="3" />
              {spec.items.map((item, idx) => {
                const cx = 88 + idx * 122;
                const isSel = item.id === activeId;
                return (
                  <g key={item.id} onClick={() => setActiveId(item.id)} className="cursor-pointer">
                    <circle cx={cx} cy="110" r={isSel ? 28 : 22} fill={isSel ? '#f59e0b' : '#1e40af'} stroke="#fde047" strokeWidth="2.5" />
                    <text x={cx} y="114" textAnchor="middle" fill={isSel ? '#0f172a' : '#ffffff'} fontSize="11" fontWeight="bold">
                      {idx + 1}
                    </text>
                    <text x={cx} y="162" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontWeight="bold">
                      {item.label.slice(0, 18)}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}

          {/* CLASS 1 PRIMARY VISUAL: COUNTING OBJECTS & NUMBERS (1–10) */}
          {kind === 'primary_number_objects' && (
            <div className="w-full space-y-2.5">
              <svg viewBox="0 0 420 185" className="w-full max-w-md mx-auto h-auto" role="img" aria-label={displayTitle}>
                <rect width="420" height="185" rx="12" fill="#0f172a" />
                <text x="24" y="30" fill="#fde047" fontSize="13" fontWeight="bold">
                  Count Together: {objectCount} {objectCount === 1 ? 'Apple' : 'Apples'}
                </text>
                <text x="396" y="30" textAnchor="end" fill="#7dd3fc" fontSize="12" fontWeight="bold">
                  {objectCount === 0 ? 'Zero (Empty!)' : `${objectCount} / 10`}
                </text>
                {Array.from({ length: 10 }).map((_, idx) => {
                  const col = idx % 5;
                  const row = Math.floor(idx / 5);
                  const cx = 56 + col * 76;
                  const cy = 76 + row * 64;
                  const filled = idx < objectCount;
                  return (
                    <g key={idx} onClick={() => setObjectCount(idx + 1)} className="cursor-pointer">
                      <rect
                        x={cx - 28}
                        y={cy - 24}
                        width="56"
                        height="48"
                        rx="10"
                        fill={filled ? '#1e293b' : '#0f172a'}
                        stroke={filled ? '#34d399' : '#334155'}
                        strokeWidth="1.5"
                      />
                      {filled ? (
                        <>
                          <circle cx={cx} cy={cy - 2} r="13" fill="#ef4444" stroke="#fca5a5" strokeWidth="1.5" />
                          <path d={`M ${cx} ${cy - 15} Q ${cx + 6} ${cy - 22} ${cx + 10} ${cy - 16}`} stroke="#4ade80" strokeWidth="2.5" fill="none" />
                          <text x={cx} y={cy + 3} textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold">
                            {idx + 1}
                          </text>
                        </>
                      ) : (
                        <text x={cx} y={cy + 4} textAnchor="middle" fill="#475569" fontSize="11" fontWeight="bold">
                          {idx + 1}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setObjectCount((n) => Math.max(0, n - 1))}
                  className="px-3 py-1 rounded-lg bg-rose-500 text-white text-xs font-black cursor-pointer"
                >
                  Take Away 1 (−)
                </button>
                <span className="px-3 py-1 rounded-lg bg-slate-800 text-amber-300 text-xs font-black tabular-nums">
                  Count = {objectCount}
                </span>
                <button
                  type="button"
                  onClick={() => setObjectCount((n) => Math.min(10, n + 1))}
                  className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 text-xs font-black cursor-pointer"
                >
                  Add 1 (+)
                </button>
              </div>
            </div>
          )}

          {/* CLASS 1 PRIMARY VISUAL: TENS BUNDLES & UNITS */}
          {kind === 'primary_ten_bundle' && (
            <div className="w-full space-y-2.5">
              <svg viewBox="0 0 420 185" className="w-full max-w-md mx-auto h-auto" role="img" aria-label={displayTitle}>
                <rect width="420" height="185" rx="12" fill="#0f172a" />
                <text x="20" y="28" fill="#fde047" fontSize="13" fontWeight="bold">
                  Tens ({bundleTens}) + Units ({bundleUnits}) = {bundleTens * 10 + bundleUnits}
                </text>
                {/* Tens Bundles on Left */}
                <rect x="20" y="42" width="210" height="122" rx="10" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="30" y="60" fill="#7dd3fc" fontSize="10" fontWeight="bold">TENS BUNDLES (10 sticks each)</text>
                {Array.from({ length: bundleTens }).map((_, idx) => {
                  const x = 32 + (idx % 5) * 38;
                  const y = 74 + Math.floor(idx / 5) * 44;
                  return (
                    <g key={idx}>
                      <rect x={x} y={y} width="28" height="34" rx="5" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
                      <line x1={x + 2} y1={y + 17} x2={x + 26} y2={y + 17} stroke="#ef4444" strokeWidth="3" />
                      <text x={x + 14} y={y + 21} textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold">10</text>
                    </g>
                  );
                })}
                {/* Single Units on Right */}
                <rect x="242" y="42" width="158" height="122" rx="10" fill="#1e293b" stroke="#34d399" strokeWidth="1.5" />
                <text x="252" y="60" fill="#6ee7b7" fontSize="10" fontWeight="bold">LOOSE UNITS (1 each)</text>
                {Array.from({ length: bundleUnits }).map((_, idx) => {
                  const x = 256 + (idx % 5) * 28;
                  const y = 76 + Math.floor(idx / 5) * 44;
                  return (
                    <rect key={idx} x={x} y={y} width="12" height="32" rx="3" fill="#34d399" stroke="#ecfdf5" strokeWidth="1" />
                  );
                })}
              </svg>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (bundleUnits >= 9) {
                      setBundleUnits(0);
                      setBundleTens((t) => Math.min(9, t + 1));
                    } else {
                      setBundleUnits((u) => u + 1);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-xs font-black cursor-pointer"
                >
                  +1 Stick (Auto-Bundle at 10!)
                </button>
                <button
                  type="button"
                  onClick={() => setBundleTens((t) => (t >= 9 ? 1 : t + 1))}
                  className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-black cursor-pointer"
                >
                  +1 Ten Bundle
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBundleTens(1);
                    setBundleUnits(0);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-700 text-white text-xs font-bold cursor-pointer"
                >
                  Reset to 10
                </button>
              </div>
            </div>
          )}

          {/* CLASS 1 PRIMARY VISUAL: 3D SHAPES & ROLL / SLIDE */}
          {kind === 'primary_shapes_motion' && (
            <div className="w-full space-y-2.5">
              <svg viewBox="0 0 420 185" className="w-full max-w-md mx-auto h-auto" role="img" aria-label={displayTitle}>
                <rect width="420" height="185" rx="12" fill="#0f172a" />
                {/* Slide ramp */}
                <polygon points="40,148 380,148 380,96" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                {/* 4 Shapes */}
                <g onClick={() => { setSelectedShapeId('sphere'); setActiveId('sphere'); }} className="cursor-pointer">
                  <circle cx="80" cy="64" r="24" fill="#ef4444" stroke={selectedShapeId === 'sphere' ? '#fde047' : '#fca5a5'} strokeWidth="3" />
                  <text x="80" y="104" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">Ball (Rolls)</text>
                </g>
                <g onClick={() => { setSelectedShapeId('cube'); setActiveId('cube'); }} className="cursor-pointer">
                  <rect x="150" y="42" width="44" height="44" rx="4" fill="#3b82f6" stroke={selectedShapeId === 'cube' ? '#fde047' : '#93c5fd'} strokeWidth="3" />
                  <text x="172" y="104" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">Box (Slides)</text>
                </g>
                <g onClick={() => { setSelectedShapeId('cylinder'); setActiveId('cylinder'); }} className="cursor-pointer">
                  <ellipse cx="268" cy="46" rx="22" ry="8" fill="#10b981" stroke="#a7f3d0" strokeWidth="2" />
                  <rect x="246" y="46" width="44" height="36" fill="#059669" stroke={selectedShapeId === 'cylinder' ? '#fde047' : '#a7f3d0'} strokeWidth="2" />
                  <ellipse cx="268" cy="82" rx="22" ry="8" fill="#047857" stroke="#a7f3d0" strokeWidth="2" />
                  <text x="268" y="104" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">Drum (Both)</text>
                </g>
                <g onClick={() => { setSelectedShapeId('cone'); setActiveId('cone'); }} className="cursor-pointer">
                  <polygon points="355,36 330,84 380,84" fill="#f59e0b" stroke={selectedShapeId === 'cone' ? '#fde047' : '#fde68a'} strokeWidth="3" />
                  <text x="355" y="104" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="bold">Cap (Cone)</text>
                </g>
                <text x="210" y="170" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="bold">
                  {selectedShapeId === 'sphere' && 'Ball: Curved surface → Rolls easily down the slide!'}
                  {selectedShapeId === 'cube' && 'Box: Flat faces → Slides neatly without rolling!'}
                  {selectedShapeId === 'cylinder' && 'Drum: Flat top/bottom (Slides) + Curved side (Rolls)!'}
                  {selectedShapeId === 'cone' && 'Cone: Pointed tip + 1 flat circle base!'}
                </text>
              </svg>
            </div>
          )}

          {/* CLASS 1 PRIMARY VISUAL: INDIAN COINS & CURRENCY NOTES */}
          {kind === 'primary_coins_notes' && (
            <div className="w-full space-y-2.5">
              <svg viewBox="0 0 420 175" className="w-full max-w-md mx-auto h-auto" role="img" aria-label={displayTitle}>
                <rect width="420" height="175" rx="12" fill="#0f172a" />
                <text x="210" y="28" textAnchor="middle" fill="#fde047" fontSize="14" fontWeight="bold">
                  Total Rupee Purse = ₹{coinTotal}
                </text>
                {[
                  { val: 1, label: '₹1', fill: '#cbd5e1', text: '#0f172a', cx: 65 },
                  { val: 2, label: '₹2', fill: '#94a3b8', text: '#0f172a', cx: 135 },
                  { val: 5, label: '₹5', fill: '#fbbf24', text: '#451a03', cx: 205 },
                  { val: 10, label: '₹10', fill: '#f59e0b', text: '#ffffff', cx: 280 },
                  { val: 20, label: '₹20 Note', fill: '#84cc16', text: '#0f172a', cx: 360 },
                ].map((c) => (
                  <g
                    key={c.val}
                    onClick={() => {
                      setCoinTotal((t) => t + c.val);
                      setActiveCoinSteps((prev) => [...prev.slice(-5), c.val]);
                    }}
                    className="cursor-pointer"
                  >
                    {c.val === 20 ? (
                      <rect x={c.cx - 32} y="52" width="64" height="38" rx="6" fill={c.fill} stroke="#ecfccb" strokeWidth="2" />
                    ) : (
                      <circle cx={c.cx} cy="71" r="24" fill={c.fill} stroke="#ffffff" strokeWidth="2" />
                    )}
                    <text x={c.cx} y="75" textAnchor="middle" fill={c.text} fontSize="11" fontWeight="bold">
                      {c.label}
                    </text>
                  </g>
                ))}
                <text x="210" y="128" textAnchor="middle" fill="#bae6fd" fontSize="11" fontWeight="bold">
                  Added: {activeCoinSteps.map((s) => `₹${s}`).join(' + ')} = ₹{coinTotal}
                </text>
                <text x="210" y="152" textAnchor="middle" fill="#94a3b8" fontSize="10">
                  Tap any coin or ₹20 note above to count money together!
                </text>
              </svg>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCoinTotal(0);
                    setActiveCoinSteps([]);
                  }}
                  className="px-3 py-1 rounded-lg bg-slate-700 text-white text-xs font-bold cursor-pointer"
                >
                  Empty Purse (₹0)
                </button>
              </div>
            </div>
          )}

          {/* CLASS 1 PRIMARY VISUAL: CLOCK, CALENDAR & MEASUREMENT */}
          {kind === 'primary_clock_calendar' && (
            <div className="w-full space-y-2">
              <svg viewBox="0 0 420 175" className="w-full max-w-md mx-auto h-auto" role="img" aria-label={displayTitle}>
                <rect width="420" height="175" rx="12" fill="#0f172a" />
                <text x="210" y="28" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="bold">
                  7 Days of the Week (Tap any day!)
                </text>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => {
                  const x = 24 + idx * 54;
                  const isSel = activeDayIdx === idx;
                  return (
                    <g key={day} onClick={() => setActiveDayIdx(idx)} className="cursor-pointer">
                      <rect
                        x={x}
                        y="50"
                        width="48"
                        height="54"
                        rx="8"
                        fill={isSel ? '#f59e0b' : idx === 6 ? '#be123c' : '#1e293b'}
                        stroke={isSel ? '#fef08a' : '#475569'}
                        strokeWidth="2"
                      />
                      <text x={x + 24} y="73" textAnchor="middle" fill={isSel ? '#0f172a' : '#e2e8f0'} fontSize="11" fontWeight="bold">
                        {idx + 1}
                      </text>
                      <text x={x + 24} y="92" textAnchor="middle" fill={isSel ? '#0f172a' : '#bae6fd'} fontSize="11" fontWeight="bold">
                        {day}
                      </text>
                    </g>
                  );
                })}
                <text x="210" y="138" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="bold">
                  Yesterday → Today ({['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][activeDayIdx]}) → Tomorrow ({['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][(activeDayIdx + 1) % 7]})
                </text>
              </svg>
            </div>
          )}

          {/* CLASS 1 PRIMARY VISUAL: ENGLISH ALPHABET, PHONICS & MAGIC E */}
          {kind === 'primary_alphabet_phonics' && (
            <div className="w-full space-y-2">
              <svg viewBox="0 0 420 185" className="w-full max-w-md mx-auto h-auto" role="img" aria-label={displayTitle}>
                <rect width="420" height="185" rx="12" fill="#0f172a" />
                <text x="210" y="26" textAnchor="middle" fill="#fde047" fontSize="12.5" fontWeight="bold">
                  Tap a Vowel Sound Card to Practise Words
                </text>
                {[
                  { letter: 'A', word: 'cat · bat', col: '#ef4444', id: 'short_a', x: 24 },
                  { letter: 'E', word: 'pen · bed', col: '#f59e0b', id: 'short_e_i', x: 102 },
                  { letter: 'I', word: 'pin · sit', col: '#10b981', id: 'short_e_i', x: 180 },
                  { letter: 'O', word: 'dog · pot', col: '#3b82f6', id: 'short_o_u', x: 258 },
                  { letter: 'U', word: 'sun · cup', col: '#8b5cf6', id: 'short_o_u', x: 336 },
                ].map((v) => (
                  <g
                    key={v.letter}
                    onClick={() => {
                      setActiveId(v.id);
                      speakShortText(`${v.letter}. ${v.word.replace('·', 'and')}`);
                    }}
                    className="cursor-pointer"
                  >
                    <rect x={v.x} y="42" width="66" height="82" rx="12" fill={v.col} stroke="#ffffff" strokeWidth={activeId === v.id ? '3' : '1'} />
                    <text x={v.x + 33} y="82" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="bold">
                      {v.letter}
                    </text>
                    <text x={v.x + 33} y="110" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="bold">
                      {v.word}
                    </text>
                  </g>
                ))}
                {Array.isArray(chapterLabels) && chapterLabels.length > 0 && (
                  <text x="210" y="156" textAnchor="middle" fill="#bae6fd" fontSize="10.5" fontWeight="bold">
                    Chapter Sight Words: {chapterLabels.slice(0, 4).join(' · ')}
                  </text>
                )}
              </svg>
            </div>
          )}

          {/* CLASS 1 PRIMARY VISUAL: RAINBOW & COLOURS */}
          {kind === 'primary_rainbow_weather' && (
            <svg viewBox="0 0 420 190" className="w-full max-w-md h-auto" role="img" aria-label={displayTitle}>
              <rect width="420" height="190" rx="12" fill="#0f172a" />
              {/* Rainbow arcs */}
              {['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#6366f1', '#a855f7'].map((col, idx) => (
                <path
                  key={col}
                  d={`M ${60 + idx * 10} 150 A ${150 - idx * 10} ${110 - idx * 7} 0 0 1 ${360 - idx * 10} 150`}
                  fill="none"
                  stroke={col}
                  strokeWidth="8"
                  onClick={() => setActiveId('rainbow')}
                  className="cursor-pointer"
                />
              ))}
              <circle cx="54" cy="44" r="20" fill="#fde047" onClick={() => setActiveId('sun_sky')} className="cursor-pointer" />
              <ellipse cx="348" cy="146" rx="34" ry="16" fill="#e2e8f0" onClick={() => setActiveId('rain_garden')} className="cursor-pointer" />
              <text x="210" y="176" textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontWeight="bold">
                {(chapterLabels && chapterLabels.slice(0, 4).join(' · ')) || 'Red · Orange · Yellow · Green · Blue · Indigo · Violet'}
              </text>
            </svg>
          )}

          {/* CLASS 1 PRIMARY VISUAL: FAMILY, HABITS & MAGIC WORDS */}
          {kind === 'primary_family_habits' && (
            <svg viewBox="0 0 420 185" className="w-full max-w-md h-auto" role="img" aria-label={displayTitle}>
              <rect width="420" height="185" rx="12" fill="#0f172a" />
              <g onClick={() => { setActiveId('greet'); speakShortText('Please, Thank you, Sorry, Good Morning'); }} className="cursor-pointer">
                <rect x="24" y="34" width="116" height="96" rx="12" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="2" />
                <text x="82" y="72" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="bold">Please &amp;</text>
                <text x="82" y="92" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="bold">Thank You</text>
              </g>
              <g onClick={() => setActiveId('names')} className="cursor-pointer">
                <rect x="152" y="34" width="116" height="96" rx="12" fill="#047857" stroke="#6ee7b7" strokeWidth="2" />
                <text x="210" y="72" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="bold">Every Name</text>
                <text x="210" y="92" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">Capital Start</text>
              </g>
              <g onClick={() => setActiveId('routine')} className="cursor-pointer">
                <rect x="280" y="34" width="116" height="96" rx="12" fill="#b45309" stroke="#fde68a" strokeWidth="2" />
                <text x="338" y="72" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="bold">Good Habits</text>
                <text x="338" y="92" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">Share &amp; Care</text>
              </g>
              <text x="210" y="160" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontWeight="bold">
                {(chapterLabels && chapterLabels.slice(0, 4).join(' · ')) || 'Tap any card to hear and practise polite words!'}
              </text>
            </svg>
          )}

          {/* CLASS 1 PRIMARY VISUAL: STORY / SEED / GARDEN SEQUENCE */}
          {kind === 'primary_story_scene' && (
            <svg viewBox="0 0 420 185" className="w-full max-w-md h-auto" role="img" aria-label={displayTitle}>
              <rect width="420" height="185" rx="12" fill="#0f172a" />
              <line x1="20" y1="142" x2="400" y2="142" stroke="#16a34a" strokeWidth="4" />
              {/* Step 1 Seed */}
              <g onClick={() => setActiveId('stage_start')} className="cursor-pointer">
                <circle cx="82" cy="116" r="22" fill="#78350f" stroke="#fde047" strokeWidth="2" />
                <ellipse cx="82" cy="120" rx="8" ry="5" fill="#fbbf24" />
                <text x="82" y="164" textAnchor="middle" fill="#bae6fd" fontSize="10" fontWeight="bold">1. Start / Seed</text>
              </g>
              {/* Step 2 Sprout */}
              <g onClick={() => setActiveId('stage_mid')} className="cursor-pointer">
                <circle cx="210" cy="100" r="26" fill="#065f46" stroke="#6ee7b7" strokeWidth="2" />
                <line x1="210" y1="120" x2="210" y2="88" stroke="#4ade80" strokeWidth="4" />
                <ellipse cx="200" cy="96" rx="8" ry="4" fill="#4ade80" />
                <ellipse cx="220" cy="94" rx="8" ry="4" fill="#4ade80" />
                <text x="210" y="164" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="bold">2. Care &amp; Action</text>
              </g>
              {/* Step 3 Flower */}
              <g onClick={() => setActiveId('stage_end')} className="cursor-pointer">
                <circle cx="338" cy="92" r="30" fill="#1e3a8a" stroke="#f472b6" strokeWidth="2" />
                <circle cx="338" cy="86" r="11" fill="#ec4899" />
                <circle cx="338" cy="86" r="5" fill="#fde047" />
                <text x="338" y="164" textAnchor="middle" fill="#fbcfe8" fontSize="10" fontWeight="bold">3. Bloom / Result</text>
              </g>
            </svg>
          )}

          {/* CLASS 1 PRIMARY VISUAL: MARATHI AKSHARA & CHAUDAAKHADI */}
          {kind === 'primary_marathi_akshara' && (
            <div className="w-full space-y-2.5">
              <div className="grid grid-cols-4 gap-2 w-full max-w-md mx-auto">
                {MARATHI_SYLLABLE_BUTTONS.map((item, idx) => {
                  const isSel = activeMarathiIdx === idx;
                  return (
                    <button
                      key={item.ch}
                      type="button"
                      onClick={() => {
                        setActiveMarathiIdx(idx);
                        speakShortText(item.speak);
                      }}
                      className={`py-2.5 px-2 rounded-xl border text-center cursor-pointer transition ${
                        isSel
                          ? 'bg-amber-400 text-slate-950 border-amber-200 font-black'
                          : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700 font-bold'
                      }`}
                    >
                      <span className="block text-xl leading-none">{item.ch}</span>
                      <span className="block text-[10px] mt-1 opacity-90 truncate">{item.word.split('—')[1]?.trim()}</span>
                    </button>
                  );
                })}
              </div>
              <div className="text-center text-xs font-bold text-amber-300">
                निवडलेले अक्षर: {MARATHI_SYLLABLE_BUTTONS[activeMarathiIdx].word} (ऐकण्यासाठी अक्षरावर स्पर्श करा)
              </div>
            </div>
          )}

          {/* Display Chapter Labels cleanly if passed */}
          {Array.isArray(chapterLabels) && chapterLabels.length > 0 && kind !== 'primary_alphabet_phonics' && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
              {chapterLabels.slice(0, 6).map((lbl, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] font-bold text-slate-200"
                >
                  {lbl}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Hotspot Selector & Explanation */}
        <div className={`${compact ? '' : 'lg:col-span-5'} space-y-2.5`}>
          <div className="flex flex-wrap gap-1.5">
            {spec.items.map((item) => {
              const isSelected = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#0f2952] text-white border-[#0f2952]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          {activeItem && (
            <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-black text-[#0f2952]">{activeItem.label}</div>
                <button
                  type="button"
                  onClick={() => speakShortText(`${activeItem.label}. ${activeItem.detail}`)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-sky-300 text-[11px] font-bold text-[#0f2952] hover:bg-sky-100 cursor-pointer"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>Speak</span>
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{activeItem.detail}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface ChapterPresentationPlayerProps {
  chapter: ChapterStudyMaterial;
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  medium: InstructionMedium;
}

interface PresentationSlide {
  id: string;
  slideNumber: number;
  tag: string;
  title: string;
  bullets: string[];
  includeDiagram?: boolean;
}

export const ChapterPresentationPlayer: React.FC<ChapterPresentationPlayerProps> = ({
  chapter,
  board,
  classLevel,
  subject,
  medium,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [audioState, setAudioState] = useState<SpeechParagraphState | null>(null);
  const [audioUnavailableMsg, setAudioUnavailableMsg] = useState('');

  const slides: PresentationSlide[] = useMemo(() => {
    const list: PresentationSlide[] = [
      {
        id: 'intro',
        slideNumber: 1,
        tag: `${board} · ${classLevel} · ${subject}`,
        title: `Chapter ${chapter.chapterNumber}: ${chapter.chapterTitle}`,
        bullets: [chapter.overview, ...(chapter.detailedExplanation?.slice(0, 2) || [])],
      },
      {
        id: 'visual',
        slideNumber: 2,
        tag: 'Visual Concept Diagram',
        title: chapter.diagramsAndVisuals?.[0]?.title || `Visual Model: ${chapter.chapterTitle}`,
        bullets: [
          chapter.diagramsAndVisuals?.[0]?.description ||
            'Examine the interactive labelled diagram carefully before attempting solved examples.',
          ...(chapter.diagramsAndVisuals?.[0]?.labels?.slice(0, 4).map((l) => `Key Label: ${l}`) || []),
        ],
        includeDiagram: true,
      },
      {
        id: 'concepts',
        slideNumber: 3,
        tag: 'Key Concepts & Syllabus Points',
        title: 'Core Ideas to Remember',
        bullets: (chapter.keyPoints || []).slice(0, 5),
      },
      {
        id: 'definitions',
        slideNumber: 4,
        tag: 'Important Terminology',
        title: 'Key Definitions',
        bullets:
          chapter.keyDefinitions?.slice(0, 4).map((d) => `${d.term}: ${d.meaning}`) || [
            'Review important chapter terms and practise stating definitions accurately.',
          ],
      },
      {
        id: 'rules',
        slideNumber: 5,
        tag: 'Rules & Formulas',
        title: 'Formulas, Laws & Grammar Rules',
        bullets: (chapter.formulasAndRules || []).slice(0, 4),
      },
      {
        id: 'worked',
        slideNumber: 6,
        tag: 'Step-by-Step Walkthrough',
        title: chapter.solvedExamples?.[0]?.prompt || 'Worked Example & Solution Steps',
        bullets: chapter.solvedExamples?.[0]?.solution
          ? chapter.solvedExamples[0].solution.split('\n').filter(Boolean).slice(0, 5)
          : ['Read the problem carefully, list known values, apply the core rule step-by-step, and verify the answer.'],
      },
      {
        id: 'recap',
        slideNumber: 7,
        tag: 'Quick Revision Recap',
        title: 'Exam Readiness Checklist',
        bullets:
          chapter.shortRevisionNotes?.quickRevisionPoints?.slice(0, 5) ||
          chapter.revisionChecklist?.slice(0, 5) || [chapter.chapterSummary || chapter.overview],
      },
    ];
    return list;
  }, [board, chapter, classLevel, subject]);

  useEffect(() => {
    setSlideIdx(0);
    speechService.stop();
    setAudioState(null);
  }, [chapter.id]);

  useEffect(() => {
    return () => {
      speechService.stop();
    };
  }, []);

  const currentSlide = slides[Math.min(slideIdx, slides.length - 1)] || slides[0];

  const getSpeechLang = (): StoryLanguage => {
    if (subject === 'Marathi' || medium === 'Marathi') return 'Marathi';
    if (subject === 'Hindi' || medium === 'Hindi') return 'Hindi';
    return 'English';
  };

  const handlePlaySlideAudio = () => {
    if (!speechService.isSupported()) {
      setAudioUnavailableMsg('Audio narration is not supported in this browser.');
      return;
    }
    setAudioUnavailableMsg('');
    if (audioState?.isPlaying) {
      speechService.pause();
      return;
    }
    if (audioState?.isPaused) {
      speechService.resume();
      return;
    }
    const textBlocks = [currentSlide.title, ...currentSlide.bullets];
    void speechService.startStoryNarration(textBlocks, getSpeechLang(), (st) => {
      setAudioState(st);
      if (st.error) {
        setAudioUnavailableMsg(st.error);
      }
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs space-y-0">
      {/* Top Bar */}
      <div className="px-4 py-3 bg-[#0f2952] text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Presentation className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="text-xs sm:text-sm font-black">
            Interactive Visual Slides ({slideIdx + 1} / {slides.length})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePlaySlideAudio}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer"
          >
            {audioState?.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>
              {audioState?.isLoading || audioState?.status === 'loading'
                ? 'Loading Audio…'
                : audioState?.isPlaying
                ? 'Pause Narration'
                : audioState?.isPaused
                ? 'Resume'
                : 'Narrate Slide'}
            </span>
          </button>
          {(audioState?.isPlaying || audioState?.isPaused) && (
            <button
              type="button"
              onClick={() => {
                speechService.stop();
                setAudioState(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
            >
              <Square className="w-3 h-3" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </div>

      {audioUnavailableMsg && (
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-xs font-semibold text-amber-900">
          {audioUnavailableMsg}
        </div>
      )}

      {/* Slide Progress Tabs */}
      <div className="px-4 pt-3 flex items-center gap-1.5 overflow-x-auto">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              speechService.stop();
              setAudioState(null);
              setSlideIdx(idx);
            }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer border transition ${
              idx === slideIdx
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {idx + 1}. {s.tag.split(' ')[0]}
          </button>
        ))}
      </div>

      {/* Main Slide Body */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
            Slide {currentSlide.slideNumber} · {currentSlide.tag}
          </div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900">{currentSlide.title}</h3>
        </div>

        <ul className="space-y-2.5">
          {currentSlide.bullets.map((line, i) => (
            <li
              key={i}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 flex items-start gap-2.5 leading-relaxed"
            >
              <span className="font-mono text-xs font-black text-indigo-700 tabular-nums mt-0.5">
                0{i + 1}
              </span>
              <span>{line}</span>
            </li>
          ))}
        </ul>

        {currentSlide.includeDiagram && (
          <SubjectVisualDiagramCard
            subject={subject}
            chapterTitle={chapter.chapterTitle}
            classLevel={classLevel}
            chapterLabels={chapter.diagramsAndVisuals?.[0]?.labels}
            visualTitle={chapter.diagramsAndVisuals?.[0]?.title}
            visualDescription={chapter.diagramsAndVisuals?.[0]?.description}
            narrationLanguage={getSpeechLang()}
            compact={false}
          />
        )}
      </div>

      {/* Slide Footer Controls */}
      <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={slideIdx === 0}
          onClick={() => {
            speechService.stop();
            setAudioState(null);
            setSlideIdx((p) => Math.max(0, p - 1));
          }}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous Slide</span>
        </button>

        <div className="text-xs font-bold text-slate-600 tabular-nums flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-indigo-600" />
          <span>
            {slideIdx + 1} / {slides.length}
          </span>
        </div>

        {slideIdx < slides.length - 1 ? (
          <button
            type="button"
            onClick={() => {
              speechService.stop();
              setAudioState(null);
              setSlideIdx((p) => Math.min(slides.length - 1, p + 1));
            }}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#0f2952] text-white text-xs font-bold cursor-pointer"
          >
            <span>Next Slide</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              speechService.stop();
              setAudioState(null);
              setSlideIdx(0);
            }}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart Deck</span>
          </button>
        )}
      </div>
    </div>
  );
};
