import React from 'react';
import type { DiagramHotspot } from '../../types/dailyActivity';

interface SceneProps {
  sceneKey: string;
  hotspots?: DiagramHotspot[];
  assignments?: Record<string, string>;
  activeHotspotId?: string | null;
  onSelectHotspot?: (hotspotId: string) => void;
  showAnswers?: boolean;
}

export const ActivityDiagramSvgScene: React.FC<SceneProps> = ({
  sceneKey,
  hotspots = [],
  assignments = {},
  activeHotspotId,
  onSelectHotspot,
  showAnswers = false,
}) => {
  return (
    <div className="relative rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden p-2">
      <svg
        viewBox="0 0 300 200"
        className="w-full max-w-md mx-auto h-auto select-none"
        role="img"
        aria-label={`Interactive diagram: ${sceneKey}`}
      >
        <defs>
          <linearGradient id="dazSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="100%" stopColor="#f8fafc" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="300" height="200" rx="12" fill="url(#dazSky)" />

        {sceneKey === 'plant_parts' && (
          <g>
            {/* Soil */}
            <rect x="0" y="142" width="300" height="58" fill="#d6b892" />
            <line x1="0" y1="142" x2="300" y2="142" stroke="#92400e" strokeWidth="2" />
            {/* Roots */}
            <path d="M150 142 C145 162, 125 175, 110 185 M150 142 C152 165, 170 178, 190 186 M150 142 L150 188" stroke="#78350f" strokeWidth="3" fill="none" />
            {/* Stem */}
            <path d="M150 142 L150 52" stroke="#15803d" strokeWidth="7" strokeLinecap="round" />
            {/* Leaves */}
            <path d="M148 104 C118 82, 85 88, 78 104 C98 118, 126 116, 148 104 Z" fill="#22c55e" stroke="#166534" strokeWidth="1.5" />
            <path d="M152 94 C180 72, 214 78, 222 94 C202 108, 174 106, 152 94 Z" fill="#22c55e" stroke="#166534" strokeWidth="1.5" />
            {/* Flower */}
            <circle cx="150" cy="34" r="14" fill="#fb7185" />
            <circle cx="136" cy="40" r="10" fill="#f43f5e" />
            <circle cx="164" cy="40" r="10" fill="#f43f5e" />
            <circle cx="142" cy="24" r="10" fill="#f43f5e" />
            <circle cx="158" cy="24" r="10" fill="#f43f5e" />
            <circle cx="150" cy="34" r="8" fill="#facc15" />
          </g>
        )}

        {sceneKey === 'water_cycle' && (
          <g>
            {/* Sun */}
            <circle cx="42" cy="34" r="18" fill="#facc15" />
            {/* Clouds */}
            <g fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5">
              <ellipse cx="150" cy="38" rx="46" ry="18" />
              <ellipse cx="128" cy="42" rx="22" ry="14" />
              <ellipse cx="174" cy="42" rx="24" ry="14" />
            </g>
            {/* Sea / Collection */}
            <rect x="0" y="148" width="300" height="52" fill="#38bdf8" />
            {/* Hills */}
            <polygon points="185,148 245,86 300,148" fill="#86efac" stroke="#16a34a" strokeWidth="1.5" />
            {/* Evaporation arrows */}
            <path d="M72 140 L72 95 M66 102 L72 94 L78 102" stroke="#f97316" strokeWidth="2.5" fill="none" />
            <path d="M92 140 L92 100 M86 107 L92 99 L98 107" stroke="#f97316" strokeWidth="2.5" fill="none" />
            {/* Rain lines */}
            <path d="M210 66 L205 90 M226 66 L221 90 M242 66 L237 90" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="4 3" />
          </g>
        )}

        {sceneKey === 'electric_circuit' && (
          <g>
            {/* Loop Wire */}
            <rect x="56" y="40" width="188" height="122" rx="14" fill="none" stroke="#b45309" strokeWidth="4" />
            {/* Battery Cell on left */}
            <rect x="42" y="78" width="28" height="44" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
            <text x="56" y="96" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="bold">+</text>
            <text x="56" y="114" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">-</text>
            {/* Switch on top */}
            <rect x="122" y="28" width="56" height="24" rx="6" fill="#ffffff" stroke="#334155" strokeWidth="2" />
            <line x1="134" y1="40" x2="166" y2="33" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="134" cy="40" r="3.5" fill="#0f172a" />
            <circle cx="166" cy="40" r="3.5" fill="#0f172a" />
            {/* Bulb on right */}
            <circle cx="244" cy="100" r="18" fill="#fef08a" stroke="#eab308" strokeWidth="2.5" />
            <path d="M238 100 Q244 88 250 100" stroke="#d97706" strokeWidth="2" fill="none" />
          </g>
        )}

        {sceneKey === 'solar_system' && (
          <g>
            <rect x="0" y="0" width="300" height="200" rx="12" fill="#0f172a" />
            <circle cx="38" cy="100" r="24" fill="#f59e0b" />
            <circle cx="38" cy="100" r="30" fill="none" stroke="#fbbf24" strokeOpacity="0.35" strokeWidth="3" />
            <circle cx="84" cy="100" r="5" fill="#94a3b8" />
            <circle cx="118" cy="100" r="9" fill="#2563eb" />
            <circle cx="118" cy="100" r="4" fill="#22c55e" />
            <circle cx="168" cy="100" r="7.5" fill="#ef4444" />
            <ellipse cx="235" cy="100" rx="22" ry="6" fill="none" stroke="#fde68a" strokeWidth="2.5" transform="rotate(-14 235 100)" />
            <circle cx="235" cy="100" r="12" fill="#eab308" />
          </g>
        )}

        {sceneKey === 'human_heart' && (
          <g>
            {/* Lungs outline */}
            <ellipse cx="95" cy="100" rx="45" ry="62" fill="#fecdd3" stroke="#fb7185" strokeWidth="2" />
            <ellipse cx="205" cy="100" rx="45" ry="62" fill="#fecdd3" stroke="#fb7185" strokeWidth="2" />
            {/* Central Heart */}
            <path d="M150 142 C118 120 116 78 138 72 C148 70 152 80 150 86 C152 80 158 70 168 72 C188 78 184 120 150 142 Z" fill="#e11d48" stroke="#9f1239" strokeWidth="2" />
            {/* Vessels */}
            <path d="M138 76 L112 92" stroke="#2563eb" strokeWidth="4" />
            <path d="M162 76 L186 92" stroke="#dc2626" strokeWidth="4" />
            <text x="150" y="176" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="bold">
              Lungs ↔ Heart Oxygen Exchange
            </text>
          </g>
        )}

        {sceneKey === 'india_map' && (
          <g>
            {/* Stylized India Silhouette */}
            <polygon
              points="146,24 168,36 164,58 192,70 226,80 218,100 198,102 184,128 164,162 150,184 136,162 114,132 96,108 82,92 106,74 124,52"
              fill="#dcfce7"
              stroke="#15803d"
              strokeWidth="2.5"
            />
            <text x="64" y="156" fill="#0369a1" fontSize="10" fontWeight="bold">Arabian Sea</text>
            <text x="196" y="156" fill="#0369a1" fontSize="10" fontWeight="bold">Bay of Bengal</text>
          </g>
        )}

        {sceneKey === 'maharashtra_map' && (
          <g>
            {/* Stylized Maharashtra Silhouette */}
            <polygon
              points="66,94 92,66 154,68 214,58 256,74 244,110 214,112 188,136 138,144 98,158 76,144 68,116"
              fill="#fef3c7"
              stroke="#b45309"
              strokeWidth="2.5"
            />
            <text x="16" y="130" fill="#0369a1" fontSize="9.5" fontWeight="bold">Konkan</text>
            <text x="218" y="50" fill="#92400e" fontSize="9.5" fontWeight="bold">Vidarbha</text>
          </g>
        )}

        {sceneKey === 'world_continents' && (
          <g>
            <rect x="0" y="0" width="300" height="200" rx="12" fill="#bae6fd" />
            <polygon points="44,50 100,48 94,92 64,98" fill="#86efac" stroke="#166534" strokeWidth="1.5" />
            <polygon points="84,108 112,114 102,162 84,150" fill="#86efac" stroke="#166534" strokeWidth="1.5" />
            <polygon points="134,82 178,86 172,146 144,140" fill="#fde68a" stroke="#92400e" strokeWidth="1.5" />
            <polygon points="172,46 254,48 244,104 186,98" fill="#86efac" stroke="#166534" strokeWidth="1.5" />
            <polygon points="220,128 264,128 260,162 224,158" fill="#fed7aa" stroke="#9a3412" strokeWidth="1.5" />
          </g>
        )}

        {/* Render Interactive Hotspot Pins */}
        {hotspots.map((hp, index) => {
          const assigned = assignments[hp.id];
          const isSelected = activeHotspotId === hp.id;
          const isCorrect = showAnswers && assigned === hp.correctLabel;
          const isWrong = showAnswers && assigned && assigned !== hp.correctLabel;
          const pinFill = isCorrect
            ? '#16a34a'
            : isWrong
              ? '#e11d48'
              : isSelected
                ? '#4f46e5'
                : assigned
                  ? '#0284c7'
                  : '#0f172a';
          const displayLabel = showAnswers ? hp.correctLabel : assigned;

          return (
            <g
              key={hp.id}
              onClick={() => onSelectHotspot?.(hp.id)}
              className="cursor-pointer"
            >
              <circle
                cx={hp.x}
                cy={hp.y}
                r={isSelected ? 14 : 11}
                fill={pinFill}
                stroke="#ffffff"
                strokeWidth="2.5"
              />
              <text
                x={hp.x}
                y={hp.y + 4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="11"
                fontWeight="bold"
              >
                {index + 1}
              </text>
              {displayLabel && (
                <g>
                  <rect
                    x={Math.max(4, Math.min(188, hp.x - 48))}
                    y={hp.y > 158 ? hp.y - 30 : hp.y + 14}
                    width="106"
                    height="17"
                    rx="6"
                    fill="#ffffff"
                    stroke={pinFill}
                    strokeWidth="1.2"
                  />
                  <text
                    x={Math.max(57, Math.min(241, hp.x + 5))}
                    y={(hp.y > 158 ? hp.y - 30 : hp.y + 14) + 12}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="9"
                    fontWeight="bold"
                  >
                    {displayLabel.length > 18 ? `${displayLabel.slice(0, 17)}…` : displayLabel}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const GeometrySvgVisual: React.FC<{ svgKey?: string }> = ({ svgKey }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-center">
      <svg viewBox="0 0 240 140" className="w-60 h-36" role="img" aria-label="Geometry diagram">
        {svgKey === 'triangle' && (
          <g>
            <polygon points="120,20 45,118 195,118" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="3" />
            <text x="120" y="106" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e3a8a">Triangle</text>
          </g>
        )}
        {svgKey === 'rectangle' && (
          <g>
            <rect x="40" y="34" width="160" height="74" fill="#d1fae5" stroke="#047857" strokeWidth="3" />
            <text x="120" y="25" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#065f46">Length = 8 cm</text>
            <text x="208" y="75" fontSize="10" fontWeight="bold" fill="#065f46">5 cm</text>
          </g>
        )}
        {svgKey === 'right_angle' && (
          <g>
            <line x1="56" y1="26" x2="56" y2="112" stroke="#1d4ed8" strokeWidth="3.5" />
            <line x1="56" y1="112" x2="184" y2="112" stroke="#1d4ed8" strokeWidth="3.5" />
            <line x1="56" y1="26" x2="184" y2="112" stroke="#64748b" strokeWidth="2" strokeDasharray="4 4" />
            <rect x="56" y="96" width="16" height="16" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
            <text x="86" y="96" fontSize="11" fontWeight="bold" fill="#0f172a">90°</text>
          </g>
        )}
        {svgKey === 'circle_radius' && (
          <g>
            <circle cx="120" cy="70" r="48" fill="#ede9fe" stroke="#6d28d9" strokeWidth="3" />
            <line x1="72" y1="70" x2="168" y2="70" stroke="#dc2626" strokeWidth="2.5" />
            <circle cx="120" cy="70" r="3.5" fill="#0f172a" />
            <text x="120" y="60" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#991b1b">Diameter = 28 cm</text>
          </g>
        )}
      </svg>
    </div>
  );
};

export const AnalogClockSvg: React.FC<{ hour: number; minute: number }> = ({ hour, minute }) => {
  const minuteAngle = minute * 6;
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  return (
    <svg viewBox="0 0 180 180" className="w-44 h-44 mx-auto select-none" role="img" aria-label={`Analog clock showing ${hour}:${String(minute).padStart(2, '0')}`}>
      <circle cx="90" cy="90" r="80" fill="#ffffff" stroke="#1e293b" strokeWidth="5" />
      {Array.from({ length: 12 }).map((_, idx) => {
        const num = idx + 1;
        const rad = ((num * 30 - 90) * Math.PI) / 180;
        const x = 90 + Math.cos(rad) * 62;
        const y = 90 + Math.sin(rad) * 62 + 4;
        return (
          <text key={num} x={x} y={y} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#334155">
            {num}
          </text>
        );
      })}
      {/* Hour Hand */}
      <line
        x1="90"
        y1="90"
        x2="90"
        y2="48"
        stroke="#0f172a"
        strokeWidth="5"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 90 90)`}
      />
      {/* Minute Hand */}
      <line
        x1="90"
        y1="90"
        x2="90"
        y2="30"
        stroke="#2563eb"
        strokeWidth="3.5"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} 90 90)`}
      />
      <circle cx="90" cy="90" r="5" fill="#dc2626" />
    </svg>
  );
};
