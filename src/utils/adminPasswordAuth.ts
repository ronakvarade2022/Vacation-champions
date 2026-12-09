export const AUTHORIZED_ADMIN_EMAILS: readonly string[] = [
  'ronakvarade2022@gmail.com',
];

export const ADMIN_MIN_PASSWORD_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmailAddress(email: string): string {
  return (email || '').trim().toLowerCase();
}

export function isValidEmailAddress(email: string): boolean {
  return EMAIL_PATTERN.test(normalizeEmailAddress(email));
}

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const clean = normalizeEmailAddress(email);
  return AUTHORIZED_ADMIN_EMAILS.includes(clean);
}

export interface PasswordValidationResult {
  valid: boolean;
  error?: string;
}

export function validateAdminResetEmail(email: string): PasswordValidationResult {
  const cleanEmail = normalizeEmailAddress(email);
  if (!cleanEmail) {
    return {
      valid: false,
      error: 'Please enter your registered administrator email address.',
    };
  }
  if (!isValidEmailAddress(cleanEmail)) {
    return {
      valid: false,
      error: 'Please enter a valid email address.',
    };
  }
  if (!isAuthorizedAdminEmail(cleanEmail)) {
    return {
      valid: false,
      error:
        'This email address is not registered as an authorized Admin Portal account. Please enter the registered administrator email.',
    };
  }
  return { valid: true };
}

export function validateAdminPasswordChangeInput(params: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): PasswordValidationResult {
  const { currentPassword, newPassword, confirmPassword } = params;

  if (!currentPassword || !currentPassword.trim()) {
    return {
      valid: false,
      error: 'Please enter your current password to verify your identity.',
    };
  }

  if (!newPassword || newPassword.length < ADMIN_MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      error: `New password must be at least ${ADMIN_MIN_PASSWORD_LENGTH} characters long.`,
    };
  }

  if (newPassword !== confirmPassword) {
    return {
      valid: false,
      error: 'New password and confirm password do not match. Please re-enter.',
    };
  }

  if (newPassword === currentPassword) {
    return {
      valid: false,
      error: 'New password must be different from your current password.',
    };
  }

  return { valid: true };
}

export function getPasswordStrengthInfo(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too short' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  barColor: string;
  textColor: string;
} {
  if (!password || password.length < ADMIN_MIN_PASSWORD_LENGTH) {
    return {
      score: password ? 1 : 0,
      label: 'Too short',
      barColor: 'bg-rose-500',
      textColor: 'text-rose-600',
    };
  }

  let checks = 0;
  if (password.length >= 10) checks += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) checks += 1;
  if (/\d/.test(password)) checks += 1;
  if (/[^A-Za-z0-9]/.test(password)) checks += 1;

  if (checks <= 1) {
    return {
      score: 2,
      label: 'Fair',
      barColor: 'bg-amber-500',
      textColor: 'text-amber-700',
    };
  }
  if (checks === 2 || checks === 3) {
    return {
      score: 3,
      label: 'Strong',
      barColor: 'bg-emerald-500',
      textColor: 'text-emerald-700',
    };
  }
  return {
    score: 4,
    label: 'Very strong',
    barColor: 'bg-emerald-600',
    textColor: 'text-emerald-800',
  };
}

export function mapFirebasePasswordChangeError(error: { code?: string; message?: string } | null | undefined): string {
  const code = error?.code || '';
  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'The current password you entered is incorrect. Please check and try again.';
    case 'auth/weak-password':
      return `Please choose a stronger password (at least ${ADMIN_MIN_PASSWORD_LENGTH} characters).`;
    case 'auth/requires-recent-login':
      return 'For your security, please sign out and sign in again before changing your password.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error while updating password. Please check your internet connection and try again.';
    case 'auth/user-disabled':
      return 'This administrator account has been disabled. Please contact system support.';
    case 'auth/user-mismatch':
    case 'auth/user-not-found':
      return 'Unable to verify the active administrator session. Please sign in again.';
    default:
      return 'Unable to update password right now. Please verify your current password and try again.';
  }
}

export function mapFirebasePasswordResetError(error: { code?: string; message?: string } | null | undefined): string {
  const code = error?.code || '';
  switch (code) {
    case 'auth/user-not-found':
      return 'No registered Firebase account was found with this email address. Please verify your email and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many password reset requests. Please wait a few minutes before requesting another reset link.';
    case 'auth/network-request-failed':
      return 'Network error while sending password reset email. Please check your internet connection and try again.';
    default:
      return 'Unable to send password reset email right now. Please try again.';
  }
}
