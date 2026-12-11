import React, { useState } from 'react';
import { Crown, KeyRound, Lock, Star } from 'lucide-react';
import type { PremiumExtraCourseId } from '../utils/subscriptionAccess';

export const UPLOADED_PREMIUM_COURSES_IMAGE =
  '/assets/aistudio/file_000000009cb4820ba2c534054055aaa8_14792050.png';
const UPLOADED_PREMIUM_COURSES_IMAGE_WEBP =
  '/assets/aistudio/file_000000009cb4820ba2c534054055aaa8_14792050.webp';

export type CardArtworkSize = 'xs' | 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<CardArtworkSize, string> = {
  xs: 'w-10 h-10 rounded-xl',
  sm: 'w-12 h-12 rounded-2xl',
  md: 'w-14 h-14 rounded-2xl',
  lg: 'w-16 h-16 sm:w-20 sm:h-20 rounded-2xl',
};

const ICON_CROP_CLASSES: Record<PremiumExtraCourseId, string> = {
  abacus: 'w-[473%] h-auto max-w-none -left-[6%] -top-[62%]',
  'vedic-maths': 'w-[445%] h-auto max-w-none -left-[226%] -top-[58%]',
  phonics: 'w-[427%] h-auto max-w-none -left-[7%] -top-[173%]',
  'ai-academy': 'w-[459%] h-auto max-w-none -left-[233%] -top-[191%]',
};

const CARD_CROP_CLASSES: Record<PremiumExtraCourseId, string> = {
  abacus: 'w-[205%] h-auto max-w-none -left-[1.7%] -top-[36.6%]',
  'vedic-maths': 'w-[205%] h-auto max-w-none -left-[103.1%] -top-[36.6%]',
  phonics: 'w-[205%] h-auto max-w-none -left-[1.7%] -top-[140.2%]',
  'ai-academy': 'w-[205%] h-auto max-w-none -left-[103.1%] -top-[140.2%]',
};

const COURSE_FALLBACK_STYLE: Record<
  PremiumExtraCourseId,
  { title: string; bg: string; border: string }
> = {
  abacus: {
    title: 'Abacus — Soroban Mental Arithmetic',
    bg: 'from-sky-400 via-blue-500 to-indigo-600',
    border: 'border-sky-300',
  },
  'vedic-maths': {
    title: 'Vedic Mathematics — 16 Sutras',
    bg: 'from-lime-400 via-emerald-500 to-green-700',
    border: 'border-lime-300',
  },
  phonics: {
    title: 'Phonics — Read, Speak & Grow',
    bg: 'from-pink-400 via-rose-500 to-fuchsia-700',
    border: 'border-pink-300',
  },
  'ai-academy': {
    title: 'AI Learning Academy',
    bg: 'from-violet-400 via-purple-600 to-indigo-800',
    border: 'border-violet-300',
  },
};

export function resolveExtraCourseId(input?: string | null): PremiumExtraCourseId | null {
  if (!input) return null;
  const s = input.toLowerCase();
  if (s.includes('abacus') || s.includes('soroban')) return 'abacus';
  if (s.includes('vedic')) return 'vedic-maths';
  if (s.includes('phonics')) return 'phonics';
  if (
    s === 'ai-academy' ||
    s.includes('ai-learning-academy') ||
    s.includes('ai learning academy') ||
    s === 'sp-ai-academy' ||
    s === 'future-skills'
  ) {
    return 'ai-academy';
  }
  return null;
}

export interface UploadedExtraCourseIconProps {
  courseId: PremiumExtraCourseId;
  locked?: boolean;
  unlocked?: boolean;
  variant?: 'icon' | 'card';
  size?: CardArtworkSize;
  className?: string;
}

/**
 * Renders the exact user-uploaded Premium Extra Courses artwork for Abacus,
 * Vedic Mathematics, Phonics, and AI Learning Academy with a clear Locked Key
 * overlay when locked (or Unlocked Crown/Star badge when subscribed).
 */
export const UploadedExtraCourseIcon: React.FC<UploadedExtraCourseIconProps> = ({
  courseId,
  locked,
  unlocked,
  variant = 'icon',
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const meta = COURSE_FALLBACK_STYLE[courseId];
  const isLocked = typeof locked === 'boolean' ? locked : !unlocked;

  if (variant === 'card') {
    return (
      <div
        className={`relative w-full aspect-[750/418] rounded-2xl overflow-hidden border-2 ${meta.border} shadow-md bg-gradient-to-br ${meta.bg} select-none ${className}`}
      >
        {!imgFailed ? (
          <picture>
            <source srcSet={UPLOADED_PREMIUM_COURSES_IMAGE_WEBP} type="image/webp" />
            <img
              src={UPLOADED_PREMIUM_COURSES_IMAGE}
              alt={meta.title}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`absolute pointer-events-none select-none ${CARD_CROP_CLASSES[courseId]}`}
            />
          </picture>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white font-black text-sm px-3 text-center">
            {meta.title}
          </div>
        )}

        {/* Explicit Locked Key / Unlocked Status Corner Badge */}
        {isLocked ? (
          <span
            title="Locked — Activate Class Subscription to Unlock"
            className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/95 text-amber-300 border border-amber-300/90 text-[10px] font-black uppercase tracking-wider shadow-lg"
          >
            <KeyRound className="w-3 h-3 text-amber-300" />
            <Lock className="w-3 h-3 text-amber-300" />
            <span>KEY LOCKED</span>
          </span>
        ) : (
          <span
            title="Unlocked Premium Extra Course"
            className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600/95 text-white border border-emerald-200 text-[10px] font-black uppercase tracking-wider shadow-lg"
          >
            <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
            <span>UNLOCKED ⭐</span>
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative shrink-0 inline-block ${className}`}>
      <div
        className={`${SIZE_CLASSES[size]} relative overflow-hidden border-2 border-amber-300 shadow-md bg-gradient-to-br ${meta.bg} group-hover:scale-105 transition-transform`}
      >
        {!imgFailed ? (
          <picture>
            <source srcSet={UPLOADED_PREMIUM_COURSES_IMAGE_WEBP} type="image/webp" />
            <img
              src={UPLOADED_PREMIUM_COURSES_IMAGE}
              alt={meta.title}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`absolute pointer-events-none select-none ${ICON_CROP_CLASSES[courseId]}`}
            />
          </picture>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white font-black text-xs">
            {meta.title.slice(0, 3)}
          </div>
        )}
        <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/30 to-transparent pointer-events-none" />
      </div>

      {/* Golden Crown Top-Right */}
      <span
        title="Premium Extra Course"
        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gradient-to-br from-amber-300 to-yellow-500 border-2 border-white flex items-center justify-center shadow-sm z-10"
      >
        <Crown className="w-2.5 h-2.5 text-slate-950 fill-amber-100" />
      </span>

      {/* Locked Key or Unlocked Star Bottom-Right */}
      {isLocked ? (
        <span
          title="Locked — Activate Class Subscription"
          className="absolute -bottom-1.5 -right-1.5 px-1.5 h-5 rounded-full bg-slate-950 text-amber-300 border-2 border-amber-300 flex items-center justify-center gap-0.5 shadow-md z-10"
        >
          <KeyRound className="w-2.5 h-2.5 shrink-0" />
          <Lock className="w-2.5 h-2.5 shrink-0" />
        </span>
      ) : (
        <span
          title="Unlocked ⭐"
          className="absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white border-2 border-white flex items-center justify-center shadow-md z-10"
        >
          <Star className="w-2.5 h-2.5 fill-amber-200 text-amber-200" />
        </span>
      )}
    </div>
  );
};

/* ============================================================================
 * UNIFIED SUBJECT-SYMBOLIC ILLUSTRATED MINI-CARD SYSTEM FOR ALL DASHBOARD CARDS
 * ============================================================================ */

export type CardArtworkId =
  | 'my-subjects'
  | 'grammar-writing'
  | 'special-programmes'
  | 'knowledge-skills'
  | 'homework-assessment'
  | 'ai-studio'
  | 'professional-studio'
  | 'daily-activity'
  | 'maths'
  | 'english'
  | 'science'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'marathi'
  | 'hindi'
  | 'sanskrit'
  | 'evs'
  | 'history'
  | 'geography'
  | 'social'
  | 'computer'
  | 'art'
  | 'pe'
  | 'textbook-solutions'
  | 'video-lessons'
  | 'math-library'
  | 'science-lab'
  | 'scholarship'
  | 'olympiad'
  | 'reasoning'
  | 'vacation-champions'
  | 'gk-cricket'
  | 'current-affairs'
  | 'dictionary'
  | 'shivaji-reading'
  | 'moral-stories'
  | 'thought-suvichar'
  | 'educational-games'
  | 'homework-inbox'
  | 'teacher-assignments'
  | 'online-tests'
  | 'quiz-target'
  | 'model-papers'
  | 'pyq-archive'
  | 'analytics-reports'
  | 'snapsolve'
  | 'ai-tools'
  | 'pdf-studio'
  | 'print-centre'
  | 'qr-certificates'
  | 'blackboard'
  | 'lesson-planner'
  | 'tet-ctet'
  | 'teacher-tools'
  | 'roster-students'
  | 'parent-ptm'
  | 'parent-portal'
  | 'link-child'
  | 'college-campus'
  | 'institute-batches'
  | 'fee-ledger'
  | 'chess'
  | 'rubiks'
  | 'robotics'
  | 'handwriting'
  | 'spoken-english'
  | 'finance-kids'
  | 'yoga-mind'
  | 'admin-shield';

const CARD_GRADIENTS: Record<CardArtworkId, { bg: string; border: string }> = {
  'my-subjects': { bg: 'from-sky-400 via-blue-500 to-indigo-600', border: 'border-sky-300' },
  'grammar-writing': { bg: 'from-emerald-400 via-teal-500 to-green-700', border: 'border-emerald-300' },
  'special-programmes': { bg: 'from-amber-400 via-orange-500 to-rose-500', border: 'border-amber-300' },
  'knowledge-skills': { bg: 'from-violet-400 via-purple-500 to-indigo-700', border: 'border-purple-300' },
  'homework-assessment': { bg: 'from-rose-400 via-pink-500 to-red-600', border: 'border-rose-300' },
  'ai-studio': { bg: 'from-indigo-400 via-violet-500 to-purple-700', border: 'border-indigo-300' },
  'professional-studio': { bg: 'from-teal-400 via-cyan-500 to-sky-700', border: 'border-teal-300' },
  'daily-activity': { bg: 'from-amber-300 via-orange-400 to-rose-500', border: 'border-amber-200' },
  maths: { bg: 'from-lime-400 via-emerald-500 to-green-700', border: 'border-lime-300' },
  english: { bg: 'from-pink-400 via-rose-500 to-fuchsia-600', border: 'border-pink-300' },
  science: { bg: 'from-cyan-400 via-sky-500 to-blue-700', border: 'border-cyan-300' },
  physics: { bg: 'from-indigo-400 via-blue-600 to-slate-800', border: 'border-indigo-300' },
  chemistry: { bg: 'from-fuchsia-400 via-purple-500 to-indigo-700', border: 'border-fuchsia-300' },
  biology: { bg: 'from-emerald-400 via-green-500 to-teal-700', border: 'border-emerald-300' },
  marathi: { bg: 'from-orange-400 via-amber-500 to-red-600', border: 'border-amber-300' },
  hindi: { bg: 'from-amber-400 via-orange-500 to-rose-600', border: 'border-orange-300' },
  sanskrit: { bg: 'from-yellow-400 via-amber-500 to-orange-700', border: 'border-yellow-300' },
  evs: { bg: 'from-green-400 via-emerald-500 to-cyan-600', border: 'border-green-300' },
  history: { bg: 'from-amber-500 via-orange-600 to-red-800', border: 'border-amber-300' },
  geography: { bg: 'from-sky-400 via-cyan-500 to-emerald-600', border: 'border-sky-300' },
  social: { bg: 'from-indigo-400 via-blue-500 to-teal-600', border: 'border-indigo-300' },
  computer: { bg: 'from-blue-400 via-indigo-500 to-violet-700', border: 'border-blue-300' },
  art: { bg: 'from-pink-400 via-fuchsia-500 to-purple-600', border: 'border-pink-300' },
  pe: { bg: 'from-emerald-400 via-teal-500 to-sky-600', border: 'border-emerald-300' },
  'textbook-solutions': { bg: 'from-sky-400 via-blue-500 to-indigo-700', border: 'border-sky-300' },
  'video-lessons': { bg: 'from-amber-400 via-orange-500 to-red-600', border: 'border-amber-300' },
  'math-library': { bg: 'from-indigo-400 via-blue-500 to-cyan-600', border: 'border-indigo-300' },
  'science-lab': { bg: 'from-teal-400 via-emerald-500 to-green-700', border: 'border-teal-300' },
  scholarship: { bg: 'from-yellow-400 via-amber-500 to-orange-600', border: 'border-yellow-300' },
  olympiad: { bg: 'from-indigo-400 via-purple-500 to-fuchsia-600', border: 'border-indigo-300' },
  reasoning: { bg: 'from-cyan-400 via-teal-500 to-emerald-600', border: 'border-cyan-300' },
  'vacation-champions': { bg: 'from-amber-400 via-yellow-500 to-orange-600', border: 'border-amber-300' },
  'gk-cricket': { bg: 'from-sky-400 via-blue-500 to-emerald-600', border: 'border-sky-300' },
  'current-affairs': { bg: 'from-amber-400 via-orange-500 to-rose-500', border: 'border-amber-300' },
  dictionary: { bg: 'from-emerald-400 via-teal-500 to-blue-600', border: 'border-emerald-300' },
  'shivaji-reading': { bg: 'from-orange-400 via-red-500 to-amber-700', border: 'border-orange-300' },
  'moral-stories': { bg: 'from-amber-400 via-rose-400 to-pink-600', border: 'border-amber-300' },
  'thought-suvichar': { bg: 'from-purple-400 via-fuchsia-500 to-amber-500', border: 'border-purple-300' },
  'educational-games': { bg: 'from-teal-400 via-indigo-500 to-purple-600', border: 'border-teal-300' },
  'homework-inbox': { bg: 'from-sky-400 via-indigo-500 to-blue-700', border: 'border-sky-300' },
  'teacher-assignments': { bg: 'from-emerald-400 via-green-500 to-teal-700', border: 'border-emerald-300' },
  'online-tests': { bg: 'from-purple-400 via-violet-500 to-indigo-700', border: 'border-purple-300' },
  'quiz-target': { bg: 'from-rose-400 via-red-500 to-orange-600', border: 'border-rose-300' },
  'model-papers': { bg: 'from-indigo-400 via-blue-500 to-sky-700', border: 'border-indigo-300' },
  'pyq-archive': { bg: 'from-amber-400 via-orange-500 to-yellow-600', border: 'border-amber-300' },
  'analytics-reports': { bg: 'from-teal-400 via-emerald-500 to-cyan-700', border: 'border-teal-300' },
  snapsolve: { bg: 'from-sky-400 via-cyan-500 to-indigo-600', border: 'border-sky-300' },
  'ai-tools': { bg: 'from-violet-400 via-indigo-500 to-purple-700', border: 'border-violet-300' },
  'pdf-studio': { bg: 'from-rose-400 via-purple-500 to-indigo-700', border: 'border-purple-300' },
  'print-centre': { bg: 'from-amber-400 via-orange-500 to-teal-600', border: 'border-amber-300' },
  'qr-certificates': { bg: 'from-teal-400 via-emerald-500 to-indigo-600', border: 'border-teal-300' },
  blackboard: { bg: 'from-emerald-500 via-green-600 to-teal-800', border: 'border-emerald-300' },
  'lesson-planner': { bg: 'from-amber-400 via-orange-500 to-rose-600', border: 'border-amber-300' },
  'tet-ctet': { bg: 'from-violet-500 via-purple-600 to-indigo-800', border: 'border-violet-300' },
  'teacher-tools': { bg: 'from-teal-400 via-sky-500 to-indigo-700', border: 'border-teal-300' },
  'roster-students': { bg: 'from-indigo-400 via-blue-500 to-cyan-700', border: 'border-indigo-300' },
  'parent-ptm': { bg: 'from-teal-400 via-emerald-500 to-sky-700', border: 'border-teal-300' },
  'parent-portal': { bg: 'from-fuchsia-400 via-pink-500 to-purple-700', border: 'border-fuchsia-300' },
  'link-child': { bg: 'from-rose-400 via-pink-500 to-indigo-600', border: 'border-rose-300' },
  'college-campus': { bg: 'from-amber-400 via-orange-500 to-red-700', border: 'border-amber-300' },
  'institute-batches': { bg: 'from-teal-400 via-cyan-500 to-emerald-700', border: 'border-teal-300' },
  'fee-ledger': { bg: 'from-emerald-400 via-green-500 to-teal-700', border: 'border-emerald-300' },
  chess: { bg: 'from-slate-500 via-indigo-600 to-slate-800', border: 'border-indigo-300' },
  rubiks: { bg: 'from-rose-400 via-amber-400 to-blue-600', border: 'border-amber-300' },
  robotics: { bg: 'from-cyan-400 via-blue-500 to-indigo-700', border: 'border-cyan-300' },
  handwriting: { bg: 'from-amber-300 via-orange-400 to-rose-500', border: 'border-amber-200' },
  'spoken-english': { bg: 'from-sky-400 via-indigo-500 to-purple-600', border: 'border-sky-300' },
  'finance-kids': { bg: 'from-emerald-400 via-teal-500 to-amber-500', border: 'border-emerald-300' },
  'yoga-mind': { bg: 'from-violet-400 via-fuchsia-500 to-amber-400', border: 'border-violet-300' },
  'admin-shield': { bg: 'from-slate-700 via-indigo-700 to-amber-600', border: 'border-amber-300' },
};

export function resolveCardArtworkId(
  id?: string,
  title?: string,
  subject?: string
): CardArtworkId {
  const key = `${id || ''} ${title || ''} ${subject || ''}`.toLowerCase();

  if (key.includes('daily activity') || key.includes('daily-activity')) return 'daily-activity';
  if (key.includes('math formula') || key.includes('tables 1') || key.includes('speed-maths') || key.includes('speed maths')) {
    return 'math-library';
  }
  if (key.includes('grammar')) return 'grammar-writing';
  if (key.includes('essay') || key.includes('writing') || key.includes('handwriting')) {
    return key.includes('handwriting') ? 'handwriting' : 'grammar-writing';
  }
  if (key.includes('textbook') && key.includes('solution')) return 'textbook-solutions';
  if (key.includes('video')) return 'video-lessons';
  if (key.includes('practical') || key.includes('subject-improvement')) return 'science-lab';
  if (key.includes('scholarship')) return 'scholarship';
  if (key.includes('olympiad')) return 'olympiad';
  if (key.includes('reasoning') || key.includes('sudoku') || key.includes('puzzle') || key.includes('logic') || key.includes('memory')) {
    return 'reasoning';
  }
  if (key.includes('vacation')) return 'vacation-champions';
  if (key.includes('cricket') || key.includes('general knowledge') || key.includes('gk')) {
    return 'gk-cricket';
  }
  if (key.includes('current affairs') || key.includes('daily corner') || key.includes('daily-corner')) {
    return 'current-affairs';
  }
  if (key.includes('dictionary') || key.includes('vocabulary')) return 'dictionary';
  if (key.includes('shivaji') || key.includes('reading corner')) return 'shivaji-reading';
  if (key.includes('moral') || key.includes('story') || key.includes('stories')) return 'moral-stories';
  if (key.includes('thought') || key.includes('suvichar')) return 'thought-suvichar';
  if (key.includes('drawing') || key.includes('creative') || key.includes('art')) return 'art';
  if (key.includes('game')) return 'educational-games';
  if (key.includes('snapsolve') || key.includes('scanner')) return 'snapsolve';
  if (key.includes('ai-learning-studio') || key.includes('ai-studio') || key.includes('40 ai') || key.includes('30+')) {
    return 'ai-tools';
  }
  if (key.includes('pdf') || key.includes('document')) return 'pdf-studio';
  if (key.includes('printable') || key.includes('print')) return 'print-centre';
  if (key.includes('certificate') || key.includes('qr')) return 'qr-certificates';
  if (key.includes('blackboard') || key.includes('teaching-studio')) return 'blackboard';
  if (key.includes('lesson') || key.includes('planner') || key.includes('calendar') || key.includes('timetable')) {
    return 'lesson-planner';
  }
  if (key.includes('tet') || key.includes('ctet')) return 'tet-ctet';
  if (key.includes('130 teacher') || key.includes('educator') || key.includes('teacher-tools')) {
    return 'teacher-tools';
  }
  if (key.includes('roster') || key.includes('attendance') || key.includes('students') || key.includes('faculty')) {
    return 'roster-students';
  }
  if (key.includes('ptm') || key.includes('parent communication') || key.includes('notice') || key.includes('circular')) {
    return 'parent-ptm';
  }
  if (key.includes('link-child') || key.includes('link child')) return 'link-child';
  if (key.includes('parent')) return 'parent-portal';
  if (key.includes('college') || key.includes('campus') || key.includes('institution') || key.includes('school')) {
    return 'college-campus';
  }
  if (key.includes('batch') || key.includes('coaching')) return 'institute-batches';
  if (key.includes('fee') || key.includes('payment') || key.includes('billing') || key.includes('finance') || key.includes('rupee')) {
    return key.includes('finance') ? 'finance-kids' : 'fee-ledger';
  }
  if (key.includes('chess')) return 'chess';
  if (key.includes('rubik')) return 'rubiks';
  if (key.includes('robot')) return 'robotics';
  if (key.includes('spoken')) return 'spoken-english';
  if (key.includes('yoga') || key.includes('mindful') || key.includes('medit')) return 'yoga-mind';
  if (key.includes('homework')) return 'homework-inbox';
  if (key.includes('assignment') || key.includes('notebook')) return 'teacher-assignments';
  if (key.includes('chapter-test') || key.includes('chapter test') || key.includes('online-tests') || key.includes('timed')) {
    return 'online-tests';
  }
  if (key.includes('quiz') || key.includes('exam-zone') || key.includes('test')) return 'quiz-target';
  if (key.includes('model')) return 'model-papers';
  if (key.includes('pyq') || key.includes('previous year')) return 'pyq-archive';
  if (key.includes('report') || key.includes('analytics') || key.includes('performance') || key.includes('progress') || key.includes('evaluation') || key.includes('scorecard') || key.includes('data-status')) {
    return 'analytics-reports';
  }
  if (key.includes('physics')) return 'physics';
  if (key.includes('chemistry')) return 'chemistry';
  if (key.includes('biology')) return 'biology';
  if (key.includes('science')) return 'science';
  if (key.includes('math')) return 'maths';
  if (key.includes('english')) return 'english';
  if (key.includes('marathi')) return 'marathi';
  if (key.includes('hindi')) return 'hindi';
  if (key.includes('sanskrit')) return 'sanskrit';
  if (key.includes('evs') || key.includes('environment')) return 'evs';
  if (key.includes('history') || key.includes('civics')) return 'history';
  if (key.includes('geography')) return 'geography';
  if (key.includes('social') || key.includes('economics') || key.includes('political')) return 'social';
  if (key.includes('computer') || key.includes('coding') || key.includes('digital') || key.includes('life skills')) {
    return 'computer';
  }
  if (key.includes('physical') || key.includes('sports')) return 'pe';
  if (key.includes('my-subjects')) return 'my-subjects';
  if (key.includes('special')) return 'special-programmes';
  if (key.includes('knowledge')) return 'knowledge-skills';
  if (key.includes('professional')) return 'professional-studio';
  if (key.includes('admin') || key.includes('security') || key.includes('duplicate') || key.includes('support') || key.includes('setting')) {
    return 'admin-shield';
  }
  return 'my-subjects';
}

const renderSymbolicSvg = (art: CardArtworkId): React.ReactNode => {
  switch (art) {
    case 'maths':
    case 'math-library':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="8" y="13" width="48" height="34" rx="5" fill="#14532D" stroke="#F59E0B" strokeWidth="3" />
          <path d="M16 39 L28 21 L38 39 Z" fill="#FDE047" fillOpacity="0.25" stroke="#FDE047" strokeWidth="2.5" strokeLinejoin="round" />
          <text x="43" y="29" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="11" fontFamily="sans-serif">+</text>
          <text x="48" y="40" textAnchor="middle" fill="#38BDF8" fontWeight="900" fontSize="11" fontFamily="sans-serif">×</text>
          <rect x="16" y="48" width="32" height="6" rx="2.5" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="15" cy="12" r="4.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="50" cy="11" r="4" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      );

    case 'english':
    case 'spoken-english':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <path d="M10 46 Q21 41 32 47 Q43 41 54 46 V24 Q43 19 32 25 Q21 19 10 24 Z" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="2.5" />
          <line x1="32" y1="25" x2="32" y2="47" stroke="#1E40AF" strokeWidth="2" />
          <rect x="12" y="10" width="16" height="16" rx="4" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x="20" y="22" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="11" fontFamily="sans-serif">A</text>
          <rect x="25" y="7" width="16" height="16" rx="4" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x="33" y="19" textAnchor="middle" fill="#0F172A" fontWeight="900" fontSize="11" fontFamily="sans-serif">B</text>
          <rect x="38" y="11" width="15" height="15" rx="4" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x="45.5" y="22" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="10" fontFamily="sans-serif">C</text>
          <path d="M16 32 H27 M16 37 H25 M37 32 H48 M37 37 H46" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'science':
    case 'science-lab':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <path d="M25 12 H39 M27 12 V25 L15 47 C13 51 16 55 20 55 H44 C48 55 51 51 49 47 L37 25 V12" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M19 42 H45 L48 48 C49 50 47 53 44 53 H20 C17 53 15 50 16 48 Z" fill="#10B981" />
          <circle cx="29" cy="46" r="2.5" fill="#A7F3D0" />
          <circle cx="37" cy="48" r="2" fill="#A7F3D0" />
          <circle cx="32" cy="18" r="3" fill="#FDE047" />
          <ellipse cx="48" cy="20" rx="10" ry="4.5" transform="rotate(-30 48 20)" fill="none" stroke="#FDE047" strokeWidth="1.8" />
          <ellipse cx="48" cy="20" rx="10" ry="4.5" transform="rotate(30 48 20)" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="48" cy="20" r="2.5" fill="#FACC15" />
        </svg>
      );

    case 'physics':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <path d="M18 18 V34 C18 43 24 50 32 50 C40 50 46 43 46 34 V18" fill="none" stroke="#EF4444" strokeWidth="9" strokeLinecap="round" />
          <rect x="13.5" y="13" width="9" height="8" rx="2" fill="#E2E8F0" />
          <rect x="41.5" y="13" width="9" height="8" rx="2" fill="#E2E8F0" />
          <path d="M35 16 L28 29 H34 L30 40 L41 25 H34 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );

    case 'chemistry':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="12" y="47" width="40" height="5" rx="2.5" fill="#FDE047" />
          <rect x="18" y="15" width="11" height="32" rx="5.5" fill="#FFFFFF" fillOpacity="0.9" stroke="#E0E7FF" strokeWidth="2" />
          <rect x="20" y="29" width="7" height="16" rx="3.5" fill="#EC4899" />
          <rect x="35" y="12" width="11" height="35" rx="5.5" fill="#FFFFFF" fillOpacity="0.9" stroke="#E0E7FF" strokeWidth="2" />
          <rect x="37" y="25" width="7" height="20" rx="3.5" fill="#38BDF8" />
          <circle cx="24" cy="10" r="2.5" fill="#FDE047" />
          <circle cx="40" cy="8" r="3" fill="#A5F3FC" />
        </svg>
      );

    case 'biology':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="14" y="48" width="36" height="6" rx="3" fill="#FFFFFF" />
          <path d="M36 48 C46 46 48 30 38 24" fill="none" stroke="#FDE047" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="24" y="12" width="10" height="22" rx="3" transform="rotate(-22 24 12)" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="18" y="38" width="18" height="4" rx="2" fill="#34D399" />
          <path d="M44 12 C52 12 54 22 46 25 C40 22 40 15 44 12 Z" fill="#86EFAC" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );

    case 'marathi':
    case 'hindi':
    case 'sanskrit':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="12" y="14" width="36" height="38" rx="6" fill="#FFFBEB" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="12" y="14" width="8" height="38" rx="3" fill="#B45309" />
          <text
            x="33"
            y="38"
            textAnchor="middle"
            fill="#C2410C"
            fontWeight="900"
            fontSize="20"
            fontFamily="sans-serif"
          >
            {art === 'sanskrit' ? 'ॐ' : 'अ'}
          </text>
          <path d="M44 12 L54 22 L42 36 L36 30 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="51" cy="11" r="3.5" fill="#FDE047" />
        </svg>
      );

    case 'evs':
    case 'geography':
    case 'knowledge-skills':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <circle cx="32" cy="31" r="18" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M22 21 C28 19 33 23 31 29 C28 34 21 31 20 26 Z" fill="#4ADE80" />
          <path d="M35 28 C41 25 46 31 44 38 C40 43 34 40 34 33 Z" fill="#22C55E" />
          <path d="M26 51 H38 M32 49 V55 M22 55 H42" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
          <circle cx="49" cy="14" r="5" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );

    case 'history':
    case 'shivaji-reading':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <path d="M12 50 V26 H20 V30 H27 V24 H37 V30 H44 V26 H52 V50 Z" fill="#FED7AA" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
          <path d="M27 50 V38 C27 34 37 34 37 38 V50 Z" fill="#9A3412" />
          <line x1="32" y1="24" x2="32" y2="8" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="32,9 48,14 32,20" fill="#FF9933" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      );

    case 'social':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <line x1="32" y1="12" x2="32" y2="50" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="15" y1="20" x2="49" y2="20" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <path d="M15 20 L10 35 H20 Z" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M49 20 L44 35 H54 Z" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="21" y="48" width="22" height="6" rx="3" fill="#FACC15" />
        </svg>
      );

    case 'computer':
    case 'robotics':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="13" y="15" width="38" height="26" rx="4" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2.5" />
          <text x="32" y="32" textAnchor="middle" fill="#38BDF8" fontWeight="900" fontSize="13" fontFamily="monospace">&lt;/&gt;</text>
          <path d="M8 43 H56 L52 50 H12 Z" fill="#E2E8F0" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="49" cy="14" r="5" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );

    case 'art':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <path d="M32 12 C18 12 10 22 10 34 C10 46 20 52 30 52 C35 52 37 48 36 44 C35 41 38 39 42 39 C49 39 54 34 54 27 C54 18 44 12 32 12 Z" fill="#FEF3C7" stroke="#FFFFFF" strokeWidth="2.2" />
          <circle cx="22" cy="25" r="3.5" fill="#EF4444" />
          <circle cx="33" cy="20" r="3.5" fill="#3B82F6" />
          <circle cx="43" cy="25" r="3.5" fill="#22C55E" />
          <circle cx="21" cy="36" r="3.5" fill="#F59E0B" />
          <path d="M38 46 L52 14 L56 16 L42 48 Z" fill="#92400E" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      );

    case 'pe':
    case 'gk-cricket':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <circle cx="26" cy="28" r="14" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M18 18 Q26 28 34 38" stroke="#FEE2E2" strokeWidth="2" strokeDasharray="3 2" fill="none" />
          <rect x="40" y="13" width="8" height="32" rx="3" transform="rotate(24 40 13)" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="46" cy="47" r="6" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );

    case 'my-subjects':
    case 'textbook-solutions':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="12" y="38" width="40" height="12" rx="4" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="14" y="26" width="36" height="12" rx="4" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="16" y="14" width="32" height="12" rx="4" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
          <polygon points="32,5 48,11 32,17 16,11" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" />
          {art === 'textbook-solutions' && (
            <circle cx="47" cy="43" r="9" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
          )}
          {art === 'textbook-solutions' && (
            <path d="M43 43 L46 46 L52 40" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          )}
        </svg>
      );

    case 'grammar-writing':
    case 'handwriting':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="13" y="13" width="32" height="40" rx="5" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.2" />
          <path d="M19 24 H37 M19 32 H39 M19 40 H33" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M36 42 L51 15 L55 18 L40 45 L33 48 Z" fill="#FACC15" stroke="#0F172A" strokeWidth="1.8" />
        </svg>
      );

    case 'special-programmes':
    case 'scholarship':
    case 'olympiad':
    case 'vacation-champions':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <path d="M20 14 H44 V26 C44 35 38 41 32 41 C26 41 20 35 20 26 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.2" />
          <path d="M20 18 H13 C13 26 16 30 20 30 M44 18 H51 C51 26 48 30 44 30" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
          <rect x="29" y="41" width="6" height="8" fill="#FDE047" />
          <rect x="21" y="48" width="22" height="6" rx="3" fill="#FFFFFF" />
          <polygon points="32,19 34.5,24.5 40,25 36,28.8 37,34.5 32,31.5 27,34.5 28,28.8 24,25 29.5,24.5" fill="#FFFFFF" />
        </svg>
      );

    case 'daily-activity':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <circle cx="32" cy="32" r="21" fill="#FEF08A" fillOpacity="0.3" />
          <path d="M35 10 L17 35 H31 L27 54 L47 28 H33 Z" fill="#FEF08A" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="48" cy="16" r="4" fill="#FFFFFF" />
          <circle cx="15" cy="21" r="3" fill="#FEF08A" />
        </svg>
      );

    case 'video-lessons':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="10" y="14" width="44" height="32" rx="7" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2.5" />
          <polygon points="27,22 27,38 42,30" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="18" y="49" width="28" height="4" rx="2" fill="#FFFFFF" />
        </svg>
      );

    case 'reasoning':
    case 'chess':
    case 'rubiks':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="14" y="14" width="17" height="17" rx="4" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="33" y="14" width="17" height="17" rx="4" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="14" y="33" width="17" height="17" rx="4" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="33" y="33" width="17" height="17" rx="4" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="32" cy="32" r="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
        </svg>
      );

    case 'current-affairs':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="12" y="13" width="40" height="38" rx="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <rect x="17" y="18" width="30" height="8" rx="2" fill="#DC2626" />
          <rect x="17" y="30" width="13" height="14" rx="2" fill="#38BDF8" />
          <path d="M34 31 H47 M34 37 H47 M34 43 H44" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'dictionary':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="13" y="12" width="34" height="40" rx="5" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="2.5" />
          <rect x="13" y="12" width="8" height="40" rx="3" fill="#0369A1" />
          <text x="33" y="30" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="11" fontFamily="sans-serif">A·अ</text>
          <circle cx="44" cy="42" r="9" fill="#FEF08A" stroke="#0F172A" strokeWidth="2" />
          <line x1="50" y1="48" x2="56" y2="54" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'moral-stories':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <path d="M10 47 Q21 42 32 48 Q43 42 54 47 V25 Q43 20 32 26 Q21 20 10 25 Z" fill="#FFFFFF" stroke="#BE123C" strokeWidth="2.2" />
          <path d="M32 23 C32 23 23 16 23 11 C23 8 26 6 29 7 C31 8 32 10 32 10 C32 10 33 8 35 7 C38 6 41 8 41 11 C41 16 32 23 32 23 Z" fill="#FB7185" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );

    case 'thought-suvichar':
    case 'yoga-mind':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <circle cx="32" cy="30" r="14" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M12 45 Q32 37 52 45" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M32 8 V12 M16 14 L19 17 M48 14 L45 17 M10 30 H14 M50 30 H54" stroke="#FEF08A" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'educational-games':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="11" y="21" width="42" height="24" rx="12" fill="#FFFFFF" stroke="#312E81" strokeWidth="2.5" />
          <path d="M21 28 V38 M16 33 H26" stroke="#4F46E5" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="40" cy="30" r="2.8" fill="#EF4444" />
          <circle cx="46" cy="35" r="2.8" fill="#22C55E" />
          <circle cx="37" cy="36" r="2.5" fill="#FACC15" />
        </svg>
      );

    case 'homework-assessment':
    case 'homework-inbox':
    case 'teacher-assignments':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="14" y="13" width="36" height="40" rx="6" fill="#FFFFFF" stroke="#9F1239" strokeWidth="2.5" />
          <rect x="24" y="9" width="16" height="7" rx="3" fill="#FACC15" stroke="#9F1239" strokeWidth="1.8" />
          <path d="M20 26 L23 29 L28 23 M20 38 L23 41 L28 35" stroke="#16A34A" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M32 26 H43 M32 38 H43" stroke="#64748B" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'online-tests':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <circle cx="32" cy="34" r="18" fill="#FFFFFF" stroke="#4C1D95" strokeWidth="2.5" />
          <rect x="27" y="10" width="10" height="5" rx="2" fill="#FACC15" />
          <path d="M32 34 V23 M32 34 L40 38" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'quiz-target':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <circle cx="31" cy="33" r="19" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="31" cy="33" r="13" fill="#FFFFFF" />
          <circle cx="31" cy="33" r="7" fill="#EF4444" />
          <circle cx="31" cy="33" r="2.8" fill="#FACC15" />
          <line x1="32" y1="32" x2="51" y2="13" stroke="#FACC15" strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="48,12 54,10 52,16" fill="#FDE047" />
        </svg>
      );

    case 'model-papers':
    case 'pyq-archive':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="17" y="11" width="32" height="38" rx="4" fill="#DBEAFE" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="13" y="16" width="32" height="38" rx="4" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.2" />
          <text x="29" y="34" textAnchor="middle" fill="#DC2626" fontWeight="900" fontSize="13" fontFamily="sans-serif">A+</text>
          <path d="M19 42 H38 M19 47 H33" stroke="#64748B" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'analytics-reports':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="14" y="34" width="9" height="16" rx="2.5" fill="#FDE047" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="27" y="25" width="9" height="25" rx="2.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="40" y="16" width="9" height="34" rx="2.5" fill="#4ADE80" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M14 26 L28 17 L44 10" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <circle cx="44" cy="10" r="3.5" fill="#FACC15" />
        </svg>
      );

    case 'snapsolve':
    case 'ai-studio':
    case 'ai-tools':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="12" y="16" width="40" height="32" rx="7" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="9.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="4" fill="#FFFFFF" />
          <polygon points="48,10 50,15 55,16 51,19 52,24 48,21 44,24 45,19 41,16 46,15" fill="#FACC15" />
        </svg>
      );

    case 'pdf-studio':
    case 'professional-studio':
    case 'print-centre':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="18" y="11" width="28" height="14" rx="3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <rect x="11" y="23" width="42" height="20" rx="5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="19" y="34" width="26" height="19" rx="3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <rect x="23" y="40" width="18" height="8" rx="2" fill="#EF4444" />
          <text x="32" y="46.5" textAnchor="middle" fill="#FFFFFF" fontWeight="900" fontSize="6.5" fontFamily="sans-serif">PDF</text>
        </svg>
      );

    case 'qr-certificates':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="10" y="15" width="44" height="32" rx="5" fill="#FFFBEB" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M16 25 H36 M16 32 H32" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="44" cy="33" r="8" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <path d="M40 40 L38 52 L44 48 L50 52 L48 40" fill="#EF4444" />
        </svg>
      );

    case 'blackboard':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="10" y="15" width="44" height="32" rx="4" fill="#064E3B" stroke="#F59E0B" strokeWidth="3.5" />
          <path d="M17 25 H36 M17 33 H44" stroke="#A7F3D0" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="24" y="47" width="16" height="4" rx="2" fill="#FFFFFF" />
        </svg>
      );

    case 'lesson-planner':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="12" y="15" width="40" height="36" rx="6" fill="#FFFFFF" stroke="#9A3412" strokeWidth="2.2" />
          <rect x="12" y="15" width="40" height="11" rx="4" fill="#EF4444" />
          <circle cx="22" cy="14" r="2.5" fill="#FFFFFF" />
          <circle cx="42" cy="14" r="2.5" fill="#FFFFFF" />
          <rect x="18" y="31" width="7" height="6" rx="1.5" fill="#38BDF8" />
          <rect x="28.5" y="31" width="7" height="6" rx="1.5" fill="#22C55E" />
          <rect x="39" y="31" width="7" height="6" rx="1.5" fill="#FACC15" />
          <rect x="18" y="40" width="7" height="6" rx="1.5" fill="#F472B6" />
          <rect x="28.5" y="40" width="7" height="6" rx="1.5" fill="#A855F7" />
        </svg>
      );

    case 'tet-ctet':
    case 'college-campus':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <polygon points="32,12 52,24 12,24" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="15" y="24" width="34" height="24" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="20" y="27" width="4" height="18" fill="#93C5FD" />
          <rect x="30" y="27" width="4" height="18" fill="#93C5FD" />
          <rect x="40" y="27" width="4" height="18" fill="#93C5FD" />
          <rect x="11" y="48" width="42" height="5" rx="2" fill="#FDE047" />
        </svg>
      );

    case 'teacher-tools':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="12" y="22" width="40" height="28" rx="6" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M24 22 V16 C24 14 26 13 28 13 H36 C38 13 40 14 40 16 V22" fill="none" stroke="#FACC15" strokeWidth="3" />
          <rect x="12" y="32" width="40" height="4" fill="#FACC15" />
          <circle cx="32" cy="34" r="4" fill="#FFFFFF" />
        </svg>
      );

    case 'roster-students':
    case 'parent-portal':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <circle cx="22" cy="24" r="7" fill="#FED7AA" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M11 47 C11 37 33 37 33 47 Z" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="42" cy="24" r="7" fill="#FDBA74" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M31 47 C31 37 53 37 53 47 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="32" cy="30" r="7.5" fill="#FED7AA" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M20 52 C20 41 44 41 44 52 Z" fill="#FB7185" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );

    case 'parent-ptm':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <path d="M12 16 H42 C45 16 47 18 47 21 V34 C47 37 45 39 42 39 H26 L17 46 V39 H12 C10 39 9 37 9 34 V21 C9 18 10 16 12 16 Z" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.2" />
          <path d="M17 25 H38 M17 31 H32" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="47" cy="44" r="9" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
          <text x="47" y="48" textAnchor="middle" fill="#0F172A" fontWeight="900" fontSize="11">!</text>
        </svg>
      );

    case 'link-child':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="12" y="25" width="22" height="14" rx="7" transform="rotate(-25 23 32)" fill="none" stroke="#FFFFFF" strokeWidth="5" />
          <rect x="30" y="25" width="22" height="14" rx="7" transform="rotate(-25 41 32)" fill="none" stroke="#FACC15" strokeWidth="5" />
        </svg>
      );

    case 'institute-batches':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="12" y="18" width="40" height="32" rx="6" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.5" />
          <rect x="18" y="25" width="28" height="7" rx="3" fill="#14B8A6" />
          <rect x="18" y="36" width="20" height="7" rx="3" fill="#FACC15" />
          <circle cx="46" cy="18" r="7" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );

    case 'fee-ledger':
    case 'finance-kids':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <circle cx="32" cy="32" r="20" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3" />
          <text x="32" y="40" textAnchor="middle" fill="#065F46" fontWeight="900" fontSize="24" fontFamily="sans-serif">₹</text>
        </svg>
      );

    case 'admin-shield':
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <path d="M32 10 L50 18 V32 C50 44 41 51 32 55 C23 51 14 44 14 32 V18 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M25 32 L30 37 L40 26" stroke="#0F172A" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
  }
};

export interface DashboardCardIconProps {
  id?: string;
  title?: string;
  subject?: string;
  artwork?: CardArtworkId;
  size?: CardArtworkSize;
  isExtraCourse?: boolean;
  unlocked?: boolean;
  className?: string;
}

/**
 * Attractive 3D-glossy symbolic card tile matched to the card name & subject.
 * Automatically delegates to the exact uploaded image + locked key whenever the
 * card represents Abacus, Vedic Mathematics, Phonics, or AI Learning Academy.
 */
export const DashboardCardIcon: React.FC<DashboardCardIconProps> = ({
  id,
  title,
  subject,
  artwork,
  size = 'md',
  isExtraCourse,
  unlocked,
  className = '',
}) => {
  const extraId = resolveExtraCourseId(id) || resolveExtraCourseId(title) || resolveExtraCourseId(subject);
  if (extraId) {
    return (
      <UploadedExtraCourseIcon
        courseId={extraId}
        locked={unlocked === undefined ? true : !unlocked}
        unlocked={unlocked}
        size={size}
        className={className}
      />
    );
  }

  const artId = artwork || resolveCardArtworkId(id, title, subject);
  const theme = CARD_GRADIENTS[artId];

  return (
    <div className={`relative shrink-0 inline-block ${className}`}>
      <div
        className={`${SIZE_CLASSES[size]} relative overflow-hidden border-2 ${theme.border} bg-gradient-to-br ${theme.bg} shadow-md flex items-center justify-center p-1.5 group-hover:scale-105 transition-transform select-none`}
      >
        <div className="absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-white/35 to-transparent pointer-events-none" />
        <span className="absolute top-1 left-1.5 w-1 h-1 rounded-full bg-white/80 pointer-events-none" />
        <span className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-yellow-200/80 pointer-events-none" />
        <div className="relative z-10 w-full h-full flex items-center justify-center">
          {renderSymbolicSvg(artId)}
        </div>
      </div>

      {isExtraCourse && (
        <span
          title="Premium Extra Course"
          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center shadow-sm"
        >
          <Crown className="w-2.5 h-2.5 text-slate-950 fill-amber-100" />
        </span>
      )}
    </div>
  );
};
