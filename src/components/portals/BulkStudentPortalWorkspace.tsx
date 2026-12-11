import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Download,
  FileSpreadsheet,
  History,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import { auth } from '../../services/firebase';
import { loadRazorpayScript } from '../../services/paymentService';
import { BOARD_META_LIST } from '../../data/boards/boardMeta';
import { ALL_10_CLASSES } from '../../data/classCurriculumConfig';
import { PLAN_CATALOG_LIST, getPlanCatalogItem, type PlanSkuId } from '../../data/planCatalog';
import type { ClassLevel, EducationBoard } from '../../types';
import {
  BULK_EXCEL_COLUMNS,
  BULK_REGISTRATION_9_STEPS,
  BULK_SAMPLE_PRESETS,
  downloadBulkRegistrationTemplateXlsx,
  downloadFailedRowsReportXlsx,
  downloadSampleBulkExcelXlsx,
  parseAndValidateBulkExcel,
  type BulkExcelParseResult,
  type BulkSamplePresetId,
} from '../../utils/bulkRegistrationExcel';
import {
  buildBulkCartSignature,
  calculateBulkSubscriptionQuote,
  createBulkSubscriptionOrder,
  createDeterministicCheckoutIdempotencyKey,
  downloadBulkBatchReportXlsx,
  fetchBulkBatchDetail,
  fetchBulkBatches,
  fetchBulkEligibility,
  fetchBulkSubscriptionOrderDetail,
  fetchBulkSubscriptionOrders,
  fetchLinkedBulkStudents,
  fileToBase64,
  reportBulkSubscriptionPaymentFailure,
  uploadBulkRegistrationExcel,
  verifyBulkSubscriptionPayment,
  type BulkBatchFailedRowDetail,
  type BulkBatchItemDetail,
  type BulkBatchSummary,
  type BulkLinkedStudent,
  type BulkPortalEligibilityResponse,
  type BulkSubscriptionOrderItemRecord,
  type BulkSubscriptionOrderRecord,
  type BulkSubscriptionQuoteResult,
  type BulkSubscriptionSelectionInput,
  type BulkTenantType,
} from '../../services/bulkPortalService';

declare global {
  interface Window {
    Razorpay?: any;
  }
}

export const BULK_REGISTRATION_CARD_TITLE = 'BULK STUDENT REGISTRATION';
export const BULK_REGISTRATION_CARD_DESCRIPTION =
  'Register multiple students together using one Excel file and manage their subscriptions through one combined payment.';

const BULK_PORTAL_SKU_IDS: readonly PlanSkuId[] = [
  'BOARD_CLASS',
  'SCHOLARSHIP_COMBO',
  'TET_6M',
  'CTET_6M',
  'TET_1Y',
  'CTET_1Y',
  'TET_CTET_COMBO_6M',
  'TET_CTET_COMBO_1Y',
];

export interface BulkStudentPortalWorkspaceProps {
  portalRole: BulkTenantType;
  portalLabel: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  institutionOrInstituteName?: string;
  onBackDashboard: () => void;
  onOpenAuth?: () => void;
}

type WorkspaceTab = 'upload' | 'batches' | 'subscriptions' | 'orders';

interface StudentPlanDraft {
  selected: boolean;
  planSku: PlanSkuId;
  selectedBoard: EducationBoard;
  selectedClass: ClassLevel;
}

function getBatchStatusBadgeStyle(status: string): string {
  if (status === 'APPROVED' || status === 'ACTIVATED' || status === 'VERIFIED') {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (status === 'REJECTED' || status === 'FAILED') {
    return 'bg-rose-50 text-rose-800 border-rose-200';
  }
  if (status === 'CANCELLED' || status === 'SUPERSEDED') {
    return 'bg-slate-100 text-slate-700 border-slate-200';
  }
  return 'bg-amber-50 text-amber-900 border-amber-200';
}

export const BulkStudentPortalWorkspace: React.FC<BulkStudentPortalWorkspaceProps> = ({
  portalRole,
  portalLabel,
  userName,
  userEmail,
  institutionOrInstituteName,
  onBackDashboard,
  onOpenAuth,
}) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('upload');
  const [showInstructions, setShowInstructions] = useState<boolean>(true);

  // Auth & Eligibility state
  const [eligibilityLoading, setEligibilityLoading] = useState<boolean>(false);
  const [eligibilityState, setEligibilityState] = useState<
    BulkPortalEligibilityResponse['eligibility'] | null
  >(null);
  const [serverErrorNotice, setServerErrorNotice] = useState<string | null>(null);
  const [serverUnavailable503, setServerUnavailable503] = useState<boolean>(false);

  // Excel upload & client preview state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileBase64, setSelectedFileBase64] = useState<string>('');
  const [localPreview, setLocalPreview] = useState<BulkExcelParseResult | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const uploadLockRef = useRef<boolean>(false);
  const [uploadResultNotice, setUploadResultNotice] = useState<{
    type: 'success' | 'error';
    message: string;
    batch?: BulkBatchSummary;
    failedRows?: BulkBatchFailedRowDetail[];
  } | null>(null);

  // Batches state
  const [batches, setBatches] = useState<BulkBatchSummary[]>([]);
  const [batchesLoading, setBatchesLoading] = useState<boolean>(false);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [selectedBatchDetail, setSelectedBatchDetail] = useState<{
    batch: BulkBatchSummary;
    items: BulkBatchItemDetail[];
    failedRows: BulkBatchFailedRowDetail[];
  } | null>(null);
  const [batchDetailLoading, setBatchDetailLoading] = useState<boolean>(false);

  // Linked students & Combined checkout state
  const [linkedStudents, setLinkedStudents] = useState<BulkLinkedStudent[]>([]);
  const [studentsLoading, setStudentsLoading] = useState<boolean>(false);
  const [studentSearch, setStudentSearch] = useState<string>('');
  const [studentDrafts, setStudentDrafts] = useState<Record<string, StudentPlanDraft>>({});
  const [bulkDefaultPlanSku, setBulkDefaultPlanSku] = useState<PlanSkuId>('BOARD_CLASS');

  // Server Quote & Payment state
  const [serverQuote, setServerQuote] = useState<BulkSubscriptionQuoteResult | null>(null);
  const [quoteLoading, setQuoteLoading] = useState<boolean>(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [checkoutNonce, setCheckoutNonce] = useState<string>(() =>
    Date.now().toString(36)
  );
  const [checkoutBusy, setCheckoutBusy] = useState<boolean>(false);
  const checkoutLockRef = useRef<boolean>(false);
  const [paymentBanner, setPaymentBanner] = useState<{
    tone: 'success' | 'error' | 'info';
    message: string;
    failedBulkOrderId?: string;
  } | null>(null);

  // Order history state
  const [orders, setOrders] = useState<BulkSubscriptionOrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState<boolean>(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [expandedOrderItems, setExpandedOrderItems] = useState<
    Record<string, BulkSubscriptionOrderItemRecord[]>
  >({});

  const isFirebaseSignedIn = Boolean(auth.currentUser);

  const selectablePlans = useMemo(
    () => PLAN_CATALOG_LIST.filter((p) => BULK_PORTAL_SKU_IDS.includes(p.sku)),
    []
  );

  const loadEligibility = useCallback(async () => {
    if (!auth.currentUser) {
      setEligibilityState(null);
      setServerErrorNotice(null);
      setServerUnavailable503(false);
      return;
    }
    setEligibilityLoading(true);
    setServerErrorNotice(null);
    setServerUnavailable503(false);
    try {
      const res = await fetchBulkEligibility(portalRole);
      if (res.httpStatus === 503) {
        setServerUnavailable503(true);
        setServerErrorNotice(
          res.error ||
            'Server verification service is unavailable in this local preview environment. Excel templates, sample files, and client-side Excel checks remain available.'
        );
        setEligibilityState(null);
        return;
      }
      if (!res.success && !res.eligibility) {
        setServerErrorNotice(res.error || 'Unable to verify bulk portal access.');
      }
      if (res.eligibility) {
        setEligibilityState(res.eligibility);
      }
    } finally {
      setEligibilityLoading(false);
    }
  }, [portalRole]);

  const loadBatches = useCallback(async () => {
    if (!auth.currentUser) return;
    setBatchesLoading(true);
    try {
      const res = await fetchBulkBatches();
      if (res.success && Array.isArray(res.batches)) {
        setBatches(res.batches);
      }
    } finally {
      setBatchesLoading(false);
    }
  }, []);

  const loadLinkedStudents = useCallback(async () => {
    if (!auth.currentUser) return;
    setStudentsLoading(true);
    try {
      const res = await fetchLinkedBulkStudents();
      if (res.success && Array.isArray(res.students)) {
        setLinkedStudents(res.students);
        setStudentDrafts((prev) => {
          const next = { ...prev };
          for (const st of res.students!) {
            if (!next[st.studentId]) {
              next[st.studentId] = {
                selected: false,
                planSku: 'BOARD_CLASS',
                selectedBoard: st.board || 'Maharashtra',
                selectedClass: st.classLevel || 'Class 5',
              };
            }
          }
          return next;
        });
      }
    } finally {
      setStudentsLoading(false);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    if (!auth.currentUser) return;
    setOrdersLoading(true);
    try {
      const res = await fetchBulkSubscriptionOrders();
      if (res.success && Array.isArray(res.orders)) {
        setOrders(res.orders);
      }
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEligibility();
    void loadRazorpayScript().catch(() => {});
  }, [loadEligibility]);

  useEffect(() => {
    if (!isFirebaseSignedIn || serverUnavailable503) return;
    if (activeTab === 'batches') {
      void loadBatches();
    } else if (activeTab === 'subscriptions') {
      void loadLinkedStudents();
    } else if (activeTab === 'orders') {
      void loadOrders();
    }
  }, [activeTab, isFirebaseSignedIn, serverUnavailable503, loadBatches, loadLinkedStudents, loadOrders]);

  // Excel File Select + Client Preview
  const handleSelectExcelFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadResultNotice(null);
    if (!file) return;
    setSelectedFile(file);
    try {
      const [buffer, b64] = await Promise.all([file.arrayBuffer(), fileToBase64(file)]);
      setSelectedFileBase64(b64);
      const parsed = parseAndValidateBulkExcel(new Uint8Array(buffer));
      setLocalPreview(parsed);
    } catch (err: any) {
      setLocalPreview(null);
      setUploadResultNotice({
        type: 'error',
        message: err?.message || 'Unable to read this Excel (.xlsx) file.',
      });
    }
  };

  const handleSubmitBulkUpload = async () => {
    if (uploadLockRef.current || isUploading) return;
    if (!selectedFile || !selectedFileBase64) return;
    if (!isFirebaseSignedIn) {
      setUploadResultNotice({
        type: 'error',
        message: 'Please sign in first to submit this bulk registration batch.',
      });
      return;
    }

    uploadLockRef.current = true;
    setIsUploading(true);
    setUploadResultNotice(null);
    try {
      const res = await uploadBulkRegistrationExcel({
        fileBase64: selectedFileBase64,
        fileName: selectedFile.name,
        preferredTenantType: portalRole,
      });
      if (!res.success) {
        setUploadResultNotice({
          type: 'error',
          message: res.error || 'Bulk upload could not be submitted.',
        });
        return;
      }
      setUploadResultNotice({
        type: 'success',
        message:
          res.message ||
          `Batch uploaded with ${res.validCount || 0} valid student(s) awaiting Admin approval.`,
        batch: res.batch,
        failedRows: res.failedRows,
      });
      void loadBatches();
    } finally {
      setIsUploading(false);
      uploadLockRef.current = false;
    }
  };

  const handleInspectBatch = async (batchId: string) => {
    if (selectedBatchId === batchId && selectedBatchDetail) {
      setSelectedBatchId(null);
      setSelectedBatchDetail(null);
      return;
    }
    setSelectedBatchId(batchId);
    setBatchDetailLoading(true);
    try {
      const res = await fetchBulkBatchDetail(batchId);
      if (res.success && res.batch) {
        setSelectedBatchDetail({
          batch: res.batch,
          items: res.items || [],
          failedRows: res.failedRows || [],
        });
      }
    } finally {
      setBatchDetailLoading(false);
    }
  };

  const filteredLinkedStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return linkedStudents;
    return linkedStudents.filter(
      (s) =>
        s.studentName.toLowerCase().includes(q) ||
        s.studentEmail.toLowerCase().includes(q) ||
        s.studentMobile.includes(q) ||
        s.classLevel.toLowerCase().includes(q)
    );
  }, [linkedStudents, studentSearch]);

  const activeSelections: BulkSubscriptionSelectionInput[] = useMemo(() => {
    const list: BulkSubscriptionSelectionInput[] = [];
    for (const st of linkedStudents) {
      const draft = studentDrafts[st.studentId];
      if (!draft?.selected) continue;
      list.push({
        studentId: st.studentId,
        planSku: draft.planSku,
        selectedBoard: draft.selectedBoard,
        selectedClass: draft.selectedClass,
      });
    }
    return list;
  }, [linkedStudents, studentDrafts]);

  const cartSignature = useMemo(
    () => buildBulkCartSignature(activeSelections, portalRole),
    [activeSelections, portalRole]
  );

  // Clear stale quote when cart changes
  useEffect(() => {
    setServerQuote(null);
    setQuoteError(null);
    setCheckoutNonce(Date.now().toString(36));
  }, [cartSignature]);

  const handleSelectAllFiltered = (checked: boolean) => {
    setStudentDrafts((prev) => {
      const next = { ...prev };
      for (const st of filteredLinkedStudents) {
        const cur = next[st.studentId] || {
          selected: false,
          planSku: bulkDefaultPlanSku,
          selectedBoard: st.board || 'Maharashtra',
          selectedClass: st.classLevel || 'Class 5',
        };
        next[st.studentId] = { ...cur, selected: checked };
      }
      return next;
    });
  };

  const handleApplyPlanToSelected = () => {
    setStudentDrafts((prev) => {
      const next = { ...prev };
      for (const st of linkedStudents) {
        const cur = next[st.studentId];
        if (cur?.selected) {
          next[st.studentId] = { ...cur, planSku: bulkDefaultPlanSku };
        }
      }
      return next;
    });
  };

  const handleFetchServerQuote = async () => {
    if (activeSelections.length === 0) return;
    setQuoteLoading(true);
    setQuoteError(null);
    setPaymentBanner(null);
    try {
      const res = await calculateBulkSubscriptionQuote({
        selections: activeSelections,
        preferredTenantType: portalRole,
      });
      if (!res.success || !res.quote) {
        setServerQuote(null);
        setQuoteError(res.error || 'Could not calculate server subscription quote.');
        return;
      }
      setServerQuote(res.quote);
    } finally {
      setQuoteLoading(false);
    }
  };

  const launchCombinedRazorpay = async (opts: {
    selections: BulkSubscriptionSelectionInput[];
    retryFromBulkOrderId?: string;
  }) => {
    if (checkoutLockRef.current || checkoutBusy) return;
    if (!isFirebaseSignedIn) {
      setPaymentBanner({
        tone: 'error',
        message: 'Please sign in before creating a combined subscription payment.',
      });
      return;
    }

    checkoutLockRef.current = true;
    setCheckoutBusy(true);
    setPaymentBanner(null);

    try {
      const scriptLoaded = await loadRazorpayScript().catch(() => false);
      if (!scriptLoaded || !window.Razorpay) {
        setPaymentBanner({
          tone: 'error',
          message: 'Razorpay checkout script could not be loaded. Check internet connection and retry.',
        });
        return;
      }

      const idempotencyKey = opts.retryFromBulkOrderId
        ? `retry_${opts.retryFromBulkOrderId}_${Date.now().toString(36)}`
        : createDeterministicCheckoutIdempotencyKey(
            portalRole,
            opts.selections,
            checkoutNonce
          );

      const orderRes = await createBulkSubscriptionOrder({
        selections: opts.selections,
        idempotencyKey,
        retryFromBulkOrderId: opts.retryFromBulkOrderId,
        preferredTenantType: portalRole,
      });

      if (!orderRes.success || !orderRes.razorpayOrderId || !orderRes.bulkOrderId) {
        setPaymentBanner({
          tone: 'error',
          message: orderRes.error || 'Unable to create combined Razorpay order.',
        });
        return;
      }

      const bulkOrderId = orderRes.bulkOrderId;
      const razorpayOrderId = orderRes.razorpayOrderId;

      const rzp = new window.Razorpay({
        key: orderRes.keyId,
        amount: orderRes.amount,
        currency: orderRes.currency || 'INR',
        name: 'MyStudyZone.in',
        description: `Bulk Subscription (${orderRes.quote?.uniqueStudentCount || opts.selections.length} Students · Receipt ${orderRes.receiptNumber})`,
        order_id: razorpayOrderId,
        prefill: {
          name: userName || eligibilityState?.displayName || 'Authorized Educator',
          email: userEmail || eligibilityState?.email || '',
        },
        notes: {
          bulkOrderId,
          portalRole,
          receiptNumber: orderRes.receiptNumber || '',
        },
        theme: { color: '#0b2358' },
        handler: async (rzpResponse: {
          razorpay_order_id?: string;
          razorpay_payment_id?: string;
          razorpay_signature?: string;
        }) => {
          setPaymentBanner({
            tone: 'info',
            message: 'Payment submitted. Verifying Razorpay signature on server before activating subscriptions...',
          });
          const verifyRes = await verifyBulkSubscriptionPayment({
            bulkOrderId,
            razorpayOrderId: rzpResponse.razorpay_order_id || razorpayOrderId,
            razorpayPaymentId: rzpResponse.razorpay_payment_id || '',
            razorpaySignature: rzpResponse.razorpay_signature || '',
          });

          if (verifyRes.success) {
            setPaymentBanner({
              tone: 'success',
              message:
                verifyRes.message ||
                `Verified payment ${verifyRes.paymentId}. Subscriptions activated for ${verifyRes.order?.activatedCount || opts.selections.length} line item(s)!`,
            });
            setServerQuote(null);
            setCheckoutNonce(Date.now().toString(36));
            void loadOrders();
            void loadLinkedStudents();
          } else {
            setPaymentBanner({
              tone: 'error',
              failedBulkOrderId: bulkOrderId,
              message:
                verifyRes.error ||
                'Payment signature or capture could not be verified on server. Subscriptions were NOT activated.',
            });
            void loadOrders();
          }
          checkoutLockRef.current = false;
          setCheckoutBusy(false);
        },
        modal: {
          ondismiss: async () => {
            await reportBulkSubscriptionPaymentFailure({
              bulkOrderId,
              razorpayOrderId,
              outcome: 'CANCELLED',
              reason: 'Payment cancelled by user in Razorpay checkout.',
            }).catch(() => {});
            setPaymentBanner({
              tone: 'info',
              failedBulkOrderId: bulkOrderId,
              message: 'Payment window was closed before completion. No subscriptions were activated — you can retry safely.',
            });
            void loadOrders();
            checkoutLockRef.current = false;
            setCheckoutBusy(false);
          },
        },
      });

      rzp.on('payment.failed', async (failEvt: any) => {
        const desc =
          failEvt?.error?.description ||
          failEvt?.error?.reason ||
          'Payment failed in Razorpay gateway.';
        await reportBulkSubscriptionPaymentFailure({
          bulkOrderId,
          razorpayOrderId,
          razorpayPaymentId: failEvt?.error?.metadata?.payment_id,
          outcome: 'FAILED',
          reason: String(desc),
        }).catch(() => {});
        setPaymentBanner({
          tone: 'error',
          failedBulkOrderId: bulkOrderId,
          message: `Payment failed: ${desc}. No subscriptions were activated — click Retry Payment to try again.`,
        });
        void loadOrders();
        checkoutLockRef.current = false;
        setCheckoutBusy(false);
      });

      rzp.open();
    } catch (err: any) {
      setPaymentBanner({
        tone: 'error',
        message: err?.message || 'Unexpected error starting Razorpay checkout.',
      });
      checkoutLockRef.current = false;
      setCheckoutBusy(false);
    }
  };

  const handleToggleOrderDetail = async (bulkOrderId: string) => {
    if (expandedOrderId === bulkOrderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(bulkOrderId);
    if (!expandedOrderItems[bulkOrderId]) {
      const res = await fetchBulkSubscriptionOrderDetail(bulkOrderId);
      if (res.success && Array.isArray(res.items)) {
        setExpandedOrderItems((prev) => ({ ...prev, [bulkOrderId]: res.items! }));
      }
    }
  };

  const canUploadAndPay = Boolean(
    isFirebaseSignedIn && !serverUnavailable503 && eligibilityState?.eligible
  );

  return (
    <div className="space-y-4 sm:space-y-5" data-testid="bulk-student-portal-workspace">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-sky-200 rounded-2xl px-4 py-3 shadow-2xs">
        <button
          type="button"
          onClick={onBackDashboard}
          className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
        <div className="text-right min-w-0">
          <div className="text-xs sm:text-sm font-black text-[#0b2358] truncate">
            {portalLabel} · {BULK_REGISTRATION_CARD_TITLE}
          </div>
          {institutionOrInstituteName && (
            <div className="text-[11px] font-semibold text-slate-600 truncate">
              Tenant: {institutionOrInstituteName}
            </div>
          )}
        </div>
      </div>

      {/* Hero Header Banner (Consistent across Teacher, School & Institute Portals) */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0e2d5c] via-[#154580] to-[#0d627a] text-white border border-sky-400/30 p-5 sm:p-6 shadow-md space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
              {portalLabel}
              {eligibilityState?.verificationStatus
                ? ` · ${eligibilityState.verificationStatus.replace(/_/g, ' ')}`
                : ''}
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-black tracking-tight">
              {BULK_REGISTRATION_CARD_TITLE}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
              {BULK_REGISTRATION_CARD_DESCRIPTION}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => downloadBulkRegistrationTemplateXlsx()}
              className="px-4 min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download Excel Template</span>
            </button>
          </div>
        </div>
      </div>

      {/* Auth / Admin Approval / Environment Gate */}
      {!isFirebaseSignedIn && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-amber-950">
            <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-black">Portal Sign-In Required for Upload &amp; Checkout</div>
              <p className="text-amber-900 mt-0.5">
                You can download the official Excel template and sample files right now. Sign in with your verified {portalLabel} account to upload student sheets and process combined Razorpay payments.
              </p>
            </div>
          </div>
          {onOpenAuth && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 min-h-[44px] rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black cursor-pointer whitespace-nowrap shrink-0"
            >
              Sign In to {portalLabel}
            </button>
          )}
        </div>
      )}

      {isFirebaseSignedIn && eligibilityLoading && (
        <div className="rounded-2xl bg-white border border-sky-200 p-4 text-xs font-bold text-slate-600 flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-[#1d4ed8]" />
          <span>Verifying {portalLabel} bulk access permissions...</span>
        </div>
      )}

      {isFirebaseSignedIn && serverErrorNotice && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 text-xs text-amber-950 flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-black">Server Admin Verification Notice</div>
              <p className="mt-0.5">{serverErrorNotice}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadEligibility()}
            className="px-3 min-h-[44px] rounded-xl bg-white border border-amber-300 text-amber-950 font-black cursor-pointer"
          >
            Retry Check
          </button>
        </div>
      )}

      {isFirebaseSignedIn && eligibilityState && !eligibilityState.eligible && (
        <div className="rounded-2xl bg-rose-50 border border-rose-300 p-4 text-xs text-rose-950 flex items-start gap-2.5">
          <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
          <div>
            <div className="font-black">
              Administrator Approval Required ({eligibilityState.verificationStatus})
            </div>
            <p className="mt-0.5">
              {eligibilityState.reason ||
                'Your account is awaiting Administrator verification before bulk student uploads or bulk payments can be processed.'}
            </p>
          </div>
        </div>
      )}

      {/* Navigation Tabs (Mobile Horizontal Scroll + Touch Targets >= 44px) */}
      <div
        role="tablist"
        aria-label="Bulk registration workspace sections"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {[
          { id: 'upload' as const, label: '1. Template & Upload', icon: Upload },
          { id: 'batches' as const, label: `2. Batches (${batches.length})`, icon: FileSpreadsheet },
          {
            id: 'subscriptions' as const,
            label: `3. Students & Combined Pay (${linkedStudents.length})`,
            icon: CreditCard,
          },
          { id: 'orders' as const, label: `4. Payment History (${orders.length})`, icon: History },
        ].map((t) => {
          const Icon = t.icon;
          const isAct = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isAct}
              onClick={() => setActiveTab(t.id)}
              className={`min-h-[44px] px-4 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 border transition-colors ${
                isAct
                  ? 'bg-[#1d4ed8] text-white border-[#1d4ed8] shadow-xs'
                  : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: TEMPLATE DOWNLOAD, 9-STEP INSTRUCTIONS & EXCEL UPLOAD */}
      {activeTab === 'upload' && (
        <div className="space-y-4">
          {/* Teacher-friendly 9-Step Instructions */}
          <div className="bg-white rounded-2xl border border-sky-200 shadow-2xs overflow-hidden">
            <button
              type="button"
              onClick={() => setShowInstructions((v) => !v)}
              className="w-full px-4 sm:px-5 min-h-[48px] flex items-center justify-between gap-2 text-left bg-sky-50/70 border-b border-sky-100 cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1d4ed8] shrink-0" />
                <span className="text-xs sm:text-sm font-black text-[#0b2358]">
                  Step-by-Step Guide &amp; Excel Column Rules (No Password Column Required)
                </span>
              </div>
              {showInstructions ? (
                <ChevronUp className="w-4 h-4 text-slate-600 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-600 shrink-0" />
              )}
            </button>

            {showInstructions && (
              <div className="p-4 sm:p-5 space-y-4">
                <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                  {BULK_REGISTRATION_9_STEPS.map((step, idx) => (
                    <li
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5"
                    >
                      <span className="w-6 h-6 rounded-lg bg-[#0b2358] text-white font-black text-[11px] flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="text-slate-700 font-medium leading-snug">{step}</span>
                    </li>
                  ))}
                </ol>

                {/* Column Spec */}
                <div className="space-y-2">
                  <div className="text-xs font-black text-[#0b2358]">
                    Excel Template Columns (A to H)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                    {BULK_EXCEL_COLUMNS.map((col) => (
                      <div
                        key={col.key}
                        className="p-2.5 rounded-xl border border-slate-200 bg-white space-y-0.5"
                      >
                        <div className="font-black text-slate-900">
                          Col {col.columnLetter}: {col.plainTitle}{' '}
                          <span className={col.required ? 'text-rose-600' : 'text-slate-400'}>
                            {col.required ? '(Compulsory *)' : '(Optional)'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600">{col.allowedValuesNote}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Template & 3 Sample Excel Downloads */}
          <div className="bg-white rounded-2xl border border-sky-200 p-4 sm:p-5 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-display font-black text-[#0b2358]">
                  Download Excel Template &amp; Sample Sheets
                </h2>
                <p className="text-xs text-slate-600">
                  Includes Board, Class, and Medium dropdown menus so entries stay error-free.
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadBulkRegistrationTemplateXlsx()}
                className="px-4 min-h-[44px] rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-300" />
                <span>Blank Official Template (.xlsx)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {(Object.keys(BULK_SAMPLE_PRESETS) as BulkSamplePresetId[]).map((presetKey) => {
                const preset = BULK_SAMPLE_PRESETS[presetKey];
                return (
                  <div
                    key={preset.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="text-xs font-black text-slate-900">{preset.title}</div>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                        {preset.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadSampleBulkExcelXlsx(preset.id)}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-white hover:bg-sky-50 border border-sky-200 text-[#0b2358] text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Sample ({preset.rows.length} rows)</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Excel File Upload & Instant Validation Preview */}
          <div className="bg-white rounded-2xl border border-sky-200 p-4 sm:p-5 shadow-2xs space-y-4">
            <div>
              <h2 className="text-sm sm:text-base font-display font-black text-[#0b2358]">
                Upload Completed Excel File (.xlsx)
              </h2>
              <p className="text-xs text-slate-600">
                All rows are strictly checked for required fields, valid 10-digit mobile numbers, valid Board/Class/Medium values, and duplicates before Admin approval.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label className="min-h-[48px] px-4 py-2.5 rounded-xl border-2 border-dashed border-sky-300 bg-sky-50/50 hover:bg-sky-50 text-xs font-black text-[#0b2358] inline-flex items-center justify-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4 text-[#1d4ed8]" />
                <span>
                  {selectedFile ? `Selected: ${selectedFile.name}` : 'Choose Excel File (.xlsx)'}
                </span>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleSelectExcelFile}
                  className="sr-only"
                />
              </label>

              {selectedFile && localPreview && (
                <button
                  type="button"
                  disabled={!canUploadAndPay || isUploading || !localPreview.success}
                  onClick={handleSubmitBulkUpload}
                  className={`min-h-[48px] px-5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                    !canUploadAndPay || isUploading || !localPreview.success
                      ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {isUploading
                      ? 'Submitting Batch...'
                      : `Submit Batch for Admin Approval (${localPreview.validRows.length} Valid)`}
                  </span>
                </button>
              )}
            </div>

            {/* Client-side Instant Validation Summary */}
            {localPreview && (
              <div className="space-y-3 pt-1">
                {!localPreview.success ? (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 font-bold">
                    {localPreview.fatalError || 'Excel template headers did not match.'}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-lg font-display font-black text-slate-900 tabular-nums">
                          {localPreview.totalSheetDataRows}
                        </div>
                        <div className="text-[11px] font-bold text-slate-600">Total Rows</div>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                        <div className="text-lg font-display font-black text-emerald-900 tabular-nums">
                          {localPreview.validRows.length}
                        </div>
                        <div className="text-[11px] font-bold text-emerald-800">Valid Ready</div>
                      </div>
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                        <div className="text-lg font-display font-black text-rose-900 tabular-nums">
                          {localPreview.failedRows.length}
                        </div>
                        <div className="text-[11px] font-bold text-rose-800">Failed Validation</div>
                      </div>
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                        <div className="text-lg font-display font-black text-amber-900 tabular-nums">
                          {localPreview.duplicateSummary.inFileDuplicateEmails +
                            localPreview.duplicateSummary.inFileDuplicateMobiles +
                            localPreview.duplicateSummary.inFileExactPairDuplicates}
                        </div>
                        <div className="text-[11px] font-bold text-amber-800">In-File Duplicates</div>
                      </div>
                    </div>

                    {localPreview.hasPasswordColumnIgnored && (
                      <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 font-bold">
                        Security Notice: A Password column in the uploaded sheet was automatically ignored. Students set their own password on first login.
                      </div>
                    )}

                    {localPreview.failedRows.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-black text-rose-900">
                            {localPreview.failedRows.length} Failed Row(s) Detected
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              downloadFailedRowsReportXlsx(localPreview.failedRows, {
                                portalLabel,
                                uploadedByName: userName,
                                uploadedByEmail: userEmail,
                                institutionOrInstituteName,
                              })
                            }
                            className="px-3 min-h-[40px] rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download Failed Rows (.xlsx)</span>
                          </button>
                        </div>
                        <div className="max-h-48 overflow-y-auto space-y-1.5 text-xs">
                          {localPreview.failedRows.slice(0, 15).map((fr, idx) => (
                            <div
                              key={idx}
                              className="p-2.5 rounded-lg bg-white border border-rose-200 text-slate-800"
                            >
                              <div className="font-black">
                                Row {fr.excelRowNumber} · {fr.rawStudentFullName || 'Unnamed'} ({fr.rawEmail || 'No Email'})
                              </div>
                              <div className="text-rose-800 font-semibold">{fr.errorSummary}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Server Upload Response */}
            {uploadResultNotice && (
              <div
                className={`p-4 rounded-xl border text-xs space-y-3 ${
                  uploadResultNotice.type === 'success'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-rose-50 border-rose-300 text-rose-950'
                }`}
              >
                <div className="font-black">{uploadResultNotice.message}</div>
                {uploadResultNotice.batch && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void downloadBulkBatchReportXlsx(
                          uploadResultNotice.batch!.id,
                          'processed'
                        )
                      }
                      className="px-3.5 min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Processed Report (.xlsx)</span>
                    </button>
                    {uploadResultNotice.batch.failedValidationCount > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          void downloadBulkBatchReportXlsx(
                            uploadResultNotice.batch!.id,
                            'failed'
                          )
                        }
                        className="px-3.5 min-h-[44px] rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Failed Report (.xlsx)</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveTab('batches')}
                      className="px-3.5 min-h-[44px] rounded-xl bg-white border border-emerald-300 text-emerald-950 font-black cursor-pointer"
                    >
                      Track Approval in Batches →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: UPLOADED BATCHES & ADMIN APPROVAL TRACKING */}
      {activeTab === 'batches' && (
        <div className="bg-white rounded-2xl border border-sky-200 p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-display font-black text-[#0b2358]">
                Uploaded Registration Batches ({batches.length})
              </h2>
              <p className="text-xs text-slate-600">
                New accounts remain staged until approved by an authorized Administrator. Download Processed or Failed Excel reports any time.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadBatches()}
              disabled={!isFirebaseSignedIn || batchesLoading}
              className="px-3.5 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${batchesLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {batches.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-600">
              No uploaded batches found yet for this account. Upload your Excel file in Tab 1 to start.
            </div>
          ) : (
            <div className="space-y-3">
              {batches.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                        {b.fileName}
                      </div>
                      <div className="text-[11px] text-slate-600 tabular-nums">
                        Batch {b.id} · {b.validSubmittedCount} valid · {b.failedValidationCount} failed · Created {b.newCreatedCount} · Linked {b.existingLinkedCount}
                      </div>
                      {b.rejectionReason && (
                        <div className="text-xs font-bold text-rose-700 mt-1">
                          Rejected: {b.rejectionReason}
                        </div>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-black shrink-0 ${getBatchStatusBadgeStyle(
                        b.approvalStatus
                      )}`}
                    >
                      {b.approvalStatus.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void handleInspectBatch(b.id)}
                      className="px-3.5 min-h-[44px] rounded-xl bg-white hover:bg-sky-50 border border-sky-200 text-[#0b2358] text-xs font-black cursor-pointer"
                    >
                      {selectedBatchId === b.id ? 'Hide Rows' : 'Inspect Rows'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void downloadBulkBatchReportXlsx(b.id, 'processed')}
                      className="px-3.5 min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Processed (.xlsx)</span>
                    </button>
                    {b.failedValidationCount + b.approvalFailureCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void downloadBulkBatchReportXlsx(b.id, 'failed')}
                        className="px-3.5 min-h-[44px] rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Failed (.xlsx)</span>
                      </button>
                    )}
                  </div>

                  {selectedBatchId === b.id && (
                    <div className="pt-2 border-t border-slate-200 space-y-2 text-xs">
                      {batchDetailLoading || !selectedBatchDetail ? (
                        <div className="text-slate-600 font-semibold">Loading batch rows...</div>
                      ) : (
                        <div className="space-y-1.5 max-h-64 overflow-y-auto">
                          {selectedBatchDetail.items.map((item) => (
                            <div
                              key={item.id}
                              className="p-2.5 rounded-lg bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2"
                            >
                              <div>
                                <div className="font-black text-slate-900">
                                  Row {item.excelRowNumber} · {item.studentFullName}
                                </div>
                                <div className="text-[11px] text-slate-600">
                                  {item.email} · {item.mobile} · {item.board} {item.classLevel} ·{' '}
                                  {item.passwordSetupMode === 'EXISTING_USER_PASSWORD_PRESERVED'
                                    ? 'Existing Password Preserved'
                                    : item.passwordSetupMode === 'FIRST_LOGIN_SETUP_LINK_READY'
                                    ? 'First-Login Password Setup'
                                    : 'Pending Admin Approval'}
                                </div>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded border text-[10px] font-black ${getBatchStatusBadgeStyle(
                                  item.itemStatus === 'NEW_CREATED' || item.itemStatus === 'EXISTING_LINKED'
                                    ? 'APPROVED'
                                    : item.itemStatus === 'FAILED_AT_APPROVAL' || item.itemStatus === 'REJECTED'
                                    ? 'REJECTED'
                                    : 'PENDING'
                                )}`}
                              >
                                {item.itemStatus}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LINKED STUDENTS & COMBINED RAZORPAY CHECKOUT */}
      {activeTab === 'subscriptions' && (
        <div className="space-y-4">
          {paymentBanner && (
            <div
              className={`p-4 rounded-2xl border text-xs flex flex-wrap items-center justify-between gap-3 ${
                paymentBanner.tone === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : paymentBanner.tone === 'error'
                  ? 'bg-rose-50 border-rose-300 text-rose-950'
                  : 'bg-sky-50 border-sky-300 text-sky-950'
              }`}
            >
              <div className="font-bold">{paymentBanner.message}</div>
              {paymentBanner.failedBulkOrderId && (
                <button
                  type="button"
                  disabled={checkoutBusy}
                  onClick={() =>
                    void launchCombinedRazorpay({
                      selections: activeSelections,
                      retryFromBulkOrderId: paymentBanner.failedBulkOrderId,
                    })
                  }
                  className="px-4 min-h-[44px] rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white font-black cursor-pointer shrink-0"
                >
                  Retry Payment
                </button>
              )}
            </div>
          )}

          <div className="bg-white rounded-2xl border border-sky-200 p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-display font-black text-[#0b2358]">
                  Select Linked Students &amp; Subscriptions ({linkedStudents.length})
                </h2>
                <p className="text-xs text-slate-600">
                  Only students linked to your {portalLabel} appear here. Final payable totals are verified on the server before Razorpay opens.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadLinkedStudents()}
                disabled={!isFirebaseSignedIn || studentsLoading}
                className="px-3.5 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${studentsLoading ? 'animate-spin' : ''}`} />
                <span>Refresh Roster</span>
              </button>
            </div>

            {/* Filter & Bulk Plan Toolbar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
              <div className="lg:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search student name, email, mobile, class..."
                  className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold"
                />
              </div>
              <div className="lg:col-span-7 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectAllFiltered(true)}
                  className="px-3 min-h-[44px] rounded-xl bg-sky-50 border border-sky-200 text-[#0b2358] text-xs font-black cursor-pointer"
                >
                  Select All Shown
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAllFiltered(false)}
                  className="px-3 min-h-[44px] rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-black cursor-pointer"
                >
                  Clear Selection
                </button>
                <select
                  value={bulkDefaultPlanSku}
                  onChange={(e) => setBulkDefaultPlanSku(e.target.value as PlanSkuId)}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-bold flex-1 min-w-[160px]"
                >
                  {selectablePlans.map((p) => (
                    <option key={p.sku} value={p.sku}>
                      {p.title} (₹{p.amountInr})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleApplyPlanToSelected}
                  className="px-3.5 min-h-[44px] rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white text-xs font-black cursor-pointer whitespace-nowrap"
                >
                  Apply to Selected
                </button>
              </div>
            </div>

            {linkedStudents.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-600 space-y-2">
                <Users className="w-7 h-7 mx-auto text-slate-400" />
                <div className="font-black text-slate-800">No Approved Linked Students Yet</div>
                <p>
                  Upload a student Excel file in Tab 1 and wait for Administrator approval to purchase combined subscriptions here.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-white">
                      <tr>
                        <th className="p-3 w-10">Pick</th>
                        <th className="p-3">Student</th>
                        <th className="p-3">Subscription Plan</th>
                        <th className="p-3">Target Board &amp; Class</th>
                        <th className="p-3 text-right">Plan Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLinkedStudents.map((st) => {
                        const draft = studentDrafts[st.studentId] || {
                          selected: false,
                          planSku: 'BOARD_CLASS' as PlanSkuId,
                          selectedBoard: st.board || 'Maharashtra',
                          selectedClass: st.classLevel || 'Class 5',
                        };
                        const planMeta = getPlanCatalogItem(draft.planSku);
                        return (
                          <tr key={st.id} className="border-t border-slate-200 even:bg-slate-50/70">
                            <td className="p-3">
                              <input
                                type="checkbox"
                                checked={draft.selected}
                                onChange={(e) =>
                                  setStudentDrafts((prev) => ({
                                    ...prev,
                                    [st.studentId]: { ...draft, selected: e.target.checked },
                                  }))
                                }
                                aria-label={`Select ${st.studentName}`}
                                className="w-4 h-4 accent-[#1d4ed8] cursor-pointer"
                              />
                            </td>
                            <td className="p-3">
                              <div className="font-black text-slate-900">{st.studentName}</div>
                              <div className="text-[11px] text-slate-600">
                                {st.studentEmail} · {st.studentMobile}
                              </div>
                            </td>
                            <td className="p-3">
                              <select
                                value={draft.planSku}
                                onChange={(e) =>
                                  setStudentDrafts((prev) => ({
                                    ...prev,
                                    [st.studentId]: {
                                      ...draft,
                                      planSku: e.target.value as PlanSkuId,
                                    },
                                  }))
                                }
                                className="w-full min-h-[38px] px-2.5 rounded-lg border border-slate-300 bg-white font-bold"
                              >
                                {selectablePlans.map((p) => (
                                  <option key={p.sku} value={p.sku}>
                                    {p.title}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="p-3">
                              {planMeta.requiresBoardClass ? (
                                <div className="flex items-center gap-1.5">
                                  <select
                                    value={draft.selectedBoard}
                                    onChange={(e) =>
                                      setStudentDrafts((prev) => ({
                                        ...prev,
                                        [st.studentId]: {
                                          ...draft,
                                          selectedBoard: e.target.value as EducationBoard,
                                        },
                                      }))
                                    }
                                    className="min-h-[38px] px-2 rounded-lg border border-slate-300 bg-white font-semibold"
                                  >
                                    {BOARD_META_LIST.map((b) => (
                                      <option key={b.id} value={b.id}>
                                        {b.shortLabel}
                                      </option>
                                    ))}
                                  </select>
                                  <select
                                    value={draft.selectedClass}
                                    onChange={(e) =>
                                      setStudentDrafts((prev) => ({
                                        ...prev,
                                        [st.studentId]: {
                                          ...draft,
                                          selectedClass: e.target.value as ClassLevel,
                                        },
                                      }))
                                    }
                                    className="min-h-[38px] px-2 rounded-lg border border-slate-300 bg-white font-semibold"
                                  >
                                    {ALL_10_CLASSES.map((c) => (
                                      <option key={c} value={c}>
                                        {c}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              ) : (
                                <span className="text-slate-500 font-semibold">
                                  All Boards · {planMeta.validityLabel}
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-right font-black text-slate-900 tabular-nums">
                              ₹{planMeta.amountInr}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Android Mobile Card View */}
                <div className="md:hidden space-y-2.5">
                  {filteredLinkedStudents.map((st) => {
                    const draft = studentDrafts[st.studentId] || {
                      selected: false,
                      planSku: 'BOARD_CLASS' as PlanSkuId,
                      selectedBoard: st.board || 'Maharashtra',
                      selectedClass: st.classLevel || 'Class 5',
                    };
                    const planMeta = getPlanCatalogItem(draft.planSku);
                    return (
                      <div
                        key={st.id}
                        className={`p-3.5 rounded-xl border space-y-2.5 text-xs ${
                          draft.selected
                            ? 'border-[#1d4ed8] bg-sky-50/40'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <label className="flex items-start justify-between gap-2 cursor-pointer">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={draft.selected}
                              onChange={(e) =>
                                setStudentDrafts((prev) => ({
                                  ...prev,
                                  [st.studentId]: { ...draft, selected: e.target.checked },
                                }))
                              }
                              className="w-5 h-5 mt-0.5 accent-[#1d4ed8]"
                            />
                            <div className="min-w-0">
                              <div className="font-black text-slate-900 truncate">
                                {st.studentName}
                              </div>
                              <div className="text-[11px] text-slate-600 truncate">
                                {st.studentEmail} · {st.studentMobile}
                              </div>
                            </div>
                          </div>
                          <span className="font-black text-[#0b2358] tabular-nums shrink-0">
                            ₹{planMeta.amountInr}
                          </span>
                        </label>

                        <select
                          value={draft.planSku}
                          onChange={(e) =>
                            setStudentDrafts((prev) => ({
                              ...prev,
                              [st.studentId]: {
                                ...draft,
                                planSku: e.target.value as PlanSkuId,
                              },
                            }))
                          }
                          className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white font-bold"
                        >
                          {selectablePlans.map((p) => (
                            <option key={p.sku} value={p.sku}>
                              {p.title} (₹{p.amountInr})
                            </option>
                          ))}
                        </select>

                        {planMeta.requiresBoardClass && (
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={draft.selectedBoard}
                              onChange={(e) =>
                                setStudentDrafts((prev) => ({
                                  ...prev,
                                  [st.studentId]: {
                                    ...draft,
                                    selectedBoard: e.target.value as EducationBoard,
                                  },
                                }))
                              }
                              className="min-h-[44px] px-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                            >
                              {BOARD_META_LIST.map((b) => (
                                <option key={b.id} value={b.id}>
                                  {b.shortLabel}
                                </option>
                              ))}
                            </select>
                            <select
                              value={draft.selectedClass}
                              onChange={(e) =>
                                setStudentDrafts((prev) => ({
                                  ...prev,
                                  [st.studentId]: {
                                    ...draft,
                                    selectedClass: e.target.value as ClassLevel,
                                  },
                                }))
                              }
                              className="min-h-[44px] px-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                            >
                              {ALL_10_CLASSES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* Server Quote & Combined Razorpay Action Panel */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs">
                  <span className="font-black text-slate-900 tabular-nums">
                    {activeSelections.length} Student Subscription(s) Selected
                  </span>
                  <div className="text-[11px] text-slate-600">
                    Step 1: Verify exact total on server. Step 2: Complete combined Razorpay payment.
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canUploadAndPay || activeSelections.length === 0 || quoteLoading}
                  onClick={() => void handleFetchServerQuote()}
                  className={`min-h-[44px] px-4 rounded-xl text-xs font-black cursor-pointer whitespace-nowrap shrink-0 ${
                    !canUploadAndPay || activeSelections.length === 0 || quoteLoading
                      ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      : 'bg-[#0b2358] hover:bg-[#1d4ed8] text-white'
                  }`}
                >
                  {quoteLoading ? 'Calculating Server Total...' : 'Verify Server Total'}
                </button>
              </div>

              {quoteError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800">
                  {quoteError}
                </div>
              )}

              {serverQuote && (
                <div className="p-4 rounded-xl bg-white border border-emerald-300 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-emerald-900">
                        Server-Verified Combined Quote
                      </div>
                      <div className="text-[11px] text-slate-600 tabular-nums">
                        {serverQuote.uniqueStudentCount} unique student(s) · {serverQuote.lineItemCount} subscription(s)
                      </div>
                    </div>
                    <div className="text-xl font-display font-black text-[#0b2358] tabular-nums">
                      ₹{serverQuote.totalAmountInr}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] text-slate-700">
                    {serverQuote.skuBreakdown.map((sb) => (
                      <div
                        key={sb.planSku}
                        className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 font-bold tabular-nums"
                      >
                        {sb.planTitle}: {sb.quantity} × ₹{sb.unitAmountInr} = ₹{sb.subtotalInr}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={checkoutBusy || serverQuote.totalAmountPaise <= 0}
                    onClick={() =>
                      void launchCombinedRazorpay({ selections: activeSelections })
                    }
                    className={`w-full min-h-[48px] px-5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer ${
                      checkoutBusy
                        ? 'bg-slate-300 text-slate-600 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>
                      {checkoutBusy
                        ? 'Processing Combined Payment...'
                        : `Pay Combined ₹${serverQuote.totalAmountInr} via Razorpay`}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BULK ORDER & PAYMENT HISTORY */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-sky-200 p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-display font-black text-[#0b2358]">
                Combined Payment &amp; Order History ({orders.length})
              </h2>
              <p className="text-xs text-slate-600">
                Inspect verified Razorpay receipts or safely retry any failed or cancelled bulk order.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadOrders()}
              disabled={!isFirebaseSignedIn || ordersLoading}
              className="px-3.5 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${ordersLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-600">
              No bulk subscription orders recorded yet for this portal account.
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => {
                const items = expandedOrderItems[ord.id] || [];
                const canRetry = ord.status === 'FAILED' || ord.status === 'CANCELLED';
                return (
                  <div
                    key={ord.id}
                    className="rounded-xl border border-slate-200 p-4 space-y-2.5 bg-slate-50/40 text-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="font-black text-slate-900 tabular-nums">
                          Receipt {ord.receiptNumber} · ₹{ord.totalAmountInr}
                        </div>
                        <div className="text-[11px] text-slate-600 tabular-nums">
                          {ord.uniqueStudentCount} student(s) · {ord.lineItemCount} subscription(s)
                          {ord.paymentId ? ` · Payment ${ord.paymentId}` : ''}
                        </div>
                        {ord.failureReason && (
                          <div className="text-[11px] font-bold text-rose-700">
                            {ord.failureReason}
                          </div>
                        )}
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-black ${getBatchStatusBadgeStyle(
                          ord.status
                        )}`}
                      >
                        {ord.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleOrderDetail(ord.id)}
                        className="px-3.5 min-h-[44px] rounded-xl bg-white hover:bg-sky-50 border border-sky-200 text-[#0b2358] font-black cursor-pointer"
                      >
                        {expandedOrderId === ord.id ? 'Hide Items' : 'View Student Breakdown'}
                      </button>
                      {canRetry && (
                        <button
                          type="button"
                          disabled={checkoutBusy}
                          onClick={async () => {
                            const detail = items.length
                              ? items
                              : (await fetchBulkSubscriptionOrderDetail(ord.id)).items || [];
                            if (detail.length > 0) {
                              await launchCombinedRazorpay({
                                retryFromBulkOrderId: ord.id,
                                selections: detail.map((d) => ({
                                  studentId: d.studentId,
                                  planSku: d.planSku,
                                  selectedBoard: d.selectedBoard,
                                  selectedClass: d.selectedClass as ClassLevel,
                                })),
                              });
                            }
                          }}
                          className="px-3.5 min-h-[44px] rounded-xl bg-[#0b2358] hover:bg-[#1d4ed8] text-white font-black cursor-pointer"
                        >
                          Retry Combined Payment
                        </button>
                      )}
                    </div>

                    {expandedOrderId === ord.id && items.length > 0 && (
                      <div className="pt-2 border-t border-slate-200 space-y-1.5">
                        {items.map((it) => (
                          <div
                            key={it.id}
                            className="p-2.5 rounded-lg bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-black text-slate-900">
                                {it.studentName} · {it.planTitle}
                              </div>
                              <div className="text-[11px] text-slate-600 tabular-nums">
                                {it.selectedBoard} {it.selectedClass} · ₹{it.amountInr}
                                {it.activatedExpiryDate
                                  ? ` · Active until ${it.activatedExpiryDate}`
                                  : ''}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded border text-[10px] font-black ${getBatchStatusBadgeStyle(
                                it.status
                              )}`}
                            >
                              {it.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
