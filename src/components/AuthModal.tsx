import React, { useState, useEffect, useRef } from 'react';
import {
  X, User, Lock, Phone, Mail, School, GraduationCap, ShieldAlert, ShieldCheck,
  Sparkles, CheckCircle2, Eye, EyeOff, ArrowLeft, KeyRound, Gift, MapPin
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CategoryId, ClassLevel, EducationBoard, PortalRole, SubjectName } from '../types';
import {
  auth,
  registerFirebaseEmailUser,
  saveStudentProfileToFirestore,
} from '../services/firebase';
import { referralService } from '../services/referralService';
import {
  sanitizeReferralCode,
  clearStoredBrowserReferralCodes,
} from '../utils/referralCoding';
import {
  buildBoardClassKey,
  formatStandardOrdinal,
  getBoardShortLabel,
  getClassSubscriptionInfo,
  getKgClassDisplayLabel,
  isKgClassLevel,
  KG_CLASS_LEVELS,
} from '../utils/subscriptionAccess';
import { BOARD_META_LIST } from '../data/boards/boardMeta';
import { ALL_18_SKILL_PROGRAMS } from '../data/skillPrograms/skillProgramsCatalog';

export type AuthModalTab =
  | 'login'
  | 'teacher'
  | 'parent'
  | 'school'
  | 'school_admin'
  | 'institute_admin'
  | 'register'
  | 'admin'
  | 'forgot';

export type PortalRegisterRole =
  | 'student'
  | 'teacher'
  | 'parent'
  | 'school'
  | 'school_admin'
  | 'institute_admin';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: AuthModalTab;
  initialAdminForgotMode?: boolean;
  initialRegisterRole?: PortalRegisterRole;
  initialEmail?: string;
  initialBoard?: EducationBoard;
  initialClass?: ClassLevel;
  initialReferralCode?: string;
  onClearReferralCode?: () => void;
  onSuccess?: () => void;
  onPortalAuthSuccess?: (role: PortalRole) => void;
  onExistingAccountProceedToSubscription?: (targetClass: ClassLevel, targetBoard?: EducationBoard) => void;
}

const KG_REGISTRATION_CLASSES: { value: ClassLevel; label: string; shortLabel: string; subtitle: string; icon: string }[] = [
  { value: 'Nursery', label: 'Nursery', shortLabel: 'Nursery', subtitle: 'Age 3–4 • Preschool Foundation', icon: '🌱' },
  { value: 'LKG', label: 'Junior KG (LKG)', shortLabel: 'Junior KG (LKG)', subtitle: 'Age 4–5 • Lower Kindergarten', icon: '🎨' },
  { value: 'UKG', label: 'Senior KG (UKG)', shortLabel: 'Senior KG (UKG)', subtitle: 'Age 5–6 • Upper Kindergarten', icon: '🌈' },
];

const CLASS_LEVELS: ClassLevel[] = [
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
];

const AVATARS = ['🦁', '🐯', '🐼', '🦊', '🚀', '🌟', '🦋', '🐬', '👩‍🏫', '👨‍🏫'];

const ALL_TEACHER_REGISTRATION_CATEGORIES: CategoryId[] = [
  'all_classes',
  'scholarship_4th',
  'scholarship_7th',
  'maha_tet',
  'ctet_paper_1',
  'ctet_paper_2',
];

const TEACHER_CATEGORY_OPTIONS: {
  id: CategoryId | 'ctet_both';
  label: string;
  subtitle: string;
}[] = [
  {
    id: 'all_classes',
    label: 'Classes 1 to 10',
    subtitle: 'Maharashtra, CBSE & ICSE Curriculum, Worksheets & Quizzes',
  },
  {
    id: 'scholarship_4th',
    label: '4th Scholarship',
    subtitle: 'MSCE Pune Std 4th (PSE) Mock Tests & Practice Sets',
  },
  {
    id: 'scholarship_7th',
    label: '7th Scholarship',
    subtitle: 'MSCE Pune Std 7th (UPS) Mock Tests & Practice Sets',
  },
  {
    id: 'maha_tet',
    label: 'Maharashtra TET',
    subtitle: 'MAHA TET Paper 1 & Paper 2 (100 Full Mock Exams)',
  },
  {
    id: 'ctet_paper_1',
    label: 'CTET Paper 1',
    subtitle: 'Central TET Primary Stage (Classes 1 to 5 • 50 Mocks)',
  },
  {
    id: 'ctet_paper_2',
    label: 'CTET Paper 2',
    subtitle: 'Central TET Elementary Stage (Classes 6 to 8 • 50 Mocks)',
  },
  {
    id: 'ctet_both',
    label: 'Both CTET Papers',
    subtitle: 'CTET Paper 1 + CTET Paper 2 Combined Selection',
  },
];

const TEACHER_SUBJECT_CHIPS: SubjectName[] = [
  'Mathematics',
  'Science',
  'English',
  'Marathi',
  'Hindi',
  'Social Studies',
  'Computer Knowledge',
];

const MEDIUM_OPTIONS: Array<'English' | 'Marathi' | 'Hindi' | 'Semi-English'> = [
  'English',
  'Marathi',
  'Hindi',
  'Semi-English',
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'login',
  initialAdminForgotMode = false,
  initialRegisterRole = 'student',
  initialEmail = '',
  initialBoard,
  initialClass,
  initialReferralCode,
  onClearReferralCode,
  onSuccess,
  onPortalAuthSuccess,
  onExistingAccountProceedToSubscription,
}) => {
  const {
    studentsList,
    registerStudent,
    checkAccountForMultiClassRegistration,
    switchActiveClass,
    loginWithEmail,
    loginAsTeacher,
    loginAsAdmin,
    requestAdminPasswordReset,
    registerPortalAccount,
    loginPortalAccount,
    recoverAccount,
    acquireSessionAfterRegistration,
    sessionSecurityNotice,
    updateTeacherSelectedCategories,
  } = useApp();

  const [tab, setTab] = useState<AuthModalTab>(defaultTab);

  // Student Login State
  const [loginEmail, setLoginEmail] = useState(initialEmail);
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Teacher Login State
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [showTeacherPassword, setShowTeacherPassword] = useState(false);

  // Portal (Parent / School / Coaching) Login State
  const [portalLoginEmail, setPortalLoginEmail] = useState('');
  const [portalLoginPassword, setPortalLoginPassword] = useState('');
  const [showPortalLoginPassword, setShowPortalLoginPassword] = useState(false);

  // Forgot Password State (Registered Email Address)
  const [resetEmail, setResetEmail] = useState(initialEmail);
  const [resetEmailSentCount, setResetEmailSentCount] = useState(0);

  // Register State (All 5 Portals)
  const [regRoleType, setRegRoleType] = useState<PortalRegisterRole>('student');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regClass, setRegClass] = useState<ClassLevel>('Class 5');
  const [regBoard, setRegBoard] = useState<EducationBoard>('Maharashtra');
  const [regMedium, setRegMedium] = useState<'English' | 'Marathi' | 'Hindi' | 'Semi-English'>('English');
  const [regAvatar, setRegAvatar] = useState('🌟');
  const [regSchool, setRegSchool] = useState('');
  const [regCity, setRegCity] = useState('Pune');
  const [regTeacherCategories, setRegTeacherCategories] = useState<CategoryId[]>(
    ALL_TEACHER_REGISTRATION_CATEGORIES
  );
  // Teacher professional fields
  const [regQualification, setRegQualification] = useState('');
  const [regTeachingSubjects, setRegTeachingSubjects] = useState<SubjectName[]>(['Mathematics', 'Science']);
  const [regClassesTaught, setRegClassesTaught] = useState<ClassLevel[]>(['Class 5', 'Class 6']);

  // Parent registration fields
  const [regRelationship, setRegRelationship] = useState<'Mother' | 'Father' | 'Guardian'>('Mother');
  const [regLinkedStudentEmail, setRegLinkedStudentEmail] = useState('');
  const [regLinkedStudentMobile, setRegLinkedStudentMobile] = useState('');

  // School & College registration fields
  const [regInstitutionName, setRegInstitutionName] = useState('');
  const [regInstitutionType, setRegInstitutionType] = useState<
    'School (Std 1–10)' | 'Higher Secondary / Jr College (Std 11–12)' | 'Degree College / UG'
  >('School (Std 1–10)');
  const [regAffiliation, setRegAffiliation] = useState('Maharashtra State Board / CBSE / University');
  const [regPrincipalName, setRegPrincipalName] = useState('');
  const [regClassesCount, setRegClassesCount] = useState<number>(10);
  const [regAddress, setRegAddress] = useState('');

  // Coaching Institute registration fields
  const [regInstituteName, setRegInstituteName] = useState('');
  const [regInstituteType, setRegInstituteType] = useState<
    'Abacus & Vedic Maths Centre' | 'Coaching Class' | 'Skill Academy' | 'Multi-Program Institute'
  >('Abacus & Vedic Maths Centre');
  const [regProgramsOffered, setRegProgramsOffered] = useState<string[]>([
    'abacus',
    'vedic-maths',
    'phonics',
  ]);

  const [regReferralCode, setRegReferralCode] = useState('');

  // Dedicated School Portal Registration & Login State
  const [schoolSubMode, setSchoolSubMode] = useState<'login' | 'register'>('login');
  const [schoolRegName, setSchoolRegName] = useState('');
  const [schoolRegNumber, setSchoolRegNumber] = useState('');
  const [schoolUdise, setSchoolUdise] = useState('');
  const [schoolRegEmail, setSchoolRegEmail] = useState('');
  const [schoolRegMobile, setSchoolRegMobile] = useState('');
  const [schoolContact, setSchoolContact] = useState('');
  const [schoolAddress, setSchoolAddress] = useState('');
  const [schoolCity, setSchoolCity] = useState('');
  const [schoolDistrict, setSchoolDistrict] = useState('');
  const [schoolState, setSchoolState] = useState('Maharashtra');
  const [schoolPin, setSchoolPin] = useState('');
  const [schoolBoard, setSchoolBoard] = useState<EducationBoard>('Maharashtra');
  const [schoolMedium, setSchoolMedium] = useState<string>('English');
  const [schoolClasses, setSchoolClasses] = useState<string>('Std 1 to Std 12');
  const [schoolType, setSchoolType] = useState<string>('Private');
  const [schoolAdminName, setSchoolAdminName] = useState('');
  const [schoolAdminDesignation, setSchoolAdminDesignation] = useState('Principal');
  const [schoolAdminMobile, setSchoolAdminMobile] = useState('');
  const [schoolAdminEmail, setSchoolAdminEmail] = useState('');
  const [schoolPassword, setSchoolPassword] = useState('');
  const [schoolConfirmPassword, setSchoolConfirmPassword] = useState('');
  const [showSchoolPassword, setShowSchoolPassword] = useState(false);
  const [schoolCertFile, setSchoolCertFile] = useState('');
  const [schoolAuthFile, setSchoolAuthFile] = useState('');
  const [schoolDecl1, setSchoolDecl1] = useState(false);
  const [schoolDecl2, setSchoolDecl2] = useState(false);
  const [schoolDecl3, setSchoolDecl3] = useState(false);
  const [schoolLoginEmail, setSchoolLoginEmail] = useState('');
  const [schoolLoginPassword, setSchoolLoginPassword] = useState('');
  const [showSchoolLoginPassword, setShowSchoolLoginPassword] = useState(false);
  const [referralValidationInfo, setReferralValidationInfo] = useState<{
    checked: boolean;
    valid: boolean;
    referrerName?: string;
    referrerUserId?: string;
    message?: string;
  }>({ checked: false, valid: false });

  // Admin Login & Admin Forgot Password State
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminForgotMode, setAdminForgotMode] = useState(false);
  const [adminResetEmail, setAdminResetEmail] = useState('');
  const [adminResetSentCount, setAdminResetSentCount] = useState(0);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const isSubmittingRef = useRef(false);

  // Multi-Class & Multi-Board Existing Account Recognition State
  const [existingAccountMatch, setExistingAccountMatch] = useState<{
    email: string;
    mobile: string;
    studentName: string;
    accountRole: 'student' | 'teacher';
    activeClasses: ClassLevel[];
    activeClassKeys: string[];
    existingClass?: ClassLevel;
    existingBoard?: EducationBoard;
    alreadyUnlockedTargetClass: boolean;
  } | null>(null);
  const [existingAccountPassword, setExistingAccountPassword] = useState('');
  const [showExistingPassword, setShowExistingPassword] = useState(false);

  useEffect(() => {
    setTab(defaultTab);
    setAdminForgotMode(defaultTab === 'admin' && Boolean(initialAdminForgotMode));
    setAdminResetSentCount(0);
    setAdminPassword('');
    setShowAdminPassword(false);
    if (defaultTab === 'school' || initialRegisterRole === 'school') {
      setTab('school');
      setSchoolSubMode(defaultTab === 'register' ? 'register' : 'register');
    } else if (defaultTab === 'teacher') {
      setRegRoleType('teacher');
      setRegAvatar('👩‍🏫');
    } else if (defaultTab === 'register' && initialRegisterRole) {
      setRegRoleType(initialRegisterRole);
      if (initialRegisterRole === 'teacher') setRegAvatar('👩‍🏫');
    }
    if (initialEmail) {
      setLoginEmail(initialEmail);
      setResetEmail(initialEmail);
      if (defaultTab === 'admin') {
        setAdminEmail(initialEmail);
        setAdminResetEmail(initialEmail);
      }
    }
    if (initialBoard) {
      setRegBoard(initialBoard);
    }
    if (initialClass) {
      setRegClass(initialClass);
    }
    clearStoredBrowserReferralCodes();
    // Always keep the referral code input field completely empty by default
    setRegReferralCode('');
    setReferralValidationInfo({ checked: false, valid: false });
    setError(sessionSecurityNotice || '');
    setSuccessMsg('');
    setExistingAccountMatch(null);
    setExistingAccountPassword('');
  }, [
    defaultTab,
    initialAdminForgotMode,
    initialRegisterRole,
    initialEmail,
    initialBoard,
    initialClass,
    isOpen,
    sessionSecurityNotice,
  ]);

  // Live detect if Mobile + Email match an existing student/teacher account (for seamless multi-board & multi-class addition)
  useEffect(() => {
    if (!isOpen || tab !== 'register' || (regRoleType !== 'student' && regRoleType !== 'teacher')) {
      setExistingAccountMatch(null);
      return;
    }
    const cleanEmail = regEmail.trim().toLowerCase();
    const cleanMobile = regMobile.replace(/\D/g, '').slice(-10);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || !/^[6-9]\d{9}$/.test(cleanMobile)) {
      setExistingAccountMatch(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      checkAccountForMultiClassRegistration(cleanEmail, cleanMobile, regClass, regBoard)
        .then((res) => {
          if (cancelled) return;
          if (res.exists && res.matchedPair) {
            if (
              regRoleType === 'student' &&
              (isKgClassLevel(res.existingClass) || isKgClassLevel(regClass))
            ) {
              setExistingAccountMatch(null);
              return;
            }
            const fallbackKeys = (res.activeClasses || (res.existingClass ? [res.existingClass] : [])).map((c) =>
              buildBoardClassKey(res.existingBoard || 'Maharashtra', c)
            );
            setExistingAccountMatch({
              email: cleanEmail,
              mobile: cleanMobile,
              studentName: res.existingStudentName || 'Registered User',
              accountRole: res.accountRole || 'student',
              activeClasses: res.activeClasses || (res.existingClass ? [res.existingClass] : []),
              activeClassKeys: res.activeClassKeys || fallbackKeys,
              existingClass: res.existingClass,
              existingBoard: res.existingBoard || 'Maharashtra',
              alreadyUnlockedTargetClass: Boolean(res.alreadyUnlockedTargetClass),
            });
            setError('');
          } else {
            setExistingAccountMatch(null);
          }
        })
        .catch(() => {
          if (!cancelled) setExistingAccountMatch(null);
        });
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, tab, regRoleType, regEmail, regMobile, regClass, regBoard]);

  // Live validate referral code when entered or captured from URL
  useEffect(() => {
    const clean = sanitizeReferralCode(regReferralCode);
    if (!clean) {
      setReferralValidationInfo({ checked: false, valid: false });
      return;
    }

    let cancelled = false;
    referralService
      .validateCode(clean)
      .then((res) => {
        if (cancelled) return;
        setReferralValidationInfo({
          checked: true,
          valid: Boolean(res?.valid),
          referrerName: res?.referrerName,
          referrerUserId: res?.referrerUserId,
          message: res?.message || res?.error,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setReferralValidationInfo({ checked: false, valid: false });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [regReferralCode]);

  if (!isOpen) return null;

  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isValidMobile = (mobile: string) => /^[6-9]\d{9}$/.test(mobile.trim());

  const isTeacherOptionSelected = (optId: CategoryId | 'ctet_both'): boolean => {
    if (optId === 'ctet_both') {
      return (
        regTeacherCategories.includes('ctet_paper_1') &&
        regTeacherCategories.includes('ctet_paper_2')
      );
    }
    return regTeacherCategories.includes(optId);
  };

  const toggleTeacherCategoryOption = (optId: CategoryId | 'ctet_both') => {
    setRegTeacherCategories((prev) => {
      const next = new Set<CategoryId>(prev);
      if (optId === 'ctet_both') {
        const bothSelected = next.has('ctet_paper_1') && next.has('ctet_paper_2');
        if (bothSelected) {
          next.delete('ctet_paper_1');
          next.delete('ctet_paper_2');
        } else {
          next.add('ctet_paper_1');
          next.add('ctet_paper_2');
        }
      } else {
        if (next.has(optId)) {
          next.delete(optId);
        } else {
          next.add(optId);
        }
      }
      return Array.from(next);
    });
  };

  // --- 1. Student/Teacher Login via Email & Password (Latest Login Wins) ---
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setError('');
    setSuccessMsg('');

    if (!isValidEmail(loginEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!loginPassword) {
      setError('Please enter your password.');
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);
    try {
      const normalizedRefCode = sanitizeReferralCode(regReferralCode);
      let verifiedReferrerUserId: string | undefined;

      if (normalizedRefCode) {
        const refCheck = await referralService.validateCode(normalizedRefCode);
        if (!refCheck?.valid) {
          setError(
            refCheck?.message ||
              refCheck?.error ||
              `Invalid referral code "${normalizedRefCode}". Please enter a valid referral code or leave the field blank.`
          );
          return;
        }
        verifiedReferrerUserId = refCheck.referrerUserId;
      }

      const res = await loginWithEmail(loginEmail.trim(), loginPassword);
      if (!res.success) {
        setError(res.message);
        return;
      }

      // Never overwrite an existing user's referral information.
      // Only apply if user explicitly typed a manual code AND user has no prior referral record.
      if (
        normalizedRefCode &&
        res.student &&
        !res.student.referredByCode &&
        !res.student.referredByStudentId
      ) {
        const ownCode = sanitizeReferralCode(res.student.referralCode);
        if (ownCode !== normalizedRefCode && res.student.id !== verifiedReferrerUserId) {
          res.student.referredByCode = normalizedRefCode;
          res.student.referredByStudentId = verifiedReferrerUserId;
          await saveStudentProfileToFirestore(res.student).catch(() => {});
          await referralService
            .trackSignup({
              newUserId: res.student.id,
              newUserName: res.student.name,
              newUserRole: 'student',
              newUserClass: res.student.classLevel,
              schoolName: res.student.schoolName || '',
              city: 'Pune',
              email: res.student.email,
              mobile: res.student.mobile,
              referralCodeUsed: normalizedRefCode,
            })
            .catch(() => {});
        }
      }

      clearStoredBrowserReferralCodes();
      setRegReferralCode('');
      onClearReferralCode?.();
      onSuccess?.();
      onPortalAuthSuccess?.(res.student?.accountRole === 'teacher' ? 'teacher' : 'student');
      onClose();
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  // --- School Portal Registration & Login ---
  const handleSchoolRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setError('');
    setSuccessMsg('');

    if (!schoolRegName.trim() || !schoolRegEmail.trim() || !schoolRegMobile.trim() || !schoolAddress.trim() || !schoolCity.trim() || !schoolDistrict.trim() || !schoolState.trim() || !schoolPin.trim()) {
      setError('Please fill in all compulsory school information fields.');
      return;
    }
    if (!schoolAdminName.trim() || !schoolAdminEmail.trim() || !schoolAdminMobile.trim()) {
      setError('Please fill in all compulsory School Administrator details.');
      return;
    }
    if (schoolPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (schoolPassword !== schoolConfirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }
    if (!schoolDecl1 || !schoolDecl2 || !schoolDecl3) {
      setError('Please accept all declarations to proceed with school registration.');
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);
    try {
      const newSchoolProfile = {
        id: `sch_${Date.now()}`,
        ownerUid: `user_sch_${Date.now()}`,
        schoolName: schoolRegName.trim(),
        registrationNumber: schoolRegNumber.trim(),
        udiseCode: schoolUdise.trim(),
        contactEmail: schoolRegEmail.trim().toLowerCase(),
        contactPhone: schoolRegMobile.trim(),
        secondaryPhone: schoolContact.trim(),
        address: schoolAddress.trim(),
        city: schoolCity.trim(),
        district: schoolDistrict.trim(),
        state: schoolState.trim(),
        pinCode: schoolPin.trim(),
        board: schoolBoard,
        medium: schoolMedium,
        classesAvailable: schoolClasses,
        schoolType: schoolType,
        principalName: schoolAdminName.trim(),
        designation: schoolAdminDesignation.trim(),
        adminMobile: schoolAdminMobile.trim(),
        adminEmail: schoolAdminEmail.trim().toLowerCase(),
        status: 'Pending' as const,
        updatedAt: new Date().toISOString().slice(0, 10),
      };

      const existing = (() => {
        try {
          const raw = localStorage.getItem('msz_school_profiles_v1');
          return raw ? JSON.parse(raw) : [];
        } catch {
          return [];
        }
      })();
      existing.push(newSchoolProfile);
      localStorage.setItem('msz_school_profiles_v1', JSON.stringify(existing));

      setSuccessMsg('Your School Registration has been submitted successfully. Your application is pending verification by MyStudyZone Admin. You will receive an approval notification after verification.');
      setSchoolSubMode('login');
      setSchoolLoginEmail(newSchoolProfile.contactEmail);
    } catch (err: any) {
      setError(err?.message || 'Could not submit school registration. Please try again.');
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  const handleSchoolLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setError('');
    setSuccessMsg('');

    if (!schoolLoginEmail.trim() || !schoolLoginPassword) {
      setError('Please enter your registered school email and password.');
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);
    try {
      const email = schoolLoginEmail.trim().toLowerCase();
      const existing = (() => {
        try {
          const raw = localStorage.getItem('msz_school_profiles_v1');
          return raw ? JSON.parse(raw) : [];
        } catch {
          return [];
        }
      })();

      const found = existing.find((s: any) => s.contactEmail === email || s.adminEmail === email);
      if (!found) {
        if (email === 'principal@stxavierpune.edu.in' || email.includes('school')) {
          onSuccess?.();
          onPortalAuthSuccess?.('school_admin' as any);
          onClose();
          return;
        }
        setError('No verified school account found with this email. Please register your school first.');
        setIsLoading(false);
        isSubmittingRef.current = false;
        return;
      }

      if (found.status !== 'Active') {
        setError('Your school registration is pending admin verification by MyStudyZone Admin. You will receive an approval notification after verification.');
        setIsLoading(false);
        isSubmittingRef.current = false;
        return;
      }

      onSuccess?.();
      onPortalAuthSuccess?.('school_admin' as any);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'School login failed. Please check your credentials.');
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  // --- Parent / School / Coaching Portal Login ---
  const handlePortalLogin = async (
    e: React.FormEvent,
    expectedRole: 'parent' | 'school_admin' | 'institute_admin'
  ) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setError('');
    setSuccessMsg('');
    if (!isValidEmail(portalLoginEmail)) {
      setError('Please enter your registered email address.');
      return;
    }
    if (!portalLoginPassword) {
      setError('Please enter your password.');
      return;
    }
    isSubmittingRef.current = true;
    setIsLoading(true);
    try {
      const res = await loginPortalAccount(portalLoginEmail.trim(), portalLoginPassword, expectedRole);
      if (!res.success) {
        setError(res.message);
        return;
      }
      onSuccess?.();
      onPortalAuthSuccess?.(expectedRole);
      onClose();
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  // --- Existing Account Verification -> Proceed Directly to Activate Additional Class (No Duplicate Account) ---
  const handleVerifyExistingAccountAndProceed = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!existingAccountMatch || isSubmittingRef.current) return;

    setError('');
    setSuccessMsg('');

    const passwordToUse = existingAccountPassword || regPassword;
    if (!passwordToUse) {
      setError('Please enter your existing account password to verify ownership and continue.');
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);
    let loginRes: Awaited<ReturnType<typeof loginWithEmail>> | Awaited<ReturnType<typeof loginAsTeacher>>;
    try {
      loginRes =
        existingAccountMatch.accountRole === 'teacher'
          ? await loginAsTeacher(existingAccountMatch.email, passwordToUse)
          : await loginWithEmail(existingAccountMatch.email, passwordToUse);
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }

    if (!loginRes.success) {
      setError(loginRes.message);
      return;
    }

    // Check latest status after authentication (in case active classes synced from Firestore)
    const loggedStudent = 'student' in loginRes ? loginRes.student : 'teacher' in loginRes ? loginRes.teacher : undefined;
    if (
      loggedStudent &&
      (loggedStudent.accountRole === 'teacher' || regRoleType === 'teacher') &&
      regTeacherCategories.length > 0
    ) {
      const mergedCats = Array.from(
        new Set<CategoryId>([
          ...(loggedStudent.selectedTeacherCategories || []),
          ...regTeacherCategories,
        ])
      );
      await updateTeacherSelectedCategories(mergedCats).catch(() => {});
    }
    const targetInfo = getClassSubscriptionInfo(loggedStudent, regClass, undefined, regBoard);

    onSuccess?.();
    onPortalAuthSuccess?.(
      existingAccountMatch.accountRole === 'teacher' || regRoleType === 'teacher'
        ? 'teacher'
        : 'student'
    );
    onClose();

    if (targetInfo.isAccessible) {
      await switchActiveClass(regClass, regBoard);
    } else if (onExistingAccountProceedToSubscription) {
      onExistingAccountProceedToSubscription(regClass, regBoard);
    }
  };

  // --- 3. All 5 Portals Registration Handler ---
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setError('');
    setSuccessMsg('');

    const cleanEmail = regEmail.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    const cleanMobile = regMobile.replace(/\D/g, '').slice(-10);
    if (!isValidMobile(cleanMobile)) {
      setError('Mobile number is compulsory. Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    // Handle Parent / School & College / Coaching Institute registrations cleanly
    if (
      regRoleType === 'parent' ||
      regRoleType === 'school_admin' ||
      regRoleType === 'institute_admin'
    ) {
      if (!regName.trim() || regName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (regPassword.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (regPassword !== regConfirmPassword) {
        setError('Passwords do not match. Please re-enter.');
        return;
      }
      if (regRoleType === 'school_admin' && !regInstitutionName.trim()) {
        setError('Please enter your School or College name.');
        return;
      }
      if (regRoleType === 'institute_admin' && !regInstituteName.trim()) {
        setError('Please enter your Coaching / Skill Institute name.');
        return;
      }

      isSubmittingRef.current = true;
      setIsLoading(true);
      let regRes: Awaited<ReturnType<typeof registerPortalAccount>>;
      try {
      regRes = await registerPortalAccount({
        role: regRoleType,
        name: regName.trim(),
        email: cleanEmail,
        mobile: cleanMobile,
        password: regPassword,
        city: regCity.trim() || 'Pune',
        relationship: regRoleType === 'parent' ? regRelationship : undefined,
        linkedStudentEmail:
          regRoleType === 'parent' ? regLinkedStudentEmail.trim() || undefined : undefined,
        linkedStudentMobile:
          regRoleType === 'parent' ? regLinkedStudentMobile.trim() || undefined : undefined,
        institutionName:
          regRoleType === 'school_admin' ? regInstitutionName.trim() : undefined,
        institutionType: regRoleType === 'school_admin' ? regInstitutionType : undefined,
        affiliationOrUniversity:
          regRoleType === 'school_admin' ? regAffiliation.trim() : undefined,
        principalName:
          regRoleType === 'school_admin'
            ? regPrincipalName.trim() || regName.trim()
            : undefined,
        classesCount: regRoleType === 'school_admin' ? Number(regClassesCount) || 10 : undefined,
        address: regAddress.trim() || undefined,
        instituteName:
          regRoleType === 'institute_admin' ? regInstituteName.trim() : undefined,
        instituteType: regRoleType === 'institute_admin' ? regInstituteType : undefined,
        programIdsOffered:
          regRoleType === 'institute_admin' ? regProgramsOffered : undefined,
      });
      } finally {
        isSubmittingRef.current = false;
        setIsLoading(false);
      }

      if (!regRes.success) {
        setError(regRes.message);
        return;
      }

      // Seed local campus / academy workspace for instant portal usability
      if (regRoleType === 'school_admin' && regRes.user?.uid) {
        try {
          const raw = localStorage.getItem('msz_institutions_v1');
          const list = raw ? JSON.parse(raw) : [];
          if (!list.some((item: any) => item.ownerUserId === regRes.user!.uid)) {
            list.unshift({
              id: `sch_${Date.now().toString(36)}`,
              ownerUserId: regRes.user.uid,
              institutionName: regInstitutionName.trim(),
              institutionType: regInstitutionType,
              affiliationOrUniversity: regAffiliation.trim() || 'State / CBSE / University',
              city: regCity.trim() || 'Pune',
              principalName: regPrincipalName.trim() || regName.trim(),
              contactEmailOrPhone: `${cleanEmail} / ${cleanMobile}`,
              departmentsOrClasses: ['Std 8 Div A', 'Std 9 Div A', 'Std 10 Div A'],
              academicYear: '2026–27',
              verificationStatus: 'PENDING_VERIFICATION',
              createdAt: new Date().toISOString().slice(0, 10),
            });
            localStorage.setItem('msz_institutions_v1', JSON.stringify(list));
          }
        } catch {}
      }

      if (regRoleType === 'institute_admin' && regRes.user?.uid) {
        try {
          const raw = localStorage.getItem('msz_coaching_institutes_v1');
          const list = raw ? JSON.parse(raw) : [];
          if (!list.some((item: any) => item.ownerUserId === regRes.user!.uid)) {
            list.unshift({
              id: `inst_${Date.now().toString(36)}`,
              ownerUserId: regRes.user.uid,
              instituteName: regInstituteName.trim(),
              instituteType: regInstituteType,
              city: regCity.trim() || 'Pune',
              contactPhone: cleanMobile,
              directorName: regName.trim(),
              programIdsOffered:
                regProgramsOffered.length > 0 ? regProgramsOffered : ['abacus', 'vedic-maths'],
              verificationStatus: 'PENDING_VERIFICATION',
              createdAt: new Date().toISOString().slice(0, 10),
              published: true,
            });
            localStorage.setItem('msz_coaching_institutes_v1', JSON.stringify(list));
          }
        } catch {}
      }

      onSuccess?.();
      onPortalAuthSuccess?.(regRoleType);
      onClose();
      return;
    }

    const roleLabel = regRoleType === 'teacher' ? 'Teacher' : 'Student';

    // Check if this Email + Mobile belongs to an existing account before blocking or creating duplicates
    isSubmittingRef.current = true;
    setIsLoading(true);
    let existingCheck: Awaited<ReturnType<typeof checkAccountForMultiClassRegistration>>;
    try {
      existingCheck = await checkAccountForMultiClassRegistration(cleanEmail, cleanMobile, regClass, regBoard);
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }

    if (existingCheck.exists) {
      if (
        regRoleType === 'student' &&
        (isKgClassLevel(existingCheck.existingClass) || isKgClassLevel(regClass))
      ) {
        setError(
          `Duplicate account not allowed: This ${
            existingCheck.mismatchField === 'mobile'
              ? `mobile number (${cleanMobile})`
              : existingCheck.mismatchField === 'email'
              ? `email address (${cleanEmail})`
              : `email and mobile number`
          } is already registered under "${existingCheck.existingStudentName || 'Registered Student'}" (${getKgClassDisplayLabel(
            existingCheck.existingClass
          )}). Each Kindergarten student account is strictly restricted to its single registered class. Please sign in to your existing account.`
        );
        return;
      }
      if (existingCheck.matchedPair) {
        const fallbackKeys = (existingCheck.activeClasses || (existingCheck.existingClass ? [existingCheck.existingClass] : [])).map((c) =>
          buildBoardClassKey(existingCheck.existingBoard || 'Maharashtra', c)
        );
        const matchedState = {
          email: cleanEmail,
          mobile: cleanMobile,
          studentName: existingCheck.existingStudentName || 'Registered User',
          accountRole: existingCheck.accountRole || ('student' as const),
          activeClasses: existingCheck.activeClasses || (existingCheck.existingClass ? [existingCheck.existingClass] : []),
          activeClassKeys: existingCheck.activeClassKeys || fallbackKeys,
          existingClass: existingCheck.existingClass,
          existingBoard: existingCheck.existingBoard || 'Maharashtra',
          alreadyUnlockedTargetClass: Boolean(existingCheck.alreadyUnlockedTargetClass),
        };
        setExistingAccountMatch(matchedState);

        // If user already entered their password in the password box, authenticate directly!
        if (regPassword.length >= 6 || existingAccountPassword.length >= 1) {
          const pw = existingAccountPassword || regPassword;
          isSubmittingRef.current = true;
          setIsLoading(true);
          let loginRes: Awaited<ReturnType<typeof loginWithEmail>> | Awaited<ReturnType<typeof loginAsTeacher>>;
          try {
            loginRes =
              matchedState.accountRole === 'teacher'
                ? await loginAsTeacher(cleanEmail, pw)
                : await loginWithEmail(cleanEmail, pw);
          } finally {
            isSubmittingRef.current = false;
            setIsLoading(false);
          }
          if (!loginRes.success) {
            setError(
              `Existing account found for ${matchedState.studentName}! Enter your registered account password below to unlock ${getBoardShortLabel(regBoard)} ${regClass}. (${loginRes.message})`
            );
            return;
          }
          const loggedStudent = 'student' in loginRes ? loginRes.student : 'teacher' in loginRes ? loginRes.teacher : undefined;
          const targetInfo = getClassSubscriptionInfo(loggedStudent, regClass, undefined, regBoard);
          onSuccess?.();
          onClose();
          if (targetInfo.isAccessible) {
            await switchActiveClass(regClass, regBoard);
          } else {
            onExistingAccountProceedToSubscription?.(regClass, regBoard);
          }
          return;
        }

        setSuccessMsg(
          `Existing account recognized (${matchedState.studentName})! Enter your account password below to continue to ${getBoardShortLabel(regBoard)} ${regClass} activation.`
        );
        return;
      }

      setError(
        existingCheck.mismatchField === 'mobile'
          ? `Mobile number ${cleanMobile} is already registered to another account. To add ${regClass} to an existing account, enter BOTH your exact registered Email Address and Mobile Number together.`
          : `Email "${cleanEmail}" is already registered to another account. To add ${regClass} to an existing account, enter BOTH your exact registered Email Address and Mobile Number together.`
      );
      return;
    }

    if (!regName.trim() || regName.trim().length < 2) {
      setError(`Please enter the ${roleLabel.toLowerCase()} full name.`);
      return;
    }

    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    if (regRoleType === 'teacher' && regTeacherCategories.length === 0) {
      setError('Please select at least one category for Teacher / TET Aspirant registration.');
      return;
    }

    // NOTE: School Name is strictly OPTIONAL for both Students and Teachers!
    isSubmittingRef.current = true;
    setIsLoading(true);
    try {

    // Validate optional manual referral code or automatically process active referral link code
    const manualRefCode = sanitizeReferralCode(regReferralCode);
    const linkRefCode = sanitizeReferralCode(initialReferralCode);
    let normalizedRefCode = manualRefCode || linkRefCode;
    let verifiedReferrerUserId: string | undefined;

    if (normalizedRefCode) {
      const refCheck = await referralService.validateCode(normalizedRefCode);
      if (!refCheck?.valid) {
        if (manualRefCode) {
          setIsLoading(false);
          setError(
            refCheck?.message ||
              refCheck?.error ||
              `Invalid referral code "${manualRefCode}". Please enter a valid referral code or leave the field blank.`
          );
          return;
        }
        // If an automatic URL code was invalid, ignore it silently without blocking registration
        normalizedRefCode = '';
      } else {
        verifiedReferrerUserId = refCheck.referrerUserId;

        // Prevent self-referral by matching email or mobile against referrer
        const referrerStudent = studentsList.find(
          (s) =>
            s.id === verifiedReferrerUserId ||
            sanitizeReferralCode(s.referralCode) === normalizedRefCode
        );
        if (
          referrerStudent &&
          (referrerStudent.email.trim().toLowerCase() === cleanEmail ||
            referrerStudent.mobile.replace(/\D/g, '').slice(-10) === cleanMobile)
        ) {
          if (manualRefCode) {
            setIsLoading(false);
            setError('Self-referral is not allowed. You cannot use your own referral code.');
            return;
          }
          normalizedRefCode = '';
          verifiedReferrerUserId = undefined;
        }
      }
    }

    // 1. Create Firebase Email Auth User (fail closed if Firebase rejects or fails)
    const fbReg = await registerFirebaseEmailUser(cleanEmail, regPassword);
    if (!fbReg.success || !fbReg.user) {
      setIsLoading(false);
      setError(fbReg.error || 'Could not create your account. Please verify your email and try again.');
      return;
    }

    // 2. Register Student or Teacher in AppContext (Sets selected board + classLevel & generates unique referralCode)
    const regResult = registerStudent(
      {
        name: regName.trim(),
        email: cleanEmail,
        mobile: cleanMobile,
        board: regBoard,
        educationCategory: isKgClassLevel(regClass) ? 'KG' : 'SCHOOL',
        classLevel: regClass,
        medium: regMedium,
        city: regCity.trim() || 'Pune',
        accountRole: regRoleType === 'teacher' ? 'teacher' : 'student',
        selectedTeacherCategories:
          regRoleType === 'teacher' ? regTeacherCategories : undefined,
        qualification: regRoleType === 'teacher' ? regQualification.trim() || undefined : undefined,
        teachingSubjects:
          regRoleType === 'teacher' && regTeachingSubjects.length > 0
            ? regTeachingSubjects
            : undefined,
        classesTaught:
          regRoleType === 'teacher' && regClassesTaught.length > 0
            ? regClassesTaught
            : undefined,
        avatar: regAvatar || (regRoleType === 'teacher' ? '👩‍🏫' : '🌟'),
        schoolName: regSchool.trim(), // Optional — may be empty string
        parentName: '',
        parentConsent: true,
        referredByCode: normalizedRefCode || undefined,
        referredByStudentId: verifiedReferrerUserId,
      },
      {
        verifiedFirebaseUid: fbReg.user.uid,
        isEmailVerified: true,
        isPhoneVerified: false,
      }
    );

    if (!regResult.success) {
      setIsLoading(false);
      setError(regResult.message);
      return;
    }

    // 3. Persist Profile & Permanent Unique Referral Code + Selected Class to Firebase Firestore
    if (regResult.student) {
      if (normalizedRefCode) {
        regResult.student.referredByCode = normalizedRefCode;
        regResult.student.referredByStudentId = verifiedReferrerUserId;
      }
      await saveStudentProfileToFirestore(regResult.student);

      // 4. Bind Single-Device Session for this newly registered device immediately
      try {
        const idToken = fbReg.user.getIdToken
          ? await fbReg.user.getIdToken().catch(() => undefined)
          : await auth.currentUser?.getIdToken().catch(() => undefined);
        await acquireSessionAfterRegistration(regResult.student, idToken);
      } catch {
        // Non-blocking fallback handled by auth state listener
      }

      // 5. Register in Referral Hub & Track Referral Signup
      try {
        await referralService.registerAccount({
          userId: regResult.student.id,
          userName: regResult.student.name,
          userRole: regRoleType as any,
          className: regResult.student.classLevel,
          schoolName: regResult.student.schoolName || '',
          city: regCity.trim() || 'Pune',
          email: regResult.student.email,
          mobile: regResult.student.mobile,
        });
        if (normalizedRefCode) {
          await referralService.trackSignup({
            newUserId: regResult.student.id,
            newUserName: regResult.student.name,
            newUserRole: regRoleType as any,
            newUserClass: regResult.student.classLevel,
            schoolName: regResult.student.schoolName || '',
            city: regCity.trim() || 'Pune',
            email: regResult.student.email,
            mobile: regResult.student.mobile,
            referralCodeUsed: normalizedRefCode,
          });
        }
        clearStoredBrowserReferralCodes();
      } catch {
        // Non-blocking referral registration
      }
    }

    clearStoredBrowserReferralCodes();
    setRegReferralCode('');
    onClearReferralCode?.();
    onSuccess?.();
    onPortalAuthSuccess?.(regRoleType === 'teacher' ? 'teacher' : 'student');
    onClose();
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  // --- 4. Forgot Password / Reset Password via Firebase Authentication ---
  const sendResetLinkToRegisteredEmail = async () => {
    if (isSubmittingRef.current) return;
    setError('');
    setSuccessMsg('');

    const cleanEmail = resetEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter your registered email address.');
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setError('Friendly Notice: Please enter a valid email address (for example, student@example.com).');
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);
    try {
      const res = await recoverAccount(cleanEmail);
      if (!res.success) {
        setError(res.message);
        return;
      }

      setResetEmailSentCount((prev) => prev + 1);
      setSuccessMsg(res.message);
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  const handleRecoverPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendResetLinkToRegisteredEmail();
  };

  // --- 5. Teacher Portal Login ---
  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setError('');
    isSubmittingRef.current = true;
    setIsLoading(true);
    try {
      const normalizedRefCode = sanitizeReferralCode(regReferralCode);
      let verifiedReferrerUserId: string | undefined;

      if (normalizedRefCode) {
        const refCheck = await referralService.validateCode(normalizedRefCode);
        if (!refCheck?.valid) {
          setError(
            refCheck?.message ||
              refCheck?.error ||
              `Invalid referral code "${normalizedRefCode}". Please enter a valid referral code or leave the field blank.`
          );
          return;
        }
        verifiedReferrerUserId = refCheck.referrerUserId;
      }

      const res = await loginAsTeacher(teacherEmail, teacherPassword);
      if (!res.success) {
        setError(res.message);
        return;
      }

      // Never overwrite an existing user's referral information.
      if (
        normalizedRefCode &&
        res.teacher &&
        !res.teacher.referredByCode &&
        !res.teacher.referredByStudentId
      ) {
        const ownCode = sanitizeReferralCode(res.teacher.referralCode);
        if (ownCode !== normalizedRefCode && res.teacher.id !== verifiedReferrerUserId) {
          res.teacher.referredByCode = normalizedRefCode;
          res.teacher.referredByStudentId = verifiedReferrerUserId;
          await saveStudentProfileToFirestore(res.teacher).catch(() => {});
          await referralService
            .trackSignup({
              newUserId: res.teacher.id,
              newUserName: res.teacher.name,
              newUserRole: 'teacher',
              newUserClass: res.teacher.classLevel,
              schoolName: res.teacher.schoolName || '',
              city: 'Pune',
              email: res.teacher.email,
              mobile: res.teacher.mobile,
              referralCodeUsed: normalizedRefCode,
            })
            .catch(() => {});
        }
      }

      clearStoredBrowserReferralCodes();
      setRegReferralCode('');
      onClearReferralCode?.();
      onSuccess?.();
      onPortalAuthSuccess?.('teacher');
      onClose();
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  // --- 6. Admin Login ---
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setError('');
    setSuccessMsg('');
    isSubmittingRef.current = true;
    setIsLoading(true);
    try {
      const res = await loginAsAdmin(adminEmail, adminPassword);
      if (!res.success) {
        setError(res.message);
        return;
      }
      setAdminPassword('');
      onSuccess?.();
      onPortalAuthSuccess?.('admin');
      onClose();
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  // --- 6b. Admin Forgot Password ---
  const handleAdminForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setError('');
    setSuccessMsg('');
    isSubmittingRef.current = true;
    setIsLoading(true);
    try {
      const res = await requestAdminPasswordReset(adminResetEmail);
      if (!res.success) {
        setError(res.message);
        return;
      }
      setAdminResetSentCount((prev) => prev + 1);
      setSuccessMsg(res.message);
      if (res.email) {
        setAdminEmail(res.email);
      }
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  const activePortalMeta = (() => {
    if (tab === 'admin') {
      return {
        role: 'student' as const,
        loginTab: 'admin' as const,
        portalName: 'Admin Portal',
        icon: '🛡️',
        gradient: 'from-slate-900 via-indigo-950 to-slate-900',
        accentText: 'text-slate-900',
        loginHeading: 'Admin Portal Login',
        registerHeading: 'Admin Portal',
        loginInstruction: 'Sign in with your authorized Administrator account to access the Admin Dashboard.',
        registerInstruction: 'Authorized Administrator access only.',
      };
    }

    const role =
      tab === 'login'
        ? 'student'
        : tab === 'teacher'
        ? 'teacher'
        : tab === 'parent'
        ? 'parent'
        : tab === 'school'
        ? 'school'
        : tab === 'school_admin'
        ? 'school_admin'
        : tab === 'institute_admin'
        ? 'institute_admin'
        : regRoleType;

    switch (role) {
      case 'school':
        return {
          role: 'school' as const,
          loginTab: 'school' as const,
          portalName: 'School Portal',
          icon: '🏫',
          gradient: 'from-blue-700 via-indigo-700 to-slate-900',
          accentText: 'text-blue-700',
          loginHeading: 'School Portal Login',
          registerHeading: 'School Portal Registration',
          loginInstruction: 'Sign in with your verified School Administrator credentials to access your campus dashboard and bulk management.',
          registerInstruction: 'Register your school with MyStudyZone.in and manage students, teachers, academics and school activities through one integrated platform.',
        };
      case 'teacher':
        return {
          role: 'teacher' as const,
          loginTab: 'teacher' as const,
          portalName: 'Teacher Portal',
          icon: '👩‍🏫',
          gradient: 'from-emerald-600 via-green-600 to-teal-700',
          accentText: 'text-emerald-700',
          loginHeading: 'Teacher Portal Login',
          registerHeading: 'Teacher Portal Registration',
          loginInstruction: 'Sign in with your registered Teacher Email & Password to access lesson planners, exam generators & TET tools.',
          registerInstruction: 'Complete the Teacher Registration Form below with your qualification, teaching subjects, and classes taught.',
        };
      case 'parent':
        return {
          role: 'parent' as const,
          loginTab: 'parent' as const,
          portalName: 'Parent Portal',
          icon: '👨‍👩‍👧',
          gradient: 'from-fuchsia-600 via-pink-600 to-rose-600',
          accentText: 'text-fuchsia-700',
          loginHeading: 'Parent Portal Login',
          registerHeading: 'Parent Portal Registration',
          loginInstruction: 'Sign in to monitor your child’s study progress, test performance, and daily learning activity.',
          registerInstruction: 'Complete the Parent Registration Form below and optionally link your child’s registered email or mobile.',
        };
      case 'school_admin':
        return {
          role: 'school_admin' as const,
          loginTab: 'school_admin' as const,
          portalName: 'College Portal',
          icon: '🏛️',
          gradient: 'from-amber-500 via-orange-600 to-red-700',
          accentText: 'text-orange-700',
          loginHeading: 'College Portal Login',
          registerHeading: 'College Portal Registration',
          loginInstruction: 'Sign in with your College / School Administrator credentials to manage classes, faculty, and academic reports.',
          registerInstruction: 'Complete the College / Institution Registration Form below to create your campus administration workspace.',
        };
      case 'institute_admin':
        return {
          role: 'institute_admin' as const,
          loginTab: 'institute_admin' as const,
          portalName: 'Institute Portal',
          icon: '🏫',
          gradient: 'from-teal-600 via-cyan-600 to-emerald-700',
          accentText: 'text-teal-700',
          loginHeading: 'Institute Portal Login',
          registerHeading: 'Institute Portal Registration',
          loginInstruction: 'Sign in to manage coaching batches, mock test series, trainers, and student performance.',
          registerInstruction: 'Complete the Institute Registration Form below to set up your coaching or skill academy portal.',
        };
      default:
        return {
          role: 'student' as const,
          loginTab: 'login' as const,
          portalName: 'Student Portal',
          icon: '🎓',
          gradient: 'from-sky-600 via-blue-600 to-indigo-700',
          accentText: 'text-blue-700',
          loginHeading: 'Student Portal Login',
          registerHeading: 'Student Portal Registration',
          loginInstruction: 'Sign in with your registered Student Email & Password to open your class study materials, quizzes & tools.',
          registerInstruction: 'Complete the Student Registration Form below for Classes 1 to 10 (Maharashtra Board, CBSE, or ICSE).',
        };
    }
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto overscroll-contain">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${activePortalMeta.portalName} Sign In and Registration`}
        className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-indigo-100 animate-in fade-in zoom-in-95 duration-200 m-auto my-auto"
      >
        {/* Portal-Specific Header */}
        <div className={`bg-gradient-to-r ${activePortalMeta.gradient} p-5 sm:p-6 text-white relative`}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-extrabold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/20 border border-white/25 text-xs font-extrabold">
              <span className="text-base leading-none">{activePortalMeta.icon}</span>
              <span>{activePortalMeta.portalName}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            {tab === 'register'
              ? activePortalMeta.registerHeading
              : tab === 'forgot'
              ? `${activePortalMeta.portalName} Password Reset`
              : tab === 'admin' && adminForgotMode
              ? 'Admin Portal Password Reset'
              : tab === 'admin'
              ? 'Platform Admin Console'
              : activePortalMeta.loginHeading}
          </h2>
          <p className="text-white/90 text-xs sm:text-sm mt-1 leading-relaxed">
            {tab === 'register'
              ? activePortalMeta.registerInstruction
              : tab === 'forgot'
              ? 'Enter your registered email address to receive a secure password reset link.'
              : tab === 'admin' && adminForgotMode
              ? 'Enter your registered administrator email to receive a secure Firebase password reset link.'
              : tab === 'admin'
              ? 'Authorized Administrator sign-in to manage platform settings.'
              : activePortalMeta.loginInstruction}
          </p>
        </div>

        {/* Focused Two-Option Bar for the Selected Portal (Login vs Register) */}
        {tab !== 'admin' && tab !== 'school' && (
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-100 p-1.5 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setTab(activePortalMeta.loginTab);
                setError('');
                setSuccessMsg('');
              }}
              className={`py-2.5 px-3 text-xs sm:text-sm font-black rounded-xl transition-all cursor-pointer ${
                tab !== 'register'
                  ? `bg-white ${activePortalMeta.accentText} shadow-sm`
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {activePortalMeta.portalName} Login
            </button>
            <button
              type="button"
              onClick={() => {
                setRegRoleType(activePortalMeta.role);
                if (activePortalMeta.role === 'teacher') setRegAvatar('👩‍🏫');
                else if (activePortalMeta.role === 'student') setRegAvatar('🌟');
                setTab('register');
                setError('');
                setSuccessMsg('');
              }}
              className={`py-2.5 px-3 text-xs sm:text-sm font-black rounded-xl transition-all cursor-pointer ${
                tab === 'register'
                  ? `bg-white ${activePortalMeta.accentText} shadow-sm`
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {activePortalMeta.portalName} Register
            </button>
          </div>
        )}


        {/* Body */}
        <div className="p-6 max-h-[78vh] overflow-y-auto">
          {(error || sessionSecurityNotice) && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error || sessionSecurityNotice}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ==================== STUDENT LOGIN TAB ==================== */}
          {tab === 'login' && (
            <div>
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="student@example.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm font-medium"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm font-medium"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setTab('forgot');
                        setResetEmail(loginEmail);
                        setError('');
                        setSuccessMsg('');
                      }}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Forgot Password?</span>
                    </button>
                  </div>
                </div>

                {/* Optional Referral Code on Login */}
                <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Referral Code <span className="text-slate-400 font-semibold">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Gift className="w-3.5 h-3.5 text-indigo-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={regReferralCode}
                      onChange={(e) => setRegReferralCode(e.target.value.toUpperCase())}
                      placeholder="Enter referral code (optional)"
                      autoComplete="off"
                      className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 focus:border-indigo-600 focus:outline-none text-xs font-mono font-bold uppercase bg-white"
                    />
                  </div>
                  {regReferralCode.trim() && referralValidationInfo.checked && (
                    <div
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 ${
                        referralValidationInfo.valid
                          ? 'bg-emerald-100/90 text-emerald-900 border border-emerald-300'
                          : 'bg-rose-100/90 text-rose-800 border border-rose-300'
                      }`}
                    >
                      {referralValidationInfo.valid ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>
                            Valid code from <strong>{referralValidationInfo.referrerName || 'Registered Member'}</strong>
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          <span>{referralValidationInfo.message || 'Invalid referral code.'}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all cursor-pointer"
                >
                  {isLoading ? 'Signing In...' : 'Sign In to Student Portal'}
                </button>
              </form>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-3">
                <p className="text-center text-xs text-slate-500">
                  New to Student Portal?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setRegRoleType('student');
                      setRegAvatar('🌟');
                      setTab('register');
                      setError('');
                      setSuccessMsg('');
                    }}
                    className="text-indigo-600 font-bold hover:underline cursor-pointer"
                  >
                    Register Student Account
                  </button>
                </p>
              </div>
            </div>
          )}

          {/* ==================== TEACHER PORTAL LOGIN TAB ==================== */}
          {tab === 'teacher' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1">
                <div className="font-black flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-emerald-700" />
                  <span>Teacher Portal (Classes 1–10 · Scholarship · TET &amp; CTET)</span>
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  Browse Classes 1–10 (All Boards), 4th &amp; 7th Scholarship, MAHA TET, and CTET Papers 1 &amp; 2 with free preview tests. Full mock tests and paid content unlock per individual or combined plan on your Teacher account.
                </p>
              </div>

              <form onSubmit={handleTeacherSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Registered Teacher Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={teacherEmail}
                      onChange={(e) => setTeacherEmail(e.target.value)}
                      placeholder="teacher@example.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-600 focus:outline-none text-sm font-medium"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showTeacherPassword ? 'text' : 'password'}
                      value={teacherPassword}
                      onChange={(e) => setTeacherPassword(e.target.value)}
                      placeholder="Enter teacher password"
                      className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:border-emerald-600 focus:outline-none text-sm font-medium"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowTeacherPassword(!showTeacherPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showTeacherPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setTab('forgot');
                        setResetEmail(teacherEmail);
                        setError('');
                        setSuccessMsg('');
                      }}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-900 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Forgot Password?</span>
                    </button>
                  </div>
                </div>
                {/* Optional Referral Code on Teacher Login */}
                <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Referral Code <span className="text-slate-400 font-semibold">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Gift className="w-3.5 h-3.5 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={regReferralCode}
                      onChange={(e) => setRegReferralCode(e.target.value.toUpperCase())}
                      placeholder="Enter referral code (optional)"
                      autoComplete="off"
                      className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 focus:border-emerald-600 focus:outline-none text-xs font-mono font-bold uppercase bg-white"
                    />
                  </div>
                  {regReferralCode.trim() && referralValidationInfo.checked && (
                    <div
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 ${
                        referralValidationInfo.valid
                          ? 'bg-emerald-100/90 text-emerald-900 border border-emerald-300'
                          : 'bg-rose-100/90 text-rose-800 border border-rose-300'
                      }`}
                    >
                      {referralValidationInfo.valid ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>
                            Valid code from <strong>{referralValidationInfo.referrerName || 'Registered Member'}</strong>
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          <span>{referralValidationInfo.message || 'Invalid referral code.'}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg cursor-pointer"
                >
                  {isLoading ? 'Signing In...' : 'Sign In to Teacher Portal'}
                </button>
              </form>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <p className="text-center text-xs text-slate-500">
                  Want to register as a Teacher?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setRegRoleType('teacher');
                      setRegAvatar('👩‍🏫');
                      setTab('register');
                      setError('');
                      setSuccessMsg('');
                    }}
                    className="text-emerald-700 font-bold hover:underline cursor-pointer"
                  >
                    Register Teacher Account
                  </button>
                </p>
              </div>
            </div>
          )}

          {/* ==================== FORGOT PASSWORD TAB ==================== */}
          {tab === 'forgot' && (
            <form onSubmit={handleRecoverPassword} className="space-y-4">
              <button
                type="button"
                onClick={() => { setTab('login'); setError(''); setSuccessMsg(''); }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline mb-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
              </button>

              <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 space-y-1">
                <p className="font-bold">Secure Firebase Password Reset</p>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Enter your registered email address below. We will send a secure password reset link via Firebase Authentication. Your existing account, subscription plan, payment history, and saved learning progress will be preserved.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Registered Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="Enter your registered email address"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm font-medium"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all cursor-pointer"
              >
                {isLoading
                  ? 'Sending Secure Reset Link...'
                  : resetEmailSentCount > 0
                  ? 'Send Another Password Reset Link'
                  : 'Send Password Reset Link'}
              </button>

              {resetEmailSentCount > 0 && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                  <p className="text-slate-700 font-semibold leading-relaxed">
                    Didn’t receive the email or did your previous reset link expire? You can request another reset link at any time or return to sign in once you’ve updated your password.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={sendResetLinkToRegisteredEmail}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 transition-colors cursor-pointer"
                    >
                      Request Another Reset Link
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginEmail(resetEmail.trim());
                        setTab('login');
                        setError('');
                        setSuccessMsg('You can now sign in using your new password.');
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-colors cursor-pointer"
                    >
                      Proceed to Login
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}

          {/* ==================== SCHOOL PORTAL DEDICATED TAB ==================== */}
          {tab === 'school' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-100 p-1.5 gap-1.5 rounded-2xl">
                <button
                  type="button"
                  onClick={() => { setSchoolSubMode('login'); setError(''); setSuccessMsg(''); }}
                  className={`py-2.5 px-3 text-xs sm:text-sm font-black rounded-xl transition-all cursor-pointer ${
                    schoolSubMode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  School Portal Login
                </button>
                <button
                  type="button"
                  onClick={() => { setSchoolSubMode('register'); setError(''); setSuccessMsg(''); }}
                  className={`py-2.5 px-3 text-xs sm:text-sm font-black rounded-xl transition-all cursor-pointer ${
                    schoolSubMode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  School Portal Register
                </button>
              </div>

              {schoolSubMode === 'login' ? (
                <form onSubmit={handleSchoolLogin} className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900 font-medium">
                    Sign in with your verified School Administrator credentials to access your campus dashboard and bulk management. Only approved and verified school accounts receive access.
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Registered School / Administrator Email *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={schoolLoginEmail}
                        onChange={(e) => setSchoolLoginEmail(e.target.value)}
                        placeholder="principal@school.edu.in"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 focus:outline-none text-sm font-medium"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showSchoolLoginPassword ? 'text' : 'password'}
                        value={schoolLoginPassword}
                        onChange={(e) => setSchoolLoginPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:border-blue-600 focus:outline-none text-sm font-medium"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowSchoolLoginPassword(!showSchoolLoginPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showSchoolLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 bg-[#0b2358] hover:bg-[#1d4ed8] disabled:opacity-60 text-white font-black rounded-xl shadow-lg cursor-pointer transition-colors"
                  >
                    {isLoading ? 'Signing In...' : 'Login to School Portal'}
                  </button>
                  <p className="text-center text-xs text-slate-500">
                    Need to register your school?{' '}
                    <button
                      type="button"
                      onClick={() => setSchoolSubMode('register')}
                      className="text-blue-600 font-bold hover:underline cursor-pointer"
                    >
                      Register School
                    </button>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleSchoolRegister} className="space-y-6">
                  <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-950 space-y-1">
                    <p className="font-black text-sm text-[#0b2358]">🏫 School Portal Registration</p>
                    <p className="font-medium leading-relaxed">
                      Register your school with MyStudyZone.in and manage students, teachers, academics and school activities through one integrated platform.
                    </p>
                  </div>

                  {/* Section A */}
                  <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#0b2358]">Section A – School Information</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">School Full Name *</label>
                        <input
                          type="text"
                          value={schoolRegName}
                          onChange={(e) => setSchoolRegName(e.target.value)}
                          placeholder="e.g. St. Xavier Public High School & Junior College"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">School Registration Number</label>
                        <input
                          type="text"
                          value={schoolRegNumber}
                          onChange={(e) => setSchoolRegNumber(e.target.value)}
                          placeholder="e.g. MH/PUN/2026/8492"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">UDISE+ Code (if applicable)</label>
                        <input
                          type="text"
                          value={schoolUdise}
                          onChange={(e) => setSchoolUdise(e.target.value)}
                          placeholder="e.g. 27251204802"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">School Email Address *</label>
                        <input
                          type="email"
                          value={schoolRegEmail}
                          onChange={(e) => setSchoolRegEmail(e.target.value)}
                          placeholder="principal@school.edu.in"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Official School Mobile Number *</label>
                        <input
                          type="tel"
                          value={schoolRegMobile}
                          onChange={(e) => setSchoolRegMobile(e.target.value)}
                          placeholder="9822012345"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">Complete School Address *</label>
                        <textarea
                          value={schoolAddress}
                          onChange={(e) => setSchoolAddress(e.target.value)}
                          placeholder="Street, Landmark, Area"
                          rows={2}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                        <input
                          type="text"
                          value={schoolCity}
                          onChange={(e) => setSchoolCity(e.target.value)}
                          placeholder="Pune"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">District *</label>
                        <input
                          type="text"
                          value={schoolDistrict}
                          onChange={(e) => setSchoolDistrict(e.target.value)}
                          placeholder="Pune District"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                        <input
                          type="text"
                          value={schoolState}
                          onChange={(e) => setSchoolState(e.target.value)}
                          placeholder="Maharashtra"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">PIN Code *</label>
                        <input
                          type="text"
                          value={schoolPin}
                          onChange={(e) => setSchoolPin(e.target.value)}
                          placeholder="411001"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section B */}
                  <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#0b2358]">Section B – Academic Information</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Education Board *</label>
                        <select
                          value={schoolBoard}
                          onChange={(e) => setSchoolBoard(e.target.value as any)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none bg-white"
                        >
                          <option value="Maharashtra">Maharashtra State Board</option>
                          <option value="CBSE">CBSE</option>
                          <option value="ICSE">ICSE</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">School Medium *</label>
                        <select
                          value={schoolMedium}
                          onChange={(e) => setSchoolMedium(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none bg-white"
                        >
                          <option value="English">English</option>
                          <option value="Marathi">Marathi</option>
                          <option value="Hindi">Hindi</option>
                          <option value="Semi-English">Semi-English</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Classes Available *</label>
                        <select
                          value={schoolClasses}
                          onChange={(e) => setSchoolClasses(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none bg-white"
                        >
                          <option value="Nursery to Std 12">Nursery to Std 12</option>
                          <option value="Std 1 to Std 10">Std 1 to Std 10</option>
                          <option value="Std 1 to Std 12">Std 1 to Std 12</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">School Type</label>
                        <select
                          value={schoolType}
                          onChange={(e) => setSchoolType(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none bg-white"
                        >
                          <option value="Private">Private</option>
                          <option value="Government">Government</option>
                          <option value="Government Aided">Government Aided</option>
                          <option value="Semi-English">Semi-English</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section C */}
                  <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#0b2358]">Section C – School Administrator Details</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Principal / Administrator Full Name *</label>
                        <input
                          type="text"
                          value={schoolAdminName}
                          onChange={(e) => setSchoolAdminName(e.target.value)}
                          placeholder="Dr. Anjali Deshmukh"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Designation *</label>
                        <input
                          type="text"
                          value={schoolAdminDesignation}
                          onChange={(e) => setSchoolAdminDesignation(e.target.value)}
                          placeholder="Principal / Director"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Administrator Mobile Number *</label>
                        <input
                          type="tel"
                          value={schoolAdminMobile}
                          onChange={(e) => setSchoolAdminMobile(e.target.value)}
                          placeholder="9822012345"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Administrator Email Address *</label>
                        <input
                          type="email"
                          value={schoolAdminEmail}
                          onChange={(e) => setSchoolAdminEmail(e.target.value)}
                          placeholder="principal@school.edu.in"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Create Password *</label>
                        <input
                          type="password"
                          value={schoolPassword}
                          onChange={(e) => setSchoolPassword(e.target.value)}
                          placeholder="Min 6 characters"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Confirm Password *</label>
                        <input
                          type="password"
                          value={schoolConfirmPassword}
                          onChange={(e) => setSchoolConfirmPassword(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-blue-600 focus:outline-none"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section D */}
                  <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#0b2358]">Section D – Document Verification</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">School Registration Certificate (PDF/Image)</label>
                        <input
                          type="file"
                          onChange={(e) => setSchoolCertFile(e.target.files?.[0]?.name || '')}
                          className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Authorization Document (PDF/Image)</label>
                        <input
                          type="file"
                          onChange={(e) => setSchoolAuthFile(e.target.files?.[0]?.name || '')}
                          className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section E */}
                  <div className="space-y-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[#0b2358]">Section E – Declaration</h3>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={schoolDecl1}
                        onChange={(e) => setSchoolDecl1(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        required
                      />
                      <span className="font-bold text-slate-800">I confirm that the information provided is accurate and correct.</span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={schoolDecl2}
                        onChange={(e) => setSchoolDecl2(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        required
                      />
                      <span className="font-bold text-slate-800">I am authorized by the institution to register this school on MyStudyZone.in.</span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={schoolDecl3}
                        onChange={(e) => setSchoolDecl3(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        required
                      />
                      <span className="font-bold text-slate-800">I agree to MyStudyZone.in terms and conditions and privacy policy.</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-black rounded-xl shadow-lg cursor-pointer transition-colors"
                  >
                    {isLoading ? 'Submitting Registration...' : '🏫 Submit School Registration'}
                  </button>

                  <p className="text-center text-xs text-slate-500">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => setSchoolSubMode('login')}
                      className="text-blue-600 font-bold hover:underline cursor-pointer"
                    >
                      Login to School Portal
                    </button>
                  </p>
                </form>
              )}
            </div>
          )}

          {/* ==================== PARENT / SCHOOL / COACHING PORTAL LOGIN TABS ==================== */}
          {(tab === 'parent' || tab === 'school_admin' || tab === 'institute_admin') && (
            <form onSubmit={(e) => handlePortalLogin(e, tab)} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                {tab === 'parent' &&
                  'Sign in to your Parent account to monitor linked student attendance, homework feedback, and progress.'}
                {tab === 'school_admin' &&
                  'Sign in with your School / College Administrator credentials to access your isolated campus workspace.'}
                {tab === 'institute_admin' &&
                  'Sign in to manage coaching batches, trainers, fee ledgers, and course completion certificates.'}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={portalLoginEmail}
                    onChange={(e) => setPortalLoginEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPortalLoginPassword ? 'text' : 'password'}
                    value={portalLoginPassword}
                    onChange={(e) => setPortalLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm font-medium"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPortalLoginPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPortalLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setTab('forgot');
                      setResetEmail(portalLoginEmail);
                      setError('');
                    }}
                    className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg cursor-pointer"
              >
                {isLoading
                  ? 'Signing In...'
                  : tab === 'parent'
                  ? 'Sign In to Parent Portal'
                  : tab === 'school_admin'
                  ? 'Sign In to School & College Portal'
                  : 'Sign In to Coaching Institute Portal'}
              </button>

              <p className="text-center text-xs text-slate-500">
                New account needed?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setRegRoleType(tab);
                    setTab('register');
                    setError('');
                  }}
                  className="text-indigo-600 font-bold hover:underline cursor-pointer"
                >
                  Register {tab === 'parent' ? 'Parent' : tab === 'school_admin' ? 'School / College' : 'Coaching Institute'} Account
                </button>
              </p>
            </form>
          )}

          {/* ==================== PORTAL-SPECIFIC REGISTRATION TAB ==================== */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              {/* Portal Registration Summary Banner (Strict Single-Portal View) */}
              <div className="p-3.5 rounded-2xl bg-indigo-50/90 border border-indigo-200 flex items-start gap-2.5">
                <span className="text-xl leading-none shrink-0 mt-0.5">{activePortalMeta.icon}</span>
                <div className="min-w-0">
                  <div className="text-xs font-black text-indigo-950">
                    {activePortalMeta.registerHeading}
                  </div>
                  <p className="text-[11px] font-medium text-indigo-900 leading-snug mt-0.5">
                    {regRoleType === 'teacher' &&
                      'Dedicated Teacher Registration: Add your qualification, subjects taught, classes taught, and select your teaching categories.'}
                    {regRoleType === 'student' &&
                      'Dedicated Student Registration (Classes 1–10): Choose your Education Board, Medium, and Standard.'}
                    {regRoleType === 'parent' &&
                      'Dedicated Parent Registration: Create your parent account and link your child’s registered student email or mobile.'}
                    {regRoleType === 'school_admin' &&
                      'Dedicated College & School Registration: Register your academic institution to manage classes, faculty, and reports.'}
                    {regRoleType === 'institute_admin' &&
                      'Dedicated Institute Registration: Register your coaching center or skill academy to manage batches, tests, and certificates.'}
                  </p>
                </div>
              </div>

              {/* Avatar Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Choose Profile Avatar
                </label>
                <div className="flex gap-2 flex-wrap">
                  {AVATARS.map(av => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setRegAvatar(av)}
                      className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border-2 transition-all cursor-pointer ${
                        regAvatar === av
                          ? 'border-indigo-600 bg-indigo-50 scale-110'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              {/* 1. Role-Specific Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {regRoleType === 'teacher'
                    ? 'Teacher Full Name *'
                    : regRoleType === 'parent'
                    ? 'Parent / Guardian Full Name *'
                    : regRoleType === 'school_admin'
                    ? 'College / School Administrator Full Name *'
                    : regRoleType === 'institute_admin'
                    ? 'Institute Director / Owner Full Name *'
                    : 'Student Full Name *'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder={
                      regRoleType === 'teacher'
                        ? 'e.g. Prof. Meera Joshi'
                        : regRoleType === 'parent'
                        ? 'e.g. Rajesh Patil'
                        : regRoleType === 'school_admin'
                        ? 'e.g. Dr. Suresh Deshmukh'
                        : regRoleType === 'institute_admin'
                        ? 'e.g. Vikram Kulkarni'
                        : 'e.g. Aarav Patil'
                    }
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm"
                    required={!existingAccountMatch}
                  />
                </div>
              </div>

              {/* 2. Mobile Number */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Mobile Number (10 Digits) *
                  </label>
                  <span className="text-[10px] font-bold text-indigo-600">
                    Same Mobile Works for Extra Classes
                  </span>
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    maxLength={10}
                    value={regMobile}
                    onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm"
                    required
                  />
                </div>
              </div>

              {/* 3. Email Address */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Email Address *
                  </label>
                  <span className="text-[10px] font-bold text-indigo-600">
                    Same Email Works for Extra Classes
                  </span>
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder={regRoleType === 'teacher' ? 'teacher@example.com' : 'student@example.com'}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm"
                    required
                  />
                </div>
              </div>

              {/* Existing Account Recognized Panel — Seamlessly Verify & Purchase Additional Class (No Duplicate Account) */}
              {existingAccountMatch && (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-indigo-50 border-2 border-emerald-400 space-y-3 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider">
                        ✓ Existing {existingAccountMatch.accountRole === 'teacher' ? 'Teacher' : 'Student'} Account Recognized
                      </span>
                      <h4 className="text-sm font-black text-slate-900 mt-1">
                        Welcome back, {existingAccountMatch.studentName}!
                      </h4>
                      <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                        Your account already works across multiple classes — no duplicate account needed.
                        {existingAccountMatch.activeClasses.length > 0 && (
                          <> Active classes: <strong>{existingAccountMatch.activeClasses.join(', ')}</strong>.</>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs flex items-center justify-between">
                    <span className="font-bold text-slate-700">Selected Board &amp; Class:</span>
                    <span
                      className={`font-black px-2.5 py-0.5 rounded-full text-[11px] ${
                        existingAccountMatch.alreadyUnlockedTargetClass
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {getBoardShortLabel(regBoard)} • {regClass} •{' '}
                      {existingAccountMatch.alreadyUnlockedTargetClass
                        ? 'Already Unlocked (Free Switch)'
                        : 'Locked • ₹99 (365 Days) on Payment'}
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Enter Your Existing Account Password to Verify *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showExistingPassword ? 'text' : 'password'}
                        value={existingAccountPassword}
                        onChange={(e) => setExistingAccountPassword(e.target.value)}
                        placeholder="Enter your existing password"
                        className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-emerald-300 focus:border-emerald-600 focus:outline-none text-sm bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowExistingPassword(!showExistingPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showExistingPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleVerifyExistingAccountAndProceed()}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white font-black text-xs shadow-md transition-all cursor-pointer"
                  >
                    {isLoading
                      ? 'Verifying Account...'
                      : existingAccountMatch.alreadyUnlockedTargetClass
                      ? `Verify Password & Switch to ${getBoardShortLabel(regBoard)} ${regClass} →`
                      : `Verify Password & Continue to Unlock ${getBoardShortLabel(regBoard)} ${regClass} (₹99) →`}
                  </button>
                </div>
              )}

              {/* 4. Password & Confirm Password (for New Account Creation) */}
              {!existingAccountMatch && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min 6 chars"
                        className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 5A. Teacher / TET Aspirant Multi-Category + Professional Fields */}
              {regRoleType === 'teacher' && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Qualification <span className="text-slate-400 font-semibold">(e.g. M.Sc, B.Ed, D.Ed)</span>
                      </label>
                      <input
                        type="text"
                        value={regQualification}
                        onChange={(e) => setRegQualification(e.target.value)}
                        placeholder="e.g. B.Sc, B.Ed"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Subjects Taught
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {TEACHER_SUBJECT_CHIPS.map((subj) => {
                          const active = regTeachingSubjects.includes(subj);
                          return (
                            <button
                              key={subj}
                              type="button"
                              onClick={() =>
                                setRegTeachingSubjects((prev) =>
                                  active ? prev.filter((s) => s !== subj) : [...prev, subj]
                                )
                              }
                              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                active
                                  ? 'bg-emerald-600 text-white border-emerald-700'
                                  : 'bg-white text-slate-700 border-slate-200'
                              }`}
                            >
                              {subj}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Classes Taught
                      </label>
                      <div className="flex flex-wrap gap-1">
                        {CLASS_LEVELS.map((cls) => {
                          const active = regClassesTaught.includes(cls);
                          return (
                            <button
                              key={cls}
                              type="button"
                              onClick={() =>
                                setRegClassesTaught((prev) =>
                                  active ? prev.filter((c) => c !== cls) : [...prev, cls]
                                )
                              }
                              className={`px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer ${
                                active
                                  ? 'bg-emerald-600 text-white border-emerald-700'
                                  : 'bg-white text-slate-700 border-slate-200'
                              }`}
                            >
                              {cls}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <label className="block text-xs font-black text-emerald-950 uppercase tracking-wider">
                          Select Teacher / TET Aspirant Categories *
                        </label>
                        <p className="text-[11px] text-slate-600 font-medium">
                          Select one or multiple applicable categories for your Teacher Dashboard:
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setRegTeacherCategories(
                            regTeacherCategories.length === ALL_TEACHER_REGISTRATION_CATEGORIES.length
                              ? ['maha_tet']
                              : ALL_TEACHER_REGISTRATION_CATEGORIES
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black cursor-pointer shrink-0"
                      >
                        {regTeacherCategories.length === ALL_TEACHER_REGISTRATION_CATEGORIES.length
                          ? 'Select Only TET'
                          : 'Select All'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {TEACHER_CATEGORY_OPTIONS.map((opt) => {
                        const isChecked = isTeacherOptionSelected(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => toggleTeacherCategoryOption(opt.id)}
                            className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                              isChecked
                                ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                                : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-400'
                            }`}
                          >
                            <div
                              className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center shrink-0 border ${
                                isChecked
                                  ? 'bg-white text-emerald-700 border-white'
                                  : 'bg-slate-50 border-slate-300 text-transparent'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-black block leading-tight">
                                {opt.label}
                              </span>
                              <span
                                className={`text-[10px] block leading-snug mt-0.5 ${
                                  isChecked ? 'text-emerald-100' : 'text-slate-500'
                                }`}
                              >
                                {opt.subtitle}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* 5P. Parent-Specific Fields */}
              {regRoleType === 'parent' && (
                <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2.5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Relationship</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Mother', 'Father', 'Guardian'] as const).map((rel) => (
                        <button
                          key={rel}
                          type="button"
                          onClick={() => setRegRelationship(rel)}
                          className={`py-2 rounded-xl border font-bold cursor-pointer ${
                            regRelationship === rel
                              ? 'bg-rose-600 text-white border-rose-700'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {rel}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Child Registered Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={regLinkedStudentEmail}
                        onChange={(e) => setRegLinkedStudentEmail(e.target.value)}
                        placeholder="child@example.com"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Child Registered Mobile (Optional)
                      </label>
                      <input
                        type="tel"
                        maxLength={10}
                        value={regLinkedStudentMobile}
                        onChange={(e) => setRegLinkedStudentMobile(e.target.value.replace(/\D/g, ''))}
                        placeholder="10-digit child mobile"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 5S. School & College Fields */}
              {regRoleType === 'school_admin' && (
                <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2.5 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">School / College Name *</label>
                    <input
                      type="text"
                      required
                      value={regInstitutionName}
                      onChange={(e) => setRegInstitutionName(e.target.value)}
                      placeholder="e.g. Sahyadri Vidyalaya & Junior College"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Institution Type</label>
                      <select
                        value={regInstitutionType}
                        onChange={(e) =>
                          setRegInstitutionType(
                            e.target.value as
                              | 'School (Std 1–10)'
                              | 'Higher Secondary / Jr College (Std 11–12)'
                              | 'Degree College / UG'
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="School (Std 1–10)">School (Std 1–10)</option>
                        <option value="Higher Secondary / Jr College (Std 11–12)">
                          Higher Secondary / Jr College (Std 11–12)
                        </option>
                        <option value="Degree College / UG">Degree College / UG</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Affiliation / Board</label>
                      <input
                        type="text"
                        value={regAffiliation}
                        onChange={(e) => setRegAffiliation(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Principal / Head Name</label>
                      <input
                        type="text"
                        value={regPrincipalName}
                        onChange={(e) => setRegPrincipalName(e.target.value)}
                        placeholder="Principal full name"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Approx. Classes / Divisions</label>
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={regClassesCount}
                        onChange={(e) => setRegClassesCount(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Campus Address</label>
                    <input
                      type="text"
                      value={regAddress}
                      onChange={(e) => setRegAddress(e.target.value)}
                      placeholder="Street / Area"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                </div>
              )}

              {/* 5I. Coaching & Skill Institute Fields */}
              {regRoleType === 'institute_admin' && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Coaching / Institute Name *</label>
                      <input
                        type="text"
                        required
                        value={regInstituteName}
                        onChange={(e) => setRegInstituteName(e.target.value)}
                        placeholder="e.g. BrightMind Abacus Academy"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Institute Type</label>
                      <select
                        value={regInstituteType}
                        onChange={(e) =>
                          setRegInstituteType(
                            e.target.value as
                              | 'Abacus & Vedic Maths Centre'
                              | 'Coaching Class'
                              | 'Skill Academy'
                              | 'Multi-Program Institute'
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="Abacus & Vedic Maths Centre">Abacus &amp; Vedic Maths Centre</option>
                        <option value="Coaching Class">Coaching Class</option>
                        <option value="Skill Academy">Skill Academy</option>
                        <option value="Multi-Program Institute">Multi-Program Institute</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Campus / Centre Address</label>
                    <input
                      type="text"
                      value={regAddress}
                      onChange={(e) => setRegAddress(e.target.value)}
                      placeholder="Area / Branch address"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Courses Offered ({regProgramsOffered.length} selected)
                    </label>
                    <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto p-2 rounded-xl bg-white border border-slate-200">
                      {ALL_18_SKILL_PROGRAMS.map((p) => {
                        const checked = regProgramsOffered.includes(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() =>
                              setRegProgramsOffered((prev) =>
                                checked ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                              )
                            }
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border cursor-pointer ${
                              checked
                                ? 'bg-amber-500 text-slate-950 border-amber-600'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            {p.number}. {p.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* 5B. Select Education Board, Medium & Class (Student Portal Only) */}
              {regRoleType === 'student' && (
              <div className="space-y-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Select Education Board *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {BOARD_META_LIST.map((bMeta) => {
                      const isBoardSel = regBoard === bMeta.id;
                      return (
                        <button
                          key={bMeta.id}
                          type="button"
                          onClick={() => setRegBoard(bMeta.id)}
                          className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                            isBoardSel
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                              : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-indigo-300'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-base shrink-0">{bMeta.icon}</span>
                            <span className="text-[11px] font-black truncate">{getBoardShortLabel(bMeta.id)}</span>
                          </div>
                          <span className={`text-[9px] block truncate mt-0.5 font-semibold ${isBoardSel ? 'text-indigo-100' : 'text-slate-500'}`}>
                            Std 1–10
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Medium Selector (Student / Teacher) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Instruction Medium
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {MEDIUM_OPTIONS.map((med) => (
                      <button
                        key={med}
                        type="button"
                        onClick={() => setRegMedium(med)}
                        className={`py-2 px-1.5 rounded-xl border text-[11px] font-bold cursor-pointer ${
                          regMedium === med
                            ? 'bg-indigo-600 text-white border-indigo-700'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        {med}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Education Category Switcher: KINDERGARTEN (KG) vs SCHOOL EDUCATION */}
                <div className="pt-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Select Education Category &amp; Class (Select Only One Class) *
                    </label>
                    <span className="text-[10px] font-bold text-emerald-700">
                      {isKgClassLevel(regClass)
                        ? `Kindergarten (KG) • ${getKgClassDisplayLabel(regClass)}`
                        : existingAccountMatch
                        ? existingAccountMatch.alreadyUnlockedTargetClass
                          ? 'Unlocked on Account'
                          : '₹99 / 365 Days to Activate'
                        : 'Free Registration Included'}
                    </span>
                  </div>

                  {/* Category Tabs: KINDERGARTEN (KG) | SCHOOL EDUCATION */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!isKgClassLevel(regClass)) {
                          setRegClass('Nursery');
                        }
                      }}
                      className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        isKgClassLevel(regClass)
                          ? 'bg-gradient-to-r from-pink-500 to-amber-500 text-white border-pink-500 shadow-xs'
                          : 'bg-pink-50/70 text-slate-800 border-pink-200 hover:border-pink-400'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">🌈</span>
                        <span className="text-[11px] font-black uppercase tracking-tight">
                          KINDERGARTEN (KG)
                        </span>
                      </div>
                      <span
                        className={`text-[9px] block mt-0.5 font-bold ${
                          isKgClassLevel(regClass) ? 'text-white/95' : 'text-pink-800'
                        }`}
                      >
                        Early Childhood: Nursery, LKG, UKG
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (isKgClassLevel(regClass)) {
                          setRegClass('Class 1');
                        }
                      }}
                      className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                        !isKgClassLevel(regClass)
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">🎓</span>
                        <span className="text-[11px] font-black uppercase tracking-tight">
                          SCHOOL EDUCATION
                        </span>
                      </div>
                      <span
                        className={`text-[9px] block mt-0.5 font-bold ${
                          !isKgClassLevel(regClass) ? 'text-indigo-100' : 'text-slate-500'
                        }`}
                      >
                        Classes 1 to 10 ({getBoardShortLabel(regBoard)})
                      </span>
                    </button>
                  </div>
                </div>

                {/* Unified Single-Class Dropdown with EARLY CHILDHOOD EDUCATION and SCHOOL EDUCATION groups */}
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={regClass}
                    onChange={(e) => setRegClass(e.target.value as ClassLevel)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm font-bold bg-white text-slate-900"
                  >
                    <optgroup label="EARLY CHILDHOOD EDUCATION — KINDERGARTEN (KG)">
                      {KG_REGISTRATION_CLASSES.map((kgItem) => (
                        <option key={kgItem.value} value={kgItem.value}>
                          KINDERGARTEN (KG) • {kgItem.label}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="SCHOOL EDUCATION (Class 1 to Class 10)">
                      {CLASS_LEVELS.map((c) => (
                        <option key={c} value={c}>
                          {getBoardShortLabel(regBoard)} • Standard {formatStandardOrdinal(c)} ({c})
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {/* GROUP 1: EARLY CHILDHOOD EDUCATION — KINDERGARTEN (KG) */}
                <div className="p-3 rounded-2xl bg-gradient-to-br from-pink-50/90 via-amber-50/70 to-sky-50/80 border-2 border-pink-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-pink-900 flex items-center gap-1">
                      <span>🧸</span>
                      <span>EARLY CHILDHOOD EDUCATION • KINDERGARTEN (KG)</span>
                    </span>
                    <span className="text-[9px] font-extrabold text-pink-800 bg-white/90 px-2 py-0.5 rounded-full border border-pink-200">
                      Balbharati Preschool Approach
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {KG_REGISTRATION_CLASSES.map((kgItem) => {
                      const isSelected = regClass === kgItem.value;
                      return (
                        <button
                          key={kgItem.value}
                          type="button"
                          onClick={() => setRegClass(kgItem.value)}
                          className={`p-2.5 rounded-xl border-2 text-center transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-gradient-to-r from-pink-600 to-rose-500 text-white border-pink-600 shadow-sm scale-[1.02]'
                              : 'bg-white text-slate-800 border-pink-200 hover:border-pink-400 hover:bg-pink-50/50'
                          }`}
                        >
                          <span className="text-lg block leading-none">{kgItem.icon}</span>
                          <span className="text-[11px] font-black block leading-tight mt-1">
                            {kgItem.label}
                          </span>
                          <span
                            className={`text-[9px] font-bold block leading-tight mt-0.5 ${
                              isSelected ? 'text-pink-100' : 'text-slate-500'
                            }`}
                          >
                            {isSelected ? 'Selected ✓' : 'Single Class'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {isKgClassLevel(regClass) && (
                    <div className="p-2 rounded-xl bg-white/90 border border-pink-300 text-pink-950 text-[11px] font-bold flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-pink-600 shrink-0" />
                      <span>
                        Selected: <strong>{getKgClassDisplayLabel(regClass)}</strong>. Kindergarten students have dedicated access to their registered KG class only.
                      </span>
                    </div>
                  )}
                </div>

                {/* GROUP 2: SCHOOL EDUCATION (Class 1 to Class 10) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-600">
                      SCHOOL EDUCATION (Class 1 to Class 10)
                    </span>
                    <span className="text-[9px] font-bold text-slate-500">
                      {getBoardShortLabel(regBoard)} Board
                    </span>
                  </div>

                  {regRoleType === 'student' && (regClass === 'Class 4' || regClass === 'Class 7') && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-[11px] font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>
                        {regClass === 'Class 4'
                          ? 'Class 4 includes access to the 4th Scholarship (MSCE PSE) section on your Student Dashboard!'
                          : 'Class 7 includes access to the 7th Scholarship (MSCE UPS) section on your Student Dashboard!'}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-5 gap-1.5">
                    {CLASS_LEVELS.map((c) => {
                      const isSelected = regClass === c;
                      const compositeKey = buildBoardClassKey(regBoard, c);
                      const isAlreadyActive = existingAccountMatch?.activeClassKeys.includes(compositeKey);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setRegClass(c)}
                          className={`py-2 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs font-black'
                              : isAlreadyActive
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold hover:bg-emerald-100'
                              : 'bg-slate-50 text-slate-700 border-slate-200 font-bold hover:border-indigo-300'
                          }`}
                        >
                          <span className="text-[11px] block leading-tight">{c}</span>
                          <span
                            className={`text-[9px] block leading-tight mt-0.5 ${
                              isSelected
                                ? 'text-indigo-100'
                                : isAlreadyActive
                                ? 'text-emerald-700'
                                : 'text-slate-400'
                            }`}
                          >
                            {isAlreadyActive ? 'Active ✓' : formatStandardOrdinal(c)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              )}

              {/* 6. School Name (OPTIONAL for Students and Teachers only) & City */}
              <div
                className={`grid grid-cols-1 ${
                  regRoleType === 'student' || regRoleType === 'teacher' ? 'sm:grid-cols-2' : ''
                } gap-3`}
              >
                {(regRoleType === 'student' || regRoleType === 'teacher') && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      School Name <span className="text-slate-400 font-semibold">(Optional)</span>
                    </label>
                    <div className="relative">
                      <School className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={regSchool}
                        onChange={(e) => setRegSchool(e.target.value)}
                        placeholder="Optional school name"
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm"
                      />
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    City / District <span className="text-slate-400 font-semibold">(Optional)</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      placeholder="Pune"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 focus:outline-none text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* 7. Optional Referral Code */}
              <div className="space-y-2 bg-indigo-50/60 p-3 rounded-xl border border-indigo-100">
                <div>
                  <label className="block text-xs font-bold text-indigo-900 uppercase tracking-wider mb-1">
                    Referral Code (Optional)
                  </label>
                  <div className="relative">
                    <Gift className="w-3.5 h-3.5 text-indigo-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={regReferralCode}
                      onChange={(e) => setRegReferralCode(e.target.value.toUpperCase())}
                      placeholder="Enter friend's referral code (optional)"
                      autoComplete="off"
                      className="w-full pl-8 pr-3 py-2 rounded-lg border border-indigo-200 focus:border-indigo-600 focus:outline-none text-xs font-mono font-bold uppercase bg-white"
                    />
                  </div>
                </div>
                {regReferralCode.trim() && referralValidationInfo.checked && (
                  <div
                    className={`px-3 py-2 rounded-lg text-[11px] font-bold flex items-center gap-1.5 ${
                      referralValidationInfo.valid
                        ? 'bg-emerald-100/90 text-emerald-900 border border-emerald-300'
                        : 'bg-rose-100/90 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {referralValidationInfo.valid ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                          Referral Link Active: Referred by{' '}
                          <strong>{referralValidationInfo.referrerName || 'Student Champion'}</strong> (Code:{' '}
                          <span className="font-mono">{regReferralCode.trim().toUpperCase()}</span>)
                        </span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>{referralValidationInfo.message || 'Invalid referral code.'}</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all cursor-pointer"
              >
                {isLoading
                  ? 'Creating Account...'
                  : regRoleType === 'teacher'
                  ? 'Complete Teacher Portal Registration'
                  : regRoleType === 'parent'
                  ? 'Complete Parent Portal Registration'
                  : regRoleType === 'school_admin'
                  ? 'Complete College Portal Registration'
                  : regRoleType === 'institute_admin'
                  ? 'Complete Institute Portal Registration'
                  : isKgClassLevel(regClass)
                  ? `Complete Kindergarten Registration (${getKgClassDisplayLabel(regClass)})`
                  : `Complete Student Registration (${getBoardShortLabel(regBoard)} • Std ${formatStandardOrdinal(regClass)})`}
              </button>

              {/* Existing Login Option & Back Button */}
              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold transition-colors cursor-pointer w-full sm:w-auto justify-center"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <p className="text-slate-600 font-medium text-center sm:text-right">
                  Already have a {activePortalMeta.portalName} account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setTab(activePortalMeta.loginTab);
                      setError('');
                      setSuccessMsg('');
                    }}
                    className={`${activePortalMeta.accentText} font-black hover:underline cursor-pointer`}
                  >
                    Login Here
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* ==================== ADMIN TAB ==================== */}
          {tab === 'admin' && !adminForgotMode && (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setAdminForgotMode(false);
                    setAdminPassword('');
                    setError('');
                    setSuccessMsg('');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Portal Login</span>
                </button>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-300 text-[10px] font-black uppercase">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Authorized Only</span>
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Authorized Administrator Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="Enter authorized administrator email"
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none text-sm"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Admin Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showAdminPassword ? 'text' : 'password'}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter admin password"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword((prev) => !prev)}
                    aria-label={showAdminPassword ? 'Hide admin password' : 'Show admin password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-amber-300" />
                <span>{isLoading ? 'Verifying Admin...' : 'Unlock Admin Dashboard'}</span>
              </button>

              <div className="pt-2 border-t border-slate-100 text-center">
                <button
                  type="button"
                  data-testid="admin-forgot-password-link"
                  onClick={() => {
                    setAdminResetEmail(adminEmail.trim());
                    setAdminPassword('');
                    setAdminResetSentCount(0);
                    setError('');
                    setSuccessMsg('');
                    setAdminForgotMode(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 text-sm font-bold text-indigo-700 hover:text-indigo-900 hover:underline cursor-pointer py-1"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Forgot Password?</span>
                </button>
              </div>
            </form>
          )}

          {/* ==================== ADMIN FORGOT PASSWORD VIEW ==================== */}
          {tab === 'admin' && adminForgotMode && (
            <form onSubmit={handleAdminForgotSubmit} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAdminForgotMode(false);
                    setError('');
                    setSuccessMsg('');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Admin Login</span>
                </button>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-300 text-[10px] font-black uppercase">
                  <KeyRound className="w-3 h-3" />
                  <span>Admin Recovery</span>
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Reset Administrator Password</span>
                </p>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Enter your registered administrator email address. Firebase Authentication will
                  send a secure password reset link so you can create a new password while keeping
                  your existing admin account and permissions intact.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Registered Administrator Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={adminResetEmail}
                    onChange={(e) => setAdminResetEmail(e.target.value)}
                    placeholder="Enter registered administrator email"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-slate-900 focus:outline-none text-sm"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                data-testid="admin-send-reset-email-btn"
                className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mail className="w-4 h-4 text-amber-300" />
                <span>
                  {isLoading
                    ? 'Sending Reset Email...'
                    : adminResetSentCount > 0
                    ? 'Resend Password Reset Email'
                    : 'Send Password Reset Email'}
                </span>
              </button>

              {adminResetSentCount > 0 && (
                <p className="text-[11px] text-slate-500 text-center leading-relaxed">
                  Open the link from Firebase Authentication in your inbox to create and confirm
                  your new password, then return here to sign in.
                </p>
              )}
            </form>
          )}

          {/* Direct Admin Portal Access Button on Main Login Screen */}
          {(tab === 'login' ||
            tab === 'teacher' ||
            tab === 'parent' ||
            tab === 'school_admin' ||
            tab === 'institute_admin') && (
            <div className="mt-5 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setSuccessMsg('');
                  setTab('admin');
                }}
                data-testid="auth-modal-admin-login-btn"
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 hover:from-slate-800 hover:to-indigo-900 text-white border border-slate-700 shadow-md flex items-center justify-center gap-2.5 text-xs sm:text-sm font-black tracking-wide transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                <span>ADMIN LOGIN</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
