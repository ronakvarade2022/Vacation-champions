import React, { useEffect, useState } from 'react';
import { Eye, Sparkles, Image as ImageIcon, Info } from 'lucide-react';
import type { AcademyLanguage, AcademyLessonRichData } from '../../data/aiAcademyTypes';
import { getAcademyUiLabels } from '../../data/aiAcademyMultilingualData';
import { getLessonHdArtwork } from './aiAcademyArtwork';

interface AiAcademyLessonVisualProps {
  lesson: AcademyLessonRichData;
  selectedLanguage: AcademyLanguage;
}

const StageBadge: React.FC<{ stepIdx: number; activeStep: number; label: string }> = ({
  stepIdx,
  activeStep,
  label,
}) => {
  const active = stepIdx === activeStep;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
        active ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
      }`}
    >
      {label}
    </span>
  );
};

const renderLessonConceptSvg = (lessonId: string, activeStep: number, title: string, desc: string) => {
  const s0 = activeStep === 0;
  const s1 = activeStep === 1;
  const s2 = activeStep === 2;

  const boxFill = (active: boolean) => (active ? '#eef2ff' : '#f8fafc');
  const boxStroke = (active: boolean) => (active ? '#4f46e5' : '#cbd5e1');
  const boxWidth = (active: boolean) => (active ? 2.5 : 1.5);
  const darkFill = (active: boolean) => (active ? '#312e81' : '#1e293b');
  const darkStroke = (active: boolean) => (active ? '#fbbf24' : '#475569');

  switch (lessonId) {
    case 'ai-les-1':
      return (
        <svg viewBox="0 0 760 260" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="260" rx="16" fill="#0f172a" />
          {/* Top lane: Traditional fixed code */}
          <rect x="28" y="24" width="200" height="84" rx="12" fill="#1e293b" stroke={s0 ? '#38bdf8' : '#475569'} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="128" y="52" textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="700">FIXED CODE</text>
          <text x="128" y="75" textAnchor="middle" fill="#e2e8f0" fontSize="14" fontWeight="700">If 5 + 5 → Output 10</text>
          <text x="128" y="95" textAnchor="middle" fill="#64748b" fontSize="11">Never adapts on its own</text>
          <path d="M234 66 L296 66" stroke="#64748b" strokeWidth="2.5" strokeDasharray="5 4" />
          <rect x="302" y="34" width="160" height="64" rx="12" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          <text x="382" y="63" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">Static Output</text>
          <text x="382" y="83" textAnchor="middle" fill="#94a3b8" fontSize="11">Fixed calculator answer</text>

          {/* Bottom lane: AI pattern learning */}
          <rect x="28" y="136" width="180" height="96" rx="12" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="118" y="162" textAnchor="middle" fill="#fcd34d" fontSize="12" fontWeight="800">1. REAL EXAMPLES</text>
          <text x="118" y="185" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">Photos · Speech · Maps</text>
          <text x="118" y="208" textAnchor="middle" fill="#c7d2fe" fontSize="11">Thousands of varied inputs</text>

          <path d="M214 184 L268 184" stroke="#a78bfa" strokeWidth="3" />
          <polygon points="268,178 280,184 268,190" fill="#a78bfa" />

          <rect x="284" y="136" width="210" height="96" rx="12" fill={darkFill(s1)} stroke={darkStroke(s1)} strokeWidth={s1 ? 2.5 : 1.5} />
          <text x="389" y="162" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="800">2. PATTERN LEARNING AI</text>
          <circle cx="342" cy="194" r="10" fill="#818cf8" />
          <circle cx="389" cy="184" r="10" fill="#34d399" />
          <circle cx="389" cy="210" r="10" fill="#34d399" />
          <circle cx="436" cy="194" r="10" fill="#fbbf24" />
          <line x1="352" y1="194" x2="379" y2="184" stroke="#e2e8f0" strokeWidth="1.5" />
          <line x1="352" y1="194" x2="379" y2="210" stroke="#e2e8f0" strokeWidth="1.5" />
          <line x1="399" y1="184" x2="426" y2="194" stroke="#e2e8f0" strokeWidth="1.5" />
          <line x1="399" y1="210" x2="426" y2="194" stroke="#e2e8f0" strokeWidth="1.5" />

          <path d="M500 184 L548 184" stroke="#34d399" strokeWidth="3" />
          <polygon points="548,178 560,184 548,190" fill="#34d399" />

          <rect x="564" y="136" width="168" height="96" rx="12" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="648" y="162" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="800">3. SMART ACTION</text>
          <text x="648" y="185" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">Voice · Routes · Spam</text>
          <text x="648" y="208" textAnchor="middle" fill="#a7f3d0" fontSize="11">Adapts to new problems</text>
        </svg>
      );

    case 'ai-les-2':
      return (
        <svg viewBox="0 0 760 260" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="260" rx="16" fill="#0f172a" />
          <rect x="24" y="26" width="220" height="208" rx="14" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="134" y="54" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="800">BIOLOGICAL BRAIN</text>
          <circle cx="134" cy="118" r="34" fill="#4c1d95" stroke="#c4b5fd" strokeWidth="2.5" />
          <circle cx="134" cy="118" r="10" fill="#fbbf24" />
          <path d="M90 95 L108 106 M82 126 L100 122 M168 118 L206 118" stroke="#a78bfa" strokeWidth="2.5" />
          <text x="134" y="178" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">~86 Billion Neurons</text>
          <text x="134" y="200" textAnchor="middle" fill="#c7d2fe" fontSize="11">Emotions, Creativity & Empathy</text>

          <rect x="266" y="26" width="250" height="208" rx="14" fill={darkFill(s1)} stroke={darkStroke(s1)} strokeWidth={s1 ? 2.5 : 1.5} />
          <text x="391" y="54" textAnchor="middle" fill="#34d399" fontSize="13" fontWeight="800">ARTIFICIAL NEURAL NET</text>
          {[88, 132, 176].map((cy, i) => (
            <circle key={`in-${i}`} cx="312" cy={cy} r="11" fill="#38bdf8" />
          ))}
          {[78, 114, 150, 186].map((cy, i) => (
            <circle key={`h-${i}`} cx="391" cy={cy} r="11" fill="#818cf8" />
          ))}
          {[110, 154].map((cy, i) => (
            <circle key={`out-${i}`} cx="470" cy={cy} r="12" fill="#34d399" />
          ))}
          {[88, 132, 176].map((y1, i) =>
            [78, 114, 150, 186].map((y2, j) => (
              <line key={`l1-${i}-${j}`} x1="323" y1={y1} x2="380" y2={y2} stroke="#94a3b8" strokeOpacity="0.45" strokeWidth="1.2" />
            ))
          )}
          {[78, 114, 150, 186].map((y1, i) =>
            [110, 154].map((y2, j) => (
              <line key={`l2-${i}-${j}`} x1="402" y1={y1} x2="458" y2={y2} stroke="#a7f3d0" strokeOpacity="0.55" strokeWidth="1.4" />
            ))
          )}
          <text x="391" y="216" textAnchor="middle" fill="#cbd5e1" fontSize="11">Input → Hidden Weights → Output</text>

          <rect x="538" y="26" width="198" height="208" rx="14" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="637" y="54" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="800">HUMAN + AI TEAM</text>
          <text x="637" y="102" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">Silicon Chips:</text>
          <text x="637" y="122" textAnchor="middle" fill="#7dd3fc" fontSize="12">Billions of calculations/sec</text>
          <text x="637" y="160" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">Human Minds:</text>
          <text x="637" y="180" textAnchor="middle" fill="#fde68a" fontSize="12">Ethics, wisdom & purpose</text>
        </svg>
      );

    case 'ai-les-3':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <line x1="60" y1="125" x2="700" y2="125" stroke="#475569" strokeWidth="4" />
          {[
            { x: 135, year: '1950', label: 'Turing Test', sub: 'Imitation Game', active: s0, color: '#38bdf8' },
            { x: 380, year: '1956', label: 'Dartmouth Conf.', sub: 'AI Term Coined', active: s1, color: '#fbbf24' },
            { x: 625, year: '2012–Now', label: 'GPU & Big Data', sub: 'Deep Learning Boom', active: s2, color: '#34d399' },
          ].map((node, idx) => (
            <g key={idx}>
              <rect x={node.x - 95} y="32" width="190" height="176" rx="14" fill={node.active ? '#1e1b4b' : '#1e293b'} stroke={node.active ? node.color : '#475569'} strokeWidth={node.active ? 2.5 : 1.5} />
              <circle cx={node.x} cy="125" r="14" fill={node.color} />
              <text x={node.x} y="70" textAnchor="middle" fill={node.color} fontSize="22" fontWeight="800">{node.year}</text>
              <text x={node.x} y="166" textAnchor="middle" fill="#f8fafc" fontSize="14" fontWeight="800">{node.label}</text>
              <text x={node.x} y="188" textAnchor="middle" fill="#cbd5e1" fontSize="12">{node.sub}</text>
            </g>
          ))}
        </svg>
      );

    case 'ai-les-4':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#f8fafc" />
          <rect x="24" y="28" width="215" height="194" rx="14" fill={boxFill(s0)} stroke={boxStroke(s0)} strokeWidth={boxWidth(s0)} />
          <text x="131" y="56" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="800">1. LABELED EXAMPLES</text>
          <rect x="44" y="76" width="175" height="36" rx="8" fill="#dbeafe" />
          <text x="131" y="99" textAnchor="middle" fill="#1e3a8a" fontSize="12" fontWeight="700">Photo A → Tag: "Cat"</text>
          <rect x="44" y="124" width="175" height="36" rx="8" fill="#dcfce7" />
          <text x="131" y="147" textAnchor="middle" fill="#14532d" fontSize="12" fontWeight="700">Photo B → Tag: "Dog"</text>
          <rect x="44" y="172" width="175" height="32" rx="8" fill="#fef3c7" />
          <text x="131" y="193" textAnchor="middle" fill="#78350f" fontSize="11" fontWeight="700">Teacher-Checked Pairs</text>

          <path d="M245 125 L278 125" stroke="#4f46e5" strokeWidth="3" />
          <rect x="284" y="28" width="200" height="194" rx="14" fill={boxFill(s1)} stroke={boxStroke(s1)} strokeWidth={boxWidth(s1)} />
          <text x="384" y="56" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="800">2. MODEL TUNING</text>
          <circle cx="384" cy="116" r="36" fill="#4f46e5" />
          <text x="384" y="112" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">Adjust</text>
          <text x="384" y="129" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="800">Weights</text>
          <text x="384" y="182" textAnchor="middle" fill="#475569" fontSize="12" fontWeight="600">Ears · Whiskers · Snout</text>

          <path d="M490 125 L523 125" stroke="#059669" strokeWidth="3" />
          <rect x="528" y="28" width="208" height="194" rx="14" fill={boxFill(s2)} stroke={boxStroke(s2)} strokeWidth={boxWidth(s2)} />
          <text x="632" y="56" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="800">3. GENERALIZATION</text>
          <rect x="550" y="84" width="164" height="58" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
          <text x="632" y="109" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="800">New Unseen Photo</text>
          <text x="632" y="129" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700">96% Match → "Cat"</text>
          <text x="632" y="178" textAnchor="middle" fill="#475569" fontSize="11">Works beyond memorization!</text>
        </svg>
      );

    case 'ai-les-5':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <rect x="24" y="24" width="210" height="202" rx="14" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="129" y="50" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="800">1. RAW UNLABELED DATA</text>
          {[
            [76, 95], [108, 118], [150, 88], [176, 130], [92, 165], [142, 178], [184, 92], [68, 142],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="7" fill="#94a3b8" />
          ))}
          <text x="129" y="210" textAnchor="middle" fill="#cbd5e1" fontSize="11">No labels, no human tags</text>

          <rect x="260" y="24" width="250" height="202" rx="14" fill={darkFill(s1)} stroke={darkStroke(s1)} strokeWidth={s1 ? 2.5 : 1.5} />
          <text x="385" y="50" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="800">2. CLUSTERING GROUPS</text>
          <ellipse cx="325" cy="115" rx="44" ry="34" fill="#312e81" stroke="#818cf8" strokeDasharray="4 3" strokeWidth="2" />
          <circle cx="315" cy="110" r="6" fill="#60a5fa" />
          <circle cx="336" cy="122" r="6" fill="#60a5fa" />
          <circle cx="326" cy="100" r="6" fill="#60a5fa" />
          <ellipse cx="438" cy="155" rx="46" ry="34" fill="#064e3b" stroke="#34d399" strokeDasharray="4 3" strokeWidth="2" />
          <circle cx="426" cy="150" r="6" fill="#34d399" />
          <circle cx="448" cy="162" r="6" fill="#34d399" />
          <circle cx="445" cy="142" r="6" fill="#34d399" />
          <text x="385" y="210" textAnchor="middle" fill="#fde68a" fontSize="11">Similar traits grouped together</text>

          <rect x="536" y="24" width="200" height="202" rx="14" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="636" y="50" textAnchor="middle" fill="#fb7185" fontSize="12" fontWeight="800">3. ANOMALY ALERT</text>
          <circle cx="636" cy="122" r="38" fill="#4c0519" stroke="#fb7185" strokeWidth="2.5" />
          <circle cx="636" cy="122" r="10" fill="#fb7185" />
          <text x="636" y="182" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">Outlier Detected!</text>
          <text x="636" y="202" textAnchor="middle" fill="#fecdd3" fontSize="11">Protects against bank fraud</text>
        </svg>
      );

    case 'ai-les-6':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#f8fafc" />
          <rect x="44" y="58" width="190" height="134" rx="16" fill={boxFill(s0)} stroke={boxStroke(s0)} strokeWidth={boxWidth(s0)} />
          <text x="139" y="106" textAnchor="middle" fill="#312e81" fontSize="16" fontWeight="800">AI AGENT</text>
          <text x="139" y="132" textAnchor="middle" fill="#475569" fontSize="12">Selects best move</text>
          <text x="139" y="154" textAnchor="middle" fill="#4f46e5" fontSize="12" fontWeight="700">AlphaGo · Self-Driving</text>

          <path d="M240 82 Q380 24 520 82" fill="none" stroke={s1 ? '#059669' : '#64748b'} strokeWidth={s1 ? 3.5 : 2} />
          <polygon points="518,74 530,85 514,88" fill={s1 ? '#059669' : '#64748b'} />
          <rect x="308" y="22" width="144" height="32" rx="8" fill={s1 ? '#d1fae5' : '#e2e8f0'} />
          <text x="380" y="43" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="800">Action Taken</text>

          <rect x="526" y="58" width="190" height="134" rx="16" fill={boxFill(s1)} stroke={boxStroke(s1)} strokeWidth={boxWidth(s1)} />
          <text x="621" y="106" textAnchor="middle" fill="#065f46" fontSize="16" fontWeight="800">ENVIRONMENT</text>
          <text x="621" y="132" textAnchor="middle" fill="#475569" fontSize="12">Board, road, or simulator</text>
          <text x="621" y="154" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="700">New State Changes</text>

          <path d="M520 172 Q380 232 240 172" fill="none" stroke={s2 ? '#d97706' : '#64748b'} strokeWidth={s2 ? 3.5 : 2} />
          <polygon points="242,180 230,169 246,166" fill={s2 ? '#d97706' : '#64748b'} />
          <rect x="278" y="196" width="204" height="34" rx="8" fill={s2 ? '#fef3c7' : '#e2e8f0'} />
          <text x="380" y="218" textAnchor="middle" fill="#92400e" fontSize="12" fontWeight="800">Reward (+10) / Penalty (-10)</text>
        </svg>
      );

    case 'ai-les-7':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <rect x="28" y="26" width="210" height="198" rx="14" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="133" y="52" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="800">1. PIXEL NUMBER GRID</text>
          {[
            [255, 220, 20],
            [210, 40, 255],
            [15, 240, 180],
          ].map((row, r) =>
            row.map((val, c) => (
              <g key={`${r}-${c}`}>
                <rect x={54 + c * 54} y={70 + r * 42} width="48" height="36" rx="4" fill={`rgb(${val},${val},${val})`} stroke="#475569" />
                <text x={78 + c * 54} y={93 + r * 42} textAnchor="middle" fill={val > 130 ? '#0f172a' : '#f8fafc'} fontSize="11" fontWeight="800">
                  {val}
                </text>
              </g>
            ))
          )}
          <text x="133" y="212" textAnchor="middle" fill="#cbd5e1" fontSize="11">0 = Black · 255 = Pure White</text>

          <rect x="264" y="26" width="234" height="198" rx="14" fill={darkFill(s1)} stroke={darkStroke(s1)} strokeWidth={s1 ? 2.5 : 1.5} />
          <text x="381" y="52" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="800">2. THREE RGB CHANNELS</text>
          <rect x="292" y="76" width="178" height="34" rx="8" fill="#991b1b" />
          <text x="381" y="98" textAnchor="middle" fill="#fecaca" fontSize="13" fontWeight="800">Red Channel (0–255)</text>
          <rect x="292" y="120" width="178" height="34" rx="8" fill="#065f46" />
          <text x="381" y="142" textAnchor="middle" fill="#a7f3d0" fontSize="13" fontWeight="800">Green Channel (0–255)</text>
          <rect x="292" y="164" width="178" height="34" rx="8" fill="#1e40af" />
          <text x="381" y="186" textAnchor="middle" fill="#bfdbfe" fontSize="13" fontWeight="800">Blue Channel (0–255)</text>

          <rect x="524" y="26" width="208" height="198" rx="14" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="628" y="52" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="800">3. COMBINED COLOR</text>
          <circle cx="628" cy="122" r="42" fill="#f97316" stroke="#fde68a" strokeWidth="3" />
          <text x="628" y="126" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">(249, 115, 22)</text>
          <text x="628" y="196" textAnchor="middle" fill="#e2e8f0" fontSize="11">Edges = sudden value jumps!</text>
        </svg>
      );

    case 'ai-les-8':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#f8fafc" />
          <rect x="24" y="28" width="212" height="194" rx="14" fill={boxFill(s0)} stroke={boxStroke(s0)} strokeWidth={boxWidth(s0)} />
          <text x="130" y="56" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="800">1. SLIDING 3×3 FILTER</text>
          <rect x="70" y="76" width="120" height="90" rx="8" fill="#e2e8f0" />
          <rect x="86" y="92" width="42" height="42" rx="4" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
          <text x="107" y="118" textAnchor="middle" fill="#713f12" fontSize="11" fontWeight="800">Scan</text>
          <text x="130" y="198" textAnchor="middle" fill="#475569" fontSize="11">Magnifier scans pixel grid</text>

          <path d="M242 125 L270 125" stroke="#4f46e5" strokeWidth="3" />
          <rect x="274" y="28" width="212" height="194" rx="14" fill={boxFill(s1)} stroke={boxStroke(s1)} strokeWidth={boxWidth(s1)} />
          <text x="380" y="56" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="800">2. HIERARCHICAL FEATURES</text>
          <rect x="302" y="78" width="156" height="32" rx="6" fill="#dbeafe" />
          <text x="380" y="99" textAnchor="middle" fill="#1e3a8a" fontSize="12" fontWeight="700">Layer 1: Lines & Edges</text>
          <rect x="302" y="120" width="156" height="32" rx="6" fill="#e0e7ff" />
          <text x="380" y="141" textAnchor="middle" fill="#3730a3" fontSize="12" fontWeight="700">Layer 2: Circles & Curves</text>
          <rect x="302" y="162" width="156" height="32" rx="6" fill="#fae8ff" />
          <text x="380" y="183" textAnchor="middle" fill="#86198f" fontSize="12" fontWeight="700">Layer 3: Wheels / Eyes</text>

          <path d="M492 125 L520 125" stroke="#059669" strokeWidth="3" />
          <rect x="524" y="28" width="212" height="194" rx="14" fill={boxFill(s2)} stroke={boxStroke(s2)} strokeWidth={boxWidth(s2)} />
          <text x="630" y="56" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="800">3. OBJECT RECOGNITION</text>
          <rect x="556" y="88" width="148" height="72" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
          <text x="630" y="120" textAnchor="middle" fill="#065f46" fontSize="14" fontWeight="800">CNN Decision</text>
          <text x="630" y="142" textAnchor="middle" fill="#047857" fontSize="12">Bicycle · Face · X-Ray Scan</text>
        </svg>
      );

    case 'ai-les-9':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <rect x="24" y="26" width="224" height="198" rx="14" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="136" y="54" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="800">1. SENSOR FUSION</text>
          <rect x="44" y="74" width="184" height="36" rx="8" fill="#1e3a8a" />
          <text x="136" y="97" textAnchor="middle" fill="#dbeafe" fontSize="12" fontWeight="700">Optical Cameras (Signs)</text>
          <rect x="44" y="120" width="184" height="36" rx="8" fill="#065f46" />
          <text x="136" y="143" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="700">LiDAR Lasers (3D Map)</text>
          <rect x="44" y="166" width="184" height="36" rx="8" fill="#4c1d95" />
          <text x="136" y="189" textAnchor="middle" fill="#e9d5ff" fontSize="12" fontWeight="700">Radar (Rain & Fog Speed)</text>

          <rect x="268" y="26" width="224" height="198" rx="14" fill={darkFill(s1)} stroke={darkStroke(s1)} strokeWidth={s1 ? 2.5 : 1.5} />
          <text x="380" y="54" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="800">2. 60 FPS PERCEPTION</text>
          <rect x="302" y="78" width="156" height="82" rx="10" fill="#1e293b" stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="2" />
          <text x="380" y="108" textAnchor="middle" fill="#fef08a" fontSize="12" fontWeight="800">[Pedestrian: 18m]</text>
          <text x="380" y="130" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="800">[Lane Clear: Left]</text>
          <text x="380" y="196" textAnchor="middle" fill="#cbd5e1" fontSize="11">Analyzes 60 road frames/sec</text>

          <rect x="512" y="26" width="224" height="198" rx="14" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="624" y="54" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="800">3. SAFE CONTROL</text>
          <circle cx="624" cy="122" r="40" fill="#065f46" stroke="#34d399" strokeWidth="2.5" />
          <text x="624" y="118" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">Smooth</text>
          <text x="624" y="136" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="700">Brake & Steer</text>
          <text x="624" y="196" textAnchor="middle" fill="#cbd5e1" fontSize="11">Faster than human blink</text>
        </svg>
      );

    case 'ai-les-10':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#f8fafc" />
          <rect x="24" y="28" width="220" height="194" rx="14" fill={boxFill(s0)} stroke={boxStroke(s0)} strokeWidth={boxWidth(s0)} />
          <text x="134" y="56" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="800">1. TOKENIZATION</text>
          <text x="134" y="88" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="700">"Smart robots learn"</text>
          <rect x="44" y="110" width="56" height="30" rx="6" fill="#dbeafe" />
          <text x="72" y="129" textAnchor="middle" fill="#1e3a8a" fontSize="11" fontWeight="700">Smart</text>
          <rect x="106" y="110" width="58" height="30" rx="6" fill="#e0e7ff" />
          <text x="135" y="129" textAnchor="middle" fill="#3730a3" fontSize="11" fontWeight="700">robots</text>
          <rect x="170" y="110" width="54" height="30" rx="6" fill="#dcfce7" />
          <text x="197" y="129" textAnchor="middle" fill="#14532d" fontSize="11" fontWeight="700">learn</text>
          <text x="134" y="182" textAnchor="middle" fill="#475569" fontSize="11">Words split into IDs: [412, 89, 77]</text>

          <rect x="266" y="28" width="234" height="194" rx="14" fill={boxFill(s1)} stroke={boxStroke(s1)} strokeWidth={boxWidth(s1)} />
          <text x="383" y="56" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="800">2. EMBEDDING SPACE</text>
          <line x1="296" y1="184" x2="472" y2="184" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="296" y1="74" x2="296" y2="184" stroke="#94a3b8" strokeWidth="1.5" />
          <circle cx="348" cy="105" r="7" fill="#4f46e5" />
          <text x="360" y="102" fill="#312e81" fontSize="11" fontWeight="700">Doctor</text>
          <circle cx="364" cy="126" r="7" fill="#4f46e5" />
          <text x="376" y="129" fill="#312e81" fontSize="11" fontWeight="700">Hospital</text>
          <circle cx="436" cy="164" r="7" fill="#ea580c" />
          <text x="415" y="152" fill="#9a3412" fontSize="11" fontWeight="700">Mango</text>

          <rect x="522" y="28" width="214" height="194" rx="14" fill={boxFill(s2)} stroke={boxStroke(s2)} strokeWidth={boxWidth(s2)} />
          <text x="629" y="56" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="800">3. MEANING SEARCH</text>
          <text x="629" y="110" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">Near = Similar Meaning</text>
          <text x="629" y="138" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="700">Happy ↔ Joyful</text>
          <text x="629" y="168" textAnchor="middle" fill="#64748b" fontSize="11">Far apart = Unrelated topics</text>
        </svg>
      );

    case 'ai-les-11':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <rect x="24" y="26" width="218" height="198" rx="14" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="133" y="54" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="800">1. SPEECH-TO-TEXT</text>
          <path d="M52 118 Q72 80 92 118 T132 118 T172 118 T212 118" fill="none" stroke="#38bdf8" strokeWidth="3" />
          <text x="133" y="166" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">"Set alarm for 7 AM"</text>
          <text x="133" y="192" textAnchor="middle" fill="#94a3b8" fontSize="11">Sound waves → Written text</text>

          <rect x="268" y="26" width="224" height="198" rx="14" fill={darkFill(s1)} stroke={darkStroke(s1)} strokeWidth={s1 ? 2.5 : 1.5} />
          <text x="380" y="54" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="800">2. SENTIMENT TONE</text>
          <rect x="294" y="76" width="172" height="32" rx="8" fill="#065f46" />
          <text x="380" y="97" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="700">Positive (+): "Loved it!"</text>
          <rect x="294" y="118" width="172" height="32" rx="8" fill="#334155" />
          <text x="380" y="139" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="700">Neutral (~): "Arrived Friday"</text>
          <rect x="294" y="160" width="172" height="32" rx="8" fill="#7f1d1d" />
          <text x="380" y="181" textAnchor="middle" fill="#fecaca" fontSize="12" fontWeight="700">Negative (-): "Broken box"</text>

          <rect x="518" y="26" width="218" height="198" rx="14" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="627" y="54" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="800">3. INTENT PARSER</text>
          <rect x="544" y="84" width="166" height="72" rx="10" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
          <text x="627" y="114" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="800">Intent: SET_ALARM</text>
          <text x="627" y="138" textAnchor="middle" fill="#f8fafc" fontSize="12">Time: 07:00 AM</text>
          <text x="627" y="192" textAnchor="middle" fill="#cbd5e1" fontSize="11">Turns speech into action</text>
        </svg>
      );

    case 'ai-les-12':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <text x="380" y="34" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="800">
            TRANSFORMER SELF-ATTENTION ARCS (2017)
          </text>
          {/* Attention arcs connecting "it" back to "rover" and "charging" */}
          <path d="M446 128 Q265 44 134 128" fill="none" stroke={s1 ? '#fbbf24' : '#38bdf8'} strokeWidth={s1 ? 4 : 3} />
          <path d="M446 128 Q528 72 606 128" fill="none" stroke={s1 ? '#34d399' : '#64748b'} strokeWidth={s1 ? 3.5 : 2} strokeDasharray="5 3" />
          <path d="M446 128 Q340 88 260 128" fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="3 4" />
          {[
            { x: 134, word: 'rover', hi: s0 || s1 },
            { x: 260, word: 'climbed', hi: false },
            { x: 356, word: 'because', hi: false },
            { x: 446, word: 'it', hi: true },
            { x: 526, word: 'needed', hi: false },
            { x: 618, word: 'charging', hi: s2 || s1 },
          ].map((tok, i) => (
            <g key={i}>
              <rect
                x={tok.x - 42}
                y="128"
                width="84"
                height="36"
                rx="8"
                fill={tok.hi ? '#4f46e5' : '#1e293b'}
                stroke={tok.hi ? '#fbbf24' : '#475569'}
                strokeWidth="2"
              />
              <text x={tok.x} y="151" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="800">
                {tok.word}
              </text>
            </g>
          ))}
          <rect x="130" y="188" width="500" height="40" rx="10" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth="1.5" />
          <text x="380" y="213" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="700">
            Parallel GPU Attention → Gemini & Modern LLMs Understand Full Context
          </text>
        </svg>
      );

    case 'ai-les-13':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <rect x="28" y="34" width="196" height="182" rx="14" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="126" y="60" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="800">1. STATIC NOISE</text>
          {[
            [68, 86], [92, 110], [134, 92], [176, 128], [84, 152], [116, 174], [156, 148], [182, 86], [66, 170], [148, 122],
          ].map(([cx, cy], i) => (
            <rect key={i} x={cx} y={cy} width="8" height="8" rx="1" fill={i % 2 === 0 ? '#94a3b8' : '#38bdf8'} />
          ))}
          <text x="126" y="202" textAnchor="middle" fill="#94a3b8" fontSize="11">Step 50: Random dots</text>

          <path d="M232 125 L268 125" stroke="#fbbf24" strokeWidth="3" />
          <rect x="274" y="34" width="214" height="182" rx="14" fill={darkFill(s1)} stroke={darkStroke(s1)} strokeWidth={s1 ? 2.5 : 1.5} />
          <text x="381" y="60" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="800">2. U-NET DENOISING</text>
          <polygon points="314,162 362,102 404,162" fill="#334155" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="2" />
          <circle cx="430" cy="100" r="14" fill="#fbbf24" fillOpacity="0.6" />
          <rect x="296" y="174" width="170" height="28" rx="6" fill="#312e81" />
          <text x="381" y="192" textAnchor="middle" fill="#e0e7ff" fontSize="11" fontWeight="700">Prompt: "Sunrise Valley"</text>

          <path d="M494 125 L530 125" stroke="#34d399" strokeWidth="3" />
          <rect x="536" y="34" width="196" height="182" rx="14" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="634" y="60" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="800">3. ORIGINAL ARTWORK</text>
          <rect x="562" y="76" width="144" height="100" rx="10" fill="#1e3a8a" />
          <circle cx="668" cy="102" r="15" fill="#f59e0b" />
          <polygon points="562,176 616,112 664,176" fill="#059669" />
          <polygon points="618,176 658,128 706,176" fill="#10b981" />
          <text x="634" y="202" textAnchor="middle" fill="#a7f3d0" fontSize="11">Step 0: Crisp New Pixels</text>
        </svg>
      );

    case 'ai-les-14':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <rect x="24" y="26" width="212" height="198" rx="14" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="130" y="54" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="800">1. FREQUENCY (Hz)</text>
          <path d="M46 116 Q66 72 86 116 T126 116 T166 116 T206 116" fill="none" stroke="#38bdf8" strokeWidth="3" />
          <text x="130" y="164" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">262 Hz → 523 Hz</text>
          <text x="130" y="190" textAnchor="middle" fill="#94a3b8" fontSize="11">Tempo: 95 Beats/Min</text>

          <rect x="260" y="26" width="244" height="198" rx="14" fill={darkFill(s1)} stroke={darkStroke(s1)} strokeWidth={s1 ? 2.5 : 1.5} />
          <text x="382" y="54" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="800">2. MIDI NOTE BLOCKS</text>
          <rect x="288" y="80" width="58" height="22" rx="5" fill="#818cf8" />
          <rect x="354" y="106" width="66" height="22" rx="5" fill="#34d399" />
          <rect x="426" y="80" width="52" height="22" rx="5" fill="#fbbf24" />
          <rect x="314" y="142" width="118" height="22" rx="5" fill="#fb7185" />
          <text x="382" y="194" textAnchor="middle" fill="#e2e8f0" fontSize="11">Pitch · Timing · Loudness</text>

          <rect x="528" y="26" width="208" height="198" rx="14" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="632" y="54" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="800">3. LAYERED HARMONY</text>
          <rect x="556" y="78" width="152" height="32" rx="8" fill="#312e81" />
          <text x="632" y="99" textAnchor="middle" fill="#c7d2fe" fontSize="12" fontWeight="700">Sitar / Flute Melody</text>
          <rect x="556" y="118" width="152" height="32" rx="8" fill="#065f46" />
          <text x="632" y="139" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="700">Harmonium Chords</text>
          <rect x="556" y="158" width="152" height="32" rx="8" fill="#78350f" />
          <text x="632" y="179" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">Tabla Rhythm Groove</text>
        </svg>
      );

    case 'ai-les-15':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#f8fafc" />
          <text x="380" y="34" textAnchor="middle" fill="#312e81" fontSize="14" fontWeight="800">
            THE 4-PILLAR PROMPT BLUEPRINT (P · C · T · F)
          </text>
          {[
            { x: 26, code: 'P · PERSONA', desc1: 'Friendly Class 6', desc2: 'Science Teacher', hi: s0, bg: '#eef2ff', br: '#4f46e5' },
            { x: 204, code: 'C · CONTEXT', desc1: 'Indian Monsoon', desc2: 'School Revision', hi: s1, bg: '#ecfeff', br: '#0284c7' },
            { x: 382, code: 'T · TASK', desc1: 'Explain Water', desc2: 'Cycle Clearly', hi: s1, bg: '#ecfdf5', br: '#059669' },
            { x: 560, code: 'F · FORMAT', desc1: '4 Bullets +', desc2: '2 Practice Qs', hi: s2, bg: '#fffbeb', br: '#d97706' },
          ].map((col, idx) => (
            <g key={idx}>
              <rect x={col.x} y="54" width="168" height="126" rx="14" fill={col.bg} stroke={col.hi ? col.br : '#cbd5e1'} strokeWidth={col.hi ? 3 : 1.5} />
              <text x={col.x + 84} y="86" textAnchor="middle" fill={col.br} fontSize="12" fontWeight="800">{col.code}</text>
              <text x={col.x + 84} y="120" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">{col.desc1}</text>
              <text x={col.x + 84} y="144" textAnchor="middle" fill="#334155" fontSize="13" fontWeight="700">{col.desc2}</text>
            </g>
          ))}
          <rect x="96" y="196" width="568" height="36" rx="10" fill="#1e1b4b" />
          <text x="380" y="219" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">
            Result: Age-Matched, Accurate & Ready-to-Study Answer (No Vague Guessing!)
          </text>
        </svg>
      );

    case 'ai-les-16':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <rect x="34" y="42" width="194" height="148" rx="16" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="131" y="76" textAnchor="middle" fill="#38bdf8" fontSize="14" fontWeight="800">1. SENSORS</text>
          <text x="131" y="106" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">Ultrasonic · Camera</text>
          <text x="131" y="128" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">Touch Pressure · Gyro</text>
          <text x="131" y="164" textAnchor="middle" fill="#7dd3fc" fontSize="11">Robot Eyes & Ears</text>

          <path d="M234 116 L278 116" stroke="#38bdf8" strokeWidth="3" />
          <polygon points="278,110 290,116 278,122" fill="#38bdf8" />

          <rect x="294" y="42" width="174" height="148" rx="16" fill={darkFill(s1)} stroke={darkStroke(s1)} strokeWidth={s1 ? 2.5 : 1.5} />
          <text x="381" y="76" textAnchor="middle" fill="#fbbf24" fontSize="14" fontWeight="800">2. CONTROLLER</text>
          <text x="381" y="108" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">Microcontroller</text>
          <text x="381" y="130" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">AI Logic Chip</text>
          <text x="381" y="164" textAnchor="middle" fill="#fde68a" fontSize="11">Onboard Brain</text>

          <path d="M474 116 L518 116" stroke="#34d399" strokeWidth="3" />
          <polygon points="518,110 530,116 518,122" fill="#34d399" />

          <rect x="534" y="42" width="194" height="148" rx="16" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="631" y="76" textAnchor="middle" fill="#34d399" fontSize="14" fontWeight="800">3. ACTUATORS</text>
          <text x="631" y="106" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">Motors · Servo Arms</text>
          <text x="631" y="128" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">Wheels · Soft Grip</text>
          <text x="631" y="164" textAnchor="middle" fill="#a7f3d0" fontSize="11">Robot Muscles</text>

          <path d="M631 196 L631 224 L131 224 L131 196" fill="none" stroke="#a78bfa" strokeWidth="2.5" strokeDasharray="6 4" />
          <rect x="266" y="208" width="228" height="28" rx="8" fill="#1e1b4b" />
          <text x="380" y="226" textAnchor="middle" fill="#e9d5ff" fontSize="11" fontWeight="800">Feedback Loop (100+ times/sec)</text>
        </svg>
      );

    case 'ai-les-17':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <rect x="24" y="34" width="174" height="182" rx="14" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <circle cx="111" cy="96" r="30" fill="#1d4ed8" />
          <ellipse cx="111" cy="96" rx="16" ry="22" fill="#10b981" />
          <text x="111" y="152" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="800">EARTH BASE</text>
          <text x="111" y="176" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="700">Signal Delay:</text>
          <text x="111" y="194" textAnchor="middle" fill="#fca5a5" fontSize="11">~2.5s Moon · 20m Mars</text>

          <path d="M206 112 L272 112" stroke="#f87171" strokeWidth="2.5" strokeDasharray="6 5" />
          <text x="239" y="98" textAnchor="middle" fill="#fca5a5" fontSize="10" fontWeight="700">LAG</text>

          <rect x="280" y="34" width="456" height="182" rx="14" fill={darkFill(s1 || s2)} stroke={darkStroke(s1 || s2)} strokeWidth="2" />
          <text x="508" y="60" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="800">
            ONBOARD AUTONAV (PRAGYAN & MARS ROVERS)
          </text>
          {/* Rover box */}
          <rect x="314" y="106" width="90" height="44" rx="8" fill="#e2e8f0" />
          <circle cx="330" cy="158" r="10" fill="#475569" />
          <circle cx="359" cy="158" r="10" fill="#475569" />
          <circle cx="388" cy="158" r="10" fill="#475569" />
          <text x="359" y="133" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800">ROVER AI</text>
          {/* Hazard crater */}
          <ellipse cx="534" cy="144" rx="48" ry="20" fill="#7f1d1d" stroke="#f87171" strokeWidth="2" />
          <text x="534" y="148" textAnchor="middle" fill="#fecaca" fontSize="11" fontWeight="800">CRATER HAZARD</text>
          {/* Safe curved path */}
          <path d="M404 128 Q500 66 644 122" fill="none" stroke={s2 ? '#34d399' : '#38bdf8'} strokeWidth="3.5" />
          <polygon points="642,115 654,124 638,127" fill={s2 ? '#34d399' : '#38bdf8'} />
          <text x="534" y="88" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="800">AutoNav Safe Detour</text>
          <circle cx="678" cy="126" r="18" fill="#065f46" stroke="#34d399" strokeWidth="2" />
          <text x="678" y="130" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GOAL</text>
        </svg>
      );

    case 'ai-les-18':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#f8fafc" />
          <rect x="24" y="24" width="440" height="202" rx="14" fill={boxFill(s0 || s1)} stroke={boxStroke(s0 || s1)} strokeWidth={boxWidth(s0 || s1)} />
          <text x="244" y="48" textAnchor="middle" fill="#312e81" fontSize="12" fontWeight="800">1–2. QR WAREHOUSE SWARM ROUTING GRID</text>
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3, 4, 5].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={62 + c * 58}
                y={64 + r * 36}
                width="52"
                height="30"
                rx="4"
                fill="#ffffff"
                stroke="#cbd5e1"
              />
            ))
          )}
          <path d="M88 79 L204 79 L204 151 L378 151" fill="none" stroke="#4f46e5" strokeWidth="3.5" />
          <circle cx="88" cy="79" r="9" fill="#4f46e5" />
          <path d="M88 187 L320 187 L320 115 L378 115" fill="none" stroke="#059669" strokeWidth="3.5" />
          <circle cx="88" cy="187" r="9" fill="#059669" />
          <text x="244" y="216" textAnchor="middle" fill="#475569" fontSize="11">R1 (Indigo) & R2 (Green) reserve separate tiles</text>

          <rect x="488" y="24" width="248" height="202" rx="14" fill={boxFill(s2)} stroke={boxStroke(s2)} strokeWidth={boxWidth(s2)} />
          <text x="612" y="48" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="800">3. 6-AXIS FACTORY ARM</text>
          <rect x="576" y="168" width="72" height="20" rx="4" fill="#334155" />
          <line x1="612" y1="168" x2="578" y2="112" stroke="#0284c7" strokeWidth="10" strokeLinecap="round" />
          <line x1="578" y1="112" x2="646" y2="88" stroke="#059669" strokeWidth="8" strokeLinecap="round" />
          <circle cx="578" cy="112" r="7" fill="#fbbf24" />
          <circle cx="646" cy="88" r="6" fill="#ef4444" />
          <text x="612" y="212" textAnchor="middle" fill="#475569" fontSize="11">Sub-mm precision + Cobot safety</text>
        </svg>
      );

    case 'ai-les-19':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#f8fafc" />
          <rect x="24" y="26" width="338" height="198" rx="14" fill={s0 || s1 ? '#fff1f2' : '#ffffff'} stroke={s0 || s1 ? '#e11d48' : '#cbd5e1'} strokeWidth={s0 || s1 ? 2.5 : 1.5} />
          <text x="193" y="54" textAnchor="middle" fill="#9f1239" fontSize="13" fontWeight="800">SKEWED DATA → UNFAIR ERRORS</text>
          <rect x="56" y="84" width="240" height="28" rx="6" fill="#2563eb" />
          <text x="176" y="102" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Group A Examples: 90%</text>
          <rect x="56" y="126" width="36" height="28" rx="6" fill="#f43f5e" />
          <text x="176" y="144" textAnchor="middle" fill="#9f1239" fontSize="12" fontWeight="700">Group B Examples: 10%</text>
          <text x="193" y="194" textAnchor="middle" fill="#881337" fontSize="11">Average hides 40% error spike on Group B</text>

          <path d="M370 125 L398 125" stroke="#059669" strokeWidth="3" />
          <rect x="404" y="26" width="332" height="198" rx="14" fill={s2 ? '#ecfdf5' : '#ffffff'} stroke={s2 ? '#059669' : '#cbd5e1'} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="570" y="54" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="800">BALANCED AUDIT → FAIR AI</text>
          <rect x="438" y="84" width="160" height="28" rx="6" fill="#10b981" />
          <text x="518" y="102" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Group A: 50% (97% Acc.)</text>
          <rect x="438" y="126" width="160" height="28" rx="6" fill="#0d9488" />
          <text x="518" y="144" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Group B: 50% (96% Acc.)</text>
          <text x="570" y="194" textAnchor="middle" fill="#065f46" fontSize="11">Subgroup check ensures equal opportunity</text>
        </svg>
      );

    case 'ai-les-20':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <rect x="26" y="30" width="224" height="190" rx="14" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="138" y="58" textAnchor="middle" fill="#fb7185" fontSize="12" fontWeight="800">1. KEEP PII PRIVATE</text>
          <rect x="48" y="80" width="180" height="84" rx="10" fill="#4c0519" stroke="#f43f5e" strokeWidth="1.5" />
          <text x="138" y="106" textAnchor="middle" fill="#fecdd3" fontSize="12" fontWeight="700">Do NOT Paste Publicly:</text>
          <text x="138" y="128" textAnchor="middle" fill="#ffffff" fontSize="11">Passwords · Address · IDs</text>
          <text x="138" y="148" textAnchor="middle" fill="#ffffff" fontSize="11">Phone · Family Photos</text>
          <text x="138" y="194" textAnchor="middle" fill="#a7f3d0" fontSize="11">Use [Student] placeholders!</text>

          <rect x="274" y="30" width="224" height="190" rx="14" fill={darkFill(s1)} stroke={darkStroke(s1)} strokeWidth={s1 ? 2.5 : 1.5} />
          <text x="386" y="58" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="800">2. FEDERATED DEVICE</text>
          <rect x="330" y="76" width="112" height="94" rx="12" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
          <text x="386" y="114" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">Raw Photos Stay</text>
          <text x="386" y="134" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontWeight="800">LOCKED ON PHONE</text>
          <text x="386" y="194" textAnchor="middle" fill="#cbd5e1" fontSize="11">AI trains locally inside device</text>

          <rect x="522" y="30" width="212" height="190" rx="14" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="628" y="58" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="800">3. SHARED MATH ONLY</text>
          <circle cx="628" cy="124" r="38" fill="#1e3a8a" stroke="#38bdf8" strokeWidth="2.5" />
          <text x="628" y="120" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">Encrypted</text>
          <text x="628" y="138" textAnchor="middle" fill="#bfdbfe" fontSize="12">Weights +0.02</text>
          <text x="628" y="194" textAnchor="middle" fill="#cbd5e1" fontSize="11">Smart AI + Full Privacy</text>
        </svg>
      );

    case 'ai-les-21':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          <rect x="24" y="28" width="224" height="194" rx="14" fill={darkFill(s0)} stroke={darkStroke(s0)} strokeWidth={s0 ? 2.5 : 1.5} />
          <text x="136" y="56" textAnchor="middle" fill="#fb7185" fontSize="12" fontWeight="800">1. SPOT DEEPFAKE CLUES</text>
          <text x="136" y="96" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">Odd blinking or stare</text>
          <text x="136" y="126" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">Off-sync lip movement</text>
          <text x="136" y="156" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700">Extra distorted fingers</text>
          <text x="136" y="186" textAnchor="middle" fill="#fecdd3" fontSize="11">Blurry hair / glasses edges</text>

          <rect x="268" y="28" width="224" height="194" rx="14" fill={darkFill(s1)} stroke={darkStroke(s1)} strokeWidth={s1 ? 2.5 : 1.5} />
          <text x="380" y="56" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="800">2. PAUSE EMOTION TRAPS</text>
          <circle cx="380" cy="118" r="36" fill="#78350f" stroke="#fbbf24" strokeWidth="2.5" />
          <text x="380" y="123" textAnchor="middle" fill="#fef08a" fontSize="14" fontWeight="800">STOP 10s</text>
          <text x="380" y="186" textAnchor="middle" fill="#fde68a" fontSize="11">Don’t forward viral panic clips</text>

          <rect x="512" y="28" width="224" height="194" rx="14" fill={darkFill(s2)} stroke={darkStroke(s2)} strokeWidth={s2 ? 2.5 : 1.5} />
          <text x="624" y="56" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="800">3. CROSS-VERIFY FACTS</text>
          <rect x="542" y="84" width="164" height="72" rx="10" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
          <text x="624" y="114" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">Official Sources</text>
          <text x="624" y="136" textAnchor="middle" fill="#a7f3d0" fontSize="11">Textbooks · Reputed News</text>
          <text x="624" y="186" textAnchor="middle" fill="#cbd5e1" fontSize="11">Call saved family # to confirm</text>
        </svg>
      );

    case 'ai-les-22':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#f8fafc" />
          <circle cx="380" cy="125" r="46" fill="#312e81" />
          <text x="380" y="121" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">REAL-WORLD</text>
          <text x="380" y="138" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="800">AI IMPACT</text>

          <rect x="34" y="26" width="214" height="78" rx="12" fill={boxFill(s0)} stroke={boxStroke(s0)} strokeWidth={boxWidth(s0)} />
          <text x="141" y="56" textAnchor="middle" fill="#1e40af" fontSize="13" fontWeight="800">DATA SCIENTIST</text>
          <text x="141" y="78" textAnchor="middle" fill="#475569" fontSize="11">Cleans data & spots trends</text>
          <line x1="248" y1="78" x2="336" y2="112" stroke="#4f46e5" strokeWidth="2" />

          <rect x="512" y="26" width="214" height="78" rx="12" fill={boxFill(s1)} stroke={boxStroke(s1)} strokeWidth={boxWidth(s1)} />
          <text x="619" y="56" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="800">ML ENGINEER</text>
          <text x="619" y="78" textAnchor="middle" fill="#475569" fontSize="11">Trains & deploys neural models</text>
          <line x1="512" y1="78" x2="424" y2="112" stroke="#059669" strokeWidth="2" />

          <rect x="34" y="146" width="214" height="78" rx="12" fill={boxFill(s2)} stroke={boxStroke(s2)} strokeWidth={boxWidth(s2)} />
          <text x="141" y="176" textAnchor="middle" fill="#9f1239" fontSize="13" fontWeight="800">AI ETHICIST</text>
          <text x="141" y="198" textAnchor="middle" fill="#475569" fontSize="11">Protects fairness & privacy</text>
          <line x1="248" y1="176" x2="336" y2="138" stroke="#e11d48" strokeWidth="2" />

          <rect x="512" y="146" width="214" height="78" rx="12" fill={boxFill(s2)} stroke={boxStroke(s2)} strokeWidth={boxWidth(s2)} />
          <text x="619" y="176" textAnchor="middle" fill="#92400e" fontSize="13" fontWeight="800">DOMAIN EXPERTS</text>
          <text x="619" y="198" textAnchor="middle" fill="#475569" fontSize="11">Teachers, Doctors & Farmers</text>
          <line x1="512" y1="176" x2="424" y2="138" stroke="#d97706" strokeWidth="2" />
        </svg>
      );

    case 'ai-les-23':
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          {[
            { x: 28, title: '1. MATHEMATICS', sub1: 'Probability (92%)', sub2: 'Graphs (x, y) & Matrices', hi: s0, color: '#38bdf8' },
            { x: 268, title: '2. SCIENCE', sub1: 'Hypothesis & Testing', sub2: 'Debugging Calmly', hi: s1, color: '#34d399' },
            { x: 508, title: '3. LANGUAGES', sub1: 'English · मराठी · हिन्दी', sub2: 'Prompts & Clear Docs', hi: s2, color: '#fbbf24' },
          ].map((col, idx) => (
            <g key={idx}>
              <rect x={col.x} y="28" width="224" height="136" rx="14" fill={darkFill(col.hi)} stroke={col.hi ? col.color : '#475569'} strokeWidth={col.hi ? 2.5 : 1.5} />
              <text x={col.x + 112} y="62" textAnchor="middle" fill={col.color} fontSize="13" fontWeight="800">{col.title}</text>
              <text x={col.x + 112} y="98" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">{col.sub1}</text>
              <text x={col.x + 112} y="124" textAnchor="middle" fill="#cbd5e1" fontSize="12">{col.sub2}</text>
            </g>
          ))}
          <rect x="110" y="186" width="540" height="40" rx="10" fill="#312e81" stroke="#818cf8" strokeWidth="2" />
          <text x="380" y="211" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">
            School Mastery Bridges Straight Into AI & Technology Leadership
          </text>
        </svg>
      );

    case 'ai-les-24':
    default:
      return (
        <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label={title}>
          <title>{title}</title>
          <desc>{desc}</desc>
          <rect x="0" y="0" width="760" height="250" rx="16" fill="#0f172a" />
          {[
            { x: 24, n: '1. IDEA', l1: 'Pick Real', l2: 'School Goal', hi: s0, color: '#38bdf8' },
            { x: 204, n: '2. SAMPLES', l1: 'Varied Webcam', l2: 'or Mic Data', hi: s1, color: '#fbbf24' },
            { x: 384, n: '3. TRAIN', l1: 'Teachable Mach.', l2: 'Scratch / Python', hi: s2, color: '#a78bfa' },
            { x: 564, n: '4. TEST & GROW', l1: 'Test Unseen &', l2: 'Lifelong Learn', hi: s2, color: '#34d399' },
          ].map((st, idx) => (
            <g key={idx}>
              <rect x={st.x} y="46" width="166" height="148" rx="14" fill={darkFill(st.hi)} stroke={st.hi ? st.color : '#475569'} strokeWidth={st.hi ? 2.5 : 1.5} />
              <text x={st.x + 83} y="78" textAnchor="middle" fill={st.color} fontSize="13" fontWeight="800">{st.n}</text>
              <text x={st.x + 83} y="118" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">{st.l1}</text>
              <text x={st.x + 83} y="142" textAnchor="middle" fill="#cbd5e1" fontSize="12">{st.l2}</text>
              {idx < 3 && (
                <path d={`M${st.x + 168} 120 L${st.x + 180} 120`} stroke="#94a3b8" strokeWidth="2.5" />
              )}
            </g>
          ))}
          <text x="380" y="226" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">
            Student Creator Capstone: Build Small · Test Responsibly · Stay Curious!
          </text>
        </svg>
      );
  }
};

export const AiAcademyLessonVisual: React.FC<AiAcademyLessonVisualProps> = ({
  lesson,
  selectedLanguage,
}) => {
  const [activeVisualStep, setActiveVisualStep] = useState<number>(0);
  const [imageFailed, setImageFailed] = useState<boolean>(false);

  const labels = getAcademyUiLabels(selectedLanguage);
  const content = lesson.localized[selectedLanguage];
  const hdArtwork = getLessonHdArtwork(lesson.lessonId);

  useEffect(() => {
    setActiveVisualStep(0);
    setImageFailed(false);
  }, [lesson.lessonId]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      {/* Section Heading Bar */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-purple-700 shrink-0" />
          <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-900">
            {labels.visualHeading}
          </h4>
        </div>
        <span className="text-[11px] font-bold text-slate-600">{lesson.classBand}</span>
      </div>

      <div className="p-4 sm:p-5 space-y-5">
        {/* Optional Topic-Exact HD Illustrated Artwork */}
        {hdArtwork && (
          <figure className="rounded-2xl border border-slate-200 bg-slate-950 overflow-hidden">
            {!imageFailed ? (
              <div className="relative bg-slate-900">
                <img
                  src={hdArtwork.src}
                  alt={hdArtwork.alt[selectedLanguage]}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() => setImageFailed(true)}
                  className="w-full h-48 sm:h-64 md:h-72 object-cover"
                />
                <div className="px-3.5 py-2 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-200">
                  <span className="font-bold inline-flex items-center gap-1.5 text-amber-300">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    {hdArtwork.badge[selectedLanguage]}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-col sm:flex-row items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-7 h-7 text-amber-300" />
                </div>
                <div className="space-y-1 text-center sm:text-left">
                  <div className="text-xs font-extrabold text-amber-300">{hdArtwork.badge[selectedLanguage]}</div>
                  <p className="text-xs sm:text-sm text-slate-200">{hdArtwork.alt[selectedLanguage]}</p>
                </div>
              </div>
            )}
          </figure>
        )}

        {/* Topic-Specific Interactive Labelled Concept Diagram */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h5 className="text-xs sm:text-sm font-extrabold text-slate-900">{lesson.diagramTitle}</h5>
            <div className="flex items-center gap-1.5">
              {lesson.visualSteps.map((_, idx) => (
                <StageBadge
                  key={idx}
                  stepIdx={idx}
                  activeStep={activeVisualStep}
                  label={`${idx + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950/5 p-1 sm:p-2">
            {renderLessonConceptSvg(
              lesson.lessonId,
              activeVisualStep,
              lesson.diagramTitle,
              content.visualAccessibilityDescription
            )}
          </div>

          {/* Interactive 3-Stage Step Selector */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              {labels.visualStagesLabel}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {lesson.visualSteps.map((step, idx) => {
                const isActive = idx === activeVisualStep;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveVisualStep(idx)}
                    aria-pressed={isActive}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-50 border-indigo-500 text-slate-950 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className={`text-xs font-extrabold ${isActive ? 'text-indigo-800' : 'text-slate-900'}`}>
                      {step.label}
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600 mt-1">{step.detail}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Caption & Accessibility Description */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs text-slate-700">
          <p className="font-bold text-slate-900">{content.visualCaption}</p>
          <p className="flex items-start gap-1.5 text-[11px] text-slate-600 leading-relaxed">
            <Info className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-800">{labels.visualAccessibilityLabel}:</strong>{' '}
              {content.visualAccessibilityDescription}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};
