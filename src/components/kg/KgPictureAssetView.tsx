import React from 'react';
import type { KgPictureAsset } from '../../data/kg/kgPictureLibrary';

export interface KgPictureAssetViewProps {
  asset?: KgPictureAsset | null;
  customImageUrl?: string;
  count?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showCaption?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<KgPictureAssetViewProps['size']>, string> = {
  xs: 'w-14 h-14 p-1.5 rounded-xl',
  sm: 'w-20 h-20 p-2 rounded-2xl',
  md: 'w-28 h-28 sm:w-32 sm:h-32 p-3 rounded-3xl',
  lg: 'w-36 h-36 sm:w-44 sm:h-44 p-4 rounded-[2rem]',
  xl: 'w-44 h-44 sm:w-52 sm:h-52 p-5 rounded-[2rem]',
};

function renderCrispVectorIllustration(svgKey: string, accentColor = '#EF4444', colorHex?: string): React.ReactNode {
  switch (svgKey) {
    case 'apple':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 24 C48 16 55 12 60 12" fill="none" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M51 20 C62 12 72 17 69 26 C62 28 54 25 51 20 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <path
            d="M48 27 C34 23 18 32 18 51 C18 70 31 84 42 84 C46 84 48 82 48 82 C48 82 50 84 54 84 C65 84 78 70 78 51 C78 32 62 23 48 27 Z"
            fill="#EF4444"
            stroke="#991B1B"
            strokeWidth="2.5"
          />
          <ellipse cx="33" cy="43" rx="6" ry="12" transform="rotate(-18 33 43)" fill="#FCA5A5" opacity="0.7" />
        </svg>
      );

    case 'ball':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="48" r="34" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.5" />
          <path d="M48 14 C62 28 62 68 48 82 C34 68 34 28 48 14 Z" fill="#FACC15" stroke="#1E3A8A" strokeWidth="2" />
          <path d="M16 40 Q48 54 80 40" fill="none" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" />
          <circle cx="34" cy="30" r="6" fill="#FFFFFF" opacity="0.55" />
        </svg>
      );

    case 'cat':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="22,42 26,16 42,32" fill="#FB923C" stroke="#9A3412" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="74,42 70,16 54,32" fill="#FB923C" stroke="#9A3412" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="48" cy="54" rx="28" ry="25" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.5" />
          <circle cx="38" cy="50" r="4" fill="#0F172A" />
          <circle cx="58" cy="50" r="4" fill="#0F172A" />
          <polygon points="44,57 52,57 48,62" fill="#F43F5E" />
          <path d="M40 65 Q48 71 56 65" fill="none" stroke="#7C2D12" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M14 54 H28 M14 60 H28 M68 54 H82 M68 60 H82" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'dog':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="22" cy="52" rx="10" ry="20" transform="rotate(14 22 52)" fill="#78350F" />
          <ellipse cx="74" cy="52" rx="10" ry="20" transform="rotate(-14 74 52)" fill="#78350F" />
          <circle cx="48" cy="50" r="26" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <ellipse cx="48" cy="59" rx="14" ry="11" fill="#FEF3C7" />
          <circle cx="38" cy="44" r="4" fill="#0F172A" />
          <circle cx="58" cy="44" r="4" fill="#0F172A" />
          <ellipse cx="48" cy="55" rx="5.5" ry="4" fill="#0F172A" />
          <path d="M42 64 Q48 69 54 64" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'elephant':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="22" cy="46" rx="14" ry="20" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" />
          <ellipse cx="74" cy="46" rx="14" ry="20" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" />
          <circle cx="48" cy="46" r="24" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" />
          <path d="M48 52 C48 68 58 78 68 70" fill="none" stroke="#94A3B8" strokeWidth="11" strokeLinecap="round" />
          <circle cx="38" cy="42" r="3.5" fill="#0F172A" />
          <circle cx="58" cy="42" r="3.5" fill="#0F172A" />
        </svg>
      );

    case 'fish':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="68,48 86,32 86,64" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="44" cy="48" rx="28" ry="18" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2.5" />
          <path d="M38 30 C46 18 54 22 50 30" fill="#FACC15" stroke="#0C4A6E" strokeWidth="2" />
          <circle cx="28" cy="44" r="4.5" fill="#FFFFFF" />
          <circle cx="27" cy="44" r="2.2" fill="#0F172A" />
          <path d="M40 34 Q46 48 40 62" fill="none" stroke="#FACC15" strokeWidth="3.5" />
        </svg>
      );

    case 'grapes':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 14 V26" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
          <path d="M48 20 C58 14 66 20 62 27 C55 28 50 25 48 20 Z" fill="#22C55E" />
          {[
            [36, 36], [48, 36], [60, 36],
            [30, 48], [42, 48], [54, 48], [66, 48],
            [36, 60], [48, 60], [60, 60],
            [42, 72], [54, 72],
            [48, 82],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="8" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="2" />
          ))}
        </svg>
      );

    case 'hat':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M26 56 L32 24 H64 L70 56 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="27" y="48" width="42" height="8" fill="#EF4444" />
          <ellipse cx="48" cy="60" rx="36" ry="10" fill="#FDE047" stroke="#854D0E" strokeWidth="2.5" />
        </svg>
      );

    case 'ice_cream':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="32,48 64,48 48,86" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="38" cy="40" r="14" fill="#F472B6" stroke="#BE185D" strokeWidth="2" />
          <circle cx="58" cy="40" r="14" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
          <circle cx="48" cy="28" r="14" fill="#FB7185" stroke="#BE123C" strokeWidth="2" />
          <circle cx="48" cy="14" r="5" fill="#DC2626" />
        </svg>
      );

    case 'jug':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M62 34 C76 34 76 62 62 62" fill="none" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
          <path d="M28 24 H64 L60 76 C60 80 32 80 32 76 Z" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2.5" />
          <path d="M31 46 H61 L59 75 H33 Z" fill="#38BDF8" opacity="0.7" />
        </svg>
      );

    case 'kite':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="48,12 76,42 48,72 20,42" fill="#10B981" stroke="#065F46" strokeWidth="2.5" />
          <polygon points="48,12 76,42 48,42" fill="#FACC15" />
          <polygon points="48,42 20,42 48,72" fill="#F43F5E" />
          <line x1="48" y1="12" x2="48" y2="72" stroke="#064E3B" strokeWidth="2" />
          <line x1="20" y1="42" x2="76" y2="42" stroke="#064E3B" strokeWidth="2" />
          <path d="M48 72 Q56 80 46 88" fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'lion':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="48" r="32" fill="#D97706" stroke="#78350F" strokeWidth="2.5" strokeDasharray="8 4" />
          <circle cx="48" cy="48" r="22" fill="#FCD34D" stroke="#92400E" strokeWidth="2" />
          <circle cx="40" cy="44" r="3.5" fill="#0F172A" />
          <circle cx="56" cy="44" r="3.5" fill="#0F172A" />
          <polygon points="44,50 52,50 48,55" fill="#78350F" />
          <path d="M42 59 Q48 64 54 59" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'mango':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M52 18 C32 18 22 36 26 56 C30 74 44 82 58 76 C70 70 72 52 68 36 C65 24 60 18 52 18 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
          <path d="M52 18 C62 12 72 16 68 24 C61 25 56 22 52 18 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <ellipse cx="38" cy="42" rx="5" ry="12" transform="rotate(-15 38 42)" fill="#FEF08A" opacity="0.7" />
        </svg>
      );

    case 'nest':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="40" cy="44" rx="8" ry="11" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" />
          <ellipse cx="56" cy="44" rx="8" ry="11" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" />
          <path d="M18 48 C18 72 78 72 78 48 Z" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
          <path d="M24 54 H72 M28 61 H68" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'orange':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="52" r="28" fill="#F97316" stroke="#9A3412" strokeWidth="2.5" />
          <path d="M48 24 C56 14 68 18 64 26 C57 27 52 25 48 24 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <circle cx="36" cy="42" r="2" fill="#FED7AA" />
          <circle cx="42" cy="36" r="2" fill="#FED7AA" />
        </svg>
      );

    case 'parrot':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="46" cy="52" rx="18" ry="26" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
          <circle cx="44" cy="30" r="14" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
          <path d="M56 28 C66 28 66 40 56 38 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <circle cx="46" cy="27" r="3.5" fill="#0F172A" />
          <path d="M36 46 Q28 60 40 72" fill="#16A34A" stroke="#14532D" strokeWidth="2" />
        </svg>
      );

    case 'queen':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="16,66 20,28 36,48 48,22 60,48 76,28 80,66" fill="#FACC15" stroke="#854D0E" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="48" cy="52" r="5" fill="#EC4899" />
          <circle cx="30" cy="56" r="4" fill="#3B82F6" />
          <circle cx="66" cy="56" r="4" fill="#10B981" />
          <rect x="16" y="66" width="64" height="10" rx="4" fill="#EAB308" stroke="#854D0E" strokeWidth="2" />
        </svg>
      );

    case 'rose':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <line x1="48" y1="52" x2="48" y2="86" stroke="#15803D" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M48 68 C60 62 66 68 60 75 C54 75 50 72 48 68 Z" fill="#22C55E" />
          <circle cx="48" cy="36" r="20" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
          <path d="M38 34 Q48 24 58 34 Q48 46 38 34 Z" fill="#FB7185" />
        </svg>
      );

    case 'sun':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="48"
              y1="10"
              x2="48"
              y2="20"
              transform={`rotate(${deg} 48 48)`}
              stroke="#F59E0B"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          ))}
          <circle cx="48" cy="48" r="24" fill="#FACC15" stroke="#D97706" strokeWidth="2.5" />
          <circle cx="40" cy="44" r="3" fill="#0F172A" />
          <circle cx="56" cy="44" r="3" fill="#0F172A" />
          <path d="M40 54 Q48 61 56 54" fill="none" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'tiger':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="24" cy="30" r="9" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" />
          <circle cx="72" cy="30" r="9" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" />
          <circle cx="48" cy="50" r="26" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.5" />
          <path d="M48 25 V34 M36 28 L40 35 M60 28 L56 35" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="38" cy="48" r="3.5" fill="#0F172A" />
          <circle cx="58" cy="48" r="3.5" fill="#0F172A" />
          <polygon points="44,55 52,55 48,60" fill="#0F172A" />
        </svg>
      );

    case 'umbrella':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 20 V74 C48 82 36 82 36 74" fill="none" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M16 48 C16 26 80 26 80 48 Z" fill="#6366F1" stroke="#312E81" strokeWidth="2.5" />
          <path d="M32 48 C32 28 64 28 64 48 Z" fill="#FACC15" />
        </svg>
      );

    case 'van':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M16 32 H58 L76 48 V66 H16 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="24" y="38" width="16" height="12" rx="2" fill="#BAE6FD" />
          <polygon points="44,38 56,38 66,48 44,48" fill="#BAE6FD" />
          <circle cx="30" cy="68" r="8" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="64" cy="68" r="8" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
        </svg>
      );

    case 'watch':
    case 'clock':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="38" y="10" width="20" height="76" rx="5" fill="#0F766E" />
          <circle cx="48" cy="48" r="24" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
          <line x1="48" y1="48" x2="48" y2="33" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="48" y1="48" x2="60" y2="48" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="48" cy="48" r="3" fill="#0F172A" />
        </svg>
      );

    case 'xylophone':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="16" y="24" width="10" height="48" rx="4" fill="#EF4444" />
          <rect x="30" y="28" width="10" height="40" rx="4" fill="#F97316" />
          <rect x="44" y="32" width="10" height="32" rx="4" fill="#FACC15" />
          <rect x="58" y="36" width="10" height="24" rx="4" fill="#22C55E" />
          <rect x="72" y="40" width="10" height="16" rx="4" fill="#3B82F6" />
        </svg>
      );

    case 'yak':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M26 30 C16 18 28 12 34 28" fill="none" stroke="#FEF3C7" strokeWidth="5" strokeLinecap="round" />
          <path d="M70 30 C80 18 68 12 62 28" fill="none" stroke="#FEF3C7" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="48" cy="52" rx="26" ry="22" fill="#78350F" stroke="#451A03" strokeWidth="2.5" />
          <circle cx="40" cy="48" r="3.5" fill="#FFFFFF" />
          <circle cx="56" cy="48" r="3.5" fill="#FFFFFF" />
          <ellipse cx="48" cy="60" rx="10" ry="7" fill="#D97706" />
        </svg>
      );

    case 'zebra':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="48" cy="50" rx="24" ry="26" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M30 34 L44 40 M66 34 L52 40 M28 48 L42 50 M68 48 L54 50" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          <circle cx="40" cy="44" r="3" fill="#0F172A" />
          <circle cx="56" cy="44" r="3" fill="#0F172A" />
          <ellipse cx="48" cy="64" rx="12" ry="8" fill="#CBD5E1" />
        </svg>
      );

    case 'banana':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M24 68 C48 76 74 54 72 22 C66 44 46 58 22 58 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    case 'strawberry':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 26 C30 26 24 44 34 64 C42 78 54 78 62 64 C72 44 66 26 48 26 Z" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
          <polygon points="34,26 48,16 62,26 48,30" fill="#22C55E" />
          <circle cx="42" cy="44" r="2" fill="#FEF08A" />
          <circle cx="54" cy="44" r="2" fill="#FEF08A" />
          <circle cx="48" cy="56" r="2" fill="#FEF08A" />
        </svg>
      );

    case 'watermelon':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M16 42 C16 74 80 74 80 42 Z" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" />
          <path d="M22 42 C22 66 74 66 74 42 Z" fill="#EF4444" />
          <circle cx="38" cy="50" r="2.2" fill="#0F172A" />
          <circle cx="48" cy="54" r="2.2" fill="#0F172A" />
          <circle cx="58" cy="50" r="2.2" fill="#0F172A" />
        </svg>
      );

    case 'carrot':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 24 C42 12 36 16 42 26 M48 24 C54 12 60 16 54 26" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <polygon points="32,30 64,30 48,84" fill="#F97316" stroke="#9A3412" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    case 'tomato':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="54" r="26" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <polygon points="36,30 48,20 60,30 48,34" fill="#16A34A" />
          <ellipse cx="36" cy="46" rx="4" ry="8" transform="rotate(-20 36 46)" fill="#FCA5A5" opacity="0.65" />
        </svg>
      );

    case 'potato':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="48" cy="50" rx="28" ry="20" transform="rotate(-12 48 50)" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <circle cx="38" cy="44" r="2.5" fill="#78350F" />
          <circle cx="58" cy="54" r="2" fill="#78350F" />
        </svg>
      );

    case 'peas':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M18 58 Q48 24 78 58 Q48 76 18 58 Z" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" />
          <circle cx="34" cy="56" r="7" fill="#86EFAC" stroke="#15803D" strokeWidth="2" />
          <circle cx="48" cy="54" r="7" fill="#86EFAC" stroke="#15803D" strokeWidth="2" />
          <circle cx="62" cy="56" r="7" fill="#86EFAC" stroke="#15803D" strokeWidth="2" />
        </svg>
      );

    case 'cow':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="48" cy="50" rx="26" ry="24" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="32" cy="36" r="8" fill="#1E293B" />
          <ellipse cx="48" cy="62" rx="18" ry="12" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2" />
          <circle cx="38" cy="44" r="3.5" fill="#0F172A" />
          <circle cx="58" cy="44" r="3.5" fill="#0F172A" />
        </svg>
      );

    case 'rabbit':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="38" cy="24" rx="7" ry="18" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <ellipse cx="58" cy="24" rx="7" ry="18" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <circle cx="48" cy="58" r="24" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
          <circle cx="40" cy="54" r="3.5" fill="#0F172A" />
          <circle cx="56" cy="54" r="3.5" fill="#0F172A" />
          <polygon points="44,61 52,61 48,66" fill="#EC4899" />
        </svg>
      );

    case 'monkey':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="20" cy="48" r="9" fill="#92400E" />
          <circle cx="76" cy="48" r="9" fill="#92400E" />
          <circle cx="48" cy="48" r="24" fill="#78350F" />
          <ellipse cx="48" cy="54" rx="16" ry="13" fill="#FDE68A" />
          <circle cx="40" cy="44" r="3.5" fill="#0F172A" />
          <circle cx="56" cy="44" r="3.5" fill="#0F172A" />
          <path d="M40 58 Q48 64 56 58" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'duck':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="46" cy="60" rx="24" ry="18" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" />
          <circle cx="56" cy="36" r="14" fill="#FDE047" stroke="#A16207" strokeWidth="2.5" />
          <polygon points="68,34 84,38 68,42" fill="#F97316" stroke="#9A3412" strokeWidth="1.5" />
          <circle cx="60" cy="33" r="3" fill="#0F172A" />
        </svg>
      );

    case 'owl':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="48" cy="52" rx="24" ry="28" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
          <circle cx="38" cy="42" r="10" fill="#FFFFFF" />
          <circle cx="58" cy="42" r="10" fill="#FFFFFF" />
          <circle cx="38" cy="42" r="4" fill="#0F172A" />
          <circle cx="58" cy="42" r="4" fill="#0F172A" />
          <polygon points="44,50 52,50 48,57" fill="#F59E0B" />
        </svg>
      );

    case 'hen':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M42 20 C44 12 52 12 54 20" fill="#EF4444" />
          <ellipse cx="48" cy="56" rx="24" ry="20" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
          <circle cx="54" cy="34" r="13" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
          <polygon points="66,32 76,36 66,40" fill="#F59E0B" />
          <circle cx="58" cy="32" r="2.8" fill="#0F172A" />
        </svg>
      );

    case 'bug':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="54" r="24" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          <path d="M28 38 C36 24 60 24 68 38 Z" fill="#0F172A" />
          <line x1="48" y1="38" x2="48" y2="78" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="37" cy="50" r="4" fill="#0F172A" />
          <circle cx="59" cy="50" r="4" fill="#0F172A" />
          <circle cx="38" cy="64" r="3.5" fill="#0F172A" />
          <circle cx="58" cy="64" r="3.5" fill="#0F172A" />
        </svg>
      );

    case 'sunflower':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <line x1="48" y1="54" x2="48" y2="86" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((d) => (
            <ellipse key={d} cx="48" cy="20" rx="6" ry="12" transform={`rotate(${d} 48 42)`} fill="#FACC15" stroke="#CA8A04" strokeWidth="1.2" />
          ))}
          <circle cx="48" cy="42" r="15" fill="#78350F" stroke="#451A03" strokeWidth="2" />
        </svg>
      );

    case 'lotus':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="48" cy="70" rx="34" ry="9" fill="#22C55E" />
          <ellipse cx="48" cy="46" rx="12" ry="24" fill="#F472B6" stroke="#BE185D" strokeWidth="2" />
          <ellipse cx="34" cy="50" rx="10" ry="20" transform="rotate(-24 34 50)" fill="#F9A8D4" stroke="#BE185D" strokeWidth="2" />
          <ellipse cx="62" cy="50" rx="10" ry="20" transform="rotate(24 62 50)" fill="#F9A8D4" stroke="#BE185D" strokeWidth="2" />
        </svg>
      );

    case 'tree':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="42" y="54" width="12" height="28" rx="3" fill="#92400E" />
          <circle cx="48" cy="34" r="22" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="32" cy="44" r="14" fill="#16A34A" />
          <circle cx="64" cy="44" r="14" fill="#16A34A" />
        </svg>
      );

    case 'leaf':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M20 72 C20 34 46 18 76 20 C78 52 60 76 20 72 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <line x1="20" y1="72" x2="66" y2="28" stroke="#14532D" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'car':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M24 44 L34 28 H62 L72 44 H82 V64 H14 V44 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="36,31 60,31 67,44 29,44" fill="#BAE6FD" />
          <circle cx="30" cy="66" r="8" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="66" cy="66" r="8" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
        </svg>
      );

    case 'bus':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="14" y="28" width="68" height="38" rx="8" fill="#FACC15" stroke="#854D0E" strokeWidth="2.5" />
          <rect x="20" y="34" width="14" height="14" rx="2" fill="#BAE6FD" />
          <rect x="38" y="34" width="14" height="14" rx="2" fill="#BAE6FD" />
          <rect x="56" y="34" width="18" height="14" rx="2" fill="#BAE6FD" />
          <circle cx="28" cy="68" r="8" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="68" cy="68" r="8" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
        </svg>
      );

    case 'train':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="22" y="28" width="52" height="36" rx="6" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" />
          <rect x="30" y="16" width="12" height="12" fill="#EF4444" />
          <rect x="46" y="34" width="20" height="14" rx="3" fill="#BAE6FD" />
          <circle cx="32" cy="68" r="7" fill="#FACC15" stroke="#0F172A" strokeWidth="2" />
          <circle cx="62" cy="68" r="7" fill="#FACC15" stroke="#0F172A" strokeWidth="2" />
        </svg>
      );

    case 'plane':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="48" cy="48" rx="32" ry="10" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2" />
          <polygon points="38,44 56,16 64,16 54,44" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2" />
          <polygon points="38,52 56,80 64,80 54,52" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="2" />
          <circle cx="64" cy="48" r="3" fill="#FFFFFF" />
        </svg>
      );

    case 'bicycle':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="26" cy="62" r="14" fill="none" stroke="#0F172A" strokeWidth="4" />
          <circle cx="70" cy="62" r="14" fill="none" stroke="#0F172A" strokeWidth="4" />
          <path d="M26 62 L44 38 H62 L70 62 M44 38 L50 62 H26" fill="none" stroke="#10B981" strokeWidth="4" strokeLinejoin="round" />
        </svg>
      );

    case 'boat':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="48,14 48,54 72,54" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
          <polygon points="44,22 44,54 24,54" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />
          <polygon points="14,58 82,58 70,76 26,76" fill="#78350F" stroke="#451A03" strokeWidth="2" />
        </svg>
      );

    case 'eyes':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="32" cy="48" rx="14" ry="18" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <ellipse cx="64" cy="48" rx="14" ry="18" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="32" cy="48" r="7" fill="#2563EB" />
          <circle cx="64" cy="48" r="7" fill="#2563EB" />
          <circle cx="34" cy="46" r="2.5" fill="#FFFFFF" />
          <circle cx="66" cy="46" r="2.5" fill="#FFFFFF" />
        </svg>
      );

    case 'ear':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M36 22 C62 14 70 42 54 56 C48 62 52 78 38 78 C28 78 26 66 32 58" fill="#FED7AA" stroke="#9A3412" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'nose':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 20 L38 62 C36 72 60 72 58 62 L52 38" fill="#FDBA74" stroke="#9A3412" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'hand':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="28" y="42" width="40" height="36" rx="14" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.5" />
          {[32, 42, 52, 62].map((x, idx) => (
            <rect key={idx} x={x} y={16 + (idx === 1 ? -4 : 0)} width="7" height="30" rx="3.5" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
          ))}
          <rect x="16" y="46" width="16" height="8" rx="4" transform="rotate(-24 16 46)" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
        </svg>
      );

    case 'foot':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="48" cy="56" rx="18" ry="26" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.5" />
          {[32, 40, 48, 56, 63].map((cx, i) => (
            <circle key={i} cx={cx} cy={24 + (i > 1 ? i * 1.5 : 0)} r="4.5" fill="#FDBA74" stroke="#9A3412" strokeWidth="1.8" />
          ))}
        </svg>
      );

    case 'teddy':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="28" cy="24" r="10" fill="#B45309" />
          <circle cx="68" cy="24" r="10" fill="#B45309" />
          <circle cx="48" cy="38" r="20" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="48" cy="68" rx="22" ry="18" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="41" cy="35" r="3" fill="#0F172A" />
          <circle cx="55" cy="35" r="3" fill="#0F172A" />
          <ellipse cx="48" cy="43" rx="7" ry="5" fill="#FEF3C7" />
          <circle cx="48" cy="41" r="2.5" fill="#0F172A" />
        </svg>
      );

    case 'blocks':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="18" y="50" width="28" height="28" rx="5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="50" y="50" width="28" height="28" rx="5" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="34" y="20" width="28" height="28" rx="5" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
          <text x="48" y="39" textAnchor="middle" fill="#0F172A" fontWeight="900" fontSize="15">A</text>
        </svg>
      );

    case 'doll':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="30" r="16" fill="#FED7AA" stroke="#9A3412" strokeWidth="2" />
          <polygon points="32,48 64,48 74,80 22,80" fill="#EC4899" stroke="#9D174D" strokeWidth="2" />
          <circle cx="42" cy="28" r="2.5" fill="#0F172A" />
          <circle cx="54" cy="28" r="2.5" fill="#0F172A" />
          <path d="M42 35 Q48 39 54 35" fill="none" stroke="#BE123C" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'bat':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="42" y="14" width="10" height="22" rx="3" fill="#0F172A" />
          <rect x="36" y="34" width="22" height="48" rx="6" fill="#FCD34D" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="70" cy="68" r="9" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );

    case 'cup':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M64 38 C78 38 78 58 64 58" fill="none" stroke="#0284C7" strokeWidth="5.5" />
          <path d="M24 32 H66 V58 C66 72 24 72 24 58 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <ellipse cx="45" cy="75" rx="30" ry="5" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" />
        </svg>
      );

    case 'chair':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="30" y="18" width="36" height="32" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <rect x="26" y="50" width="44" height="8" rx="3" fill="#B45309" />
          <line x1="30" y1="58" x2="30" y2="82" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <line x1="66" y1="58" x2="66" y2="82" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'bed':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="14" y="34" width="8" height="44" rx="2" fill="#78350F" />
          <rect x="74" y="44" width="8" height="34" rx="2" fill="#78350F" />
          <rect x="22" y="48" width="52" height="18" rx="4" fill="#818CF8" stroke="#3730A3" strokeWidth="2" />
          <rect x="24" y="40" width="16" height="10" rx="4" fill="#FFFFFF" />
        </svg>
      );

    case 'pot':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="56" r="24" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" />
          <rect x="34" y="24" width="28" height="10" rx="4" fill="#C2410C" stroke="#7C2D12" strokeWidth="2" />
        </svg>
      );

    case 'lamp':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="30,22 66,22 76,50 20,50" fill="#FACC15" stroke="#854D0E" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="48" y1="50" x2="48" y2="76" stroke="#334155" strokeWidth="5" />
          <rect x="34" y="74" width="28" height="8" rx="4" fill="#475569" />
        </svg>
      );

    case 'box':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="20" y="34" width="56" height="44" rx="6" fill="#F43F5E" stroke="#881337" strokeWidth="2.5" />
          <rect x="16" y="24" width="64" height="14" rx="4" fill="#FB7185" stroke="#881337" strokeWidth="2" />
          <rect x="43" y="24" width="10" height="54" fill="#FACC15" />
        </svg>
      );

    case 'fan':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="40" r="24" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
          <ellipse cx="48" cy="28" rx="5" ry="11" fill="#0284C7" />
          <ellipse cx="38" cy="46" rx="11" ry="5" transform="rotate(-30 38 46)" fill="#0284C7" />
          <ellipse cx="58" cy="46" rx="11" ry="5" transform="rotate(30 58 46)" fill="#0284C7" />
          <rect x="34" y="72" width="28" height="8" rx="4" fill="#0369A1" />
        </svg>
      );

    case 'pin':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="22" y="38" width="52" height="20" rx="10" fill="none" stroke="#475569" strokeWidth="6" />
          <circle cx="24" cy="48" r="8" fill="#EF4444" />
        </svg>
      );

    case 'shape_circle':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="48" r="32" fill={colorHex || '#EF4444'} stroke="#FFFFFF" strokeWidth="4" />
        </svg>
      );

    case 'shape_square':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="18" y="18" width="60" height="60" rx="8" fill={colorHex || '#3B82F6'} stroke="#FFFFFF" strokeWidth="4" />
        </svg>
      );

    case 'shape_triangle':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="48,14 82,78 14,78" fill={colorHex || '#22C55E'} stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />
        </svg>
      );

    case 'shape_rectangle':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="10" y="26" width="76" height="44" rx="7" fill={colorHex || '#F59E0B'} stroke="#FFFFFF" strokeWidth="4" />
        </svg>
      );

    case 'shape_star':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon
            points="48,12 58,36 84,38 64,55 70,82 48,68 26,82 32,55 12,38 38,36"
            fill={colorHex || '#EAB308'}
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'shape_heart':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path
            d="M48 80 C48 80 14 58 14 34 C14 22 24 14 35 14 C42 14 46 18 48 22 C50 18 54 14 61 14 C72 14 82 22 82 34 C82 58 48 80 48 80 Z"
            fill={colorHex || '#EC4899'}
            stroke="#FFFFFF"
            strokeWidth="3.5"
          />
        </svg>
      );

    case 'shape_oval':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="48" cy="48" rx="24" ry="34" fill={colorHex || '#8B5CF6'} stroke="#FFFFFF" strokeWidth="4" />
        </svg>
      );

    case 'colour_swatch':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path
            d="M48 14 C64 14 78 24 78 44 C78 66 64 80 44 80 C24 80 16 66 16 48 C16 30 30 14 48 14 Z"
            fill={colorHex || accentColor}
            stroke="#FFFFFF"
            strokeWidth="4.5"
          />
          <circle cx="34" cy="34" r="6" fill="#FFFFFF" opacity="0.5" />
        </svg>
      );

    case 'balloon':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="48" cy="40" rx="22" ry="26" fill={accentColor || '#EC4899'} stroke="#FFFFFF" strokeWidth="3" />
          <path d="M48 66 Q54 76 46 86" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'pencil':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="18,78 24,58 38,72" fill="#FDE68A" stroke="#0F172A" strokeWidth="2" />
          <polygon points="18,78 20,70 26,76" fill="#0F172A" />
          <polygon points="24,58 62,20 76,34 38,72" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
          <polygon points="62,20 70,12 84,26 76,34" fill="#F472B6" stroke="#831843" strokeWidth="2" />
        </svg>
      );

    case 'book':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M14 70 Q31 62 48 70 Q65 62 82 70 V26 Q65 18 48 26 Q31 18 14 26 Z" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="3" />
          <line x1="48" y1="26" x2="48" y2="70" stroke="#1D4ED8" strokeWidth="2.5" />
          <path d="M22 36 H40 M22 46 H38 M56 36 H74 M56 46 H72" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'bag':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M36 24 C36 14 60 14 60 24" fill="none" stroke="#5B21B6" strokeWidth="5" strokeLinecap="round" />
          <rect x="22" y="26" width="52" height="54" rx="14" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="2.5" />
          <rect x="30" y="48" width="36" height="22" rx="6" fill="#C4B5FD" stroke="#4C1D95" strokeWidth="2" />
        </svg>
      );

    case 'crayons':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          {[
            { x: 18, c: '#EF4444' },
            { x: 35, c: '#3B82F6' },
            { x: 52, c: '#22C55E' },
            { x: 69, c: '#FACC15' },
          ].map((item, idx) => (
            <g key={idx}>
              <polygon points={`${item.x + 5},14 ${item.x + 1},26 ${item.x + 9},26`} fill={item.c} />
              <rect x={item.x} y="26" width="10" height="54" rx="2" fill={item.c} stroke="#0F172A" strokeWidth="1.5" />
            </g>
          ))}
        </svg>
      );

    case 'pen':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="20,76 28,58 38,68" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2" />
          <polygon points="28,58 64,22 74,32 38,68" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
        </svg>
      );

    case 'blackboard':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="12" y="20" width="72" height="50" rx="6" fill="#14532D" stroke="#B45309" strokeWidth="5" />
          <text x="48" y="52" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="20" fontFamily="sans-serif">ABC</text>
        </svg>
      );

    case 'pineapple':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="48,10 38,28 58,28" fill="#16A34A" stroke="#14532D" strokeWidth="2" />
          <polygon points="34,14 38,30 48,24" fill="#22C55E" />
          <polygon points="62,14 58,30 48,24" fill="#22C55E" />
          <ellipse cx="48" cy="56" rx="22" ry="28" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
          <path d="M32 42 L64 70 M32 70 L64 42 M28 54 L68 54" stroke="#D97706" strokeWidth="2" opacity="0.65" />
        </svg>
      );

    case 'pomegranate':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="40,14 48,22 56,14 54,26 42,26" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
          <circle cx="48" cy="54" r="28" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          <circle cx="38" cy="48" r="3" fill="#FCA5A5" />
          <circle cx="48" cy="58" r="3" fill="#FCA5A5" />
          <circle cx="58" cy="48" r="3" fill="#FCA5A5" />
          <circle cx="48" cy="42" r="2.5" fill="#FCA5A5" />
        </svg>
      );

    case 'tamarind':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M22 64 C20 40 42 22 68 26 C78 28 74 42 60 44 C46 46 38 62 34 72 C30 78 24 74 22 64 Z" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
          <circle cx="40" cy="48" r="6" fill="#B45309" opacity="0.5" />
          <circle cx="56" cy="35" r="5" fill="#B45309" opacity="0.5" />
        </svg>
      );

    case 'sugarcane':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="30" y="16" width="12" height="68" rx="4" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
          <rect x="52" y="20" width="12" height="64" rx="4" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
          <path d="M30 36 H42 M30 56 H42 M52 40 H64 M52 60 H64" stroke="#14532D" strokeWidth="2.5" />
          <path d="M42 20 Q58 10 70 18" fill="none" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'onion':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 16 L44 28 L52 28 Z" fill="#22C55E" />
          <path d="M48 26 C68 34 74 58 64 74 C56 84 40 84 32 74 C22 58 28 34 48 26 Z" fill="#C084FC" stroke="#6B21A8" strokeWidth="2.5" />
          <path d="M48 28 C56 46 56 64 48 80 M48 28 C40 46 40 64 48 80" fill="none" stroke="#9333EA" strokeWidth="2" />
        </svg>
      );

    case 'peas':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M18 58 Q48 84 80 42 Q50 38 18 58 Z" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" />
          <circle cx="34" cy="56" r="6" fill="#86EFAC" stroke="#14532D" strokeWidth="1.5" />
          <circle cx="48" cy="54" r="6.5" fill="#86EFAC" stroke="#14532D" strokeWidth="1.5" />
          <circle cx="62" cy="48" r="6" fill="#86EFAC" stroke="#14532D" strokeWidth="1.5" />
        </svg>
      );

    case 'peacock':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M16 62 A34 34 0 0 1 80 62 Z" fill="#10B981" stroke="#065F46" strokeWidth="2" />
          <circle cx="28" cy="46" r="4" fill="#FACC15" />
          <circle cx="48" cy="34" r="4" fill="#FACC15" />
          <circle cx="68" cy="46" r="4" fill="#FACC15" />
          <ellipse cx="48" cy="64" rx="11" ry="18" fill="#0284C7" stroke="#1E3A8A" strokeWidth="2" />
          <circle cx="48" cy="44" r="8" fill="#0369A1" />
          <polygon points="54,44 62,46 54,48" fill="#F59E0B" />
        </svg>
      );

    case 'pigeon':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="46" cy="58" rx="22" ry="16" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" />
          <circle cx="62" cy="36" r="11" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" />
          <polygon points="72,35 80,38 72,41" fill="#F59E0B" />
          <circle cx="65" cy="34" r="2.5" fill="#0F172A" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="30" cy="40" rx="18" ry="14" fill="#EC4899" stroke="#831843" strokeWidth="2" />
          <ellipse cx="66" cy="40" rx="18" ry="14" fill="#EC4899" stroke="#831843" strokeWidth="2" />
          <ellipse cx="34" cy="62" rx="13" ry="11" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <ellipse cx="62" cy="62" rx="13" ry="11" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <rect x="45" y="28" width="6" height="44" rx="3" fill="#0F172A" />
        </svg>
      );

    case 'monkey':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="22" cy="46" r="10" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <circle cx="74" cy="46" r="10" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <circle cx="48" cy="50" r="24" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
          <ellipse cx="48" cy="57" rx="17" ry="13" fill="#FDE68A" />
          <circle cx="39" cy="44" r="3.5" fill="#0F172A" />
          <circle cx="57" cy="44" r="3.5" fill="#0F172A" />
          <path d="M40 60 Q48 66 56 60" fill="none" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'camel':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M22 56 Q34 28 48 44 Q58 28 66 48 L72 34 L82 34 L80 42 L70 46 L68 78 M56 58 V78 M32 58 V78 M24 58 V78" fill="#D97706" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    case 'spoon':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="32" cy="32" rx="14" ry="18" transform="rotate(-40 32 32)" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
          <line x1="42" y1="42" x2="78" y2="78" stroke="#64748B" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'doctor':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="30" r="14" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
          <rect x="42" y="12" width="12" height="8" rx="2" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.5" />
          <path d="M48 13 V19 M45 16 H51" stroke="#EF4444" strokeWidth="2" />
          <path d="M26 80 C26 54 70 54 70 80 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M38 52 C38 68 58 68 58 52" fill="none" stroke="#0F172A" strokeWidth="3" />
          <circle cx="58" cy="64" r="4" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.5" />
        </svg>
      );

    case 'teacher':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="30" r="14" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2" />
          <path d="M24 80 C24 54 72 54 72 80 Z" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.5" />
          <rect x="34" y="56" width="28" height="18" rx="3" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
          <line x1="48" y1="56" x2="48" y2="74" stroke="#92400E" strokeWidth="2" />
        </svg>
      );

    case 'police':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M32 24 H64 L60 14 H36 Z" fill="#1E3A8A" />
          <circle cx="48" cy="34" r="13" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
          <path d="M26 80 C26 54 70 54 70 80 Z" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2.5" />
          <polygon points="56,58 59,64 65,64 60,68 62,74 56,70 50,74 52,68 47,64 53,64" fill="#FACC15" />
        </svg>
      );

    case 'postman':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="30" r="13" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
          <path d="M26 80 C26 54 70 54 70 80 Z" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <rect x="34" y="56" width="28" height="18" rx="2" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <polyline points="34,56 48,66 62,56" fill="none" stroke="#EF4444" strokeWidth="2" />
        </svg>
      );

    case 'farmer':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="48" cy="22" rx="24" ry="7" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <circle cx="48" cy="36" r="13" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2" />
          <path d="M26 80 C26 54 70 54 70 80 Z" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" />
          <path d="M68 38 V76" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'firefighter':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M30 28 C30 14 66 14 66 28 H72 L68 32 H28 Z" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <circle cx="48" cy="38" r="12" fill="#FDE68A" />
          <path d="M26 80 C26 54 70 54 70 80 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <rect x="30" y="64" width="36" height="6" fill="#FACC15" />
        </svg>
      );

    case 'family':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="30" cy="34" r="10" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2" />
          <path d="M18 76 C18 52 42 52 42 76 Z" fill="#3B82F6" />
          <circle cx="66" cy="34" r="10" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2" />
          <path d="M54 76 C54 52 78 52 78 76 Z" fill="#EC4899" />
          <circle cx="48" cy="52" r="8" fill="#FDE68A" stroke="#7C2D12" strokeWidth="2" />
          <path d="M39 78 C39 62 57 62 57 78 Z" fill="#FACC15" />
        </svg>
      );

    case 'moon':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="12" y="12" width="72" height="72" rx="18" fill="#1E1B4B" />
          <path d="M54 24 C38 24 28 38 30 54 C32 68 46 76 60 70 C46 68 40 56 42 42 C44 32 48 27 54 24 Z" fill="#FDE047" />
          <circle cx="66" cy="32" r="3" fill="#FFFFFF" />
          <circle cx="72" cy="50" r="2.5" fill="#FDE047" />
        </svg>
      );

    case 'rain':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M26 52 H70 C77 52 82 46 82 40 C82 34 77 29 70 29 C68 20 60 15 50 15 C38 15 30 22 29 31 C22 32 16 37 16 43 C16 49 21 52 26 52 Z" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
          <path d="M30 62 L26 76 M44 62 L40 76 M58 62 L54 76 M70 62 L66 76" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'water':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 16 C48 16 74 46 74 62 C74 76 62 84 48 84 C34 84 22 76 22 62 C22 46 48 16 48 16 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <ellipse cx="38" cy="58" rx="5" ry="10" transform="rotate(-15 38 58)" fill="#E0F2FE" opacity="0.8" />
        </svg>
      );

    case 'school':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="48,14 14,42 82,42" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
          <rect x="18" y="42" width="60" height="40" rx="3" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
          <rect x="41" y="58" width="14" height="24" fill="#92400E" />
          <circle cx="48" cy="30" r="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
        </svg>
      );

    case 'nest':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="42" cy="46" rx="8" ry="10" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          <ellipse cx="56" cy="46" rx="8" ry="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <path d="M18 50 Q48 84 78 50 Q66 44 48 46 Q30 44 18 50 Z" fill="#B45309" stroke="#78350F" strokeWidth="2.5" />
          <path d="M24 58 Q48 70 72 58" fill="none" stroke="#78350F" strokeWidth="2.5" />
        </svg>
      );

    case 'den':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M14 78 C16 32 34 22 48 22 C62 22 80 32 82 78 Z" fill="#78716C" stroke="#44403C" strokeWidth="2.5" />
          <path d="M32 78 C32 50 64 50 64 78 Z" fill="#1C1917" />
        </svg>
      );

    case 'clean_hands':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="38" cy="56" rx="14" ry="20" transform="rotate(-15 38 56)" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="58" cy="56" rx="14" ry="20" transform="rotate(15 58 56)" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
          <circle cx="48" cy="32" r="7" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="2" />
          <circle cx="32" cy="36" r="5" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="2" />
          <circle cx="64" cy="36" r="5" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="2" />
        </svg>
      );

    case 'traffic_light':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="34" y="14" width="28" height="68" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="48" cy="28" r="7" fill="#EF4444" />
          <circle cx="48" cy="48" r="7" fill="#FACC15" />
          <circle cx="48" cy="68" r="7" fill="#22C55E" />
        </svg>
      );

    case 'stone':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M20 68 C16 48 32 30 52 32 C70 34 80 50 76 68 C72 78 26 78 20 68 Z" fill="#94A3B8" stroke="#475569" strokeWidth="2.5" />
          <path d="M34 46 Q48 40 58 46" fill="none" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'shirt':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M32 18 L14 34 L24 46 L30 40 V78 H66 V40 L72 46 L82 34 L64 18 L54 24 H42 Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="48" cy="36" r="2.2" fill="#FFFFFF" />
          <circle cx="48" cy="50" r="2.2" fill="#FFFFFF" />
          <circle cx="48" cy="64" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'frock':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M36 18 L48 26 L60 18 L66 36 L78 76 H18 L30 36 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="33" y="38" width="30" height="6" rx="2" fill="#FACC15" />
        </svg>
      );

    case 'roti':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="52" r="32" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <circle cx="48" cy="52" r="24" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
          <circle cx="40" cy="46" r="3" fill="#B45309" opacity="0.5" />
          <circle cx="56" cy="56" r="3.5" fill="#B45309" opacity="0.5" />
          <circle cx="52" cy="42" r="2.2" fill="#B45309" opacity="0.5" />
        </svg>
      );

    case 'milk':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="28,20 68,20 62,80 34,80" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="31,34 65,34 60,76 36,76" fill="#FFFFFF" />
          <ellipse cx="48" cy="34" rx="17" ry="4" fill="#F8FAFC" stroke="#BAE6FD" strokeWidth="1.5" />
        </svg>
      );

    case 'summer_sun':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="36" cy="34" r="18" fill="#FACC15" stroke="#D97706" strokeWidth="2.5" />
          <polygon points="48,48 78,48 72,82 54,82" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
          <line x1="63" y1="48" x2="72" y2="30" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'winter_scarf':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M26 48 C26 24 70 24 70 48 Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2.5" />
          <circle cx="48" cy="20" r="7" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="2" />
          <rect x="24" y="46" width="48" height="12" rx="5" fill="#F43F5E" stroke="#881337" strokeWidth="2" />
          <rect x="52" y="56" width="14" height="24" rx="4" fill="#F43F5E" stroke="#881337" strokeWidth="2" />
        </svg>
      );

    case 'rainbow':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M16 64 A32 32 0 0 1 80 64" fill="none" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" />
          <path d="M22 64 A26 26 0 0 1 74 64" fill="none" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
          <path d="M28 64 A20 20 0 0 1 68 64" fill="none" stroke="#22C55E" strokeWidth="6" strokeLinecap="round" />
          <path d="M34 64 A14 14 0 0 1 62 64" fill="none" stroke="#3B82F6" strokeWidth="6" strokeLinecap="round" />
          <circle cx="22" cy="66" r="9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="74" cy="66" r="9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        </svg>
      );

    case 'india_flag':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <line x1="20" y1="14" x2="20" y2="86" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <rect x="22" y="18" width="60" height="14" fill="#FF9933" />
          <rect x="22" y="32" width="60" height="14" fill="#FFFFFF" />
          <rect x="22" y="46" width="60" height="14" fill="#138808" />
          <rect x="22" y="18" width="60" height="42" fill="none" stroke="#334155" strokeWidth="1.8" />
          <circle cx="52" cy="39" r="5.5" fill="none" stroke="#000080" strokeWidth="1.8" />
          <circle cx="52" cy="39" r="1.5" fill="#000080" />
        </svg>
      );

    case 'ashoka_emblem':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="26" r="10" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <circle cx="34" cy="34" r="9" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <circle cx="62" cy="34" r="9" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <rect x="26" y="46" width="44" height="18" rx="4" fill="#FBBF24" stroke="#78350F" strokeWidth="2" />
          <circle cx="48" cy="55" r="5.5" fill="none" stroke="#1E3A8A" strokeWidth="2" />
          <polygon points="30,64 66,64 72,78 24,78" fill="#B45309" stroke="#78350F" strokeWidth="2" />
        </svg>
      );

    case 'diya':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 16 C56 30 56 44 48 48 C40 44 40 30 48 16 Z" fill="#FACC15" stroke="#EA580C" strokeWidth="2" />
          <path d="M18 52 H78 C74 74 22 74 18 52 Z" fill="#C2410C" stroke="#7C2D12" strokeWidth="2.5" />
          <path d="M26 60 Q48 68 70 60" fill="none" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'holi_colours':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="34" cy="40" r="16" fill="#EC4899" opacity="0.85" />
          <circle cx="62" cy="40" r="16" fill="#FACC15" opacity="0.85" />
          <circle cx="48" cy="60" r="16" fill="#22C55E" opacity="0.85" />
          <circle cx="48" cy="46" r="10" fill="#3B82F6" opacity="0.8" />
        </svg>
      );

    case 'taj_mahal':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="14" y="68" width="68" height="12" rx="2" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <rect x="20" y="34" width="6" height="34" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.5" />
          <rect x="70" y="34" width="6" height="34" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.5" />
          <rect x="30" y="42" width="36" height="26" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <path d="M36 42 C36 22 60 22 60 42 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
          <path d="M42 68 V54 C42 48 54 48 54 54 V68 Z" fill="#94A3B8" />
        </svg>
      );

    case 'india_gate':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="22" y="24" width="52" height="54" rx="3" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
          <rect x="18" y="18" width="60" height="8" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <path d="M36 78 V50 C36 38 60 38 60 50 V78 Z" fill="#BAE6FD" stroke="#78350F" strokeWidth="2" />
        </svg>
      );

    case 'sharing_friends':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="32" cy="36" r="12" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2" />
          <path d="M16 78 C16 54 46 54 46 78 Z" fill="#3B82F6" />
          <circle cx="64" cy="36" r="12" fill="#FDE68A" stroke="#7C2D12" strokeWidth="2" />
          <path d="M50 78 C50 54 80 54 80 78 Z" fill="#10B981" />
          <path d="M48 48 C44 42 38 46 42 52 L48 58 L54 52 C58 46 52 42 48 48 Z" fill="#EF4444" />
        </svg>
      );

    case 'calendar':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="16" y="22" width="64" height="58" rx="8" fill="#FFFFFF" stroke="#312E81" strokeWidth="2.5" />
          <rect x="16" y="22" width="64" height="16" rx="6" fill="#4F46E5" />
          <circle cx="32" cy="20" r="4" fill="#FACC15" />
          <circle cx="64" cy="20" r="4" fill="#FACC15" />
          <text x="48" y="64" textAnchor="middle" fill="#0F172A" fontWeight="900" fontSize="22">12</text>
        </svg>
      );

    case 'desktop_computer':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          {/* Monitor */}
          <rect x="12" y="16" width="50" height="38" rx="6" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="16" y="20" width="42" height="30" rx="3" fill="#38BDF8" />
          <circle cx="37" cy="35" r="8" fill="#FDE047" />
          <path d="M33 37 Q37 41 41 37" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <rect x="33" y="54" width="8" height="7" fill="#64748B" />
          <rect x="25" y="61" width="24" height="5" rx="2.5" fill="#475569" />
          {/* CPU Tower */}
          <rect x="66" y="18" width="20" height="48" rx="4" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="76" cy="54" r="3.5" fill="#4ADE80" />
          <rect x="70" y="24" width="12" height="4" rx="1.5" fill="#C7D2FE" />
          {/* Keyboard & Mouse */}
          <rect x="12" y="70" width="48" height="12" rx="3" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
          <line x1="18" y1="76" x2="54" y2="76" stroke="#64748B" strokeWidth="3" strokeDasharray="4 2" />
          <ellipse cx="75" cy="76" rx="8" ry="6" fill="#EC4899" stroke="#831843" strokeWidth="2" />
        </svg>
      );

    case 'monitor':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="12" y="16" width="72" height="50" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
          <rect x="18" y="22" width="60" height="38" rx="4" fill="#7DD3FC" />
          <circle cx="36" cy="40" r="10" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <polygon points="62,28 52,48 72,48" fill="#F43F5E" stroke="#9F1239" strokeWidth="2" />
          <rect x="42" y="66" width="12" height="10" fill="#64748B" />
          <rect x="30" y="76" width="36" height="6" rx="3" fill="#334155" />
        </svg>
      );

    case 'cpu_tower':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="26" y="12" width="44" height="72" rx="8" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="3" />
          <rect x="32" y="20" width="32" height="7" rx="2" fill="#E0E7FF" />
          <rect x="32" y="32" width="32" height="7" rx="2" fill="#C7D2FE" />
          <circle cx="48" cy="54" r="9" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M48 49 V54" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="34" y="70" width="28" height="6" rx="2" fill="#312E81" />
        </svg>
      );

    case 'keyboard':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="10" y="28" width="76" height="44" rx="8" fill="#6366F1" stroke="#312E81" strokeWidth="3" />
          <rect x="16" y="35" width="10" height="8" rx="2" fill="#FEF08A" />
          <rect x="29" y="35" width="10" height="8" rx="2" fill="#FDBA74" />
          <rect x="42" y="35" width="10" height="8" rx="2" fill="#86EFAC" />
          <rect x="55" y="35" width="10" height="8" rx="2" fill="#BAE6FD" />
          <rect x="68" y="35" width="12" height="8" rx="2" fill="#FBCFE8" />
          <rect x="16" y="46" width="14" height="8" rx="2" fill="#FFFFFF" />
          <rect x="33" y="46" width="14" height="8" rx="2" fill="#FFFFFF" />
          <rect x="50" y="46" width="14" height="8" rx="2" fill="#FFFFFF" />
          <rect x="67" y="46" width="13" height="8" rx="2" fill="#FDE047" />
          <rect x="24" y="58" width="48" height="8" rx="3" fill="#FFFFFF" />
        </svg>
      );

    case 'computer_mouse':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 10 C48 16 56 16 56 22" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <rect x="28" y="22" width="40" height="60" rx="20" fill="#F43F5E" stroke="#881337" strokeWidth="3" />
          <path d="M28 46 H68" stroke="#881337" strokeWidth="2.5" />
          <path d="M48 22 V46" stroke="#881337" strokeWidth="2.5" />
          <rect x="44" y="29" width="8" height="12" rx="4" fill="#FDE047" stroke="#881337" strokeWidth="1.5" />
          <ellipse cx="48" cy="64" rx="10" ry="7" fill="#FDA4AF" />
        </svg>
      );

    case 'speakers':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="14" y="22" width="28" height="54" rx="6" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" />
          <circle cx="28" cy="36" r="6" fill="#1E293B" stroke="#FED7AA" strokeWidth="2" />
          <circle cx="28" cy="58" r="10" fill="#1E293B" stroke="#FED7AA" strokeWidth="2" />
          <rect x="54" y="22" width="28" height="54" rx="6" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" />
          <circle cx="68" cy="36" r="6" fill="#1E293B" stroke="#FED7AA" strokeWidth="2" />
          <circle cx="68" cy="58" r="10" fill="#1E293B" stroke="#FED7AA" strokeWidth="2" />
          <text x="48" y="20" textAnchor="middle" fill="#4F46E5" fontWeight="900" fontSize="18">♪</text>
        </svg>
      );

    case 'printer':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="28" y="14" width="40" height="22" rx="3" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <rect x="14" y="34" width="68" height="32" rx="8" fill="#0D9488" stroke="#134E4A" strokeWidth="2.5" />
          <circle cx="70" cy="44" r="3.5" fill="#4ADE80" />
          <rect x="26" y="54" width="44" height="28" rx="3" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <polygon points="48,59 51,65 57,65 52,69 54,75 48,71 42,75 44,69 39,65 45,65" fill="#FACC15" />
        </svg>
      );

    case 'headphones':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M22 54 C22 26 74 26 74 54" fill="none" stroke="#7E22CE" strokeWidth="8" strokeLinecap="round" />
          <rect x="14" y="46" width="16" height="30" rx="8" fill="#EC4899" stroke="#831843" strokeWidth="2.5" />
          <rect x="66" y="46" width="16" height="30" rx="8" fill="#EC4899" stroke="#831843" strokeWidth="2.5" />
          <rect x="24" y="50" width="6" height="22" rx="3" fill="#FDE047" />
          <rect x="66" y="50" width="6" height="22" rx="3" fill="#FDE047" />
        </svg>
      );

    case 'laptop':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="18" y="18" width="60" height="40" rx="5" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="23" y="23" width="50" height="30" rx="2" fill="#60A5FA" />
          <text x="48" y="43" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="14">ABC</text>
          <polygon points="16,60 80,60 88,78 8,78" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="38" y="69" width="20" height="6" rx="2" fill="#E2E8F0" />
        </svg>
      );

    case 'tablet':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="22" y="12" width="52" height="72" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
          <rect x="27" y="19" width="42" height="54" rx="4" fill="#E0F2FE" />
          <rect x="32" y="26" width="14" height="14" rx="4" fill="#F43F5E" />
          <rect x="50" y="26" width="14" height="14" rx="4" fill="#FACC15" />
          <rect x="32" y="45" width="14" height="14" rx="4" fill="#22C55E" />
          <rect x="50" y="45" width="14" height="14" rx="4" fill="#6366F1" />
          <circle cx="48" cy="78" r="3" fill="#94A3B8" />
        </svg>
      );

    case 'keyboard_keys':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="12" y="18" width="32" height="22" rx="5" fill="#FDE047" stroke="#B45309" strokeWidth="2.5" />
          <text x="28" y="33" textAnchor="middle" fill="#0F172A" fontWeight="900" fontSize="10">ENTER</text>
          <rect x="50" y="18" width="34" height="22" rx="5" fill="#FDBA74" stroke="#C2410C" strokeWidth="2.5" />
          <text x="67" y="33" textAnchor="middle" fill="#0F172A" fontWeight="900" fontSize="10">⌫ BACK</text>
          <rect x="14" y="48" width="68" height="16" rx="5" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2.5" />
          <text x="48" y="60" textAnchor="middle" fill="#0F172A" fontWeight="900" fontSize="10">SPACEBAR</text>
          <rect x="38" y="69" width="20" height="14" rx="4" fill="#A7F3D0" stroke="#047857" strokeWidth="2" />
          <text x="48" y="80" textAnchor="middle" fill="#0F172A" fontWeight="900" fontSize="11">▲▼</text>
        </svg>
      );

    case 'mouse_actions':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="28" y="20" width="40" height="60" rx="20" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
          <path d="M28 45 C28 28 38 20 48 20 V45 Z" fill="#EC4899" stroke="#1E293B" strokeWidth="2" />
          <path d="M48 20 C58 20 68 28 68 45 H48 Z" fill="#38BDF8" stroke="#1E293B" strokeWidth="2" />
          <rect x="44" y="27" width="8" height="12" rx="4" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
          <path d="M16 26 L24 32 M18 18 L26 24" stroke="#EC4899" strokeWidth="3" strokeLinecap="round" />
          <text x="48" y="66" textAnchor="middle" fill="#334155" fontWeight="900" fontSize="10">CLICK</text>
        </svg>
      );

    case 'computer_uses':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="14" y="14" width="32" height="30" rx="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="30" y="34" textAnchor="middle" fill="#1E3A8A" fontWeight="900" fontSize="13">ABC</text>
          <rect x="50" y="14" width="32" height="30" rx="6" fill="#FCE7F3" stroke="#DB2777" strokeWidth="2" />
          <circle cx="66" cy="29" r="8" fill="#F43F5E" />
          <rect x="14" y="50" width="32" height="30" rx="6" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
          <text x="30" y="70" textAnchor="middle" fill="#166534" fontWeight="900" fontSize="14">♫</text>
          <rect x="50" y="50" width="32" height="30" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="66" y="70" textAnchor="middle" fill="#92400E" fontWeight="900" fontSize="13">123</text>
        </svg>
      );

    case 'computer_safety':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M48 12 L80 24 V48 C80 68 64 80 48 86 C32 80 16 68 16 48 V24 Z" fill="#FEF2F2" stroke="#DC2626" strokeWidth="3.5" />
          <path d="M36 48 L45 57 L62 36" fill="none" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="72" cy="70" r="10" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
          <text x="72" y="75" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="14">⚡</text>
        </svg>
      );

    case 'digital_habits':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="48" r="34" fill="#D1FAE5" stroke="#059669" strokeWidth="3" />
          <circle cx="48" cy="34" r="11" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
          <path d="M30 68 C30 50 66 50 66 68 Z" fill="#10B981" stroke="#065F46" strokeWidth="2" />
          <circle cx="70" cy="26" r="10" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <path d="M70 21 V26 H75" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'brush_teeth':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M28 32 C28 18 46 18 48 28 C50 18 68 18 68 32 C68 50 62 70 54 70 C50 70 48 56 48 56 C48 56 46 70 42 70 C34 70 28 50 28 32 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
          <circle cx="41" cy="34" r="2.5" fill="#0F172A" />
          <circle cx="55" cy="34" r="2.5" fill="#0F172A" />
          <path d="M42 42 Q48 47 54 42" fill="none" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="14" y="66" width="52" height="10" rx="5" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          <rect x="50" y="56" width="16" height="10" rx="3" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" />
          <circle cx="76" cy="24" r="5" fill="#FACC15" />
        </svg>
      );

    case 'bath_clean':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M24 22 C24 14 48 14 48 24" fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="48" cy="28" rx="14" ry="5" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          <path d="M38 38 V46 M48 38 V48 M58 38 V46 M43 50 V58 M53 50 V58" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="68" r="10" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          <circle cx="52" cy="72" r="13" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          <circle cx="70" cy="64" r="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
        </svg>
      );

    case 'clean_nails':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="26" y="42" width="44" height="36" rx="14" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.5" />
          {[30, 40, 50, 60].map((x, idx) => (
            <g key={idx}>
              <rect x={x} y={18 + (idx === 1 ? -4 : 0)} width="8" height="28" rx="4" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
              <rect x={x + 1.5} y={20 + (idx === 1 ? -4 : 0)} width="5" height="6" rx="2" fill="#FFF1F2" />
            </g>
          ))}
          <text x="76" y="34" textAnchor="middle" fill="#EC4899" fontWeight="900" fontSize="18">✨</text>
        </svg>
      );

    case 'tidy_toys':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="14" y="16" width="68" height="66" rx="8" fill="#FEF3C7" stroke="#B45309" strokeWidth="3" />
          <line x1="14" y1="48" x2="82" y2="48" stroke="#B45309" strokeWidth="4" />
          <rect x="22" y="24" width="12" height="22" rx="2" fill="#3B82F6" />
          <rect x="36" y="24" width="12" height="22" rx="2" fill="#EF4444" />
          <rect x="50" y="24" width="12" height="22" rx="2" fill="#22C55E" />
          <circle cx="34" cy="64" r="10" fill="#F97316" stroke="#9A3412" strokeWidth="2" />
          <rect x="52" y="54" width="22" height="22" rx="4" fill="#8B5CF6" stroke="#4C1D95" strokeWidth="2" />
        </svg>
      );

    case 'respect_elders':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="36" cy="30" r="12" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="62" cy="34" r="11" fill="#FED7AA" stroke="#92400E" strokeWidth="2.5" />
          <path d="M20 74 C20 52 52 52 52 74 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <path d="M48 74 C48 56 76 56 76 74 Z" fill="#10B981" stroke="#065F46" strokeWidth="2" />
          <path d="M56 50 L62 42 L68 50 Z" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
          <text x="48" y="88" textAnchor="middle" fill="#B45309" fontWeight="900" fontSize="11">🙏 NAMASTE</text>
        </svg>
      );

    case 'polite_words':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="12" y="14" width="46" height="22" rx="10" fill="#10B981" />
          <text x="35" y="29" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="11">PLEASE</text>
          <rect x="36" y="40" width="48" height="22" rx="10" fill="#3B82F6" />
          <text x="60" y="55" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="10">THANK YOU</text>
          <rect x="16" y="66" width="44" height="20" rx="10" fill="#EC4899" />
          <text x="38" y="80" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="11">SORRY</text>
        </svg>
      );

    case 'help_family':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="48,14 82,42 14,42" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="22" y="42" width="52" height="40" rx="4" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
          <path d="M48 54 C48 54 34 46 34 56 C34 65 48 73 48 73 C48 73 62 65 62 56 C62 46 48 54 48 54 Z" fill="#EC4899" />
        </svg>
      );

    case 'clean_classroom':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="26" y="34" width="44" height="48" rx="6" fill="#16A34A" stroke="#14532D" strokeWidth="3" />
          <rect x="22" y="26" width="52" height="10" rx="4" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
          <line x1="38" y1="44" x2="38" y2="72" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="48" y1="44" x2="48" y2="72" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="58" y1="44" x2="58" y2="72" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="48" cy="16" r="6" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
        </svg>
      );

    case 'zebra_crossing':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="12" y="24" width="72" height="54" rx="8" fill="#1E293B" />
          {[18, 34, 50, 66].map((x) => (
            <rect key={x} x={x} y="30" width="10" height="42" rx="2" fill="#FFFFFF" />
          ))}
          <circle cx="48" cy="16" r="9" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
        </svg>
      );

    case 'stranger_safety':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="34,14 62,14 82,34 82,62 62,82 34,82 14,62 14,34" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3" />
          <text x="48" y="48" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="14">STOP</text>
          <text x="48" y="65" textAnchor="middle" fill="#FEF08A" fontWeight="900" fontSize="10">SAY NO</text>
        </svg>
      );

    case 'safe_unsafe':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="48,14 84,78 12,78" fill="#FACC15" stroke="#B45309" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="48" y1="36" x2="48" y2="56" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
          <circle cx="48" cy="68" r="4" fill="#0F172A" />
        </svg>
      );

    case 'fire_safety':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="48" r="34" fill="#FEE2E2" stroke="#DC2626" strokeWidth="3.5" />
          <path d="M48 22 C60 36 64 52 54 66 C48 72 36 66 36 52 C36 42 44 34 48 22 Z" fill="#F97316" stroke="#DC2626" strokeWidth="2" />
          <line x1="22" y1="22" x2="74" y2="74" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'save_water':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="20" y="24" width="38" height="12" rx="4" fill="#64748B" />
          <path d="M48 36 V48" stroke="#64748B" strokeWidth="10" strokeLinecap="round" />
          <rect x="32" y="14" width="22" height="7" rx="3" fill="#0284C7" />
          <path d="M48 54 C38 66 38 78 48 80 C58 78 58 66 48 54 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
        </svg>
      );

    case 'plant_care':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="30,58 66,58 60,84 36,84" fill="#EA580C" stroke="#9A3412" strokeWidth="2.5" />
          <line x1="48" y1="58" x2="48" y2="28" stroke="#15803D" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M48 44 C32 34 26 44 36 52 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
          <path d="M48 36 C64 26 70 36 60 44 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
          <circle cx="48" cy="22" r="7" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
        </svg>
      );

    case 'animal_care':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="38" cy="40" r="18" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
          <circle cx="32" cy="38" r="3" fill="#0F172A" />
          <circle cx="44" cy="38" r="3" fill="#0F172A" />
          <ellipse cx="64" cy="70" rx="18" ry="8" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <path d="M64 36 C64 36 54 28 54 36 C54 43 64 49 64 49 C64 49 74 43 74 36 C74 28 64 36 64 36 Z" fill="#EF4444" />
        </svg>
      );

    case 'bad_litter':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="48" r="34" fill="#FEF2F2" stroke="#DC2626" strokeWidth="4" />
          <rect x="28" y="42" width="18" height="14" rx="3" transform="rotate(-18 28 42)" fill="#F97316" />
          <rect x="48" y="48" width="20" height="12" rx="3" transform="rotate(14 48 48)" fill="#6366F1" />
          <line x1="24" y1="24" x2="72" y2="72" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'junk_food':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="34,36 62,36 58,78 38,78" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <rect x="32" y="28" width="32" height="8" rx="3" fill="#FACC15" />
          <line x1="48" y1="14" x2="54" y2="28" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />
          <line x1="22" y1="22" x2="74" y2="74" stroke="#DC2626" strokeWidth="5.5" strokeLinecap="round" />
        </svg>
      );

    case 'action_run':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="52" cy="24" r="10" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2.5" />
          <path d="M48 36 L40 56 L58 64 L66 78" fill="none" stroke="#0284C7" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40 56 L26 72" fill="none" stroke="#0EA5E9" strokeWidth="7" strokeLinecap="round" />
          <path d="M44 40 L64 42" fill="none" stroke="#EA580C" strokeWidth="6" strokeLinecap="round" />
          <path d="M44 40 L26 48" fill="none" stroke="#EA580C" strokeWidth="6" strokeLinecap="round" />
          <line x1="14" y1="36" x2="26" y2="36" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          <line x1="12" y1="48" x2="22" y2="48" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'action_jump':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="22" r="10" fill="#FDBA74" stroke="#7C2D12" strokeWidth="2.5" />
          <path d="M48 34 L48 54" stroke="#EC4899" strokeWidth="8" strokeLinecap="round" />
          <path d="M48 38 L28 24 M48 38 L68 24" stroke="#F43F5E" strokeWidth="6" strokeLinecap="round" />
          <path d="M48 54 L32 70 M48 54 L64 70" stroke="#7C3AED" strokeWidth="6.5" strokeLinecap="round" />
          <ellipse cx="48" cy="82" rx="20" ry="4" fill="#CBD5E1" />
        </svg>
      );

    case 'clock_3':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="48" r="34" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="5" />
          <text x="48" y="25" textAnchor="middle" fill="#1E293B" fontSize="11" fontWeight="900">12</text>
          <text x="72" y="52" textAnchor="middle" fill="#4F46E5" fontSize="12" fontWeight="900">3</text>
          <text x="48" y="77" textAnchor="middle" fill="#1E293B" fontSize="11" fontWeight="900">6</text>
          <text x="24" y="52" textAnchor="middle" fill="#1E293B" fontSize="11" fontWeight="900">9</text>
          <line x1="48" y1="48" x2="48" y2="28" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="48" y1="48" x2="64" y2="48" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="48" cy="48" r="4" fill="#4F46E5" />
        </svg>
      );

    case 'indian_coin':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="48" r="32" fill="#FACC15" stroke="#B45309" strokeWidth="4" />
          <circle cx="48" cy="48" r="24" fill="#FDE047" stroke="#D97706" strokeWidth="2" strokeDasharray="4 3" />
          <text x="48" y="56" textAnchor="middle" fill="#78350F" fontSize="26" fontWeight="900">₹5</text>
        </svg>
      );

    case 'heavy_light':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="14" y="42" width="32" height="34" rx="7" fill="#64748B" stroke="#334155" strokeWidth="3" />
          <path d="M22 42 C22 32 38 32 38 42" fill="none" stroke="#334155" strokeWidth="4" />
          <text x="30" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">HEAVY</text>
          <path d="M74 20 C62 32 58 50 62 66 C74 54 78 36 74 20 Z" fill="#F472B6" stroke="#BE185D" strokeWidth="2.5" />
          <line x1="62" y1="68" x2="74" y2="20" stroke="#9D174D" strokeWidth="2" />
        </svg>
      );

    case 'tall_short':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="26" y="42" width="10" height="40" rx="2" fill="#92400E" />
          <circle cx="31" cy="30" r="18" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" />
          <rect x="64" y="66" width="6" height="16" rx="2" fill="#92400E" />
          <circle cx="67" cy="60" r="10" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
          <line x1="12" y1="82" x2="84" y2="82" stroke="#65A30D" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'plant_parts':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="14" y="62" width="68" height="20" rx="6" fill="#92400E" />
          <path d="M48 64 L36 78 M48 64 L48 80 M48 64 L60 78" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="48" y1="62" x2="48" y2="28" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="34" cy="46" rx="11" ry="6" transform="rotate(-25 34 46)" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          <ellipse cx="62" cy="42" rx="11" ry="6" transform="rotate(25 62 42)" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          <circle cx="48" cy="22" r="10" fill="#F43F5E" />
          <circle cx="48" cy="22" r="4.5" fill="#FACC15" />
        </svg>
      );

    case 'rainy_season':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <path d="M26 30 C26 18 40 16 48 22 C58 14 74 20 72 34 L26 34 Z" fill="#94A3B8" stroke="#475569" strokeWidth="2.5" />
          <path d="M24 58 C24 40 72 40 72 58 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" />
          <path d="M48 58 L48 76 C48 81 41 81 41 76" fill="none" stroke="#7C2D12" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="30" y1="38" x2="26" y2="44" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
          <line x1="48" y1="36" x2="44" y2="42" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
          <line x1="66" y1="38" x2="62" y2="44" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'sheep':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="48" r="22" fill="#FFFFFF" stroke="#64748B" strokeWidth="3" />
          <circle cx="36" cy="36" r="11" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="60" cy="36" r="11" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="48" cy="48" r="12" fill="#334155" />
          <circle cx="43" cy="46" r="2.2" fill="#FFFFFF" />
          <circle cx="53" cy="46" r="2.2" fill="#FFFFFF" />
          <line x1="38" y1="68" x2="38" y2="82" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="58" y1="68" x2="58" y2="82" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'frog':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <ellipse cx="48" cy="74" rx="30" ry="8" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
          <ellipse cx="48" cy="54" rx="24" ry="18" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="36" cy="34" r="9" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="60" cy="34" r="9" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="36" cy="34" r="4.5" fill="#FFFFFF" />
          <circle cx="60" cy="34" r="4.5" fill="#FFFFFF" />
          <circle cx="36" cy="34" r="2" fill="#0F172A" />
          <circle cx="60" cy="34" r="2" fill="#0F172A" />
          <path d="M36 56 Q48 64 60 56" fill="none" stroke="#14532D" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'spider':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <line x1="48" y1="10" x2="48" y2="34" stroke="#94A3B8" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="48" cy="48" r="16" fill="#4338CA" stroke="#1E1B4B" strokeWidth="2.5" />
          <circle cx="42" cy="46" r="3" fill="#FFFFFF" />
          <circle cx="54" cy="46" r="3" fill="#FFFFFF" />
          <circle cx="42" cy="46" r="1.4" fill="#0F172A" />
          <circle cx="54" cy="46" r="1.4" fill="#0F172A" />
          <path d="M34 42 L18 32 M32 48 L16 48 M34 54 L18 64 M62 42 L78 32 M64 48 L80 48 M62 54 L78 64" stroke="#312E81" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'music_drum':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="22" y="34" width="52" height="40" rx="8" fill="#E11D48" stroke="#881337" strokeWidth="3" />
          <ellipse cx="48" cy="34" rx="26" ry="9" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
          <path d="M24 38 L38 72 L48 38 L58 72 L72 38" fill="none" stroke="#FACC15" strokeWidth="3" />
          <line x1="20" y1="18" x2="44" y2="34" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="76" y1="18" x2="52" y2="34" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'hot_cold':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="14" y="42" width="28" height="32" rx="6" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" />
          <path d="M22 36 Q26 28 22 22 M34 36 Q38 28 34 22" fill="none" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
          <rect x="54" y="42" width="28" height="32" rx="6" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <line x1="68" y1="22" x2="68" y2="36" stroke="#0284C7" strokeWidth="2.5" />
          <line x1="61" y1="29" x2="75" y2="29" stroke="#0284C7" strokeWidth="2.5" />
        </svg>
      );

    case 'shape_diamond':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <polygon points="48,14 80,48 48,82 16,48" fill="#06B6D4" stroke="#155E75" strokeWidth="3.5" />
          <polygon points="48,26 68,48 48,70 28,48" fill="#67E8F9" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <circle cx="48" cy="48" r="30" fill={accentColor || '#38BDF8'} stroke="#FFFFFF" strokeWidth="4" />
          <text x="48" y="56" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="24">★</text>
        </svg>
      );
  }
}

export const KgPictureAssetView: React.FC<KgPictureAssetViewProps> = ({
  asset,
  customImageUrl,
  count,
  size = 'md',
  showCaption = false,
  className = '',
}) => {
  const effectiveImageUrl = customImageUrl || asset?.customImageUrl;
  const numericCount = typeof count === 'number' && count > 0 ? Math.min(20, Math.round(count)) : 1;

  const sizeCls = SIZE_MAP[size];
  const bgGradient = asset?.bgGradient || 'from-amber-100 to-sky-100';

  if (numericCount > 1) {
    const items = Array.from({ length: numericCount }, (_, i) => i);
    const colsClass =
      numericCount <= 4
        ? 'grid-cols-2'
        : numericCount <= 9
          ? 'grid-cols-3'
          : numericCount <= 12
            ? 'grid-cols-4'
            : 'grid-cols-5';
    const itemSizeCls = numericCount <= 4 ? 'w-10 h-10 sm:w-12 sm:h-12' : numericCount <= 9 ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-6 h-6 sm:w-7 sm:h-7';

    return (
      <div className={`inline-flex flex-col items-center gap-1.5 ${className}`}>
        <div
          className={`bg-gradient-to-br ${bgGradient} border-2 border-white shadow-md rounded-3xl p-3 sm:p-4 grid ${colsClass} gap-1.5 sm:gap-2 place-items-center`}
          aria-label={`${numericCount} ${asset?.word || 'items'}`}
        >
          {items.map((idx) => (
            <div key={idx} className={itemSizeCls}>
              {effectiveImageUrl ? (
                <img
                  src={effectiveImageUrl}
                  alt={asset?.altText || 'Counting object'}
                  className="w-full h-full object-contain rounded-lg"
                />
              ) : (
                renderCrispVectorIllustration(
                  asset?.svgKey || 'shape_star',
                  asset?.accentColor,
                  asset?.colorHex
                )
              )}
            </div>
          ))}
        </div>
        {showCaption && asset?.word && (
          <span className="text-xs font-black text-slate-800">
            {numericCount} {asset.word}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`inline-flex flex-col items-center gap-1.5 ${className}`}>
      <div
        className={`${sizeCls} bg-gradient-to-br ${bgGradient} border-2 border-white shadow-md flex items-center justify-center overflow-hidden shrink-0`}
      >
        {effectiveImageUrl ? (
          <img
            src={effectiveImageUrl}
            alt={asset?.altText || asset?.title || 'KG Visual'}
            className="w-full h-full object-contain rounded-xl"
          />
        ) : (
          renderCrispVectorIllustration(
            asset?.svgKey || 'shape_star',
            asset?.accentColor,
            asset?.colorHex
          )
        )}
      </div>
      {showCaption && asset && (
        <span className="text-xs font-black text-slate-800 text-center leading-tight">
          {asset.title}
        </span>
      )}
    </div>
  );
};
