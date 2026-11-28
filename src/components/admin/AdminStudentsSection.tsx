import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  RefreshCw,
  Search,
  CheckCircle,
  ShieldAlert,
  ShieldCheck,
  X,
  GraduationCap,
  Smartphone,
  Monitor,
  Clock,
  Power,
  Layers,
  Printer,
  Download,
  Eye,
  RotateCcw,
  History,
  CreditCard,
  Filter,
  ArrowUpDown,
  Lock,
  UserCheck,
  FileSpreadsheet,
} from 'lucide-react';
import { UniversalPrintPreviewModal } from '../productivity/UniversalPrintPreviewModal';
import type { UniversalPdfDocument } from '../../utils/universalPdfPrintEngine';
import type {
  ClassLevel,
  DeviceSessionRecord,
  EducationBoard,
  PaymentTransaction,
  StudentProfile,
} from '../../types';
import { auth } from '../../services/firebase';
import {
  fetchAllDeviceSessionsForAdmin,
  adminTerminateUserSession,
  getAdminDeviceSessionDisplayInfo,
} from '../../services/deviceSessionService';
import {
  fetchBoundedStudentsForAdmin,
  fetchBoundedTransactionsForAdmin,
} from '../../services/adminFirestoreService';
import {
  ALL_BOARDS,
  ALL_CLASS_LEVELS,
  getAccountOverallSubscriptionSummary,
  getActivatedBoardClassesList,
  getBoardClassSubscriptionInfo,
  getBoardShortLabel,
  getPrimaryBaseBoard,
  getPrimaryBaseClass,
  getStudentPlanInfo,
  normalizeBoardValue,
} from '../../utils/subscriptionAccess';
import {
  auditStudentSubscriptionRecord,
  formatDateIstDisplay,
} from '../../utils/subscriptionDateUtils';
import {
  fetchAdminAccountGovernanceState,
  executeAuthorizedAdminAccountAction,
  getAccountProtectionStatusInfo,
  buildSanitizedAdminStudentsCsv,
  type AdminAccountAuditEntry,
  type AdminAccountGovernanceRecord,
  type AdminAccountStatus,
  type AdminAuditActionType,
} from '../../services/adminAccountGovernanceService';
import { ALL_ADMIN_CLASSES } from '../../utils/adminAnalytics';
import { AdminPagination } from './AdminPagination';

interface AdminStudentsSectionProps {
  studentsList: StudentProfile[];
  transactions?: PaymentTransaction[];
  selectedBoardWorkspace: 'all' | EducationBoard;
  onSelectBoardWorkspace: (board: 'all' | EducationBoard) => void;
  adminPromoteOrCorrectClass: (
    studentId: string,
    newClass: ClassLevel,
    reason: string,
    adminName?: string
  ) => { success: boolean; message: string };
  adminApplyApproved365DayMigration: (studentId: string) => {
    success: boolean;
    message: string;
  };
}

type PlanFilterOption = 'all' | 'paid_active' | 'lifetime_free' | 'paid_expired';
type AccountStatusFilterOption = 'all' | AdminAccountStatus;
type RegistrationDateFilterOption =
  | 'all'
  | 'last_7_days'
  | 'last_30_days'
  | 'last_90_days'
  | 'this_year'
  | 'custom';
type StudentSortOption = 'newest' | 'oldest' | 'active' | 'inactive';

interface PendingGovernanceModalState {
  actionType: AdminAuditActionType;
  title: string;
  subtitle: string;
  student: StudentProfile;
  defaultReason: string;
  proposedExpiryIso?: string | null;
}

function formatIstDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  try {
    return (
      new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(d) + ' IST'
    );
  } catch {
    return d.toISOString();
  }
}

function parseIsoTimestampMs(iso?: string | null): number {
  if (!iso) return 0;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export const AdminStudentsSection: React.FC<AdminStudentsSectionProps> = React.memo(
  ({
    studentsList,
    transactions = [],
    selectedBoardWorkspace,
    onSelectBoardWorkspace,
    adminPromoteOrCorrectClass,
    adminApplyApproved365DayMigration,
  }) => {
    const [remoteStudents, setRemoteStudents] = useState<StudentProfile[]>([]);
    const [remoteTransactions, setRemoteTransactions] = useState<PaymentTransaction[]>([]);
    const [isLoadingRemoteStudents, setIsLoadingRemoteStudents] = useState<boolean>(false);

    // Fast Search, Multi-Dimension Filters & Sorting State
    const [studentSearchInput, setStudentSearchInput] = useState<string>('');
    const [debouncedSearch, setDebouncedSearch] = useState<string>('');
    const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'teacher'>('all');
    const [classFilter, setClassFilter] = useState<'all' | ClassLevel>('all');
    const [planFilter, setPlanFilter] = useState<PlanFilterOption>('all');
    const [accountStatusFilter, setAccountStatusFilter] =
      useState<AccountStatusFilterOption>('all');
    const [regDateFilter, setRegDateFilter] = useState<RegistrationDateFilterOption>('all');
    const [customRegDateFrom, setCustomRegDateFrom] = useState<string>('');
    const [customRegDateTo, setCustomRegDateTo] = useState<string>('');
    const [sortBy, setSortBy] = useState<StudentSortOption>('newest');

    // Pagination State
    const [studentPage, setStudentPage] = useState<number>(1);
    const [studentPageSize, setStudentPageSize] = useState<number>(15);
    const [auditPage, setAuditPage] = useState<number>(1);
    const [auditPageSize, setAuditPageSize] = useState<number>(15);
    const [actionLogPage, setActionLogPage] = useState<number>(1);
    const [actionLogPageSize, setActionLogPageSize] = useState<number>(10);

    // Account Governance & Immutable Audit History State
    const [governanceMap, setGovernanceMap] = useState<
      Record<string, AdminAccountGovernanceRecord>
    >({});
    const [auditLogs, setAuditLogs] = useState<AdminAccountAuditEntry[]>([]);
    const [pendingGovernanceModal, setPendingGovernanceModal] =
      useState<PendingGovernanceModalState | null>(null);
    const [govActionReason, setGovActionReason] = useState<string>('');
    const [govAdminName, setGovAdminName] = useState<string>('Head Administrator');
    const [govExplicitConfirm, setGovExplicitConfirm] = useState<boolean>(false);
    const [isSubmittingGovAction, setIsSubmittingGovAction] = useState<boolean>(false);
    const [govModalError, setGovModalError] = useState<string | null>(null);

    // Authorized CSV Export Modal State (requires mandatory reason & explicit confirmation)
    const [showCsvExportModal, setShowCsvExportModal] = useState<boolean>(false);
    const [csvExportReason, setCsvExportReason] = useState<string>(
      'Authorized administrative student roster & subscription audit review'
    );
    const [csvExportAdminName, setCsvExportAdminName] = useState<string>('Head Administrator');
    const [csvExportConfirmed, setCsvExportConfirmed] = useState<boolean>(false);
    const [csvExportError, setCsvExportError] = useState<string | null>(null);

    // Complete Student Profile, Payment History & Audit Drawer State
    const [selectedProfileStudentId, setSelectedProfileStudentId] = useState<string | null>(null);

    const [subscriptionMigrationFeedback, setSubscriptionMigrationFeedback] = useState<{
      studentId: string;
      message: string;
      success: boolean;
    } | null>(null);

    // Secure Class Correction & Promotion Modal (with mandatory reason + explicit confirmation)
    const [editingStudent, setEditingStudent] = useState<StudentProfile | null>(null);
    const [targetNewClass, setTargetNewClass] = useState<ClassLevel>('Class 4');
    const [classChangeReason, setClassChangeReason] = useState<string>('Annual academic promotion');
    const [adminAuthName, setAdminAuthName] = useState<string>('Head Administrator');
    const [classChangeConfirmed, setClassChangeConfirmed] = useState<boolean>(false);
    const [classChangeFeedback, setClassChangeFeedback] = useState<{
      success: boolean;
      message: string;
    } | null>(null);

    // Single-Device Session Monitoring State
    const [deviceSessionsMap, setDeviceSessionsMap] = useState<Record<string, DeviceSessionRecord>>(
      {}
    );
    const [isLoadingSessions, setIsLoadingSessions] = useState<boolean>(false);
    const [sessionAdminFeedback, setSessionAdminFeedback] = useState<{
      success: boolean;
      message: string;
    } | null>(null);
    const [printPreviewDoc, setPrintPreviewDoc] = useState<UniversalPdfDocument | null>(null);

    useEffect(() => {
      const t = setTimeout(() => setDebouncedSearch(studentSearchInput.trim().toLowerCase()), 150);
      return () => clearTimeout(t);
    }, [studentSearchInput]);

    const loadDeviceSessions = useCallback(async (forceRefresh: boolean = false) => {
      setIsLoadingSessions(true);
      try {
        const token = await auth.currentUser?.getIdToken().catch(() => undefined);
        const sessions = await fetchAllDeviceSessionsForAdmin(token, forceRefresh);
        const mapped: Record<string, DeviceSessionRecord> = {};
        sessions.forEach((sess) => {
          if (sess.userId) mapped[sess.userId] = sess;
          if (sess.email) mapped[sess.email.trim().toLowerCase()] = sess;
        });
        setDeviceSessionsMap(mapped);
      } catch {
        // Keep existing state cleanly
      } finally {
        setIsLoadingSessions(false);
      }
    }, []);

    const loadBoundedStudents = useCallback(
      async (forceRefresh: boolean = false) => {
        setIsLoadingRemoteStudents(true);
        try {
          const [stuRes, txRes, govState] = await Promise.all([
            fetchBoundedStudentsForAdmin({
              boardFilter: selectedBoardWorkspace,
              pageSize: 200,
              forceRefresh,
            }),
            fetchBoundedTransactionsForAdmin({
              pageSize: 200,
              forceRefresh,
            }),
            fetchAdminAccountGovernanceState(),
          ]);
          if (stuRes.fromFirestore && stuRes.students.length > 0) {
            setRemoteStudents(stuRes.students);
          }
          if (txRes.fromFirestore && txRes.transactions.length > 0) {
            setRemoteTransactions(txRes.transactions);
          }
          setGovernanceMap(govState.governanceRecords);
          setAuditLogs(govState.auditLogs);
        } catch {
          // Local fallback remains intact
        } finally {
          setIsLoadingRemoteStudents(false);
        }
      },
      [selectedBoardWorkspace]
    );

    useEffect(() => {
      loadDeviceSessions(false);
      loadBoundedStudents(false);
    }, [loadDeviceSessions, loadBoundedStudents]);

    // Merge AppContext studentsList + bounded Firestore sync without duplicating IDs
    const mergedStudents = useMemo(() => {
      if (remoteStudents.length === 0) return studentsList;
      const byId = new Map<string, StudentProfile>();
      for (const s of remoteStudents) {
        if (s?.id) byId.set(s.id, s);
      }
      for (const s of studentsList) {
        if (s?.id) byId.set(s.id, s);
      }
      return Array.from(byId.values());
    }, [studentsList, remoteStudents]);

    // Merge transactions from AppContext and Firestore for student payment history
    const mergedTransactions = useMemo(() => {
      const byId = new Map<string, PaymentTransaction>();
      for (const t of remoteTransactions) {
        if (t?.id) byId.set(t.id, t);
      }
      for (const t of transactions) {
        if (t?.id) byId.set(t.id, t);
      }
      return Array.from(byId.values()).sort(
        (a, b) => parseIsoTimestampMs(b.createdAt) - parseIsoTimestampMs(a.createdAt)
      );
    }, [transactions, remoteTransactions]);

    // Combine server/local governance audit logs with historical classChangeLogs on student records
    const combinedAuditLogs = useMemo(() => {
      const list: AdminAccountAuditEntry[] = [...auditLogs];
      const seenKeys = new Set(list.map((l) => `${l.studentId}_${l.createdAt}_${l.actionType}`));
      for (const s of mergedStudents) {
        if (Array.isArray(s.classChangeLogs)) {
          for (const cLog of s.classChangeLogs) {
            const key = `${s.id}_${cLog.changedAt}_PROMOTE_OR_CORRECT_CLASS`;
            if (!seenKeys.has(key)) {
              seenKeys.add(key);
              list.push({
                id: `hist_${s.id}_${cLog.changedAt}`,
                createdAt: cLog.changedAt,
                actionType: 'PROMOTE_OR_CORRECT_CLASS',
                studentId: s.id,
                studentName: s.name,
                adminName: cLog.adminName || 'Head Administrator',
                adminEmail: 'ronakvarade2022@gmail.com',
                adminUid: 'admin',
                reason: cLog.reason || 'Academic grade update',
                previousStatus: cLog.oldClass,
                newStatus: cLog.newClass,
                details: `Class updated from ${cLog.oldClass} to ${cLog.newClass} (All profile & subscription records preserved).`,
                confirmed: true,
              });
            }
          }
        }
      }
      return list.sort(
        (a, b) => parseIsoTimestampMs(b.createdAt) - parseIsoTimestampMs(a.createdAt)
      );
    }, [auditLogs, mergedStudents]);

    const nowMs = Date.now();

    // Precompute account status, subscription summary, and session status for all loaded students
    const allStudentSummariesMap = useMemo(() => {
      const map = new Map<
        string,
        {
          accountProtection: ReturnType<typeof getAccountProtectionStatusInfo>;
          accountSummary: ReturnType<typeof getAccountOverallSubscriptionSummary>;
          sessionInfo: ReturnType<typeof getAdminDeviceSessionDisplayInfo>;
          deviceSess: DeviceSessionRecord | null;
          lastActivityMs: number;
          registeredMs: number;
        }
      >();
      for (const s of mergedStudents) {
        const accountProtection = getAccountProtectionStatusInfo(s, governanceMap[s.id]);
        const accountSummary = getAccountOverallSubscriptionSummary(s);
        const deviceSess =
          deviceSessionsMap[s.id] ||
          (s.email ? deviceSessionsMap[s.email.trim().toLowerCase()] : undefined) ||
          null;
        const sessionInfo = getAdminDeviceSessionDisplayInfo(deviceSess, nowMs);
        const lastActivityMs = Math.max(
          parseIsoTimestampMs(deviceSess?.lastActivityAt),
          parseIsoTimestampMs(deviceSess?.loginAt),
          parseIsoTimestampMs(s.lastActiveDate),
          parseIsoTimestampMs(s.registeredAt)
        );
        const registeredMs = parseIsoTimestampMs(s.registeredAt);
        map.set(s.id, {
          accountProtection,
          accountSummary,
          sessionInfo,
          deviceSess,
          lastActivityMs,
          registeredMs,
        });
      }
      return map;
    }, [mergedStudents, governanceMap, deviceSessionsMap, nowMs]);

    // Filter & sort students
    const filteredStudents = useMemo(() => {
      const currentYear = new Date().getFullYear();
      const fromMs = customRegDateFrom ? parseIsoTimestampMs(`${customRegDateFrom}T00:00:00`) : 0;
      const toMs = customRegDateTo ? parseIsoTimestampMs(`${customRegDateTo}T23:59:59.999`) : 0;

      const matching = mergedStudents.filter((s) => {
        const summaryData = allStudentSummariesMap.get(s.id);
        const accountProtection =
          summaryData?.accountProtection || getAccountProtectionStatusInfo(s, governanceMap[s.id]);
        const accountSummary =
          summaryData?.accountSummary || getAccountOverallSubscriptionSummary(s);

        // 1. Role Filter
        if (roleFilter === 'student' && s.accountRole === 'teacher') return false;
        if (roleFilter === 'teacher' && s.accountRole !== 'teacher') return false;

        // 2. Board Filter
        if (selectedBoardWorkspace !== 'all') {
          const baseBoard = normalizeBoardValue(s.board || s.primaryBoard || 'Maharashtra');
          const hasBoardSub =
            baseBoard === selectedBoardWorkspace ||
            accountSummary.activePaidBoardClasses.some((c) => c.board === selectedBoardWorkspace);
          if (!hasBoardSub) return false;
        }

        // 3. Class Filter
        if (classFilter !== 'all') {
          const matchesActiveOrBaseClass =
            s.classLevel === classFilter ||
            getPrimaryBaseClass(s) === classFilter ||
            accountSummary.activePaidBoardClasses.some((c) => c.classLevel === classFilter);
          if (!matchesActiveOrBaseClass) return false;
        }

        // 4. Subscription Plan Filter
        if (planFilter === 'paid_active' && !accountSummary.isPaidActive) return false;
        if (planFilter === 'lifetime_free' && !accountSummary.isLifetimeFree) return false;
        if (planFilter === 'paid_expired' && !accountSummary.isPaidPlanExpired) return false;

        // 5. Account Status Filter
        if (
          accountStatusFilter !== 'all' &&
          accountProtection.accountStatus !== accountStatusFilter
        ) {
          return false;
        }

        // 6. Registration Date Filter
        if (regDateFilter !== 'all') {
          const regMs = summaryData?.registeredMs || parseIsoTimestampMs(s.registeredAt);
          if (!regMs) return false;
          const ageMs = nowMs - regMs;
          if (regDateFilter === 'last_7_days' && ageMs > 7 * 86_400_000) return false;
          if (regDateFilter === 'last_30_days' && ageMs > 30 * 86_400_000) return false;
          if (regDateFilter === 'last_90_days' && ageMs > 90 * 86_400_000) return false;
          if (regDateFilter === 'this_year' && new Date(regMs).getFullYear() !== currentYear) {
            return false;
          }
          if (regDateFilter === 'custom') {
            if (fromMs > 0 && regMs < fromMs) return false;
            if (toMs > 0 && regMs > toMs) return false;
          }
        }

        // 7. Fast Search (Name, UID, Email, Mobile, School)
        if (debouncedSearch) {
          const nameHit = (s.name || '').toLowerCase().includes(debouncedSearch);
          const idHit = (s.id || '').toLowerCase().includes(debouncedSearch);
          const emailHit = (s.email || '').toLowerCase().includes(debouncedSearch);
          const mobileHit = (s.mobile || '').toLowerCase().includes(debouncedSearch);
          const schoolHit = (s.schoolName || '').toLowerCase().includes(debouncedSearch);
          if (!nameHit && !idHit && !emailHit && !mobileHit && !schoolHit) return false;
        }

        return true;
      });

      // Sort matching records
      return matching.sort((a, b) => {
        const metaA = allStudentSummariesMap.get(a.id);
        const metaB = allStudentSummariesMap.get(b.id);
        const regA = metaA?.registeredMs || 0;
        const regB = metaB?.registeredMs || 0;
        const actA = metaA?.lastActivityMs || 0;
        const actB = metaB?.lastActivityMs || 0;
        const sessActiveA = metaA?.sessionInfo.isSessionActive ? 1 : 0;
        const sessActiveB = metaB?.sessionInfo.isSessionActive ? 1 : 0;

        if (sortBy === 'newest') {
          return regB - regA;
        }
        if (sortBy === 'oldest') {
          return (regA || Number.MAX_SAFE_INTEGER) - (regB || Number.MAX_SAFE_INTEGER);
        }
        if (sortBy === 'active') {
          if (sessActiveB !== sessActiveA) return sessActiveB - sessActiveA;
          return actB - actA;
        }
        if (sortBy === 'inactive') {
          if (sessActiveA !== sessActiveB) return sessActiveA - sessActiveB;
          return (actA || 0) - (actB || 0);
        }
        return 0;
      });
    }, [
      mergedStudents,
      allStudentSummariesMap,
      governanceMap,
      roleFilter,
      selectedBoardWorkspace,
      classFilter,
      planFilter,
      accountStatusFilter,
      regDateFilter,
      customRegDateFrom,
      customRegDateTo,
      debouncedSearch,
      sortBy,
      nowMs,
    ]);

    useEffect(() => {
      setStudentPage(1);
      setAuditPage(1);
    }, [
      selectedBoardWorkspace,
      classFilter,
      planFilter,
      accountStatusFilter,
      regDateFilter,
      customRegDateFrom,
      customRegDateTo,
      debouncedSearch,
      roleFilter,
      sortBy,
    ]);

    const safeStudentPage = Math.min(
      studentPage,
      Math.max(1, Math.ceil(filteredStudents.length / studentPageSize))
    );
    const paginatedStudents = useMemo(() => {
      const start = (safeStudentPage - 1) * studentPageSize;
      return filteredStudents.slice(start, start + studentPageSize);
    }, [filteredStudents, safeStudentPage, studentPageSize]);

    const safeAuditPage = Math.min(
      auditPage,
      Math.max(1, Math.ceil(filteredStudents.length / auditPageSize))
    );
    const paginatedAuditStudents = useMemo(() => {
      const start = (safeAuditPage - 1) * auditPageSize;
      return filteredStudents.slice(start, start + auditPageSize);
    }, [filteredStudents, safeAuditPage, auditPageSize]);

    const safeActionLogPage = Math.min(
      actionLogPage,
      Math.max(1, Math.ceil(combinedAuditLogs.length / actionLogPageSize))
    );
    const paginatedActionLogs = useMemo(() => {
      const start = (safeActionLogPage - 1) * actionLogPageSize;
      return combinedAuditLogs.slice(start, start + actionLogPageSize);
    }, [combinedAuditLogs, safeActionLogPage, actionLogPageSize]);

    // Precompute expensive IST subscription & multi-board pill structures ONLY for the visible rows
    const visibleStudentMetaMap = useMemo(() => {
      const map = new Map<
        string,
        {
          accountProtection: ReturnType<typeof getAccountProtectionStatusInfo>;
          accountSummary: ReturnType<typeof getAccountOverallSubscriptionSummary>;
          planInfo: ReturnType<typeof getStudentPlanInfo>;
          audit: ReturnType<typeof auditStudentSubscriptionRecord>;
          activeBoardClasses: ReturnType<typeof getActivatedBoardClassesList>;
          expiredBoardClasses: ReturnType<typeof getBoardClassSubscriptionInfo>[];
        }
      >();
      for (const s of paginatedStudents) {
        const accountProtection = getAccountProtectionStatusInfo(s, governanceMap[s.id]);
        const accountSummary = getAccountOverallSubscriptionSummary(s);
        const effectiveAuditRecord =
          accountSummary.isPaidSubscriber && (!s.planPurchasedAt || !s.planExpiresAt)
            ? {
                ...s,
                plan:
                  accountSummary.isPaidActive || accountSummary.isPaidPlanExpired
                    ? ('premium' as const)
                    : s.plan,
                planPurchasedAt: s.planPurchasedAt || accountSummary.purchasedDateIso || undefined,
                planExpiresAt: s.planExpiresAt || accountSummary.expiryDateIso || undefined,
              }
            : s;
        map.set(s.id, {
          accountProtection,
          accountSummary,
          planInfo: getStudentPlanInfo(s),
          audit: auditStudentSubscriptionRecord(effectiveAuditRecord),
          activeBoardClasses: getActivatedBoardClassesList(s),
          expiredBoardClasses: ALL_BOARDS.flatMap((brd) =>
            ALL_CLASS_LEVELS.map((cls) => getBoardClassSubscriptionInfo(s, brd, cls))
          ).filter((c) => c.isExpired),
        });
      }
      return map;
    }, [paginatedStudents, governanceMap]);

    const visibleAuditMap = useMemo(() => {
      const map = new Map<string, ReturnType<typeof auditStudentSubscriptionRecord>>();
      for (const s of paginatedAuditStudents) {
        const existing = visibleStudentMetaMap.get(s.id)?.audit;
        if (existing) {
          map.set(s.id, existing);
        } else {
          const accountSummary = getAccountOverallSubscriptionSummary(s);
          const effectiveAuditRecord =
            accountSummary.isPaidSubscriber && (!s.planPurchasedAt || !s.planExpiresAt)
              ? {
                  ...s,
                  plan:
                    accountSummary.isPaidActive || accountSummary.isPaidPlanExpired
                      ? ('premium' as const)
                      : s.plan,
                  planPurchasedAt: s.planPurchasedAt || accountSummary.purchasedDateIso || undefined,
                  planExpiresAt: s.planExpiresAt || accountSummary.expiryDateIso || undefined,
                }
              : s;
          map.set(s.id, auditStudentSubscriptionRecord(effectiveAuditRecord));
        }
      }
      return map;
    }, [paginatedAuditStudents, visibleStudentMetaMap]);

    // Summary counters for top KPI bar
    const summaryMetrics = useMemo(() => {
      let paidActiveCount = 0;
      let lifetimeFreeCount = 0;
      let activeSessionCount = 0;
      for (const s of mergedStudents) {
        const meta = allStudentSummariesMap.get(s.id);
        if (meta?.accountSummary.isPaidActive) paidActiveCount += 1;
        if (meta?.accountSummary.isLifetimeFree) lifetimeFreeCount += 1;
        if (meta?.sessionInfo.isSessionActive) activeSessionCount += 1;
      }
      return {
        totalProtectedAccounts: mergedStudents.length,
        paidActiveCount,
        lifetimeFreeCount,
        activeSessionCount,
        totalAuditRecords: combinedAuditLogs.length,
      };
    }, [mergedStudents, allStudentSummariesMap, combinedAuditLogs]);

    const selectedProfileStudent = useMemo(
      () => mergedStudents.find((s) => s.id === selectedProfileStudentId) || null,
      [mergedStudents, selectedProfileStudentId]
    );

    const selectedStudentTransactions = useMemo(() => {
      if (!selectedProfileStudent) return [];
      const stuEmail = (selectedProfileStudent.email || '').trim().toLowerCase();
      const stuMobile = (selectedProfileStudent.mobile || '').replace(/\D+/g, '').slice(-10);
      return mergedTransactions.filter((t) => {
        if (t.studentId === selectedProfileStudent.id) return true;
        if (stuEmail && (t.parentEmail || '').trim().toLowerCase() === stuEmail) return true;
        if (
          stuMobile &&
          stuMobile.length === 10 &&
          (t.parentMobile || '').replace(/\D+/g, '').slice(-10) === stuMobile
        ) {
          return true;
        }
        return false;
      });
    }, [selectedProfileStudent, mergedTransactions]);

    const selectedStudentAuditHistory = useMemo(() => {
      if (!selectedProfileStudent) return [];
      return combinedAuditLogs.filter((l) => l.studentId === selectedProfileStudent.id);
    }, [selectedProfileStudent, combinedAuditLogs]);

    // Open the Mandatory Reason + Explicit Confirmation Modal for an account action
    const openGovernanceActionModal = (config: PendingGovernanceModalState) => {
      setPendingGovernanceModal(config);
      setGovActionReason(config.defaultReason);
      setGovExplicitConfirm(false);
      setGovModalError(null);
    };

    // Execute confirmed account governance action
    const handleConfirmGovernanceAction = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!pendingGovernanceModal) return;
      const cleanReason = govActionReason.trim();
      if (cleanReason.length < 5) {
        setGovModalError(
          'A mandatory documented reason (at least 5 characters) is required for every account action.'
        );
        return;
      }
      if (!govExplicitConfirm) {
        setGovModalError('Please check the explicit administrator confirmation box to proceed.');
        return;
      }

      setIsSubmittingGovAction(true);
      setGovModalError(null);
      const { actionType, student, proposedExpiryIso } = pendingGovernanceModal;

      try {
        if (actionType === 'TERMINATE_DEVICE_SESSION') {
          const token = await auth.currentUser?.getIdToken().catch(() => undefined);
          const res = await adminTerminateUserSession(student.id, token, cleanReason);
          const auditRes = await executeAuthorizedAdminAccountAction({
            actionType: 'TERMINATE_DEVICE_SESSION',
            studentId: student.id,
            studentName: student.name,
            adminName: govAdminName,
            reason: cleanReason,
            explicitConfirmation: true,
            previousStatus: 'SESSION ACTIVE',
            newStatus: 'SESSION TERMINATED',
            details: `Active device session terminated by ${govAdminName}. Student account and subscriptions preserved intact.`,
          });

          if (res.success || auditRes.success) {
            setDeviceSessionsMap((prev) => {
              const next = { ...prev };
              const existing = next[student.id];
              if (existing) {
                const updated: DeviceSessionRecord = {
                  ...existing,
                  status: 'TERMINATED',
                  terminatedBy: 'ADMIN',
                  terminatedAt: new Date().toISOString(),
                  terminationReason: cleanReason,
                };
                next[student.id] = updated;
                if (existing.email) next[existing.email.trim().toLowerCase()] = updated;
              }
              return next;
            });
            if (auditRes.auditEntry) {
              setAuditLogs((prev) => [auditRes.auditEntry!, ...prev]);
            }
            setSessionAdminFeedback({
              success: true,
              message: `Active device session terminated for ${student.name} (Reason logged in Audit Trail). Account & subscription remain 100% intact.`,
            });
            setPendingGovernanceModal(null);
          } else {
            setGovModalError(res.error || 'Could not terminate device session.');
          }
          return;
        }

        if (actionType === 'APPROVE_365_DAY_SUBSCRIPTION_MIGRATION') {
          const migRes = adminApplyApproved365DayMigration(student.id);
          const auditRes = await executeAuthorizedAdminAccountAction({
            actionType: 'APPROVE_365_DAY_SUBSCRIPTION_MIGRATION',
            studentId: student.id,
            studentName: student.name,
            adminName: govAdminName,
            reason: cleanReason,
            explicitConfirmation: true,
            previousStatus: student.planExpiresAt || 'Existing Expiry',
            newStatus: proposedExpiryIso || '365-Day Validity',
            details: migRes.message,
          });
          if (auditRes.auditEntry) {
            setAuditLogs((prev) => [auditRes.auditEntry!, ...prev]);
          }
          setSubscriptionMigrationFeedback({
            studentId: student.id,
            message: `${migRes.message} (Audit Reason: ${cleanReason})`,
            success: migRes.success,
          });
          setPendingGovernanceModal(null);
          return;
        }

        // Account Protection / Recovery / Hold actions
        const prevProtection = getAccountProtectionStatusInfo(
          student,
          governanceMap[student.id]
        ).accountStatus;
        const govRes = await executeAuthorizedAdminAccountAction({
          actionType,
          studentId: student.id,
          studentName: student.name,
          adminName: govAdminName,
          reason: cleanReason,
          explicitConfirmation: true,
          previousStatus: prevProtection,
          details:
            actionType === 'REACTIVATE_RECOVER_ACCOUNT'
              ? `Account recovered & reactivated by ${govAdminName}. All student profile, academic progress, payment history, and subscriptions preserved.`
              : actionType === 'SET_ADMINISTRATIVE_HOLD'
                ? `Account placed on administrative review hold by ${govAdminName}. Zero data deleted; full profile, progress, and subscriptions preserved.`
                : `Permanent account protection verified by ${govAdminName}.`,
        });

        if (govRes.success) {
          if (govRes.governanceRecord) {
            setGovernanceMap((prev) => ({
              ...prev,
              [student.id]: govRes.governanceRecord!,
            }));
          }
          if (govRes.auditEntry) {
            setAuditLogs((prev) => [govRes.auditEntry!, ...prev]);
          }
          setSessionAdminFeedback({
            success: true,
            message: `${student.name} (${student.id}): ${govRes.message}`,
          });
          setPendingGovernanceModal(null);
        } else {
          setGovModalError(govRes.message);
        }
      } finally {
        setIsSubmittingGovAction(false);
      }
    };

    // Execute Authorized Sanitized CSV Export
    const handleConfirmCsvExport = async (e: React.FormEvent) => {
      e.preventDefault();
      const cleanReason = csvExportReason.trim();
      if (cleanReason.length < 5) {
        setCsvExportError(
          'A mandatory documented reason (at least 5 characters) is required to export student records.'
        );
        return;
      }
      if (!csvExportConfirmed) {
        setCsvExportError('Please confirm the data-protection & administrator authorization check.');
        return;
      }

      const auditRes = await executeAuthorizedAdminAccountAction({
        actionType: 'EXPORT_AUTHORIZED_CSV',
        studentId: 'CSV_ROSTER_EXPORT',
        studentName: `${filteredStudents.length} Filtered Accounts`,
        adminName: csvExportAdminName,
        reason: cleanReason,
        explicitConfirmation: true,
        previousStatus: 'PROTECTED_ROSTER',
        newStatus: 'CSV_EXPORTED',
        details: `Sanitized CSV export of ${filteredStudents.length} records (Board: ${selectedBoardWorkspace}, Class: ${classFilter}, Plan: ${planFilter}). Sensitive hashes/tokens excluded.`,
      });

      if (!auditRes.success) {
        setCsvExportError(auditRes.message);
        return;
      }

      if (auditRes.auditEntry) {
        setAuditLogs((prev) => [auditRes.auditEntry!, ...prev]);
      }

      const csvContent = buildSanitizedAdminStudentsCsv(
        filteredStudents,
        governanceMap,
        deviceSessionsMap,
        nowMs
      );
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `mystudyzone_protected_accounts_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setShowCsvExportModal(false);
      setSessionAdminFeedback({
        success: true,
        message: `Exported ${filteredStudents.length} student records to privacy-safe CSV and logged in Admin Audit History.`,
      });
    };

    const hasActiveFilters =
      selectedBoardWorkspace !== 'all' ||
      classFilter !== 'all' ||
      planFilter !== 'all' ||
      accountStatusFilter !== 'all' ||
      regDateFilter !== 'all' ||
      roleFilter !== 'all' ||
      Boolean(studentSearchInput.trim());

    return (
      <div className="bg-white rounded-3xl p-5 sm:p-8 border border-amber-200/80 shadow-xs space-y-6">
        {/* TOP HEADER & ACTIONS */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display font-bold text-slate-900 flex flex-wrap items-center gap-2">
              <span>Student &amp; Teacher Accounts</span>
              <span className="text-xs bg-emerald-100 text-emerald-900 border border-emerald-300 font-mono px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>Permanent Account Protection Active</span>
              </span>
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Accounts are permanently protected against automatic deletion, deactivation, or expiry. Account Status, Subscription Status, and Device Session Status are tracked independently with full audit history.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                loadDeviceSessions(true);
                loadBoundedStudents(true);
              }}
              disabled={isLoadingSessions || isLoadingRemoteStudents}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoadingSessions || isLoadingRemoteStudents ? 'animate-spin' : ''}`}
              />
              <span>
                {isLoadingSessions || isLoadingRemoteStudents
                  ? 'Syncing...'
                  : 'Refresh & Sync Records'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCsvExportError(null);
                setCsvExportConfirmed(false);
                setShowCsvExportModal(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Authorised CSV</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const exportRows = filteredStudents.slice(0, 200).map((stu, idx) => {
                  const protection = getAccountProtectionStatusInfo(stu, governanceMap[stu.id]);
                  const summary = getAccountOverallSubscriptionSummary(stu);
                  return [
                    String(idx + 1),
                    `${stu.name} (${stu.accountRole === 'teacher' ? 'Teacher' : 'Student'})`,
                    stu.mobile || stu.email || '—',
                    `${getBoardShortLabel(stu.board)} · ${stu.classLevel}`,
                    protection.badgeLabel,
                    summary.isPaidSubscriber ? 'Premium ₹99' : 'Free Plan (Lifetime)',
                    summary.statusBadgeLabel,
                    summary.isPaidSubscriber && summary.expiryDateIso
                      ? formatDateIstDisplay(summary.expiryDateIso)
                      : 'Lifetime (Never Expires)',
                    summary.daysRemainingDisplay,
                  ];
                });
                setPrintPreviewDoc({
                  title: 'MyStudyZone Protected Student & Teacher Accounts Report',
                  subtitle: `Board: ${selectedBoardWorkspace === 'all' ? 'All 3 Boards' : getBoardShortLabel(selectedBoardWorkspace)} · Class: ${classFilter} · Plan: ${planFilter.toUpperCase()}`,
                  filename: 'mystudyzone_admin_accounts_roster',
                  metaLines: [
                    `Generated: ${new Date().toLocaleDateString('en-IN')} (Permanent Account Protection Enabled)`,
                    `Total Matching Records: ${filteredStudents.length}`,
                  ],
                  summaryCards: [
                    { label: 'Matching Accounts', value: String(filteredStudents.length) },
                    { label: 'Protected Accounts', value: String(summaryMetrics.totalProtectedAccounts) },
                    { label: 'Active Paid Plans', value: String(summaryMetrics.paidActiveCount) },
                    { label: 'Lifetime Free', value: String(summaryMetrics.lifetimeFreeCount) },
                  ],
                  tables: [
                    {
                      caption: 'Protected Accounts, Separate Account/Subscription Status & Validity (IST)',
                      columns: [
                        '#',
                        'Name & Role',
                        'Contact',
                        'Board & Class',
                        'Account Status',
                        'Plan',
                        'Subscription Status',
                        'Expiry (IST)',
                        'Remaining',
                      ],
                      rows:
                        exportRows.length > 0
                          ? exportRows
                          : [['1', 'No matching accounts', '—', '—', '—', '—', '—', '—', '—']],
                    },
                  ],
                });
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF Roster</span>
            </button>
          </div>
        </div>

        {/* PERMANENT ACCOUNT PROTECTION SAFEGUARD BANNER & KPI SUMMARY */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs sm:text-sm font-extrabold text-emerald-950">
                  Permanent Account Protection &amp; Zero Data-Loss Policy Enforced
                </h3>
                <p className="text-[11px] text-emerald-800">
                  No student account is ever deleted, deactivated, suspended, or expired automatically due to inactivity, missed login, 12-hour device-session expiry, or subscription expiry. Bulk deletion/suspension is blocked, and every administrative action requires server-verified permission, a documented reason, and explicit confirmation.
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-white border border-emerald-300 text-emerald-900 font-mono text-[10px] font-black shrink-0 self-start md:self-center">
              AUTO-DELETE: DISABLED • BULK-DELETE: BLOCKED
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
            <div className="bg-white rounded-xl p-3 border border-emerald-200/80">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">
                Protected Accounts
              </span>
              <span className="text-base font-black text-slate-900">
                {summaryMetrics.totalProtectedAccounts}
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block">
                100% Permanent Active
              </span>
            </div>
            <div className="bg-white rounded-xl p-3 border border-purple-200/80">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">
                Active Paid Plans
              </span>
              <span className="text-base font-black text-purple-900">
                {summaryMetrics.paidActiveCount}
              </span>
              <span className="text-[10px] text-purple-700 font-bold block">
                ₹99 / 365-Day Verified
              </span>
            </div>
            <div className="bg-white rounded-xl p-3 border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">
                Lifetime Free
              </span>
              <span className="text-base font-black text-slate-900">
                {summaryMetrics.lifetimeFreeCount}
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block">
                Never Expires
              </span>
            </div>
            <div className="bg-white rounded-xl p-3 border border-sky-200/80">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">
                Active Device Sessions
              </span>
              <span className="text-base font-black text-sky-900">
                {summaryMetrics.activeSessionCount}
              </span>
              <span className="text-[10px] text-sky-700 font-bold block">
                Separate from Plan
              </span>
            </div>
            <div className="bg-white rounded-xl p-3 border border-amber-200/80 col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">
                Admin Audit Trail
              </span>
              <span className="text-base font-black text-amber-950">
                {summaryMetrics.totalAuditRecords}
              </span>
              <span className="text-[10px] text-amber-800 font-bold block">
                Logged Actions
              </span>
            </div>
          </div>
        </div>

        {/* FAST SEARCH, FILTERS & SORT BAR */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/90 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            {/* Fast Search Input */}
            <div className="relative md:col-span-4">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={studentSearchInput}
                onChange={(e) => setStudentSearchInput(e.target.value)}
                placeholder="Fast search by name, UID, email, mobile, school..."
                aria-label="Search student records by name, UID, email, mobile number, or school"
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:outline-hidden focus:border-amber-500"
              />
              {studentSearchInput && (
                <button
                  type="button"
                  onClick={() => setStudentSearchInput('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Board Filter */}
            <div className="md:col-span-2">
              <select
                value={selectedBoardWorkspace}
                onChange={(e) => onSelectBoardWorkspace(e.target.value as 'all' | EducationBoard)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white text-slate-700"
                aria-label="Filter accounts by board"
              >
                <option value="all">Board: All 3 Boards</option>
                {ALL_BOARDS.map((b) => (
                  <option key={b} value={b}>
                    Board: {getBoardShortLabel(b)}
                  </option>
                ))}
              </select>
            </div>

            {/* Class Filter */}
            <div className="md:col-span-2">
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value as 'all' | ClassLevel)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white text-slate-700"
                aria-label="Filter accounts by class"
              >
                <option value="all">Class: All Classes</option>
                {ALL_ADMIN_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Subscription Plan Filter */}
            <div className="md:col-span-2">
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value as PlanFilterOption)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white text-slate-700"
                aria-label="Filter accounts by subscription plan"
              >
                <option value="all">Plan: All Subscriptions</option>
                <option value="paid_active">Active Paid (₹99 / 365d)</option>
                <option value="lifetime_free">Lifetime Free Plan</option>
                <option value="paid_expired">Expired Paid (Free Active)</option>
              </select>
            </div>

            {/* Sort Selector */}
            <div className="md:col-span-2">
              <div className="relative">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as StudentSortOption)}
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white text-slate-700"
                  aria-label="Sort student accounts"
                >
                  <option value="newest">Sort: Newest Registered</option>
                  <option value="oldest">Sort: Oldest Registered</option>
                  <option value="active">Sort: Active / Recent Login</option>
                  <option value="inactive">Sort: Inactive / Offline First</option>
                </select>
              </div>
            </div>
          </div>

          {/* Second Filter Row: Account Status, Registration Date & Role Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-slate-200/80">
            <div className="flex flex-wrap items-center gap-2">
              {/* Role Filter Pills */}
              {[
                { id: 'all' as const, label: `All (${mergedStudents.length})` },
                {
                  id: 'student' as const,
                  label: `Students (${mergedStudents.filter((s) => s.accountRole !== 'teacher').length})`,
                },
                {
                  id: 'teacher' as const,
                  label: `Teachers (${mergedStudents.filter((s) => s.accountRole === 'teacher').length})`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRoleFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    roleFilter === tab.id
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white border border-slate-300 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              {/* Account Protection Status Filter */}
              <select
                value={accountStatusFilter}
                onChange={(e) =>
                  setAccountStatusFilter(e.target.value as AccountStatusFilterOption)
                }
                className="px-2.5 py-1 rounded-xl border border-slate-300 text-xs font-bold bg-white text-slate-700"
                aria-label="Filter by account status"
              >
                <option value="all">Account Status: All</option>
                <option value="ACTIVE">Account Active (Protected)</option>
                <option value="RECOVERED">Account Recovered (Active)</option>
                <option value="ADMINISTRATIVE_HOLD">Admin Hold (Data Preserved)</option>
              </select>

              {/* Registration Date Filter */}
              <select
                value={regDateFilter}
                onChange={(e) =>
                  setRegDateFilter(e.target.value as RegistrationDateFilterOption)
                }
                className="px-2.5 py-1 rounded-xl border border-slate-300 text-xs font-bold bg-white text-slate-700"
                aria-label="Filter by registration date"
              >
                <option value="all">Registered: All Dates</option>
                <option value="last_7_days">Registered: Last 7 Days</option>
                <option value="last_30_days">Registered: Last 30 Days</option>
                <option value="last_90_days">Registered: Last 90 Days</option>
                <option value="this_year">Registered: This Year</option>
                <option value="custom">Registered: Custom Date Range</option>
              </select>

              {regDateFilter === 'custom' && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="date"
                    value={customRegDateFrom}
                    onChange={(e) => setCustomRegDateFrom(e.target.value)}
                    aria-label="Registration date from"
                    className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                  />
                  <span className="text-xs text-slate-400">to</span>
                  <input
                    type="date"
                    value={customRegDateTo}
                    onChange={(e) => setCustomRegDateTo(e.target.value)}
                    aria-label="Registration date to"
                    className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                  />
                </div>
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectBoardWorkspace('all');
                    setClassFilter('all');
                    setPlanFilter('all');
                    setAccountStatusFilter('all');
                    setRegDateFilter('all');
                    setCustomRegDateFrom('');
                    setCustomRegDateTo('');
                    setRoleFilter('all');
                    setStudentSearchInput('');
                  }}
                  className="px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                >
                  <Filter className="w-3 h-3" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>

            <span className="text-xs font-bold text-slate-600">
              Showing {filteredStudents.length} of {mergedStudents.length} protected account
              {mergedStudents.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        {/* Independent Board Filter Indicator */}
        {selectedBoardWorkspace !== 'all' && (
          <div className="px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-900 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-700" />
              <span>
                Showing {filteredStudents.length} accounts linked to{' '}
                {getBoardShortLabel(selectedBoardWorkspace)}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onSelectBoardWorkspace('all')}
              className="text-blue-700 hover:underline text-[11px] cursor-pointer"
            >
              Show All 3 Boards
            </button>
          </div>
        )}

        {sessionAdminFeedback && (
          <div
            className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between gap-3 ${
              sessionAdminFeedback.success
                ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                : 'bg-rose-50 text-rose-900 border-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {sessionAdminFeedback.success ? (
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{sessionAdminFeedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setSessionAdminFeedback(null)}
              className="text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <AdminPagination
          totalItems={filteredStudents.length}
          currentPage={safeStudentPage}
          pageSize={studentPageSize}
          onPageChange={setStudentPage}
          onPageSizeChange={setStudentPageSize}
          pageSizeOptions={[10, 15, 25, 50]}
          itemLabel="accounts"
        />

        {/* MAIN PROTECTED ACCOUNTS TABLE */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-amber-50/70 border-b border-slate-200 text-amber-950 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-3">Student Name, UID &amp; Registered</th>
                <th className="p-3">Contact (Email &amp; Mobile)</th>
                <th className="p-3">Permanent Class &amp; Boards</th>
                <th className="p-3">Account Status</th>
                <th className="p-3">Plan</th>
                <th className="p-3">Subscription Status</th>
                <th className="p-3">Session Status (Device)</th>
                <th className="p-3">Last Login Time (IST)</th>
                <th className="p-3">Purchase Date (IST)</th>
                <th className="p-3">Expiry Date (IST)</th>
                <th className="p-3">Remaining Days</th>
                <th className="p-3 text-right">Authorised Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={12} className="p-8 text-center text-slate-500">
                    No student or teacher accounts match your current filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((s) => {
                  const meta = visibleStudentMetaMap.get(s.id);
                  const accountProtection =
                    meta?.accountProtection ||
                    getAccountProtectionStatusInfo(s, governanceMap[s.id]);
                  const accountSummary =
                    meta?.accountSummary || getAccountOverallSubscriptionSummary(s);
                  const activeBoardClasses = meta?.activeBoardClasses || [];
                  const expiredBoardClasses = meta?.expiredBoardClasses || [];
                  const deviceSess =
                    deviceSessionsMap[s.id] ||
                    (s.email ? deviceSessionsMap[s.email.trim().toLowerCase()] : undefined) ||
                    null;
                  const sessionInfo = getAdminDeviceSessionDisplayInfo(deviceSess, nowMs);
                  const isSessionActive = sessionInfo.isSessionActive;

                  return (
                    <tr key={s.id} className="hover:bg-amber-50/20">
                      <td className="p-3">
                        <div className="flex items-center gap-2 font-bold text-slate-900">
                          <span className="text-lg">{s.avatar}</span>
                          <div>
                            <p>{s.name}</p>
                            <p className="text-[10px] font-mono font-medium text-slate-500">
                              UID: {s.id} ({s.accountRole === 'teacher' ? 'Teacher' : 'Student'})
                            </p>
                            <p className="text-[10px] text-slate-400">
                              Reg:{' '}
                              {s.registeredAt
                                ? formatDateIstDisplay(s.registeredAt.slice(0, 10))
                                : 'Verified'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 font-mono text-[11px]">
                        <span className="block text-slate-800 font-bold">{s.mobile}</span>
                        <span className="block text-slate-500 text-[10px]">{s.email}</span>
                        {s.schoolName && (
                          <span className="block text-slate-400 text-[10px] truncate max-w-[160px]">
                            {s.schoolName}
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 bg-amber-100/90 text-amber-950 border border-amber-300 px-2 py-0.5 rounded-lg text-xs font-extrabold">
                            <GraduationCap className="w-3 h-3 text-amber-700" />
                            <span>
                              Active: {getBoardShortLabel(s.board)} • {s.classLevel}
                            </span>
                          </span>
                          {(getPrimaryBaseClass(s) !== s.classLevel ||
                            getPrimaryBaseBoard(s) !== (s.board || 'Maharashtra')) && (
                            <div className="text-[10px] font-bold text-slate-500">
                              Base Free: {getBoardShortLabel(getPrimaryBaseBoard(s))} •{' '}
                              {getPrimaryBaseClass(s)}
                            </div>
                          )}
                          <div className="flex flex-wrap gap-1">
                            {activeBoardClasses.map((c) => (
                              <span
                                key={c.boardClassKey}
                                className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-[9px] font-black"
                              >
                                {getBoardShortLabel(c.board)} • {c.classLevel} (
                                {c.isPaidActive ? `${c.daysRemaining}d` : 'Free'})
                              </span>
                            ))}
                            {accountSummary.activePaidCategories.map((cat) => (
                              <span
                                key={cat.categoryId}
                                className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200 text-[9px] font-black"
                              >
                                {cat.categoryId.toUpperCase()} ({cat.daysRemaining}d)
                              </span>
                            ))}
                            {expiredBoardClasses.map((c) => (
                              <span
                                key={c.boardClassKey}
                                className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200 text-[9px] font-black"
                              >
                                {getBoardShortLabel(c.board)} • {c.classLevel} (Exp)
                              </span>
                            ))}
                          </div>
                        </div>
                      </td>

                      {/* 1. SEPARATE ACCOUNT STATUS COLUMN */}
                      <td className="p-3">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold ${
                              accountProtection.accountStatus === 'ADMINISTRATIVE_HOLD'
                                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                : accountProtection.accountStatus === 'RECOVERED'
                                  ? 'bg-sky-100 text-sky-900 border border-sky-300'
                                  : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            }`}
                          >
                            <ShieldCheck className="w-3 h-3 shrink-0" />
                            <span>{accountProtection.badgeLabel}</span>
                          </span>
                          <span className="block text-[9px] font-bold text-slate-400">
                            Permanent • Never Auto-Expires
                          </span>
                        </div>
                      </td>

                      {/* 2. SUBSCRIPTION PLAN COLUMN */}
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            accountSummary.isPaidSubscriber
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {accountSummary.isPaidSubscriber
                            ? 'Premium (₹99 • 365d)'
                            : 'Free Plan (Lifetime)'}
                        </span>
                      </td>

                      {/* 3. SEPARATE SUBSCRIPTION STATUS COLUMN */}
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                            accountSummary.isPaidPlanExpired
                              ? 'bg-rose-100 text-rose-800'
                              : accountSummary.isExpiringToday
                                ? 'bg-amber-100 text-amber-900'
                                : accountSummary.isPaidActive
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {accountSummary.statusBadgeLabel}
                        </span>
                      </td>

                      {/* 4. SEPARATE DEVICE SESSION STATUS COLUMN */}
                      <td className="p-3">
                        {deviceSess ? (
                          <div className="space-y-1 min-w-[155px]">
                            <div className="flex items-center gap-1.5">
                              {deviceSess.deviceType === 'Mobile' ||
                              deviceSess.deviceType === 'Tablet' ? (
                                <Smartphone
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isSessionActive ? 'text-emerald-600' : 'text-slate-400'
                                  }`}
                                />
                              ) : (
                                <Monitor
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isSessionActive ? 'text-emerald-600' : 'text-slate-400'
                                  }`}
                                />
                              )}
                              <span
                                className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                                  isSessionActive
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                    : sessionInfo.isSessionTerminated
                                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                                }`}
                              >
                                {sessionInfo.badgeLabel}
                              </span>
                            </div>
                            <p className="text-[11px] font-bold text-slate-800 leading-tight">
                              {deviceSess.deviceName}
                            </p>
                            <p className="text-[10px] text-slate-500 leading-tight">
                              {deviceSess.browser} • {deviceSess.os}
                            </p>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-bold">
                            {sessionInfo.badgeLabel}
                          </span>
                        )}
                      </td>

                      <td className="p-3 text-slate-700 font-mono text-[11px] min-w-[140px]">
                        {deviceSess?.loginAt ? (
                          <div className="space-y-0.5">
                            <span className="font-bold text-slate-800 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{formatIstDateTime(deviceSess.loginAt)}</span>
                            </span>
                            {deviceSess.lastActivityAt && (
                              <span className="block text-[10px] text-slate-400">
                                Ping: {formatIstDateTime(deviceSess.lastActivityAt)}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="p-3 text-slate-700 font-mono text-[11px]">
                        {accountSummary.isPaidSubscriber && accountSummary.purchasedDateIso ? (
                          <div>
                            <span className="font-bold text-slate-900 block">
                              {formatDateIstDisplay(accountSummary.purchasedDateIso)}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {accountSummary.purchasedDateIso}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-500 font-bold">Lifetime Free</span>
                        )}
                      </td>
                      <td className="p-3 text-slate-700 font-mono text-[11px]">
                        {accountSummary.isPaidSubscriber && accountSummary.expiryDateIso ? (
                          <div>
                            <span
                              className={`font-bold block ${
                                accountSummary.isPaidPlanExpired
                                  ? 'text-rose-700'
                                  : 'text-emerald-800'
                              }`}
                            >
                              {formatDateIstDisplay(accountSummary.expiryDateIso)}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {accountSummary.expiryDateIso}
                            </span>
                          </div>
                        ) : (
                          <span className="text-emerald-700 font-bold">
                            Lifetime (Never Expires)
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-extrabold text-[11px]">
                        <span
                          className={
                            accountSummary.isPaidPlanExpired
                              ? 'text-rose-700'
                              : accountSummary.isExpiringToday
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                          }
                        >
                          {accountSummary.daysRemainingDisplay}
                        </span>
                      </td>

                      {/* AUTHORISED ADMIN ACTIONS */}
                      <td className="p-3 text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedProfileStudentId(s.id)}
                            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            title="View full student profile, registration details, payment history, and audit log"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Profile &amp; Payments</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingStudent(s);
                              setTargetNewClass(s.classLevel);
                              setClassChangeReason('Annual academic grade promotion');
                              setClassChangeConfirmed(false);
                              setClassChangeFeedback(null);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            title="Promote or correct student's grade (requires reason and confirmation)"
                          >
                            <GraduationCap className="w-3.5 h-3.5" />
                            <span>Promote / Correct</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              openGovernanceActionModal({
                                actionType: 'REACTIVATE_RECOVER_ACCOUNT',
                                title: 'Account Recovery & Reactivation Control',
                                subtitle: `Restore and verify active account protection for ${s.name} (UID: ${s.id})`,
                                student: s,
                                defaultReason:
                                  'Authorised administrator account recovery and reactivation verification',
                              })
                            }
                            className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            title="Authorised Account Recovery / Reactivation (preserves all subscriptions & data)"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Recover / Reactivate</span>
                          </button>

                          {isSessionActive && (
                            <button
                              type="button"
                              onClick={() =>
                                openGovernanceActionModal({
                                  actionType: 'TERMINATE_DEVICE_SESSION',
                                  title: 'Authorised Device Session Termination',
                                  subtitle: `Force logout active device for ${s.name} (Account & Subscription remain active)`,
                                  student: s,
                                  defaultReason:
                                    'Student requested device switch / single-device login reset',
                                })
                              }
                              className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-bold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                              title="Force logout active device session (requires mandatory reason & confirmation)"
                            >
                              <Power className="w-3.5 h-3.5" />
                              <span>Terminate Session</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* EXISTING STUDENT SUBSCRIPTION DATE AUDIT & 365-DAY MIGRATION REVIEW PANEL */}
        <div className="bg-amber-50/50 rounded-2xl p-5 border border-amber-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-display font-extrabold text-slate-900 flex items-center gap-2">
                <span>📅 Existing Student Subscription Date Audit &amp; 365-Day Review</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-100 text-indigo-900 border border-indigo-300">
                  IST (Asia/Kolkata) Verified
                </span>
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Non-destructive audit of all existing student and teacher subscription records. Existing expiry dates are preserved as stored and are only updated to 365 days (`purchaseDate + 365 days`) after explicit administrator confirmation and documented reason.
              </p>
            </div>
          </div>

          {subscriptionMigrationFeedback && (
            <div
              className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between ${
                subscriptionMigrationFeedback.success
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  : 'bg-rose-50 text-rose-900 border-rose-300'
              }`}
            >
              <span>{subscriptionMigrationFeedback.message}</span>
              <button
                type="button"
                onClick={() => setSubscriptionMigrationFeedback(null)}
                className="text-slate-500 hover:text-slate-800 ml-3 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          <AdminPagination
            totalItems={filteredStudents.length}
            currentPage={safeAuditPage}
            pageSize={auditPageSize}
            onPageChange={setAuditPage}
            onPageSizeChange={setAuditPageSize}
            pageSizeOptions={[10, 15, 25, 50]}
            itemLabel="subscription audits"
          />

          <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Account &amp; Class</th>
                  <th className="p-3">Plan</th>
                  <th className="p-3">Current Purchase Date</th>
                  <th className="p-3">Current Expiry Date</th>
                  <th className="p-3">Configured Span</th>
                  <th className="p-3">Calculated Remaining Days</th>
                  <th className="p-3">Audit Status</th>
                  <th className="p-3">Proposed 365-Day Expiry</th>
                  <th className="p-3 text-right">Approval Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedAuditStudents.map((stu) => {
                  const audit = visibleAuditMap.get(stu.id) || auditStudentSubscriptionRecord(stu);
                  const stuSummary =
                    visibleStudentMetaMap.get(stu.id)?.accountSummary ||
                    getAccountOverallSubscriptionSummary(stu);
                  return (
                    <tr key={`audit_${stu.id}`} className="hover:bg-slate-50/80">
                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">{stu.name}</span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {stu.id} • {getBoardShortLabel(stu.board)} • {stu.classLevel}
                        </span>
                      </td>
                      <td className="p-3 font-bold">
                        {stuSummary.isPaidSubscriber ? 'Premium (₹99)' : 'Free Plan (₹0)'}
                      </td>
                      <td className="p-3 font-mono text-[11px]">
                        {audit.currentPurchaseDateIst
                          ? `${audit.currentPurchaseDateDisplay} (${audit.currentPurchaseDateIst})`
                          : '—'}
                      </td>
                      <td className="p-3 font-mono text-[11px]">
                        {audit.currentExpiryDateIst
                          ? `${audit.currentExpiryDateDisplay} (${audit.currentExpiryDateIst})`
                          : 'Lifetime'}
                      </td>
                      <td className="p-3 font-mono text-[11px]">
                        {audit.configuredValiditySpanDays !== null
                          ? `${audit.configuredValiditySpanDays} Days`
                          : 'Lifetime'}
                      </td>
                      <td className="p-3 font-extrabold text-amber-900">
                        {audit.calculatedDaysRemainingDisplay}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            audit.anomalyType === 'NONE'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}
                        >
                          {audit.anomalyType === 'NONE'
                            ? '✓ 365d / Lifetime Valid'
                            : audit.anomalyType}
                        </span>
                        <p className="text-[10px] text-slate-500 mt-1 max-w-xs">
                          {audit.anomalyDescription}
                        </p>
                      </td>
                      <td className="p-3 font-mono text-[11px]">
                        {audit.proposed365ExpiryDateIst ? (
                          <div>
                            <span className="font-bold text-indigo-800 block">
                              {audit.proposed365ExpiryDateDisplay} ({audit.proposed365ExpiryDateIst}
                              )
                            </span>
                            <span className="text-[10px] text-emerald-700 font-bold">
                              ({audit.proposed365DaysRemaining} Days Remaining)
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400">No change needed</span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        {audit.requiresAdminApprovalToMigrate && audit.proposed365ExpiryDateIst ? (
                          <button
                            type="button"
                            onClick={() =>
                              openGovernanceActionModal({
                                actionType: 'APPROVE_365_DAY_SUBSCRIPTION_MIGRATION',
                                title: 'Authorised 365-Day Subscription Validity Approval',
                                subtitle: `Approve full 365-day validity (${audit.proposed365ExpiryDateIst}) for ${stu.name}`,
                                student: stu,
                                defaultReason:
                                  'Authorised 365-day annual subscription validity alignment from verified purchase date',
                                proposedExpiryIso: audit.proposed365ExpiryDateIst,
                              })
                            }
                            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-xs cursor-pointer"
                          >
                            Approve 365d ({audit.proposed365ExpiryDateIst})
                          </button>
                        ) : (
                          <span className="text-[11px] font-bold text-emerald-700">✓ Verified</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* IMMUTABLE ADMINISTRATOR ACCOUNT ACTION AUDIT LOG HISTORY */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-display font-extrabold text-slate-900 flex items-center gap-2">
                <History className="w-4 h-4 text-slate-700" />
                <span>Administrator Account Management Audit Log History</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-300">
                  {combinedAuditLogs.length} Verified Entries
                </span>
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Complete audit trail recording who performed each administrative action, when (IST), what changed, and the mandatory documented reason.
              </p>
            </div>
          </div>

          <AdminPagination
            totalItems={combinedAuditLogs.length}
            currentPage={safeActionLogPage}
            pageSize={actionLogPageSize}
            onPageChange={setActionLogPage}
            onPageSizeChange={setActionLogPageSize}
            pageSizeOptions={[10, 20, 50]}
            itemLabel="audit entries"
          />

          <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Timestamp (IST)</th>
                  <th className="p-3">Action Type</th>
                  <th className="p-3">Target Account</th>
                  <th className="p-3">Status Change</th>
                  <th className="p-3">Mandatory Documented Reason</th>
                  <th className="p-3">Authorised Administrator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedActionLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-500">
                      No administrative account modifications recorded yet. All accounts are under permanent protection.
                    </td>
                  </tr>
                ) : (
                  paginatedActionLogs.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50/80">
                      <td className="p-3 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                        {formatIstDateTime(entry.createdAt)}
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-900 border border-indigo-200 font-mono text-[10px] font-extrabold">
                          {entry.actionType}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">{entry.studentName}</span>
                        <span className="text-[10px] font-mono text-slate-400">
                          UID: {entry.studentId}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[11px]">
                        <span className="text-slate-500">{entry.previousStatus}</span>
                        <span className="mx-1 text-slate-400">→</span>
                        <span className="font-bold text-emerald-800">{entry.newStatus}</span>
                      </td>
                      <td className="p-3">
                        <p className="font-bold text-slate-800">{entry.reason}</p>
                        <p className="text-[10px] text-slate-500">{entry.details}</p>
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">{entry.adminName}</span>
                        <span className="text-[10px] font-mono text-slate-500">
                          {entry.adminEmail}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* COMPLETE STUDENT PROFILE, SUBSCRIPTION, PAYMENT HISTORY & RECOVERY MODAL */}
        {selectedProfileStudent && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-amber-300 p-6 space-y-5 my-8 max-h-[92vh] overflow-y-auto">
              {(() => {
                const stu = selectedProfileStudent;
                const protection = getAccountProtectionStatusInfo(stu, governanceMap[stu.id]);
                const subSummary = getAccountOverallSubscriptionSummary(stu);
                const deviceSess =
                  deviceSessionsMap[stu.id] ||
                  (stu.email ? deviceSessionsMap[stu.email.trim().toLowerCase()] : undefined) ||
                  null;
                const sessInfo = getAdminDeviceSessionDisplayInfo(deviceSess, nowMs);

                return (
                  <>
                    <div className="flex items-start justify-between border-b border-slate-200 pb-4 gap-4">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl bg-amber-100 p-2.5 rounded-2xl border border-amber-300">
                          {stu.avatar || '🎓'}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-display font-extrabold text-slate-900">
                              {stu.name}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-900 border border-emerald-300">
                              {protection.badgeLabel}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-100 text-purple-900 border border-purple-300">
                              {subSummary.statusBadgeLabel}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-700 border border-slate-300">
                              {sessInfo.badgeLabel}
                            </span>
                          </div>
                          <p className="text-xs font-mono text-slate-500 mt-0.5">
                            UID: {stu.id} • Role:{' '}
                            {stu.accountRole === 'teacher' ? 'Teacher / Educator' : 'Student'} •
                            Registered: {formatIstDateTime(stu.registeredAt)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedProfileStudentId(null)}
                        className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* 3 SEPARATE STATUS CARDS (ACCOUNT vs SUBSCRIPTION vs DEVICE SESSION) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase text-emerald-900">
                            1. Account Status
                          </span>
                          <ShieldCheck className="w-4 h-4 text-emerald-700" />
                        </div>
                        <p className="text-sm font-extrabold text-emerald-950">
                          {protection.badgeLabel}
                        </p>
                        <p className="text-[11px] text-emerald-800">
                          Permanent Protection Enabled. Account never expires or deactivates from missed logins or device timeouts.
                        </p>
                        {protection.lastReason && (
                          <p className="text-[10px] font-mono text-emerald-900 pt-1 border-t border-emerald-200">
                            Last Admin Note: {protection.lastReason} ({protection.lastUpdatedByAdmin}
                            )
                          </p>
                        )}
                      </div>

                      <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase text-purple-900">
                            2. Subscription Status
                          </span>
                          <CreditCard className="w-4 h-4 text-purple-700" />
                        </div>
                        <p className="text-sm font-extrabold text-purple-950">
                          {subSummary.statusBadgeLabel}
                        </p>
                        <p className="text-[11px] text-purple-900">
                          Plan:{' '}
                          <strong>
                            {subSummary.isPaidSubscriber
                              ? 'Premium (₹99 / 365 Days)'
                              : 'Free Plan (Lifetime)'}
                          </strong>
                        </p>
                        <p className="text-[11px] text-purple-800">
                          Purchased: {subSummary.purchasedDisplay} • Expiry:{' '}
                          {subSummary.expiryDisplay}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase text-sky-900">
                            3. Device Session Status
                          </span>
                          <Monitor className="w-4 h-4 text-sky-700" />
                        </div>
                        <p className="text-sm font-extrabold text-sky-950">{sessInfo.badgeLabel}</p>
                        <p className="text-[11px] text-sky-900">
                          Device:{' '}
                          <strong>
                            {deviceSess
                              ? `${deviceSess.deviceName} (${deviceSess.browser} • ${deviceSess.os})`
                              : 'No active device'}
                          </strong>
                        </p>
                        <p className="text-[11px] text-sky-800">
                          Last Login: {formatIstDateTime(deviceSess?.loginAt)}
                        </p>
                      </div>
                    </div>

                    {/* REGISTRATION DETAILS & ACADEMIC PROGRESS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <h4 className="font-extrabold text-slate-900 uppercase text-[11px]">
                          Registration &amp; Contact Details
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-slate-400 block text-[10px]">Verified Email</span>
                            <span className="font-mono font-bold text-slate-800">
                              {stu.email || '—'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">
                              Verified Mobile
                            </span>
                            <span className="font-mono font-bold text-slate-800">
                              {stu.mobile || '—'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">
                              Parent / Guardian
                            </span>
                            <span className="font-bold text-slate-800">
                              {stu.parentName || 'Verified Guardian'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">School Name</span>
                            <span className="font-bold text-slate-800">
                              {stu.schoolName || '—'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">
                              Active Board &amp; Class
                            </span>
                            <span className="font-bold text-slate-900">
                              {getBoardShortLabel(stu.board)} • {stu.classLevel}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px]">
                              Base Free Board &amp; Class
                            </span>
                            <span className="font-bold text-slate-800">
                              {getBoardShortLabel(getPrimaryBaseBoard(stu))} •{' '}
                              {getPrimaryBaseClass(stu)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <h4 className="font-extrabold text-slate-900 uppercase text-[11px]">
                          Preserved Academic &amp; Learning Progress
                        </h4>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 block">Total Points</span>
                            <span className="text-sm font-black text-amber-700">
                              {stu.points || 0}
                            </span>
                          </div>
                          <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 block">
                              Questions Attempted
                            </span>
                            <span className="text-sm font-black text-indigo-700">
                              {Array.isArray(stu.attemptedQuestionIds)
                                ? stu.attemptedQuestionIds.length
                                : 0}
                            </span>
                          </div>
                          <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 block">
                              Worksheets Done
                            </span>
                            <span className="text-sm font-black text-emerald-700">
                              {Array.isArray(stu.completedWorksheetIds)
                                ? stu.completedWorksheetIds.length
                                : 0}
                            </span>
                          </div>
                          <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 block">Current Level</span>
                            <span className="text-sm font-black text-slate-800">
                              Level {stu.level || 1}
                            </span>
                          </div>
                          <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 block">Streak</span>
                            <span className="text-sm font-black text-slate-800">
                              {stu.streakDays || 0} Days
                            </span>
                          </div>
                          <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                            <span className="text-[10px] text-slate-400 block">Stories Read</span>
                            <span className="text-sm font-black text-slate-800">
                              {Array.isArray(stu.completedStoryIds)
                                ? stu.completedStoryIds.length
                                : 0}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* PAYMENT HISTORY TABLE FOR THIS STUDENT */}
                    <div className="space-y-2">
                      <h4 className="font-extrabold text-slate-900 uppercase text-[11px] flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-purple-700" />
                        <span>
                          Verified Payment &amp; Subscription History (
                          {selectedStudentTransactions.length})
                        </span>
                      </h4>
                      <div className="border border-slate-200 rounded-2xl overflow-hidden overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                            <tr>
                              <th className="p-2.5">Date (IST)</th>
                              <th className="p-2.5">Plan / Board &amp; Class</th>
                              <th className="p-2.5">Amount</th>
                              <th className="p-2.5">Payment ID / Order ID</th>
                              <th className="p-2.5">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {selectedStudentTransactions.length === 0 ? (
                              <tr>
                                <td colSpan={5} className="p-4 text-center text-slate-500">
                                  {subSummary.isPaidSubscriber
                                    ? `Active Paid Plan on record (Purchased: ${subSummary.purchasedDisplay} • Expiry: ${subSummary.expiryDisplay}${stu.lastPaymentId ? ` • Payment ID: ${stu.lastPaymentId}` : ''})`
                                    : 'No paid transactions recorded (Student is on Lifetime Free Plan).'}
                                </td>
                              </tr>
                            ) : (
                              selectedStudentTransactions.map((tx) => (
                                <tr key={tx.id}>
                                  <td className="p-2.5 font-mono text-[11px]">
                                    {formatIstDateTime(tx.createdAt)}
                                  </td>
                                  <td className="p-2.5 font-bold text-slate-800">
                                    {tx.planTitle || 'Annual Subscription'}
                                    {tx.selectedClass ? ` (${tx.selectedClass})` : ''}
                                  </td>
                                  <td className="p-2.5 font-extrabold text-emerald-800">
                                    ₹{tx.amount}
                                  </td>
                                  <td className="p-2.5 font-mono text-[10px] text-slate-600">
                                    {tx.paymentId || '—'} / {tx.orderId || '—'}
                                  </td>
                                  <td className="p-2.5">
                                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-black text-[10px]">
                                      {tx.status}
                                    </span>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* PER-STUDENT AUDIT HISTORY */}
                    <div className="space-y-2">
                      <h4 className="font-extrabold text-slate-900 uppercase text-[11px] flex items-center gap-1.5">
                        <History className="w-3.5 h-3.5 text-slate-700" />
                        <span>
                          Account Audit History ({selectedStudentAuditHistory.length})
                        </span>
                      </h4>
                      {selectedStudentAuditHistory.length === 0 ? (
                        <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
                          No administrative changes recorded for this account.
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-40 overflow-y-auto">
                          {selectedStudentAuditHistory.map((item) => (
                            <div
                              key={item.id}
                              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                            >
                              <div>
                                <span className="font-mono font-black text-[10px] text-indigo-800 mr-2">
                                  [{item.actionType}]
                                </span>
                                <span className="font-bold text-slate-900">{item.reason}</span>
                                <span className="text-slate-500 text-[11px] block">
                                  {item.previousStatus} → {item.newStatus} • By {item.adminName} (
                                  {item.adminEmail})
                                </span>
                              </div>
                              <span className="font-mono text-[10px] text-slate-500 shrink-0">
                                {formatIstDateTime(item.createdAt)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* AUTHORISED RECOVERY & GOVERNANCE CONTROLS */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProfileStudentId(null);
                            openGovernanceActionModal({
                              actionType: 'REACTIVATE_RECOVER_ACCOUNT',
                              title: 'Account Recovery & Reactivation Control',
                              subtitle: `Restore and verify active account protection for ${stu.name} (UID: ${stu.id})`,
                              student: stu,
                              defaultReason:
                                'Authorised administrator account recovery and reactivation verification',
                            });
                          }}
                          className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Recover / Reactivate Account</span>
                        </button>

                        {protection.accountStatus !== 'ADMINISTRATIVE_HOLD' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProfileStudentId(null);
                              openGovernanceActionModal({
                                actionType: 'SET_ADMINISTRATIVE_HOLD',
                                title: 'Place Temporary Administrative Review Hold (Data Preserved)',
                                subtitle: `Flag ${stu.name} (UID: ${stu.id}) for review without deleting any profile, progress, or subscription data`,
                                student: stu,
                                defaultReason:
                                  'Temporary administrative verification hold (100% data preserved)',
                              });
                            }}
                            className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>Place Admin Review Hold</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProfileStudentId(null);
                              openGovernanceActionModal({
                                actionType: 'VERIFY_ACCOUNT_PROTECTION',
                                title: 'Release Administrative Hold & Restore Active Protection',
                                subtitle: `Restore ${stu.name} (UID: ${stu.id}) to full ACTIVE status`,
                                student: stu,
                                defaultReason:
                                  'Administrative verification complete — restored to active protected status',
                              });
                            }}
                            className="px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Release Hold &amp; Restore Active</span>
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedProfileStudentId(null)}
                        className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                      >
                        Close Profile
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* MANDATORY REASON & EXPLICIT CONFIRMATION MODAL FOR GOVERNANCE ACTIONS */}
        {pendingGovernanceModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-amber-300 p-6 space-y-4">
              <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                  <div>
                    <h3 className="text-base font-display font-bold text-slate-900">
                      {pendingGovernanceModal.title}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {pendingGovernanceModal.subtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingGovernanceModal(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-3 bg-emerald-50/80 rounded-2xl border border-emerald-200 text-xs text-emerald-950 space-y-1">
                <p className="font-extrabold">Permanent Account Protection Safeguard:</p>
                <p className="text-[11px]">
                  This action preserves 100% of {pendingGovernanceModal.student.name}&apos;s profile, registration details, academic progress, payment history, and active subscriptions.
                </p>
              </div>

              <form onSubmit={handleConfirmGovernanceAction} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Mandatory Documented Reason (Recorded in Audit Log) *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={govActionReason}
                    onChange={(e) => setGovActionReason(e.target.value)}
                    placeholder="Enter clear administrative reason (minimum 5 characters)..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Authorised Administrator Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={govAdminName}
                    onChange={(e) => setGovAdminName(e.target.value)}
                    placeholder="Administrator Name or ID"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium focus:outline-hidden"
                  />
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={govExplicitConfirm}
                    onChange={(e) => setGovExplicitConfirm(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="text-[11px] font-bold text-amber-950">
                    I explicitly confirm this authorised administrative action and verify that the documented reason above is accurate.
                  </span>
                </label>

                {govModalError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 font-bold text-xs">
                    {govModalError}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPendingGovernanceModal(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingGovAction}
                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold cursor-pointer shadow-xs"
                  >
                    {isSubmittingGovAction ? 'Verifying & Logging...' : 'Confirm & Execute Action'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* AUTHORISED SANITIZED CSV EXPORT MODAL */}
        {showCsvExportModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-emerald-300 p-6 space-y-4">
              <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-700 shrink-0" />
                  <div>
                    <h3 className="text-base font-display font-bold text-slate-900">
                      Authorised Privacy-Safe CSV Export
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Export {filteredStudents.length} filtered account records with audit logging
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCsvExportModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-[11px] text-slate-700 space-y-1">
                <p className="font-extrabold text-slate-900">Privacy &amp; Security Protection:</p>
                <p>
                  Exports essential account, board/class, separate account/subscription/session statuses, and IST validity dates. Password hashes, authentication tokens, raw device signatures, and unmasked mobile numbers are automatically excluded.
                </p>
              </div>

              <form onSubmit={handleConfirmCsvExport} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Reason for CSV Export (Audit Log Trail) *
                  </label>
                  <input
                    type="text"
                    required
                    value={csvExportReason}
                    onChange={(e) => setCsvExportReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Authorised Administrator Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={csvExportAdminName}
                    onChange={(e) => setCsvExportAdminName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium focus:outline-hidden"
                  />
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={csvExportConfirmed}
                    onChange={(e) => setCsvExportConfirmed(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="text-[11px] font-bold text-emerald-950">
                    I confirm that I am an authorised administrator exporting this sanitized report for official review.
                  </span>
                </label>

                {csvExportError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 font-bold text-xs">
                    {csvExportError}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCsvExportModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer shadow-xs inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Confirm &amp; Download CSV</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* SECURE CLASS CORRECTION & PROMOTION MODAL */}
        {editingStudent && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-amber-300 p-6 space-y-4 animate-in zoom-in-95">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-amber-700" />
                  <div>
                    <h3 className="text-base font-display font-bold text-slate-900">
                      Admin Grade Promotion &amp; Correction
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Authorized change for {editingStudent.name} (UID: {editingStudent.id})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Current Enrolled Grade:</span>
                  <span className="font-extrabold text-amber-950 bg-amber-200/80 px-2 py-0.5 rounded">
                    {editingStudent.classLevel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Student Contact:</span>
                  <span className="font-mono text-slate-800">
                    {editingStudent.mobile} • {editingStudent.email}
                  </span>
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (classChangeReason.trim().length < 5) {
                    setClassChangeFeedback({
                      success: false,
                      message:
                        'A mandatory documented reason (at least 5 characters) is required.',
                    });
                    return;
                  }
                  if (!classChangeConfirmed) {
                    setClassChangeFeedback({
                      success: false,
                      message:
                        'Please check the explicit confirmation box before updating the student grade.',
                    });
                    return;
                  }
                  const oldClass = editingStudent.classLevel;
                  const res = adminPromoteOrCorrectClass(
                    editingStudent.id,
                    targetNewClass,
                    classChangeReason.trim(),
                    adminAuthName.trim()
                  );
                  setClassChangeFeedback(res);
                  if (res.success) {
                    const auditRes = await executeAuthorizedAdminAccountAction({
                      actionType: 'PROMOTE_OR_CORRECT_CLASS',
                      studentId: editingStudent.id,
                      studentName: editingStudent.name,
                      adminName: adminAuthName.trim(),
                      reason: classChangeReason.trim(),
                      explicitConfirmation: true,
                      previousStatus: oldClass,
                      newStatus: targetNewClass,
                      details: `Grade updated from ${oldClass} to ${targetNewClass}. Existing subscriptions, payment history, and progress preserved.`,
                    });
                    if (auditRes.auditEntry) {
                      setAuditLogs((prev) => [auditRes.auditEntry!, ...prev]);
                    }
                    setTimeout(() => {
                      setEditingStudent(null);
                    }, 1000);
                  }
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Select New Class Level *
                  </label>
                  <select
                    value={targetNewClass}
                    onChange={(e) => setTargetNewClass(e.target.value as ClassLevel)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white text-slate-800"
                  >
                    {ALL_ADMIN_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Mandatory Reason for Change (Audit Log Trail) *
                  </label>
                  <input
                    type="text"
                    required
                    value={classChangeReason}
                    onChange={(e) => setClassChangeReason(e.target.value)}
                    placeholder="e.g. Annual school grade promotion / Registration mistake correction"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Authorized Administrator Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={adminAuthName}
                    onChange={(e) => setAdminAuthName(e.target.value)}
                    placeholder="Administrator Name or Employee ID"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium focus:outline-hidden"
                  />
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={classChangeConfirmed}
                    onChange={(e) => setClassChangeConfirmed(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="text-[11px] font-bold text-amber-950">
                    I confirm this grade update and verify that all student subscriptions, payment records, and learning progress will be preserved.
                  </span>
                </label>

                {classChangeFeedback && (
                  <div
                    className={`p-3 rounded-xl border font-bold text-xs ${
                      classChangeFeedback.success
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                        : 'bg-rose-50 text-rose-900 border-rose-300'
                    }`}
                  >
                    {classChangeFeedback.message}
                  </div>
                )}

                {editingStudent.classChangeLogs && editingStudent.classChangeLogs.length > 0 && (
                  <div className="pt-2 border-t border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                      Previous Change Audit History:
                    </span>
                    <div className="space-y-1 max-h-24 overflow-y-auto">
                      {editingStudent.classChangeLogs.map((log, idx) => (
                        <div
                          key={idx}
                          className="p-2 bg-slate-50 rounded-lg text-[10px] text-slate-600"
                        >
                          <strong>
                            {log.oldClass} → {log.newClass}
                          </strong>{' '}
                          on {new Date(log.changedAt).toLocaleDateString()} by {log.adminName} (
                          {log.reason})
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingStudent(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer shadow-xs"
                  >
                    Confirm Official Grade Update
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {printPreviewDoc && (
          <UniversalPrintPreviewModal
            document={printPreviewDoc}
            defaultOrientation="landscape"
            onClose={() => setPrintPreviewDoc(null)}
          />
        )}
      </div>
    );
  }
);
AdminStudentsSection.displayName = 'AdminStudentsSection';
