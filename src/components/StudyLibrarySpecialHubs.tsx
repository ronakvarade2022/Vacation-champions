import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Grid,
  Languages,
  Layers,
  Microscope,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ClassLevel, EducationBoard } from '../types';
import {
  getStageForClassLevel,
  SCHOLARSHIP_OLYMPIAD_TRACKS,
  SCIENCE_DIAGRAMS_LIST,
  ScienceDiagramKey,
} from '../data/studyLibrary/specialAcademicHubsData';
import {
  classLevelToNumber,
  getCubeAndRootData,
  getMultiplicationTableData,
  getSquareAndRootData,
  MATH_FORMULA_ENTRIES,
} from '../data/mathFormulaLibraryData';
import {
  GRAMMAR_LANGUAGES,
  GRAMMAR_TOPIC_CLASS_METADATA,
  GRAMMAR_TOPICS,
  type GrammarLanguageId,
} from '../data/grammarCentreData';
import {
  HINDI_MARATHI_LITERATURE_MODULES,
  SCIENCE_EVS_CLASS_MODULES,
  SCIENCE_PRACTICAL_EXPERIMENTS,
  type SciencePracticalExperiment,
} from '../data/studyLibrary/sciencePracticalAndEvsData';
import { LessonAudioNarratorBar } from './LessonAudioNarratorBar';

export type SpecialAcademicHubMode =
  | 'math_hub'
  | 'science_diagrams'
  | 'english_grammar'
  | 'scholarship_olympiad';

interface StudyLibrarySpecialHubsProps {
  mode: SpecialAcademicHubMode;
  selectedBoard: EducationBoard;
  selectedClass: ClassLevel;
  selectedMedium?: string;
  isTeacherMode?: boolean;
  onNavigateTab: (tab: string) => void;
}

/**
 * Clean, zero-storage Inline Vector SVG Diagram Renderer for all 12 Science Diagrams
 */
const ScienceDiagramSvg: React.FC<{ diagramId: ScienceDiagramKey }> = ({ diagramId }) => {
  switch (diagramId) {
    case 'plant_cell':
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="20" y="20" width="520" height="260" rx="16" fill="#f8fafc" />
          <polygon points="150,45 330,45 385,150 330,255 150,255 95,150" fill="#dcfce7" stroke="#15803d" strokeWidth="7" />
          <polygon points="156,55 324,55 373,150 324,245 156,245 107,150" fill="#f0fdf4" stroke="#22c55e" strokeWidth="2.5" strokeDasharray="6 3" />
          <ellipse cx="228" cy="155" rx="76" ry="54" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
          <text x="228" y="159" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0369a1">Central Vacuole</text>
          <circle cx="322" cy="112" r="24" fill="#ddd6fe" stroke="#6d28d9" strokeWidth="2.5" />
          <circle cx="322" cy="112" r="8" fill="#5b21b6" />
          <ellipse cx="160" cy="95" rx="22" ry="10" fill="#16a34a" stroke="#14532d" strokeWidth="1.5" />
          <ellipse cx="305" cy="205" rx="22" ry="10" fill="#16a34a" stroke="#14532d" strokeWidth="1.5" />
          <ellipse cx="165" cy="216" rx="19" ry="9" fill="#fb923c" stroke="#9a3412" strokeWidth="1.5" />
          <line x1="330" y1="45" x2="418" y2="52" stroke="#334155" strokeWidth="1.4" />
          <text x="424" y="56" fontSize="11.5" fontWeight="700" fill="#0f172a">Cell Wall (Cellulose)</text>
          <line x1="346" y1="112" x2="418" y2="105" stroke="#334155" strokeWidth="1.4" />
          <text x="424" y="109" fontSize="11.5" fontWeight="700" fill="#4c1d95">Nucleus (DNA)</text>
          <line x1="327" y1="205" x2="418" y2="165" stroke="#334155" strokeWidth="1.4" />
          <text x="424" y="169" fontSize="11.5" fontWeight="700" fill="#15803d">Chloroplast</text>
          <line x1="184" y1="218" x2="418" y2="218" stroke="#334155" strokeWidth="1.4" />
          <text x="424" y="222" fontSize="11.5" fontWeight="700" fill="#9a3412">Mitochondria (ATP)</text>
          <text x="424" y="254" fontSize="11" fontWeight="600" fill="#475569">Cytoplasm (Gel Matrix)</text>
        </svg>
      );
    case 'photosynthesis':
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="300" fill="#f0f9ff" />
          <rect x="0" y="232" width="560" height="68" fill="#fef3c7" />
          <circle cx="84" cy="64" r="30" fill="#facc15" stroke="#ca8a04" strokeWidth="3" />
          <text x="84" y="68" textAnchor="middle" fontSize="12" fontWeight="800" fill="#713f12">SUN</text>
          <line x1="120" y1="80" x2="212" y2="122" stroke="#eab308" strokeWidth="3.5" />
          <text x="165" y="88" fontSize="11" fontWeight="700" fill="#a16207">Sunlight Energy</text>
          <rect x="272" y="128" width="14" height="106" fill="#15803d" rx="4" />
          <ellipse cx="222" cy="144" rx="54" ry="26" transform="rotate(-14 222 144)" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" />
          <ellipse cx="336" cy="144" rx="54" ry="26" transform="rotate(14 336 144)" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" />
          <text x="279" y="106" textAnchor="middle" fontSize="12" fontWeight="800" fill="#14532d">Chlorophyll in Green Leaves</text>
          <path d="M279,234 L250,268 M279,234 L279,278 M279,234 L312,268" stroke="#92400e" strokeWidth="3" fill="none" />
          <text x="279" y="292" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#78350f">Water &amp; Minerals (H₂O) absorbed by Roots → Xylem</text>
          <text x="40" y="176" fontSize="12" fontWeight="800" fill="#1d4ed8">CO₂ enters Stomata →</text>
          <text x="394" y="124" fontSize="12" fontWeight="800" fill="#047857">→ Oxygen (O₂) Released</text>
          <text x="394" y="176" fontSize="12" fontWeight="800" fill="#7c2d12">→ Glucose (C₆H₁₂O₆)</text>
          <rect x="135" y="16" width="290" height="24" rx="8" fill="#0f172a" />
          <text x="280" y="32" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#ffffff">6CO₂ + 6H₂O + Sunlight → C₆H₁₂O₆ + 6O₂↑</text>
        </svg>
      );
    case 'digestive_system':
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="300" fill="#f8fafc" />
          <ellipse cx="220" cy="40" rx="26" ry="14" fill="#fecdd3" stroke="#be123c" strokeWidth="2" />
          <rect x="213" y="54" width="14" height="62" rx="6" fill="#fda4af" stroke="#be123c" strokeWidth="2" />
          <polygon points="150,115 210,115 198,150 144,142" fill="#991b1b" />
          <path d="M220,115 C265,112 280,152 242,168 C218,176 205,160 212,145" fill="#fb923c" stroke="#c2410c" strokeWidth="2.5" />
          <ellipse cx="242" cy="178" rx="28" ry="8" fill="#fde047" stroke="#a16207" strokeWidth="1.5" />
          <rect x="162" y="190" width="118" height="72" rx="18" fill="none" stroke="#92400e" strokeWidth="11" />
          <path d="M182,208 C200,198 242,208 256,216 C240,226 196,222 184,234 C198,244 242,238 256,246" fill="none" stroke="#f97316" strokeWidth="7" strokeLinecap="round" />
          <line x1="246" y1="40" x2="340" y2="40" stroke="#334155" strokeWidth="1.3" />
          <text x="348" y="44" fontSize="11.5" fontWeight="700" fill="#0f172a">1. Mouth &amp; Salivary Glands</text>
          <line x1="227" y1="84" x2="340" y2="84" stroke="#334155" strokeWidth="1.3" />
          <text x="348" y="88" fontSize="11.5" fontWeight="700" fill="#0f172a">2. Oesophagus (Peristalsis)</text>
          <line x1="268" y1="138" x2="340" y2="130" stroke="#334155" strokeWidth="1.3" />
          <text x="348" y="134" fontSize="11.5" fontWeight="700" fill="#c2410c">3. Stomach (HCl + Pepsin)</text>
          <line x1="150" y1="130" x2="96" y2="130" stroke="#334155" strokeWidth="1.3" />
          <text x="18" y="134" fontSize="11.5" fontWeight="700" fill="#991b1b">Liver (Bile)</text>
          <line x1="270" y1="178" x2="340" y2="178" stroke="#334155" strokeWidth="1.3" />
          <text x="348" y="182" fontSize="11.5" fontWeight="700" fill="#a16207">4. Pancreas (Enzymes)</text>
          <line x1="260" y1="226" x2="340" y2="226" stroke="#334155" strokeWidth="1.3" />
          <text x="348" y="230" fontSize="11.5" fontWeight="700" fill="#ea580c">5. Small Intestine (Villi Absorption)</text>
          <line x1="282" y1="262" x2="340" y2="262" stroke="#334155" strokeWidth="1.3" />
          <text x="348" y="266" fontSize="11.5" fontWeight="700" fill="#78350f">6. Large Intestine (Water)</text>
        </svg>
      );
    case 'respiratory_system':
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="300" fill="#f8fafc" />
          <rect x="212" y="36" width="16" height="84" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <ellipse cx="160" cy="174" rx="48" ry="64" fill="#fecdd3" stroke="#e11d48" strokeWidth="2.5" />
          <ellipse cx="280" cy="174" rx="48" ry="64" fill="#fecdd3" stroke="#e11d48" strokeWidth="2.5" />
          <path d="M220,120 L176,158 M220,120 L264,158" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
          <circle cx="150" cy="184" r="7" fill="#fff1f2" stroke="#be123c" strokeWidth="1.5" />
          <circle cx="290" cy="184" r="7" fill="#fff1f2" stroke="#be123c" strokeWidth="1.5" />
          <path d="M110,256 Q220,224 330,256" fill="none" stroke="#991b1b" strokeWidth="7" strokeLinecap="round" />
          <line x1="228" y1="70" x2="364" y2="70" stroke="#334155" strokeWidth="1.3" />
          <text x="370" y="74" fontSize="11.5" fontWeight="700" fill="#0f172a">Trachea (Cartilage Rings)</text>
          <line x1="258" y1="146" x2="364" y2="128" stroke="#334155" strokeWidth="1.3" />
          <text x="370" y="132" fontSize="11.5" fontWeight="700" fill="#0f172a">Bronchi &amp; Bronchioles</text>
          <line x1="297" y1="184" x2="364" y2="184" stroke="#334155" strokeWidth="1.3" />
          <text x="370" y="188" fontSize="11.5" fontWeight="700" fill="#be123c">Alveoli (O₂ ↔ CO₂ Exchange)</text>
          <line x1="312" y1="248" x2="364" y2="248" stroke="#334155" strokeWidth="1.3" />
          <text x="370" y="252" fontSize="11.5" fontWeight="700" fill="#991b1b">Diaphragm (Muscular Dome)</text>
        </svg>
      );
    case 'human_heart':
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="300" fill="#f8fafc" />
          <rect x="130" y="62" width="110" height="76" rx="14" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2.5" />
          <text x="185" y="104" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3a8a">Right Atrium</text>
          <rect x="130" y="146" width="110" height="92" rx="14" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2.5" />
          <text x="185" y="196" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3a8a">Right Ventricle</text>
          <rect x="252" y="62" width="110" height="76" rx="14" fill="#fecaca" stroke="#dc2626" strokeWidth="2.5" />
          <text x="307" y="104" textAnchor="middle" fontSize="12" fontWeight="800" fill="#991b1b">Left Atrium</text>
          <rect x="252" y="146" width="110" height="92" rx="14" fill="#fca5a5" stroke="#b91c1c" strokeWidth="4.5" />
          <text x="307" y="196" textAnchor="middle" fontSize="12" fontWeight="800" fill="#991b1b">Left Ventricle</text>
          <rect x="242" y="62" width="8" height="176" fill="#475569" rx="3" />
          <text x="246" y="264" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#334155">Muscular Septum (Prevents Blood Mixing)</text>
          <text x="185" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">Deoxygenated Blood (To Lungs)</text>
          <text x="307" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#dc2626">Oxygenated Blood (Aorta → Body)</text>
        </svg>
      );
    case 'water_cycle':
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="300" fill="#e0f2fe" />
          <circle cx="80" cy="60" r="28" fill="#facc15" stroke="#ca8a04" strokeWidth="3" />
          <ellipse cx="260" cy="64" rx="52" ry="22" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />
          <ellipse cx="420" cy="68" rx="58" ry="24" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
          <text x="260" y="68" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#334155">Condensation</text>
          <polygon points="340,224 445,112 555,224" fill="#86efac" stroke="#15803d" strokeWidth="2" />
          <rect x="0" y="224" width="560" height="76" fill="#0284c7" />
          <text x="130" y="266" textAnchor="middle" fontSize="13" fontWeight="800" fill="#ffffff">Ocean / Lake Collection</text>
          <path d="M120,214 L120,124 M156,214 L156,124" stroke="#0369a1" strokeWidth="3" strokeDasharray="6 4" />
          <text x="138" y="112" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0c4a6e">↑ Evaporation</text>
          <path d="M404,96 L396,132 M424,96 L416,132 M444,96 L436,132" stroke="#1d4ed8" strokeWidth="2.5" />
          <text x="424" y="152" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3a8a">Precipitation (Rain)</text>
        </svg>
      );
    case 'electric_circuit':
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="300" fill="#f8fafc" />
          <rect x="100" y="86" width="360" height="144" fill="none" stroke="#0f172a" strokeWidth="3" />
          <rect x="210" y="72" width="140" height="28" fill="#f8fafc" />
          <polyline points="210,86 226,72 246,100 266,72 286,100 306,72 326,100 350,86" fill="none" stroke="#dc2626" strokeWidth="3" />
          <text x="280" y="60" textAnchor="middle" fontSize="12" fontWeight="800" fill="#b91c1c">Resistor (R Ω)</text>
          <path d="M196,86 L196,34 L364,34 L364,86" fill="none" stroke="#2563eb" strokeWidth="2" />
          <circle cx="280" cy="34" r="16" fill="#eff6ff" stroke="#2563eb" strokeWidth="2.5" />
          <text x="280" y="39" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1d4ed8">V</text>
          <circle cx="100" cy="158" r="18" fill="#ecfdf5" stroke="#059669" strokeWidth="2.5" />
          <text x="100" y="163" textAnchor="middle" fontSize="13" fontWeight="900" fill="#047857">A</text>
          <text x="280" y="274" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0f172a">DC Battery (+ / −) · Ohm’s Law: V = I × R</text>
        </svg>
      );
    case 'convex_lens_ray':
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="300" fill="#f8fafc" />
          <line x1="24" y1="150" x2="536" y2="150" stroke="#64748b" strokeWidth="2" />
          <ellipse cx="280" cy="150" rx="14" ry="86" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
          <text x="280" y="54" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0369a1">Convex Lens</text>
          <line x1="88" y1="150" x2="88" y2="92" stroke="#15803d" strokeWidth="4" />
          <polyline points="88,92 280,92 435,204" fill="none" stroke="#dc2626" strokeWidth="2" />
          <line x1="88" y1="92" x2="435" y2="198" stroke="#2563eb" strokeWidth="2" />
          <line x1="406" y1="150" x2="406" y2="188" stroke="#9333ea" strokeWidth="4" />
          <text x="412" y="218" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#7e22ce">Real &amp; Inverted Image (A′B′)</text>
        </svg>
      );
    case 'atom_structure':
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="300" fill="#f8fafc" />
          <circle cx="220" cy="150" r="112" fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="5 4" />
          <circle cx="220" cy="150" r="78" fill="none" stroke="#64748b" strokeWidth="1.8" />
          <circle cx="220" cy="150" r="46" fill="none" stroke="#475569" strokeWidth="1.8" />
          <circle cx="220" cy="150" r="22" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
          <text x="220" y="154" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#ffffff">11p⁺ 12n⁰</text>
          <text x="364" y="80" fontSize="13" fontWeight="900" fill="#0f172a">Sodium Atom (Na, Z = 11)</text>
          <text x="364" y="106" fontSize="11.5" fontWeight="700" fill="#991b1b">• Nucleus: Protons (+) &amp; Neutrons (0)</text>
          <text x="364" y="132" fontSize="11.5" fontWeight="700" fill="#1d4ed8">• K-Shell (n=1): 2 electrons</text>
          <text x="364" y="158" fontSize="11.5" fontWeight="700" fill="#1d4ed8">• L-Shell (n=2): 8 electrons</text>
          <text x="364" y="184" fontSize="11.5" fontWeight="700" fill="#047857">• M-Shell (Valence): 1 electron</text>
        </svg>
      );
    case 'flowering_plant':
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="205" fill="#f0f9ff" />
          <rect x="0" y="205" width="560" height="95" fill="#fde68a" />
          <rect x="218" y="84" width="12" height="122" fill="#15803d" rx="4" />
          <circle cx="224" cy="54" r="14" fill="#f43f5e" />
          <circle cx="224" cy="70" r="10" fill="#facc15" />
          <ellipse cx="182" cy="144" rx="34" ry="15" transform="rotate(-20 182 144)" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
          <ellipse cx="266" cy="132" rx="34" ry="15" transform="rotate(20 266 132)" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
          <path d="M224,205 L224,274 M224,225 L192,256 M224,234 L258,262" stroke="#78350f" strokeWidth="3.5" fill="none" />
          <text x="336" y="68" fontSize="12" fontWeight="800" fill="#be123c">← Flower (Reproduction)</text>
          <text x="336" y="128" fontSize="12" fontWeight="800" fill="#15803d">← Leaf (Photosynthesis)</text>
          <text x="336" y="176" fontSize="12" fontWeight="800" fill="#166534">← Stem (Transport &amp; Support)</text>
          <text x="336" y="248" fontSize="12" fontWeight="800" fill="#78350f">← Root System (Water Absorption)</text>
        </svg>
      );
    case 'solar_system':
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-slate-950 border border-slate-800">
          <rect x="0" y="0" width="560" height="300" fill="#020617" />
          <circle cx="38" cy="150" r="46" fill="#facc15" stroke="#f59e0b" strokeWidth="4" />
          <text x="34" y="154" textAnchor="middle" fontSize="12" fontWeight="900" fill="#713f12">SUN</text>
          {[
            { name: 'Mercury', x: 112, r: 6, c: '#94a3b8' },
            { name: 'Venus', x: 150, r: 9, c: '#fbbf24' },
            { name: 'Earth', x: 194, r: 10, c: '#38bdf8' },
            { name: 'Mars', x: 238, r: 8, c: '#ef4444' },
            { name: 'Jupiter', x: 318, r: 22, c: '#fdba74' },
            { name: 'Saturn', x: 394, r: 17, c: '#fde047' },
            { name: 'Uranus', x: 462, r: 13, c: '#67e8f9' },
            { name: 'Neptune', x: 518, r: 13, c: '#3b82f6' },
          ].map((p, idx) => (
            <g key={p.name}>
              <circle cx={p.x} cy="150" r={p.r} fill={p.c} />
              <text x={p.x} y={idx % 2 === 0 ? 112 : 196} textAnchor="middle" fontSize="11" fontWeight="700" fill="#e2e8f0">
                {p.name}
              </text>
            </g>
          ))}
        </svg>
      );
    case 'food_pyramid':
    default:
      return (
        <svg viewBox="0 0 560 300" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="300" fill="#f8fafc" />
          <polygon points="220,30 270,90 170,90" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
          <polygon points="170,90 270,90 315,150 125,150" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
          <polygon points="125,150 315,150 360,210 80,210" fill="#facc15" stroke="#a16207" strokeWidth="2" />
          <polygon points="80,210 360,210 405,270 35,270" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <text x="220" y="128" textAnchor="middle" fontSize="12" fontWeight="900" fill="#ffffff">Secondary Consumers (100 J)</text>
          <text x="220" y="186" textAnchor="middle" fontSize="12" fontWeight="900" fill="#422006">Primary Consumers / Herbivores (1,000 J)</text>
          <text x="220" y="246" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#ffffff">Producers — Green Plants (10,000 J)</text>
        </svg>
      );
  }
};

/**
 * Vector SVG Apparatus Diagram Renderer for the Higher-Class Science Practical Laboratory
 */
const PracticalExperimentDiagramSvg: React.FC<{
  type: SciencePracticalExperiment['diagramSvgType'];
}> = ({ type }) => {
  switch (type) {
    case 'ohms_law_circuit':
      return <ScienceDiagramSvg diagramId="electric_circuit" />;
    case 'convex_lens_bench':
      return <ScienceDiagramSvg diagramId="convex_lens_ray" />;
    case 'glass_slab_refraction':
      return (
        <svg viewBox="0 0 560 240" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="240" fill="#f8fafc" />
          <rect x="170" y="75" width="220" height="90" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
          <text x="280" y="125" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0369a1">
            Rectangular Glass Slab ABCD
          </text>
          <line x1="230" y1="30" x2="230" y2="130" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="310" y1="110" x2="310" y2="215" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
          {/* Incident, Refracted, Emergent rays */}
          <line x1="120" y1="20" x2="230" y2="75" stroke="#dc2626" strokeWidth="3" />
          <line x1="230" y1="75" x2="310" y2="165" stroke="#2563eb" strokeWidth="3" />
          <line x1="310" y1="165" x2="420" y2="220" stroke="#16a34a" strokeWidth="3" />
          <line x1="230" y1="75" x2="455" y2="188" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="115" y="45" fontSize="11" fontWeight="800" fill="#b91c1c">Incident Ray (∠i) · Pins P₁, P₂</text>
          <text x="355" y="210" fontSize="11" fontWeight="800" fill="#15803d">Emergent Ray (∠e = ∠i) · Pins P₃, P₄</text>
          <text x="435" y="172" fontSize="10.5" fontWeight="800" fill="#475569">Lateral Shift (d)</text>
        </svg>
      );
    case 'ph_acid_base_test':
      return (
        <svg viewBox="0 0 560 220" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="220" fill="#f8fafc" />
          {[
            { x: 70, label: 'A: Dil. HCl', ph: 'pH = 1', color: '#dc2626' },
            { x: 175, label: 'B: Lemon', ph: 'pH = 2.5', color: '#f97316' },
            { x: 280, label: 'C: Water', ph: 'pH = 7', color: '#22c55e' },
            { x: 385, label: 'D: NaHCO₃', ph: 'pH = 9', color: '#0284c7' },
            { x: 490, label: 'E: Dil. NaOH', ph: 'pH = 14', color: '#7e22ce' },
          ].map((tube) => (
            <g key={tube.label}>
              <rect x={tube.x - 22} y="35" width="44" height="110" rx="18" fill="#ffffff" stroke="#475569" strokeWidth="2" />
              <rect x={tube.x - 19} y="85" width="38" height="57" rx="14" fill={tube.color} opacity="0.85" />
              <text x={tube.x} y="168" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f172a">
                {tube.label}
              </text>
              <text x={tube.x} y="186" textAnchor="middle" fontSize="11" fontWeight="900" fill={tube.color}>
                {tube.ph}
              </text>
            </g>
          ))}
        </svg>
      );
    case 'chemical_displacement':
      return (
        <svg viewBox="0 0 560 230" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="230" fill="#f8fafc" />
          {/* Before Tube */}
          <rect x="120" y="35" width="70" height="140" rx="26" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
          <rect x="124" y="85" width="62" height="86" rx="22" fill="#38bdf8" opacity="0.85" />
          <rect x="151" y="95" width="8" height="55" rx="2" fill="#64748b" />
          <text x="155" y="196" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0369a1">
            Before: Blue CuSO₄ + Grey Fe Nail
          </text>
          <text x="280" y="110" textAnchor="middle" fontSize="16" fontWeight="900" fill="#0f172a">
            → 20 Min →
          </text>
          {/* After Tube */}
          <rect x="370" y="35" width="70" height="140" rx="26" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
          <rect x="374" y="85" width="62" height="86" rx="22" fill="#86efac" opacity="0.85" />
          <rect x="401" y="95" width="8" height="55" rx="2" fill="#b45309" />
          <text x="405" y="196" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#15803d">
            After: Pale Green FeSO₄ + Brown Cu Deposit
          </text>
        </svg>
      );
    case 'stomata_microscope_mount':
      return (
        <svg viewBox="0 0 560 230" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="230" fill="#f0fdf4" />
          {/* Guard Cells Pair */}
          <path d="M265,55 C210,55 210,175 265,175 C250,145 250,85 265,55 Z" fill="#4ade80" stroke="#15803d" strokeWidth="3" />
          <path d="M295,55 C350,55 350,175 295,175 C310,145 310,85 295,55 Z" fill="#4ade80" stroke="#15803d" strokeWidth="3" />
          {/* Stomatal Pore */}
          <ellipse cx="280" cy="115" rx="14" ry="34" fill="#ffffff" stroke="#14532d" strokeWidth="3.5" />
          {/* Chloroplasts & Nuclei */}
          <circle cx="238" cy="115" r="7" fill="#6d28d9" />
          <circle cx="322" cy="115" r="7" fill="#6d28d9" />
          <circle cx="245" cy="85" r="4.5" fill="#15803d" />
          <circle cx="245" cy="145" r="4.5" fill="#15803d" />
          <circle cx="315" cy="85" r="4.5" fill="#15803d" />
          <circle cx="315" cy="145" r="4.5" fill="#15803d" />
          <text x="390" y="75" fontSize="11.5" fontWeight="800" fill="#14532d">← Bean-Shaped Guard Cells</text>
          <text x="390" y="115" fontSize="11.5" fontWeight="800" fill="#0f172a">← Open Stomatal Pore (Stoma)</text>
          <text x="390" y="155" fontSize="11.5" fontWeight="800" fill="#6d28d9">← Nucleus &amp; Chloroplasts</text>
        </svg>
      );
    case 'respiration_co2_limewater':
    default:
      return (
        <svg viewBox="0 0 560 230" className="w-full h-auto rounded-xl bg-white border border-slate-200">
          <rect x="0" y="0" width="560" height="230" fill="#f8fafc" />
          {/* Conical Flask */}
          <polygon points="150,55 180,55 215,175 115,175" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="152" y="38" width="26" height="18" fill="#78350f" />
          {/* Germinating seeds */}
          <circle cx="145" cy="162" r="6" fill="#ca8a04" />
          <circle cx="162" cy="164" r="6" fill="#ca8a04" />
          <circle cx="178" cy="162" r="6" fill="#ca8a04" />
          <circle cx="192" cy="164" r="6" fill="#ca8a04" />
          {/* Suspended KOH tube */}
          <rect x="158" y="95" width="14" height="36" rx="5" fill="#fef08a" stroke="#a16207" strokeWidth="1.8" />
          <line x1="165" y1="55" x2="165" y2="95" stroke="#475569" strokeWidth="1.5" />
          {/* Bent Delivery Tube & Beaker */}
          <polyline points="165,45 165,22 385,22 385,165" fill="none" stroke="#0284c7" strokeWidth="4" />
          <rect x="345" y="105" width="80" height="75" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.5" />
          {/* Risen water column inside tube */}
          <line x1="385" y1="165" x2="385" y2="75" stroke="#0284c7" strokeWidth="5" />
          <text x="165" y="198" textAnchor="middle" fontSize="11" fontWeight="800" fill="#78350f">
            Germinating Seeds + KOH Tube
          </text>
          <text x="415" y="85" fontSize="11.5" fontWeight="900" fill="#0369a1">
            ↑ Water Level Rises
          </text>
        </svg>
      );
  }
};

export const StudyLibrarySpecialHubs: React.FC<StudyLibrarySpecialHubsProps> = ({
  mode,
  selectedBoard,
  selectedClass,
  selectedMedium = 'English',
  isTeacherMode = false,
  onNavigateTab,
}) => {
  const recommendedStage = useMemo(() => getStageForClassLevel(selectedClass), [selectedClass]);
  const classNum = useMemo(() => classLevelToNumber(selectedClass), [selectedClass]);

  const narratorMedium: 'English' | 'Marathi' | 'Hindi' = useMemo(() => {
    const m = (selectedMedium || '').toLowerCase();
    if (m.includes('marathi')) return 'Marathi';
    if (m.includes('hindi')) return 'Hindi';
    return 'English';
  }, [selectedMedium]);

  const [teacherPedagogy, setTeacherPedagogy] = useState<boolean>(isTeacherMode);
  const [showAdvancedHigherClass, setShowAdvancedHigherClass] = useState<boolean>(isTeacherMode);

  // Math Hub State (powered directly by shared mathFormulaLibraryData)
  const [mathSubView, setMathSubView] = useState<'formulas' | 'tables_1_200' | 'roots_1_100'>('formulas');
  const [quickTableNum, setQuickTableNum] = useState<number>(12);
  const [quickRootNum, setQuickRootNum] = useState<number>(16);

  // Science Hub State (Class-Wise Science/EVS + Labelled Diagrams + Higher-Class Practical Lab)
  const [scienceSubView, setScienceSubView] = useState<'evs_science_modules' | 'labelled_diagrams' | 'practical_lab'>('evs_science_modules');
  const [selectedSciModuleId, setSelectedSciModuleId] = useState<string>(SCIENCE_EVS_CLASS_MODULES[0].id);
  const [selectedDiagramId, setSelectedDiagramId] = useState<ScienceDiagramKey>('plant_cell');
  const [selectedExperimentId, setSelectedExperimentId] = useState<string>(SCIENCE_PRACTICAL_EXPERIMENTS[0].id);
  const [revealedViva, setRevealedViva] = useState<Record<string, boolean>>({});
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<string, number>>({});

  // Multilingual Grammar & Hindi/Marathi Literature State (powered by shared grammarCentreData)
  const [grammarLang, setGrammarLang] = useState<GrammarLanguageId>(() => {
    if (narratorMedium === 'Marathi') return 'marathi';
    if (narratorMedium === 'Hindi') return 'hindi';
    return 'english';
  });
  const [languageHubSubView, setLanguageHubSubView] = useState<'grammar_17' | 'hindi_marathi_poetry'>('grammar_17');
  const [selectedGrammarTopicId, setSelectedGrammarTopicId] = useState<string>(GRAMMAR_TOPICS[0].id);
  const [selectedLiteratureId, setSelectedLiteratureId] = useState<string>(HINDI_MARATHI_LITERATURE_MODULES[0].id);

  // Scholarship & Olympiad State
  const [selectedTrackId, setSelectedTrackId] = useState<string>(SCHOLARSHIP_OLYMPIAD_TRACKS[0].id);
  const [pickedOlympiadOpts, setPickedOlympiadOpts] = useState<Record<string, number>>({});

  // ============================================================================
  // I. MATHEMATICS FORMULAS, TABLES 1-200 & ROOTS 1-100 HUB (SHARED ENGINE)
  // ============================================================================
  if (mode === 'math_hub') {
    const classFormulas = MATH_FORMULA_ENTRIES.filter(
      (f) =>
        f.boards.includes(selectedBoard) &&
        (showAdvancedHigherClass || classNum >= f.minClass)
    );
    const tablePacket = getMultiplicationTableData(quickTableNum);
    const squarePacket = getSquareAndRootData(quickRootNum);
    const cubePacket = getCubeAndRootData(quickRootNum);

    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-slate-900 text-white p-5 sm:p-6 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
              <Calculator className="w-4 h-4" />
              <span>Mathematics Learning Library · {selectedBoard} · {selectedClass}</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-emerald-300 font-semibold">Stage: {recommendedStage}</span>
              <button
                type="button"
                onClick={() => setShowAdvancedHigherClass((v) => !v)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-amber-300 cursor-pointer"
              >
                {showAdvancedHigherClass ? 'Advanced Topics: ON' : `${selectedClass} Filtered`}
              </button>
            </div>
          </div>

          <h3 className="text-lg sm:text-xl font-display font-black text-white">
            Class-Wise Formulas, Interactive Tables (1–200), Square Roots &amp; Cube Roots (1–100)
          </h3>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setMathSubView('formulas')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  mathSubView === 'formulas'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                Class Formulas ({classFormulas.length})
              </button>
              <button
                type="button"
                onClick={() => setMathSubView('tables_1_200')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 ${
                  mathSubView === 'tables_1_200'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>Tables 1 to 200</span>
              </button>
              <button
                type="button"
                onClick={() => setMathSubView('roots_1_100')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 ${
                  mathSubView === 'roots_1_100'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Square &amp; Cube Roots (1–100)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('math-formula-library')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-xs font-bold cursor-pointer"
            >
              <span>Open Full Math Library Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {mathSubView === 'tables_1_200' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-base font-black text-slate-900">
                  Instant Multiplication Table Explorer (1 to 200)
                </h4>
                <p className="text-xs text-slate-500">
                  Click any number or enter 1–200 to display its complete multiplication table immediately.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Number (1–200):</span>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={quickTableNum}
                  onChange={(e) =>
                    setQuickTableNum(Math.max(1, Math.min(200, Number(e.target.value) || 1)))
                  }
                  className="w-20 px-2.5 py-1.5 rounded-xl border border-indigo-300 text-xs font-extrabold text-center"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[2, 7, 12, 15, 19, 24, 35, 48, 75, 108, 125, 150, 175, 200].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQuickTableNum(n)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    quickTableNum === n
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-indigo-50'
                  }`}
                >
                  Table of {n}
                </button>
              ))}
            </div>

            <LessonAudioNarratorBar
              title={`Table of ${tablePacket.baseNumber}`}
              medium={narratorMedium}
              paragraphs={tablePacket.rows.map((r) =>
                narratorMedium === 'Marathi'
                  ? r.spokenMarathi
                  : narratorMedium === 'Hindi'
                  ? r.spokenHindi
                  : r.spokenEnglish
              )}
              compact
            />

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {tablePacket.rows.map((r) => (
                <div
                  key={r.multiplier}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs font-bold text-center text-slate-900"
                >
                  {r.expression}
                </div>
              ))}
            </div>
            <p className="text-xs text-amber-950 bg-amber-50 border border-amber-200 p-3 rounded-xl font-medium">
              <strong>Mental Math Tip: </strong>
              {tablePacket.mentalMathTip}
            </p>
          </div>
        )}

        {mathSubView === 'roots_1_100' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-base font-black text-slate-900">
                  Squares, Square Roots, Cubes &amp; Cube Roots (1 to 100)
                </h4>
                <p className="text-xs text-slate-500">
                  Select any number from 1 to 100 for worked prime-factorization and division-method explanations.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Number (1–100):</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={quickRootNum}
                  onChange={(e) =>
                    setQuickRootNum(Math.max(1, Math.min(100, Number(e.target.value) || 1)))
                  }
                  className="w-20 px-2.5 py-1.5 rounded-xl border border-indigo-300 text-xs font-extrabold text-center"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[4, 8, 9, 16, 25, 27, 36, 49, 64, 81, 100].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setQuickRootNum(n)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    quickRootNum === n
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-indigo-50'
                  }`}
                >
                  n = {n}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-1.5 text-xs">
                <div className="font-black text-emerald-950 text-sm">
                  Square: {squarePacket.n}² = {squarePacket.square.toLocaleString('en-IN')} · √{squarePacket.n} = {squarePacket.squareRootFormatted}
                </div>
                <p className="text-slate-700">{squarePacket.explanation}</p>
                <p className="text-emerald-900 font-semibold">{squarePacket.workedExample}</p>
              </div>
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1.5 text-xs">
                <div className="font-black text-amber-950 text-sm">
                  Cube: {cubePacket.n}³ = {cubePacket.cube.toLocaleString('en-IN')} · ∛{cubePacket.n} = {cubePacket.cubeRootFormatted}
                </div>
                <p className="text-slate-700">{cubePacket.explanation}</p>
                <p className="text-amber-900 font-semibold">{cubePacket.workedExample}</p>
              </div>
            </div>
          </div>
        )}

        {mathSubView === 'formulas' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classFormulas.map((f) => (
              <div
                key={f.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-black text-slate-900">{f.title}</h4>
                  <span className="text-[10px] font-bold text-indigo-700 uppercase">
                    Cl {f.minClass}–{f.maxClass}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 text-amber-300 font-mono text-xs sm:text-sm font-bold">
                  {f.formulaExpression}
                </div>
                <p className="text-xs text-slate-600">{f.definitionOrProperty}</p>
                <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg font-medium">
                  <strong>Worked Example: </strong>
                  {f.workedExample}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // II. SCIENCE & EVS EXPLORER + LABELLED DIAGRAMS + HIGHER-CLASS PRACTICAL LAB
  // ============================================================================
  if (mode === 'science_diagrams') {
    const visibleSciModules = SCIENCE_EVS_CLASS_MODULES.filter(
      (m) => showAdvancedHigherClass || classNum >= m.minClass
    );
    const activeSciModule =
      visibleSciModules.find((m) => m.id === selectedSciModuleId) ||
      visibleSciModules[0] ||
      SCIENCE_EVS_CLASS_MODULES[0];

    const activeDiagram =
      SCIENCE_DIAGRAMS_LIST.find((d) => d.id === selectedDiagramId) || SCIENCE_DIAGRAMS_LIST[0];

    const activeExperiment =
      SCIENCE_PRACTICAL_EXPERIMENTS.find((e) => e.id === selectedExperimentId) ||
      SCIENCE_PRACTICAL_EXPERIMENTS[0];

    const sciLangKey =
      narratorMedium === 'Marathi'
        ? 'marathi'
        : narratorMedium === 'Hindi'
        ? 'hindi'
        : 'english';

    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-slate-900 text-white p-5 sm:p-6 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4" />
              <span>Science, EVS &amp; Practical Laboratory Hub · {selectedBoard} · {selectedClass}</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTeacherPedagogy((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  teacherPedagogy
                    ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                    : 'bg-slate-800 text-slate-200 border-slate-700'
                }`}
              >
                {teacherPedagogy ? 'Teacher Lab Notes: ON' : 'Teacher Guidance'}
              </button>
              <button
                type="button"
                onClick={() => setShowAdvancedHigherClass((v) => !v)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-amber-300 cursor-pointer"
              >
                {showAdvancedHigherClass ? 'Showing All Classes 1–10' : `${selectedClass} Filtered`}
              </button>
            </div>
          </div>

          <h3 className="text-lg sm:text-xl font-display font-black text-white">
            Environmental Studies (EVS), General Science, Physics, Chemistry, Biology &amp; Practical Lab
          </h3>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setScienceSubView('evs_science_modules')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                scienceSubView === 'evs_science_modules'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              1. Class-Wise Science &amp; EVS Lessons ({visibleSciModules.length})
            </button>
            <button
              type="button"
              onClick={() => setScienceSubView('labelled_diagrams')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                scienceSubView === 'labelled_diagrams'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              2. Labelled Science Diagrams ({SCIENCE_DIAGRAMS_LIST.length})
            </button>
            <button
              type="button"
              onClick={() => setScienceSubView('practical_lab')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 ${
                scienceSubView === 'practical_lab'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Microscope className="w-3.5 h-3.5" />
              <span>3. Higher-Class Science Practical Lab ({SCIENCE_PRACTICAL_EXPERIMENTS.length} Experiments)</span>
            </button>
          </div>
        </div>

        {/* SUB-VIEW 1: CLASS-WISE SCIENCE & EVS MODULES */}
        {scienceSubView === 'evs_science_modules' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {visibleSciModules.map((mod) => {
                const active = mod.id === activeSciModule.id;
                const isHigher = classNum < mod.minClass;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedSciModuleId(mod.id)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                      active
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-800 border-slate-200 hover:bg-emerald-50'
                    }`}
                  >
                    <span>{mod.domainLabel}</span>
                    {isHigher && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-200 text-slate-950 text-[9px] font-extrabold">
                        Adv Cl {mod.minClass}+
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-bold text-emerald-700">
                    {activeSciModule.domainLabel} · Classes {activeSciModule.minClass}–{activeSciModule.maxClass} · {activeSciModule.difficulty}
                  </span>
                  <h4 className="text-lg font-display font-black text-slate-900">
                    {narratorMedium === 'Marathi'
                      ? activeSciModule.marathiTitle
                      : narratorMedium === 'Hindi'
                      ? activeSciModule.hindiTitle
                      : activeSciModule.title}
                  </h4>
                </div>
                {classNum < activeSciModule.minClass && (
                  <span className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-extrabold">
                    ADVANCED LEARNING (Recommended Class {activeSciModule.minClass}+)
                  </span>
                )}
              </div>

              <LessonAudioNarratorBar
                title={
                  narratorMedium === 'Marathi'
                    ? activeSciModule.marathiTitle
                    : narratorMedium === 'Hindi'
                    ? activeSciModule.hindiTitle
                    : activeSciModule.title
                }
                medium={narratorMedium}
                paragraphs={activeSciModule.explanation[sciLangKey]}
                compact
              />

              {/* Visual Diagram matched to module */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700">
                  {activeSciModule.diagramCaption}
                </div>
                <ScienceDiagramSvg
                  diagramId={
                    activeSciModule.diagramType === 'photosynthesis_plant'
                      ? 'photosynthesis'
                      : activeSciModule.diagramType === 'water_cycle_resources'
                      ? 'water_cycle'
                      : activeSciModule.diagramType === 'human_digestive_respiratory'
                      ? 'digestive_system'
                      : activeSciModule.diagramType === 'electric_circuit_physics'
                      ? 'electric_circuit'
                      : activeSciModule.diagramType === 'atom_matter_chemistry'
                      ? 'atom_structure'
                      : 'food_pyramid'
                  }
                />
                <div className="flex flex-wrap gap-1.5">
                  {activeSciModule.diagramLabels.map((lbl, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-800"
                    >
                      {lbl}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {activeSciModule.explanation[sciLangKey].map((para, idx) => (
                  <p
                    key={idx}
                    className="text-xs sm:text-sm text-slate-800 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200 font-medium"
                  >
                    {para}
                  </p>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-950">
                <strong>Hands-On Student Activity: </strong>
                {activeSciModule.classroomActivity}
              </div>

              {teacherPedagogy && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                  <strong>Teacher Classroom Pedagogy Note: </strong>
                  {activeSciModule.teacherPedagogyNote}
                </div>
              )}

              {/* Revision Exercises */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h5 className="text-sm font-black text-slate-900">
                  Interactive Revision Exercises ({activeSciModule.revisionExercises.length} Questions)
                </h5>
                {activeSciModule.revisionExercises.map((ex, idx) => {
                  const chosen = selectedQuizAnswers[ex.id];
                  const isAnswered = chosen !== undefined;
                  return (
                    <div
                      key={ex.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                    >
                      <p className="text-xs sm:text-sm font-bold text-slate-900">
                        Q{idx + 1}. {ex.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {ex.options.map((opt, oIdx) => {
                          let cls = 'bg-white border-slate-300 text-slate-800 hover:bg-emerald-50';
                          if (isAnswered) {
                            if (oIdx === ex.correctIndex) {
                              cls = 'bg-emerald-600 text-white border-emerald-600 font-bold';
                            } else if (chosen === oIdx) {
                              cls = 'bg-rose-600 text-white border-rose-600 font-bold';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setSelectedQuizAnswers((prev) => ({ ...prev, [ex.id]: oIdx }))
                              }
                              className={`p-2.5 rounded-xl border text-left text-xs font-semibold cursor-pointer ${cls}`}
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </button>
                          );
                        })}
                      </div>
                      {isAnswered && (
                        <div className="p-2.5 rounded-lg bg-white border border-emerald-200 text-xs text-slate-800">
                          <strong className="text-emerald-800">Explanation: </strong>
                          {ex.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SUB-VIEW 2: 12 LABELLED SCIENCE DIAGRAMS */}
        {scienceSubView === 'labelled_diagrams' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {SCIENCE_DIAGRAMS_LIST.map((diag) => {
                const active = diag.id === activeDiagram.id;
                return (
                  <button
                    key={diag.id}
                    type="button"
                    onClick={() => setSelectedDiagramId(diag.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer transition-all ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50'
                    }`}
                  >
                    <span className="block truncate">{diag.title}</span>
                    <span
                      className={`text-[10px] block mt-0.5 ${
                        active ? 'text-emerald-100' : 'text-slate-500'
                      }`}
                    >
                      {diag.discipline}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-emerald-700 uppercase">
                    {activeDiagram.discipline} · {activeDiagram.stage}
                  </span>
                  <h4 className="text-lg font-display font-black text-slate-900">
                    {activeDiagram.title}
                  </h4>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  Boards: {activeDiagram.boards.join(', ')}
                </span>
              </div>

              <ScienceDiagramSvg diagramId={activeDiagram.id} />

              <LessonAudioNarratorBar
                title={activeDiagram.title}
                medium={narratorMedium}
                paragraphs={[
                  activeDiagram.summary,
                  ...activeDiagram.keyParts.map((p) => `${p.label}: ${p.functionText}`),
                ]}
                compact
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeDiagram.keyParts.map((part, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1"
                  >
                    <p className="text-xs font-black text-emerald-900">
                      {idx + 1}. {part.label}
                    </p>
                    <p className="text-xs text-slate-700 leading-relaxed">{part.functionText}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SUB-VIEW 3: HIGHER-CLASS SCIENCE PRACTICAL LABORATORY (CLASSES 8–10) */}
        {scienceSubView === 'practical_lab' && (
          <div className="space-y-5">
            {classNum < 8 && !showAdvancedHigherClass ? (
              <div className="bg-amber-50 rounded-2xl border border-amber-300 p-6 text-center space-y-3">
                <Microscope className="w-8 h-8 text-amber-700 mx-auto" />
                <h4 className="text-base font-black text-amber-950">
                  Higher-Class Science Practical Laboratory (Prescribed for Classes 8–10)
                </h4>
                <p className="text-xs text-amber-900 max-w-xl mx-auto">
                  Formal Physics, Chemistry, and Biology board practical experiments are prescribed for Classes 8, 9, and 10. For {selectedClass}, focus on the Class-Wise Science &amp; EVS hands-on activities, or click below to preview the Practical Lab as Advanced Learning.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAdvancedHigherClass(true)}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black cursor-pointer"
                >
                  Preview Science Practical Lab (Advanced Learning)
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {SCIENCE_PRACTICAL_EXPERIMENTS.map((exp) => {
                    const active = exp.id === activeExperiment.id;
                    return (
                      <button
                        key={exp.id}
                        type="button"
                        onClick={() => setSelectedExperimentId(exp.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-800 border-slate-200 hover:bg-indigo-50'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span>
                            Exp {exp.experimentNumber} · {exp.branch}
                          </span>
                          <span>Cl {exp.minClass}–{exp.maxClass}</span>
                        </div>
                        <div className="text-xs font-extrabold leading-snug line-clamp-2">
                          {narratorMedium === 'Marathi'
                            ? exp.marathiTitle
                            : narratorMedium === 'Hindi'
                            ? exp.hindiTitle
                            : exp.title}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Complete 10-Section Practical Experiment Record Sheet */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-indigo-700">
                        <span>
                          Experiment {activeExperiment.experimentNumber} · {activeExperiment.branch} Practical
                        </span>
                        <span>·</span>
                        <span>
                          Classes {activeExperiment.minClass}–{activeExperiment.maxClass} ({activeExperiment.boards.join(', ')})
                        </span>
                        {classNum < activeExperiment.minClass && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-extrabold">
                            ADVANCED LEARNING
                          </span>
                        )}
                      </div>
                      <h4 className="text-lg sm:text-xl font-display font-black text-slate-900">
                        {activeExperiment.title}
                      </h4>
                      <p className="text-xs font-semibold text-slate-500">
                        {activeExperiment.marathiTitle} · {activeExperiment.hindiTitle}
                      </p>
                    </div>
                  </div>

                  <LessonAudioNarratorBar
                    title={`Practical Experiment ${activeExperiment.experimentNumber}: ${activeExperiment.title}`}
                    medium="English"
                    paragraphs={[
                      `Aim: ${activeExperiment.aim}`,
                      `Scientific Principle: ${activeExperiment.scientificPrinciple}`,
                      ...activeExperiment.procedureSteps.map((s, i) => `Step ${i + 1}: ${s}`),
                      `Result: ${activeExperiment.resultConclusion}`,
                    ]}
                    compact
                  />

                  {/* 1. Aim & 2. Apparatus Required */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1.5">
                      <h5 className="text-xs font-black uppercase tracking-wider text-indigo-950">
                        1. Aim of the Experiment
                      </h5>
                      <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                        {activeExperiment.aim}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                      <h5 className="text-xs font-black uppercase tracking-wider text-slate-900">
                        2. Required Apparatus &amp; Chemicals
                      </h5>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 font-medium">
                        {activeExperiment.apparatusRequired.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* 3. Scientific Principle / Theory */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <h5 className="text-xs font-black uppercase tracking-wider text-slate-900">
                      3. Scientific Principle &amp; Formula
                    </h5>
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                      {activeExperiment.scientificPrinciple}
                    </p>
                  </div>

                  {/* 4. Complete Labelled Apparatus Diagram */}
                  <div className="space-y-2.5">
                    <h5 className="text-xs font-black uppercase tracking-wider text-slate-900">
                      4. Complete Labelled Laboratory Apparatus Diagram
                    </h5>
                    <PracticalExperimentDiagramSvg type={activeExperiment.diagramSvgType} />
                    <div className="flex flex-wrap gap-1.5">
                      {activeExperiment.diagramLabels.map((lbl, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] font-bold text-indigo-950"
                        >
                          {idx + 1}. {lbl}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 5. Step-by-Step Procedure */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <h5 className="text-xs font-black uppercase tracking-wider text-slate-900">
                      5. Step-by-Step Experimental Procedure
                    </h5>
                    <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm text-slate-800">
                      {activeExperiment.procedureSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  {/* 6. Structured Observation Table */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-black uppercase tracking-wider text-slate-900">
                      6. Standard Observation Table
                    </h5>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-900 text-white font-bold">
                          <tr>
                            {activeExperiment.observationTable.headers.map((h, idx) => (
                              <th key={idx} className="p-3">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          {activeExperiment.observationTable.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="p-3 font-mono font-semibold text-slate-800">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 7. Result & 8. Laboratory Precautions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                      <h5 className="text-xs font-black uppercase tracking-wider text-emerald-950">
                        7. Result &amp; Inference
                      </h5>
                      <p className="text-xs text-emerald-950 whitespace-pre-line leading-relaxed font-semibold">
                        {activeExperiment.resultConclusion}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
                      <h5 className="text-xs font-black uppercase tracking-wider text-amber-950">
                        8. Mandatory Laboratory Precautions
                      </h5>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-amber-950 font-medium">
                        {activeExperiment.precautions.map((p, idx) => (
                          <li key={idx}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Teacher Lab Supervision Guidance */}
                  {teacherPedagogy && (
                    <div className="p-4 rounded-xl bg-emerald-950 text-emerald-100 border border-emerald-800 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-black text-emerald-300">
                        <GraduationCap className="w-4 h-4" />
                        <span>Teacher Laboratory Supervision &amp; Demonstration Tip</span>
                      </div>
                      <p className="text-xs leading-relaxed">
                        {activeExperiment.teacherLabGuidance}
                      </p>
                    </div>
                  )}

                  {/* 9. Interactive Viva Voce Questions & Answers */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <h5 className="text-sm font-black text-slate-900">
                      9. Practical Exam Viva-Voce Questions &amp; Interactive Check
                    </h5>
                    {activeExperiment.vivaQuestions.map((vq, idx) => {
                      const chosen = selectedQuizAnswers[vq.id];
                      const isAnswered = chosen !== undefined;
                      const showWritten = Boolean(revealedViva[vq.id]);
                      return (
                        <div
                          key={vq.id}
                          className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs sm:text-sm font-bold text-slate-900">
                              Viva Q{idx + 1}. {vq.question}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedViva((prev) => ({ ...prev, [vq.id]: !prev[vq.id] }))
                              }
                              className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-bold text-indigo-700 cursor-pointer"
                            >
                              {showWritten ? 'Hide Model Answer' : 'Show Model Answer'}
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {vq.options.map((opt, oIdx) => {
                              let cls = 'bg-white border-slate-300 text-slate-800 hover:bg-indigo-50';
                              if (isAnswered) {
                                if (oIdx === vq.correctIndex) {
                                  cls = 'bg-emerald-600 text-white border-emerald-600 font-bold';
                                } else if (chosen === oIdx) {
                                  cls = 'bg-rose-600 text-white border-rose-600 font-bold';
                                }
                              }
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() =>
                                    setSelectedQuizAnswers((prev) => ({ ...prev, [vq.id]: oIdx }))
                                  }
                                  className={`p-2.5 rounded-xl border text-left text-xs font-semibold cursor-pointer ${cls}`}
                                >
                                  {String.fromCharCode(65 + oIdx)}. {opt}
                                </button>
                              );
                            })}
                          </div>

                          {(isAnswered || showWritten) && (
                            <div className="p-3 rounded-lg bg-white border border-emerald-200 text-xs text-slate-800">
                              <strong className="text-emerald-800">Viva Answer: </strong>
                              {vq.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // III. MULTILINGUAL GRAMMAR & HINDI/MARATHI LITERATURE HUB (NO DUPLICATES)
  // ============================================================================
  if (mode === 'english_grammar') {
    const visibleGrammarTopics = GRAMMAR_TOPICS.filter((t) => {
      const meta = GRAMMAR_TOPIC_CLASS_METADATA[t.id];
      return !meta || showAdvancedHigherClass || classNum >= meta.minClass;
    });
    const activeGrammarTopic =
      visibleGrammarTopics.find((t) => t.id === selectedGrammarTopicId) ||
      visibleGrammarTopics[0] ||
      GRAMMAR_TOPICS[0];
    const activeGrammarContent = activeGrammarTopic.content[grammarLang];
    const activeGrammarMeta = GRAMMAR_TOPIC_CLASS_METADATA[activeGrammarTopic.id];

    const visibleLiteratureModules = HINDI_MARATHI_LITERATURE_MODULES.filter(
      (m) => showAdvancedHigherClass || classNum >= m.minClass
    );
    const activeLitModule =
      visibleLiteratureModules.find((m) => m.id === selectedLiteratureId) ||
      visibleLiteratureModules[0] ||
      HINDI_MARATHI_LITERATURE_MODULES[0];

    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-slate-900 text-white p-5 sm:p-6 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Languages className="w-4 h-4" />
              <span>
                Multilingual Grammar, Writing &amp; Hindi/Marathi Poetry Hub ({selectedBoard} · {selectedClass})
              </span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateTab('grammar-centre')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
              >
                <span>Full 17-Topic Grammar Centre</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('essay-writing-centre')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
              >
                <span>14-Format Essay &amp; Writing Centre</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setLanguageHubSubView('grammar_17')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  languageHubSubView === 'grammar_17'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                1. Class-Wise Grammar Series ({visibleGrammarTopics.length} Topics · EN / मराठी / हिन्दी)
              </button>
              <button
                type="button"
                onClick={() => setLanguageHubSubView('hindi_marathi_poetry')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  languageHubSubView === 'hindi_marathi_poetry'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                2. Hindi &amp; Marathi Poetry Explanation (कविता रसग्रहण व पद्य भावार्थ)
              </button>
            </div>

            {languageHubSubView === 'grammar_17' && (
              <div className="flex flex-wrap gap-1.5">
                {GRAMMAR_LANGUAGES.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setGrammarLang(l.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      grammarLang === l.id
                        ? 'bg-indigo-500 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {l.nativeLabel}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {languageHubSubView === 'grammar_17' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {visibleGrammarTopics.map((tp) => {
                const active = tp.id === activeGrammarTopic.id;
                return (
                  <button
                    key={tp.id}
                    type="button"
                    onClick={() => setSelectedGrammarTopicId(tp.id)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {tp.title} (
                    {grammarLang === 'marathi'
                      ? tp.marathiTitle
                      : grammarLang === 'hindi'
                      ? tp.hindiTitle
                      : tp.marathiTitle}
                    )
                  </button>
                );
              })}
            </div>

            <LessonAudioNarratorBar
              title={activeGrammarContent.topicHeading}
              medium={
                grammarLang === 'marathi'
                  ? 'Marathi'
                  : grammarLang === 'hindi'
                  ? 'Hindi'
                  : 'English'
              }
              paragraphs={[
                activeGrammarContent.topicHeading,
                activeGrammarContent.summary,
                ...activeGrammarContent.rules.map((r) => `${r.label}: ${r.rule} Example: ${r.example}`),
              ]}
              compact
            />

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-black text-slate-900">
                  {activeGrammarContent.topicHeading}
                </h4>
                {activeGrammarMeta && (
                  <span className="text-xs font-bold text-indigo-700">
                    Classes {activeGrammarMeta.minClass}–{activeGrammarMeta.maxClass} · {activeGrammarMeta.difficulty}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-700">{activeGrammarContent.summary}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {activeGrammarContent.rules.map((r, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                  >
                    <div className="text-xs font-black text-indigo-950">{r.label}</div>
                    <p className="text-xs text-slate-700 leading-relaxed">{r.rule}</p>
                    <div className="p-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-emerald-900">
                      Example: {r.example}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {visibleLiteratureModules.map((mod) => {
                const active = mod.id === activeLitModule.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setSelectedLiteratureId(mod.id)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-800 border-slate-200 hover:bg-indigo-50'
                    }`}
                  >
                    {mod.language === 'marathi' ? 'मराठी पद्य' : 'हिन्दी पद्य'} · Cl {mod.minClass}–{mod.maxClass}: {mod.title}
                  </button>
                );
              })}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-indigo-700">
                  {activeLitModule.poetOrSourceNote} · Classes {activeLitModule.minClass}–{activeLitModule.maxClass}
                </span>
                <h4 className="text-lg font-display font-black text-slate-900">
                  {activeLitModule.title}
                </h4>
              </div>

              <LessonAudioNarratorBar
                title={activeLitModule.title}
                medium={activeLitModule.language === 'marathi' ? 'Marathi' : 'Hindi'}
                paragraphs={[
                  activeLitModule.stanzaOrPassage,
                  activeLitModule.simpleExplanation,
                  activeLitModule.centralIdeaAndMessage,
                ]}
                compact
              />

              <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 font-serif text-sm text-slate-900 whitespace-pre-line leading-relaxed font-bold">
                {activeLitModule.stanzaOrPassage}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {activeLitModule.wordMeanings.map((wm, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <span className="font-black text-indigo-900">{wm.word}: </span>
                    <span className="text-slate-700">{wm.meaning}</span>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs sm:text-sm">
                <div className="font-black text-slate-900">
                  सरळ अर्थ / सरल भावार्थ (Line-by-Line Explanation):
                </div>
                <p className="text-slate-800 leading-relaxed">{activeLitModule.simpleExplanation}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                <strong>मध्यवर्ती कल्पना व संदेश (Central Message): </strong>
                {activeLitModule.centralIdeaAndMessage}
              </div>

              {/* Exercises */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h5 className="text-sm font-black text-slate-900">
                  पद्य आकलन स्वाध्याय (Interactive Poetry Exercises)
                </h5>
                {activeLitModule.exercises.map((ex, idx) => {
                  const chosen = selectedQuizAnswers[ex.id];
                  const isAnswered = chosen !== undefined;
                  return (
                    <div
                      key={ex.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <p className="text-xs sm:text-sm font-bold text-slate-900">
                        प्र. {idx + 1}. {ex.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {ex.options.map((opt, oIdx) => {
                          let cls = 'bg-white border-slate-300 text-slate-800 hover:bg-indigo-50';
                          if (isAnswered) {
                            if (oIdx === ex.correctIndex) {
                              cls = 'bg-emerald-600 text-white border-emerald-600 font-bold';
                            } else if (chosen === oIdx) {
                              cls = 'bg-rose-600 text-white border-rose-600 font-bold';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setSelectedQuizAnswers((prev) => ({ ...prev, [ex.id]: oIdx }))
                              }
                              className={`p-2.5 rounded-xl border text-left text-xs font-semibold cursor-pointer ${cls}`}
                            >
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </button>
                          );
                        })}
                      </div>
                      {isAnswered && (
                        <div className="p-2.5 rounded-lg bg-white border border-emerald-200 text-xs text-slate-800">
                          <strong className="text-emerald-800">स्पष्टीकरण: </strong>
                          {ex.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // IV. SCHOLARSHIP & OLYMPIAD PREPARATION HUB
  // ============================================================================
  const activeTrack =
    SCHOLARSHIP_OLYMPIAD_TRACKS.find((t) => t.id === selectedTrackId) ||
    SCHOLARSHIP_OLYMPIAD_TRACKS[0];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-900 text-white p-5 sm:p-6 border border-slate-800 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <Trophy className="w-4 h-4" />
            <span>Scholarship &amp; Competitive Olympiad Preparation Hub</span>
          </span>
          <span className="text-emerald-300 font-semibold">100% Free Strategy &amp; Drills</span>
        </div>
        <h3 className="text-lg sm:text-xl font-display font-black text-white">
          MSCE Scholarship, SOF IMO/NSO Olympiads, NMMS, Homi Bhabha &amp; JNVST
        </h3>
      </div>

      {/* Track Selector */}
      <div className="flex flex-wrap gap-2">
        {SCHOLARSHIP_OLYMPIAD_TRACKS.map((tr) => {
          const active = tr.id === activeTrack.id;
          return (
            <button
              key={tr.id}
              type="button"
              onClick={() => setSelectedTrackId(tr.id)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                active
                  ? 'bg-amber-500 text-slate-950 border-amber-500 font-black'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50'
              }`}
            >
              {tr.examTitle}
            </button>
          );
        })}
      </div>

      {/* Active Exam Card */}
      <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-900">
          <span>Target Classes: {activeTrack.targetClasses}</span>
          <span>Boards: {activeTrack.applicableBoards}</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
          <strong className="text-slate-900">Exam Blueprint: </strong>
          {activeTrack.patternSummary}
        </p>
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <a
            href={activeTrack.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <span>{activeTrack.officialAuthority}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          {activeTrack.hasInternalPortal && (
            <button
              type="button"
              onClick={() => onNavigateTab('scholarship')}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Open Full MSCE 4th &amp; 7th Scholarship Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Syllabus & Shortcut Tricks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
            High-Weightage Syllabus Focus
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
            {activeTrack.keyTopics.map((tp, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{tp}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
            Topper Shortcut Strategies
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
            {activeTrack.shortcutStrategies.map((st, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{st}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interactive Competitive Practice Questions */}
      <section className="space-y-3 pt-2">
        <h4 className="text-sm font-black text-slate-900">
          Interactive Practice Questions ({activeTrack.examTitle})
        </h4>
        {activeTrack.sampleQuestions.map((sq, idx) => {
          const qKey = `${activeTrack.id}-sq-${idx}`;
          const picked = pickedOlympiadOpts[qKey];
          const answered = typeof picked === 'number';
          return (
            <div
              key={qKey}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
            >
              <p className="text-sm font-bold text-slate-900">
                Practice Q{idx + 1}: {sq.question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sq.options.map((opt, oIdx) => {
                  const isSel = picked === oIdx;
                  const isRight = answered && oIdx === sq.correctIndex;
                  const isWrong = answered && isSel && oIdx !== sq.correctIndex;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() =>
                        setPickedOlympiadOpts((prev) => ({ ...prev, [qKey]: oIdx }))
                      }
                      className={`p-3 rounded-xl border text-left text-xs font-semibold cursor-pointer transition-all ${
                        isRight
                          ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                          : isWrong
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-slate-800 border-slate-200 hover:bg-indigo-50'
                      }`}
                    >
                      <span className="font-mono mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              {answered && (
                <div className="p-3 rounded-xl bg-white border border-emerald-200 text-xs text-slate-800 leading-relaxed">
                  <strong className="text-emerald-800">
                    Correct Option ({String.fromCharCode(65 + sq.correctIndex)}):{' '}
                  </strong>
                  {sq.explanation}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
};
