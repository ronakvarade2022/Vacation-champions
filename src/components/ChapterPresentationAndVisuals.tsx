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
  | 'grammar_structure';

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
};

export function inferDiagramKindForChapter(
  subject: SubjectName,
  chapterTitle: string
): VisualDiagramKind {
  const s = subject.toLowerCase();
  const c = chapterTitle.toLowerCase();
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
  forcedKind?: VisualDiagramKind;
  compact?: boolean;
}

export const SubjectVisualDiagramCard: React.FC<SubjectVisualDiagramProps> = ({
  subject,
  chapterTitle,
  forcedKind,
  compact = false,
}) => {
  const kind = forcedKind || inferDiagramKindForChapter(subject, chapterTitle);
  const spec = DIAGRAM_HOTSPOTS[kind];
  const [activeId, setActiveId] = useState<string>(spec.items[0]?.id || '');

  useEffect(() => {
    setActiveId(spec.items[0]?.id || '');
  }, [kind, spec.items]);

  const activeItem = spec.items.find((i) => i.id === activeId) || spec.items[0];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-xs sm:text-sm font-black text-slate-900">{spec.title}</h4>
          <p className="text-[11px] text-slate-600">{spec.subtitle}</p>
        </div>
        <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-lg">
          Interactive Vector Diagram
        </span>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'} gap-4 p-4 items-center`}>
        {/* Crisp Vector SVG Canvas */}
        <div className={`${compact ? '' : 'lg:col-span-7'} bg-slate-950 rounded-xl p-3 flex items-center justify-center`}>
          {kind === 'water_cycle' && (
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={spec.title}>
              <rect width="420" height="220" rx="12" fill="#0f172a" />
              <circle cx="62" cy="48" r="22" fill="#facc15" />
              <text x="62" y="84" textAnchor="middle" fill="#fde047" fontSize="10" fontWeight="bold">Solar Heat</text>
              {/* Ocean & Land */}
              <path d="M 0 175 Q 110 165 220 175 L 220 220 L 0 220 Z" fill="#0284c7" />
              <path d="M 210 175 L 300 120 L 420 140 L 420 220 L 210 220 Z" fill="#15803d" />
              {/* Clouds */}
              <g onClick={() => setActiveId('cond')} className="cursor-pointer">
                <ellipse cx="265" cy="54" rx="46" ry="20" fill={activeId === 'cond' ? '#38bdf8' : '#e2e8f0'} />
                <ellipse cx="295" cy="60" rx="34" ry="16" fill={activeId === 'cond' ? '#7dd3fc' : '#cbd5e1'} />
                <text x="275" y="58" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="bold">Condensation</text>
              </g>
              {/* Evaporation Arrows */}
              <g onClick={() => setActiveId('evap')} className="cursor-pointer">
                <line x1="95" y1="162" x2="120" y2="92" stroke={activeId === 'evap' ? '#fbbf24' : '#38bdf8'} strokeWidth="3" strokeDasharray="5,4" />
                <line x1="145" y1="162" x2="175" y2="92" stroke={activeId === 'evap' ? '#fbbf24' : '#38bdf8'} strokeWidth="3" strokeDasharray="5,4" />
                <text x="132" y="132" textAnchor="middle" fill="#bae6fd" fontSize="10" fontWeight="bold">Evaporation ↑</text>
              </g>
              {/* Precipitation */}
              <g onClick={() => setActiveId('prec')} className="cursor-pointer">
                <line x1="280" y1="78" x2="280" y2="115" stroke="#60a5fa" strokeWidth="2.5" strokeDasharray="4,3" />
                <line x1="305" y1="78" x2="305" y2="120" stroke="#60a5fa" strokeWidth="2.5" strokeDasharray="4,3" />
                <text x="342" y="102" textAnchor="middle" fill="#93c5fd" fontSize="10" fontWeight="bold">Rain ↓</text>
              </g>
              {/* Runoff */}
              <g onClick={() => setActiveId('coll')} className="cursor-pointer">
                <path d="M 300 140 Q 250 155 215 174" fill="none" stroke="#38bdf8" strokeWidth="4" />
                <text x="315" y="195" textAnchor="middle" fill="#bbf7d0" fontSize="10" fontWeight="bold">Collection &amp; Soil Recharge</text>
              </g>
            </svg>
          )}

          {kind === 'electric_circuit' && (
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={spec.title}>
              <rect width="420" height="220" rx="12" fill="#0f172a" />
              {/* Rectangular loop */}
              <rect x="75" y="48" width="270" height="125" rx="14" fill="none" stroke="#38bdf8" strokeWidth="4" onClick={() => setActiveId('wire')} className="cursor-pointer" />
              {/* Battery / Cell on left */}
              <g onClick={() => setActiveId('cell')} className="cursor-pointer">
                <rect x="52" y="88" width="46" height="44" rx="6" fill="#1e293b" stroke="#facc15" strokeWidth="2" />
                <line x1="65" y1="102" x2="85" y2="102" stroke="#facc15" strokeWidth="4" />
                <line x1="70" y1="114" x2="80" y2="114" stroke="#f87171" strokeWidth="3" />
                <text x="75" y="148" textAnchor="middle" fill="#fde047" fontSize="10" fontWeight="bold">Cell (+ / −)</text>
              </g>
              {/* Switch on top */}
              <g onClick={() => setActiveId('switch')} className="cursor-pointer">
                <rect x="172" y="34" width="76" height="28" rx="6" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
                <text x="210" y="52" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="bold">Switch (ON)</text>
              </g>
              {/* Bulb on right */}
              <g onClick={() => setActiveId('bulb')} className="cursor-pointer">
                <circle cx="345" cy="110" r="24" fill="#fef08a" stroke="#f59e0b" strokeWidth="3" />
                <text x="345" y="114" textAnchor="middle" fill="#78350f" fontSize="10" fontWeight="bold">Bulb</text>
              </g>
              <text x="210" y="196" textAnchor="middle" fill="#cbd5e1" fontSize="10">Closed Loop → Continuous Electric Current Flow</text>
            </svg>
          )}

          {(kind === 'plant_cell' || kind === 'human_heart_respiration') && (
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={spec.title}>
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
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={spec.title}>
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
              {/* Fraction Bar underneath */}
              <rect x="60" y="132" width="75" height="32" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
              <rect x="135" y="132" width="75" height="32" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
              <rect x="210" y="132" width="75" height="32" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
              <rect x="285" y="132" width="75" height="32" fill="#1e293b" stroke="#ffffff" strokeWidth="1.5" />
              <text x="210" y="192" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="bold">Shaded: 3/4 = 0.75 = 75%</text>
            </svg>
          )}

          {kind === 'geometry_triangle' && (
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={spec.title}>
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
            <svg viewBox="0 0 420 220" className="w-full max-w-md h-auto" role="img" aria-label={spec.title}>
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
            <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 space-y-1">
              <div className="text-xs font-black text-[#0f2952]">{activeItem.label}</div>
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
    if (medium === 'Marathi') return 'Marathi';
    if (medium === 'Hindi') return 'Hindi';
    return 'English';
  };

  const handlePlaySlideAudio = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setAudioUnavailableMsg('Voice narration is not supported in this browser.');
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
            <span>{audioState?.isPlaying ? 'Pause Narration' : audioState?.isPaused ? 'Resume' : 'Narrate Slide'}</span>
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

      {/* Slide Progress Dots */}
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
