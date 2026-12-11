import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  approveAdminBulkBatch,
  downloadBulkBatchReportXlsx,
  fetchAdminBulkOverview,
  rejectAdminBulkBatch,
  updateAdminPortalEligibility,
  type AdminBulkOverviewPayload,
  type BulkTenantType,
} from '../../services/bulkPortalService';

function statusTone(status: string): string {
  if (status === 'VERIFIED' || status === 'APPROVED') {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (status === 'REJECTED') {
    return 'bg-rose-50 text-rose-800 border-rose-200';
  }
  return 'bg-amber-50 text-amber-900 border-amber-200';
}

export const AdminBulkGovernanceSection: React.FC = () => {
  const [overview, setOverview] = useState<AdminBulkOverviewPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [rejectDrafts, setRejectDrafts] = useState<Record<string, string>>({});

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetchAdminBulkOverview();
      if (!res.success) {
        setErrorMsg(res.error || 'Unable to load bulk approvals overview.');
        setOverview(null);
        return;
      }
      setOverview(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handlePortalDecision = async (params: {
    targetUid: string;
    targetRole: BulkTenantType;
    decision: 'VERIFIED' | 'REJECTED';
    institutionOrInstituteId?: string;
  }) => {
    const key = `portal:${params.targetRole}:${params.targetUid}`;
    setBusyKey(key);
    setActionNotice(null);
    setErrorMsg(null);
    try {
      const res = await updateAdminPortalEligibility(params);
      if (!res.success) {
        setErrorMsg(res.error || 'Could not update portal verification status.');
        return;
      }
      setActionNotice(res.message || `Updated ${params.targetRole} to ${params.decision}.`);
      await loadOverview();
    } finally {
      setBusyKey(null);
    }
  };

  const handleApproveBatch = async (batchId: string) => {
    setBusyKey(`batch:${batchId}`);
    setActionNotice(null);
    setErrorMsg(null);
    try {
      const res = await approveAdminBulkBatch(batchId);
      if (!res.success) {
        setErrorMsg(res.error || 'Batch approval failed.');
        return;
      }
      setActionNotice(
        res.message || `Batch ${batchId} approved. Eligible student accounts activated.`
      );
      await loadOverview();
    } finally {
      setBusyKey(null);
    }
  };

  const handleRejectBatch = async (batchId: string) => {
    const reason = (rejectDrafts[batchId] || '').trim() || 'Rejected by Administrator during review.';
    setBusyKey(`batch:${batchId}`);
    setActionNotice(null);
    setErrorMsg(null);
    try {
      const res = await rejectAdminBulkBatch(batchId, reason);
      if (!res.success) {
        setErrorMsg(res.error || 'Could not reject batch.');
        return;
      }
      setActionNotice(res.message || `Batch ${batchId} rejected.`);
      await loadOverview();
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-5" data-testid="admin-bulk-governance-section">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[#0b2358]">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-display font-black">
              Bulk Student Registration Approvals &amp; Portal Verification
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Verify Teachers, Schools, and Institutes for bulk onboarding, and approve or reject staged Excel student batches.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadOverview()}
          disabled={loading}
          className="px-4 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Approvals</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <div className="font-black">Admin Bulk Governance Notice</div>
            <p className="mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {actionNotice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 font-bold flex items-center justify-between gap-2">
          <span>{actionNotice}</span>
          <button type="button" onClick={() => setActionNotice(null)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {overview && (
        <>
          {/* Bulk Registration Batches */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <h3 className="text-sm font-black text-slate-900">
                Bulk Student Registration Batches ({overview.batches.length})
              </h3>
            </div>
            {overview.batches.length === 0 ? (
              <p className="text-xs text-slate-500">No bulk registration batches uploaded yet.</p>
            ) : (
              <div className="space-y-3">
                {overview.batches.map((b) => {
                  const isBusy = busyKey === `batch:${b.id}`;
                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 text-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-black text-slate-900">
                            {b.fileName} · {b.tenantDisplayName}
                          </div>
                          <div className="text-[11px] text-slate-600 tabular-nums">
                            {b.tenantType} · By {b.uploadedByEmail} · Valid {b.validSubmittedCount} · Failed {b.failedValidationCount} · Created {b.newCreatedCount} · Linked {b.existingLinkedCount}
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-black ${statusTone(
                            b.approvalStatus
                          )}`}
                        >
                          {b.approvalStatus}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void downloadBulkBatchReportXlsx(b.id, 'processed')}
                          className="px-3 min-h-[40px] rounded-xl bg-white hover:bg-sky-50 border border-sky-200 text-[#0b2358] font-black inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Processed (.xlsx)</span>
                        </button>
                        {b.approvalStatus === 'PENDING_APPROVAL' && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleApproveBatch(b.id)}
                              className="px-4 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isBusy ? 'Approving...' : 'Approve & Activate Accounts'}</span>
                            </button>
                            <input
                              type="text"
                              value={rejectDrafts[b.id] || ''}
                              onChange={(e) =>
                                setRejectDrafts((prev) => ({ ...prev, [b.id]: e.target.value }))
                              }
                              placeholder="Optional rejection reason..."
                              className="min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white flex-1 min-w-[180px]"
                            />
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleRejectBatch(b.id)}
                              className="px-4 min-h-[40px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Portal Eligibility: Teachers, Schools & Institutes */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
            {/* Teachers */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <h3 className="text-sm font-black text-slate-900">
                Teachers ({overview.teachers.length})
              </h3>
              {overview.teachers.length === 0 ? (
                <p className="text-slate-500">No teacher records found.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {overview.teachers.map((t) => (
                    <div key={t.uid} className="p-3 rounded-xl border border-slate-200 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-black text-slate-900 truncate">{t.name}</div>
                          <div className="text-[11px] text-slate-600 truncate">{t.email}</div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded border text-[10px] font-black shrink-0 ${statusTone(
                            t.verificationStatus
                          )}`}
                        >
                          {t.verificationStatus}
                        </span>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          disabled={busyKey === `portal:teacher:${t.uid}`}
                          onClick={() =>
                            void handlePortalDecision({
                              targetUid: t.uid,
                              targetRole: 'teacher',
                              decision: 'VERIFIED',
                            })
                          }
                          className="flex-1 min-h-[38px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
                        >
                          Verify
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === `portal:teacher:${t.uid}`}
                          onClick={() =>
                            void handlePortalDecision({
                              targetUid: t.uid,
                              targetRole: 'teacher',
                              decision: 'REJECTED',
                            })
                          }
                          className="flex-1 min-h-[38px] rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 font-black cursor-pointer"
                        >
                          Revoke
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Schools */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <h3 className="text-sm font-black text-slate-900">
                Schools &amp; Colleges ({overview.schools.length})
              </h3>
              {overview.schools.length === 0 ? (
                <p className="text-slate-500">No school registrations found.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {overview.schools.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl border border-slate-200 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-black text-slate-900 truncate">{s.name}</div>
                          <div className="text-[11px] text-slate-600 truncate">{s.city}</div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded border text-[10px] font-black shrink-0 ${statusTone(
                            s.verificationStatus
                          )}`}
                        >
                          {s.verificationStatus}
                        </span>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          disabled={busyKey === `portal:school_admin:${s.ownerUserId}`}
                          onClick={() =>
                            void handlePortalDecision({
                              targetUid: s.ownerUserId,
                              targetRole: 'school_admin',
                              decision: 'VERIFIED',
                              institutionOrInstituteId: s.id,
                            })
                          }
                          className="flex-1 min-h-[38px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
                        >
                          Verify
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === `portal:school_admin:${s.ownerUserId}`}
                          onClick={() =>
                            void handlePortalDecision({
                              targetUid: s.ownerUserId,
                              targetRole: 'school_admin',
                              decision: 'REJECTED',
                              institutionOrInstituteId: s.id,
                            })
                          }
                          className="flex-1 min-h-[38px] rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 font-black cursor-pointer"
                        >
                          Revoke
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Institutes */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <h3 className="text-sm font-black text-slate-900">
                Institutes &amp; Academies ({overview.institutes.length})
              </h3>
              {overview.institutes.length === 0 ? (
                <p className="text-slate-500">No coaching institute registrations found.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {overview.institutes.map((ins) => (
                    <div key={ins.id} className="p-3 rounded-xl border border-slate-200 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-black text-slate-900 truncate">{ins.name}</div>
                          <div className="text-[11px] text-slate-600 truncate">{ins.city}</div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded border text-[10px] font-black shrink-0 ${statusTone(
                            ins.verificationStatus
                          )}`}
                        >
                          {ins.verificationStatus}
                        </span>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          disabled={busyKey === `portal:institute_admin:${ins.ownerUserId}`}
                          onClick={() =>
                            void handlePortalDecision({
                              targetUid: ins.ownerUserId,
                              targetRole: 'institute_admin',
                              decision: 'VERIFIED',
                              institutionOrInstituteId: ins.id,
                            })
                          }
                          className="flex-1 min-h-[38px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
                        >
                          Verify
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === `portal:institute_admin:${ins.ownerUserId}`}
                          onClick={() =>
                            void handlePortalDecision({
                              targetUid: ins.ownerUserId,
                              targetRole: 'institute_admin',
                              decision: 'REJECTED',
                              institutionOrInstituteId: ins.id,
                            })
                          }
                          className="flex-1 min-h-[38px] rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 font-black cursor-pointer"
                        >
                          Revoke
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
