import React from 'react';
import { Crown, KeyRound, Lock, Star, CheckCircle2, Sparkles, ArrowLeft, LogIn } from 'lucide-react';
import {
  PREMIUM_EXTRA_COURSE_ACTIVATE_MESSAGE,
  type PremiumExtraCourseMeta,
} from '../utils/subscriptionAccess';
import { UploadedExtraCourseIcon } from './DashboardCardArtwork';

export interface PremiumExtraCourseBadgeRowProps {
  unlocked: boolean;
  isExpired?: boolean;
  compact?: boolean;
  darkSurface?: boolean;
}

/**
 * Displays the standardized PREMIUM COURSE badge (with golden Crown & Star)
 * paired with UNLOCKED ⭐ or LOCKED 🔒 status badge.
 */
export const PremiumExtraCourseBadgeRow: React.FC<PremiumExtraCourseBadgeRowProps> = ({
  unlocked,
  isExpired = false,
  compact = false,
  darkSurface = false,
}) => {
  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 rounded-full font-black uppercase tracking-wider border shadow-2xs whitespace-nowrap ${
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
        } ${
          darkSurface
            ? 'bg-gradient-to-r from-amber-400/95 via-yellow-300/95 to-amber-400/95 text-slate-950 border-amber-200'
            : 'bg-gradient-to-r from-amber-100 via-yellow-50 to-amber-100 text-amber-950 border-amber-300'
        }`}
      >
        <Crown
          className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-amber-600 fill-amber-400 shrink-0`}
        />
        <span>PREMIUM COURSE</span>
        <Star
          className={`${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} text-amber-600 fill-amber-500 shrink-0`}
        />
      </span>

      {unlocked ? (
        <span
          className={`inline-flex items-center gap-1 rounded-full font-black uppercase tracking-wider border shadow-2xs whitespace-nowrap ${
            compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
          } bg-emerald-100 text-emerald-900 border-emerald-300`}
        >
          <span>UNLOCKED ⭐</span>
        </span>
      ) : (
        <span
          className={`inline-flex items-center gap-1 rounded-full font-black uppercase tracking-wider border shadow-2xs whitespace-nowrap ${
            compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
          } ${
            isExpired
              ? 'bg-rose-100 text-rose-900 border-rose-300'
              : 'bg-slate-900 text-amber-300 border-amber-400/60'
          }`}
        >
          <KeyRound className="w-3 h-3 shrink-0" />
          <span>{isExpired ? 'EXPIRED • LOCKED 🔒' : 'LOCKED 🔒'}</span>
        </span>
      )}
    </div>
  );
};

export interface PremiumExtraCourseLockCardProps {
  course: PremiumExtraCourseMeta;
  isExpired?: boolean;
  isAuthenticated?: boolean;
  preservedProgressSummary?: string | null;
  verifying?: boolean;
  onOpenMembership: () => void;
  onOpenAuth?: () => void;
  onBackHome?: () => void;
}

/**
 * Full lock screen rendered whenever a student lacks an active verified class subscription
 * (unpaid, guest, expired, cancelled, or failed backend check).
 * Displays the course identity, description, and prompt to activate Class Subscription
 * while strictly blocking lessons, interactive drills, videos, and downloads.
 */
export const PremiumExtraCourseLockCard: React.FC<PremiumExtraCourseLockCardProps> = ({
  course,
  isExpired = false,
  isAuthenticated = false,
  preservedProgressSummary,
  verifying = false,
  onOpenMembership,
  onOpenAuth,
  onBackHome,
}) => {
  return (
    <div className="rounded-3xl bg-gradient-to-br from-amber-50 via-white to-indigo-50/70 border-2 border-amber-300 shadow-xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PremiumExtraCourseBadgeRow unlocked={false} isExpired={isExpired} />
        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1 min-w-0">
          <UploadedExtraCourseIcon courseId={course.id} locked size="lg" />

          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-900">
                {course.icon} {course.title}
              </h2>
            </div>
            <p className="text-xs sm:text-sm font-extrabold text-amber-800">{course.subtitle}</p>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-2xl">
              {course.description}
            </p>
          </div>
        </div>

        <UploadedExtraCourseIcon
          courseId={course.id}
          locked
          variant="card"
          className="w-full sm:w-72 lg:w-80 shrink-0"
        />
      </div>

      {/* Required Activation Prompt Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0f2952] via-[#1e3a8a] to-slate-900 text-white p-5 sm:p-6 border border-amber-300/40 shadow-md space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5 text-amber-300 fill-amber-300" />
          </div>
          <div className="space-y-1">
            <p className="text-sm sm:text-base font-display font-black text-amber-300">
              {PREMIUM_EXTRA_COURSE_ACTIVATE_MESSAGE}
            </p>
            <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
              {verifying
                ? 'Verifying your verified Class Subscription status with our server...'
                : isExpired
                  ? 'Your previous Class Subscription has expired. Renew your Class Subscription to automatically unlock all 4 Premium Extra Courses (Abacus, Vedic Mathematics, Phonics & AI Learning Academy). All your existing progress has been safely preserved!'
                  : 'All 4 Premium Extra Courses (Abacus, Vedic Mathematics, Phonics & AI Learning Academy) are included free with any active Class Subscription! Lessons, interactive labs, exercises, and downloads remain locked until your Class Subscription is active.'}
            </p>
          </div>
        </div>

        {preservedProgressSummary && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-300/35 px-3.5 py-2 text-xs font-bold text-emerald-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>Saved Learning Progress Preserved: {preservedProgressSummary}</span>
          </div>
        )}
      </div>

      {/* What Will Unlock (Protected Content Overview Only) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {course.highlights.map((item) => (
          <div
            key={item}
            className="rounded-2xl bg-white border border-amber-200/80 p-3.5 flex items-center gap-2.5 shadow-2xs"
          >
            <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="text-xs font-bold text-slate-800">{item}</span>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onOpenMembership}
          disabled={verifying}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 disabled:opacity-60 text-white font-display font-extrabold text-xs sm:text-sm shadow-lg shadow-amber-500/25 cursor-pointer transition-all"
        >
          <Crown className="w-4 h-4 fill-amber-200" />
          <span>
            {isExpired
              ? 'Renew Class Subscription to Unlock'
              : 'Activate Class Subscription (₹99/Yr)'}
          </span>
        </button>

        {!isAuthenticated && onOpenAuth && (
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm cursor-pointer transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In to Student Account</span>
          </button>
        )}
      </div>
    </div>
  );
};
