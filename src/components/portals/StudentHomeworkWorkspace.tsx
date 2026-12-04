import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ClipboardList, FileText, LogIn } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { auth } from '../../services/firebase';
import {
  fetchStudentHomeworkFeed,
  submitStudentHomeworkToFirestore,
} from '../../services/homeworkFirestoreService';
import type { AssignmentItem } from '../../types';

export interface StudentHomeworkWorkspaceProps {
  onBackToDashboard: () => void;
  onOpenAuth: () => void;
  onOpenWorksheets: () => void;
}

export const StudentHomeworkWorkspace: React.FC<StudentHomeworkWorkspaceProps> = ({
  onBackToDashboard,
  onOpenAuth,
  onOpenWorksheets,
}) => {
  const { currentStudent, activeBoard, updateStudentAssignment } = useApp();
  const [firestoreAssignments, setFirestoreAssignments] = useState<AssignmentItem[]>([]);
  const [assignmentFilter, setAssignmentFilter] = useState<
    'all' | 'today' | 'pending' | 'submitted' | 'overdue'
  >('all');
  const [submittingAssignment, setSubmittingAssignment] = useState<AssignmentItem | null>(null);
  const [submissionNote, setSubmissionNote] = useState<string>('');
  const [submissionFileName, setSubmissionFileName] = useState<string>('');
  const [submissionSuccessMsg, setSubmissionSuccessMsg] = useState<string | null>(null);
  const [submissionErrorMsg, setSubmissionErrorMsg] = useState<string | null>(null);
  const [isSubmittingHomework, setIsSubmittingHomework] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    if (!currentStudent || !auth.currentUser?.uid) {
      setFirestoreAssignments([]);
      return;
    }
    void fetchStudentHomeworkFeed({
      board: currentStudent.board || activeBoard,
      classLevel: currentStudent.classLevel,
      studentId: currentStudent.id,
    }).then((items) => {
      if (active) setFirestoreAssignments(items);
    });
    return () => {
      active = false;
    };
  }, [currentStudent?.id, currentStudent?.board, currentStudent?.classLevel, activeBoard]);

  if (!currentStudent) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-white border border-sky-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#7c3aed] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
          <span className="text-xs font-black text-[#0b2358]">Homework Inbox</span>
        </div>

        <div className="bg-white rounded-2xl border border-sky-200 p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-100 text-[#1d4ed8] flex items-center justify-center">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-display font-black text-slate-900">
            Sign In to Receive &amp; Submit Teacher Homework
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
            Your teacher-dispatched assignments, submission notes, and grades sync live when you sign in to your Student account. You can also explore free Worksheets right away.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-blue-800 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Student Sign In / Register</span>
            </button>
            <button
              type="button"
              onClick={onOpenWorksheets}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
            >
              Open Practice Worksheets
            </button>
          </div>
        </div>
      </div>
    );
  }

  const cloudIds = new Set(firestoreAssignments.map((a) => a.id));
  const localOnly = (currentStudent.assignments || []).filter((a) => !cloudIds.has(a.id));
  const allAssignments = [...firestoreAssignments, ...localOnly].sort((a, b) =>
    (b.dueDate || '').localeCompare(a.dueDate || '')
  );
  const todayIso = new Date().toISOString().slice(0, 10);
  const filtered = allAssignments.filter((a) => {
    const st = String(a.status || 'PENDING').toLowerCase();
    if (assignmentFilter === 'today') return a.dueDate === todayIso;
    if (assignmentFilter === 'pending') return st === 'pending';
    if (assignmentFilter === 'submitted') {
      return st === 'submitted' || st === 'graded' || st === 'evaluated';
    }
    if (assignmentFilter === 'overdue') return st === 'pending' && a.dueDate < todayIso;
    return true;
  });

  const gradedCount = allAssignments.filter((a) => {
    const st = String(a.status || '').toLowerCase();
    return st === 'graded' || st === 'evaluated';
  }).length;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-r from-[#dbeafe] via-[#eff6ff] to-[#e0e7ff] border border-sky-200 px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-display font-black text-[#0b2358] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#1d4ed8]" />
            <span>My Assignments &amp; Homework Inbox</span>
          </h1>
          <p className="text-xs font-bold text-[#1d4ed8]">
            {currentStudent.board || activeBoard} Board • {currentStudent.classLevel} • {gradedCount} Graded
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#7c3aed] text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-sky-200 p-4 sm:p-6 shadow-sm space-y-4">
        {submissionSuccessMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{submissionSuccessMsg}</span>
            </span>
            <button
              type="button"
              onClick={() => setSubmissionSuccessMsg(null)}
              className="text-emerald-800 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `All (${allAssignments.length})` },
              { id: 'today', label: "Today's Homework" },
              { id: 'pending', label: 'Pending' },
              { id: 'submitted', label: 'Submitted / Graded' },
              { id: 'overdue', label: 'Overdue' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAssignmentFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition-colors ${
                assignmentFilter === tab.id
                  ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                  : 'bg-slate-50 hover:bg-sky-50 text-slate-700 border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-2.5">
          {filtered.length > 0 ? (
            filtered.map((assign) => {
              const st = String(assign.status || 'PENDING').toLowerCase();
              const isOverdue = st === 'pending' && assign.dueDate < todayIso;
              return (
                <div
                  key={assign.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-sky-100 text-sky-900 mr-2">
                        {assign.subject}
                      </span>
                      <strong className="text-sm text-slate-900">{assign.title}</strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] uppercase ${
                          st === 'graded' || st === 'evaluated'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : st === 'submitted'
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : isOverdue
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {isOverdue ? 'Overdue' : assign.status}
                      </span>
                      {assign.score !== undefined && (
                        <span className="font-extrabold text-xs text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Score: {assign.score} / {assign.maxScore}
                        </span>
                      )}
                    </div>
                  </div>
                  {assign.chapterTitle && (
                    <div className="text-[11px] font-bold text-indigo-700">
                      Chapter: {assign.chapterTitle}
                    </div>
                  )}
                  <p className="text-slate-600 text-xs leading-relaxed">{assign.description}</p>
                  {assign.attachmentName && (
                    <div className="text-[11px] font-bold text-sky-800 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200 inline-block">
                      Teacher Attachment: {assign.attachmentName}
                    </div>
                  )}
                  {assign.teacherFeedback && (
                    <p className="text-emerald-800 text-xs font-semibold bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200">
                      Teacher Feedback: &ldquo;{assign.teacherFeedback}&rdquo;
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                    <p className="text-[11px] text-slate-500 font-semibold">
                      Due Date: {assign.dueDate}
                    </p>
                    {st !== 'graded' && st !== 'evaluated' && st !== 'submitted' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittingAssignment(assign);
                          setSubmissionNote('');
                          setSubmissionFileName('');
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs cursor-pointer shadow-xs"
                      >
                        Submit Homework
                      </button>
                    ) : st === 'submitted' ? (
                      <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                        ✓ Submitted{' '}
                        {assign.studentSubmissionFileName
                          ? `(${assign.studentSubmissionFileName})`
                          : '— Awaiting Teacher Review'}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
              <p className="text-xs sm:text-sm font-bold text-slate-700">
                No teacher homework assignments found for this filter yet.
              </p>
              <button
                type="button"
                onClick={onOpenWorksheets}
                className="px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-black cursor-pointer"
              >
                Explore Practice Worksheets
              </button>
            </div>
          )}
        </div>
      </div>

      {submittingAssignment && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-display font-black text-slate-900">
                Submit Homework
              </h3>
              <button
                type="button"
                onClick={() => setSubmittingAssignment(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1 text-xs">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-100 text-sky-900">
                {submittingAssignment.subject}
              </span>
              <h4 className="text-sm font-black text-slate-900">{submittingAssignment.title}</h4>
              <p className="text-slate-600 text-[11px]">{submittingAssignment.description}</p>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="block font-bold text-slate-700">
                Your Answer / Completion Notes *
              </label>
              <textarea
                rows={4}
                required
                value={submissionNote}
                onChange={(e) => setSubmissionNote(e.target.value)}
                placeholder="Summarize your work, paste answers or add notes for your teacher..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
              />
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="block font-bold text-slate-700">
                Attachment / Notebook Photo Reference (Optional)
              </label>
              <input
                type="text"
                value={submissionFileName}
                onChange={(e) => setSubmissionFileName(e.target.value)}
                placeholder="e.g. Maths_Ch2_Notebook_Page.jpg"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
              />
            </div>

            {submissionErrorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                {submissionErrorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSubmissionErrorMsg(null);
                  setSubmittingAssignment(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmittingHomework || !submissionNote.trim()}
                onClick={async () => {
                  const note = submissionNote.trim();
                  const file = submissionFileName.trim() || undefined;
                  if (!note || !submittingAssignment) return;
                  setSubmissionErrorMsg(null);
                  setIsSubmittingHomework(true);
                  try {
                    if (submittingAssignment.teacherUid) {
                      const saved = await submitStudentHomeworkToFirestore({
                        assignmentId: submittingAssignment.id,
                        teacherUid: submittingAssignment.teacherUid,
                        studentId: currentStudent.id,
                        studentName: currentStudent.name,
                        board: submittingAssignment.board || currentStudent.board || activeBoard,
                        classLevel: submittingAssignment.classLevel || currentStudent.classLevel,
                        subject: submittingAssignment.subject,
                        maxScore: submittingAssignment.maxScore,
                        studentSubmissionNote: note,
                        studentSubmissionFileName: file,
                      });
                      setFirestoreAssignments((prev) =>
                        prev.map((a) =>
                          a.id === submittingAssignment.id
                            ? {
                                ...a,
                                status: 'submitted',
                                submittedAt: saved.submittedAt,
                                studentSubmissionNote: saved.studentSubmissionNote,
                                studentSubmissionFileName: saved.studentSubmissionFileName,
                                submissionDocId: saved.id,
                              }
                            : a
                        )
                      );
                    }
                    const hasLocal = (currentStudent.assignments || []).some(
                      (a) => a.id === submittingAssignment.id
                    );
                    if (hasLocal) {
                      updateStudentAssignment(currentStudent.id, submittingAssignment.id, {
                        status: 'submitted',
                        submittedAt: new Date().toISOString(),
                        studentSubmissionNote: note,
                        studentSubmissionFileName: file,
                        teacherRemarks: `Student Submission: ${note}`,
                      });
                    }
                    setSubmissionSuccessMsg(`Submitted "${submittingAssignment.title}" to teacher.`);
                    setSubmittingAssignment(null);
                  } catch (err) {
                    setSubmissionErrorMsg(
                      err instanceof Error ? err.message : 'Unable to submit homework right now.'
                    );
                  } finally {
                    setIsSubmittingHomework(false);
                  }
                }}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-xs cursor-pointer"
              >
                {isSubmittingHomework ? 'Submitting...' : 'Confirm Submission'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
