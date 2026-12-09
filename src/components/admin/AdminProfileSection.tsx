import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldAlert,
  Mail,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ADMIN_MIN_PASSWORD_LENGTH,
  getPasswordStrengthInfo,
  validateAdminPasswordChangeInput,
} from '../../utils/adminPasswordAuth';

interface AdminProfileSectionProps {
  studentsCount: number;
  questionsCount: number;
}

export const AdminProfileSection: React.FC<AdminProfileSectionProps> = React.memo(
  ({ studentsCount, questionsCount }) => {
    const { currentUser, changeAdminPassword, requestAdminPasswordReset } = useApp();

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    const [isSendingResetEmail, setIsSendingResetEmail] = useState(false);
    const [resetEmailNotice, setResetEmailNotice] = useState<{
      type: 'success' | 'error';
      text: string;
    } | null>(null);

    const passwordStrength = newPassword ? getPasswordStrengthInfo(newPassword) : null;
    const passwordsMatch = Boolean(confirmPassword) && newPassword === confirmPassword;

    const handleChangePasswordSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (isUpdatingPassword) return;
      setPasswordError('');
      setPasswordSuccess('');

      const validation = validateAdminPasswordChangeInput({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (!validation.valid) {
        setPasswordError(validation.error || 'Please check your password entries.');
        return;
      }

      setIsUpdatingPassword(true);
      try {
        const res = await changeAdminPassword(currentPassword, newPassword);
        if (!res.success) {
          setPasswordError(res.message);
          return;
        }
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
        setPasswordSuccess(res.message);
      } finally {
        setIsUpdatingPassword(false);
      }
    };

    const handleSendResetEmail = async () => {
      if (isSendingResetEmail || !currentUser?.email) return;
      setResetEmailNotice(null);
      setIsSendingResetEmail(true);
      try {
        const res = await requestAdminPasswordReset(currentUser.email);
        setResetEmailNotice({
          type: res.success ? 'success' : 'error',
          text: res.message,
        });
      } finally {
        setIsSendingResetEmail(false);
      }
    };

    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-purple-500/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-3xl bg-purple-600/30 border border-purple-400/40 backdrop-blur-md flex items-center justify-center text-3xl shadow-inner">
                🛡️
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-display font-extrabold tracking-tight">
                    Supervisor Profile &amp; Account Security
                  </h2>
                  <span className="px-3 py-0.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/30 text-xs font-bold">
                    Master Role
                  </span>
                </div>
                <p className="text-slate-300 text-xs sm:text-sm font-medium mt-1">
                  Primary System Administrator:{' '}
                  <strong className="text-purple-300">
                    {currentUser?.email || 'Master Admin Portal'}
                  </strong>
                </p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verified Firebase Session</span>
            </span>
          </div>
        </div>

        {/* Account Security & Change Password Section */}
        <div
          id="admin-change-password-card"
          className="bg-white rounded-3xl p-6 sm:p-8 border border-indigo-200/80 shadow-xs space-y-6"
        >
          <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-display font-bold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-indigo-600" />
                <span>Change Admin Password</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Enter your current password to verify your identity, then create and confirm a new
                password via Firebase Authentication.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold self-start sm:self-auto">
              <Lock className="w-3.5 h-3.5" />
              <span>Re-authentication Required</span>
            </span>
          </div>

          {passwordError && (
            <div
              role="alert"
              data-testid="admin-change-password-error"
              className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-bold flex items-start gap-2.5"
            >
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{passwordError}</span>
            </div>
          )}

          {passwordSuccess && (
            <div
              role="status"
              data-testid="admin-change-password-success"
              className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{passwordSuccess}</span>
            </div>
          )}

          <form onSubmit={handleChangePasswordSubmit} className="space-y-4 max-w-xl">
            <div>
              <label
                htmlFor="admin-current-password"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Current Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-current-password"
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    if (passwordError) setPasswordError('');
                  }}
                  placeholder="Enter your current admin password"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-new-password"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                New Password *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (passwordError) setPasswordError('');
                  }}
                  placeholder={`Minimum ${ADMIN_MIN_PASSWORD_LENGTH} characters`}
                  autoComplete="new-password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordStrength && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1 h-1.5">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`flex-1 rounded-full ${
                          passwordStrength.score >= step ? passwordStrength.barColor : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className={`text-[11px] font-bold ${passwordStrength.textColor}`}>
                    Password strength: {passwordStrength.label}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-confirm-password"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Confirm New Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (passwordError) setPasswordError('');
                  }}
                  placeholder="Re-enter your new admin password"
                  autoComplete="new-password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? 'Hide confirm new password' : 'Show confirm new password'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {confirmPassword && (
                <p
                  className={`text-[11px] font-bold mt-1 ${
                    passwordsMatch ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {passwordsMatch ? '✓ Passwords match' : 'Passwords do not match yet'}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isUpdatingPassword}
                data-testid="admin-change-password-submit"
                className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-amber-300" />
                <span>{isUpdatingPassword ? 'Updating Password...' : 'Change Password'}</span>
              </button>

              {currentUser?.email && (
                <button
                  type="button"
                  disabled={isSendingResetEmail}
                  onClick={handleSendResetEmail}
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-800 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5 text-indigo-600" />
                  <span>
                    {isSendingResetEmail ? 'Sending Reset Email...' : 'Send Reset Email Instead'}
                  </span>
                </button>
              )}
            </div>

            {resetEmailNotice && (
              <div
                role="status"
                className={`p-3 rounded-xl border text-xs font-bold flex items-start gap-2 ${
                  resetEmailNotice.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {resetEmailNotice.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{resetEmailNotice.text}</span>
              </div>
            )}
          </form>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-lg font-display font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-600" />
              <span>Administrative Access &amp; System Governance</span>
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Identity and RBAC permission audit for this session.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold text-slate-500 uppercase text-[10px]">Supervisor Role</p>
              <p className="font-bold text-sm text-slate-800">Platform SuperAdmin</p>
              <p className="text-[11px] text-emerald-700 font-medium">
                ✓ Firebase Whitelisted SuperAdmin
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold text-slate-500 uppercase text-[10px]">Security Guard</p>
              <p className="font-bold text-sm text-slate-800">Firebase Role ABAC</p>
              <p className="text-[11px] text-slate-500 font-medium">
                Enforced at Firestore Security Rules
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold text-slate-500 uppercase text-[10px]">Database Project</p>
              <p
                className="font-mono font-bold text-xs text-slate-800 truncate"
                title="ai-studio-vacationchampion-cedf2d74-0d25-42f6-8aaa-1a9e2fb4514d"
              >
                ai-studio-vacationchampion
              </p>
              <p className="text-[11px] text-slate-500 font-medium">Region: asia-south1 (Mumbai)</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold text-slate-500 uppercase text-[10px]">
                Enrolled Students Managed
              </p>
              <p className="font-bold text-sm text-slate-800">{studentsCount} Active Records</p>
              <p className="text-[11px] text-slate-500 font-medium">Class 1 to Class 10 Accounts</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold text-slate-500 uppercase text-[10px]">Curriculum Bank</p>
              <p className="font-bold text-sm text-slate-800">
                {questionsCount.toLocaleString('en-IN')} Vetted Questions
              </p>
              <p className="text-[11px] text-slate-500 font-medium">
                Maharashtra • CBSE • ICSE • 4 Levels
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold text-slate-500 uppercase text-[10px]">MSCE Scholarship</p>
              <p className="font-bold text-sm text-slate-800">20 Practice Tests (600 Qs)</p>
              <p className="text-[11px] text-slate-500 font-medium">
                Std 4th &amp; Std 7th in 7 Languages
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
AdminProfileSection.displayName = 'AdminProfileSection';
