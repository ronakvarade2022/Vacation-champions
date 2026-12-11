import React, { useEffect, useState, useMemo } from 'react';
import {
  Users,
  GraduationCap,
  Calendar,
  BookOpen,
  FileText,
  Award,
  Layers,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Printer,
  ChevronRight,
  ShieldCheck,
  Building,
  UserCheck,
  CheckSquare,
  Sparkles,
  ArrowRight,
  Send,
  Eye,
  Trash2,
  Filter,
  X,
  Wrench,
  ArrowLeft,
  QrCode,
  Camera,
  Crown,
} from 'lucide-react';
import { PremiumExtraCourseBadgeRow } from './PremiumExtraCourseBadges';
import { UniversalPrintPreviewModal } from './productivity/UniversalPrintPreviewModal';
import type { UniversalPdfDocument } from '../utils/universalPdfPrintEngine';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { SectionLoadingFallback } from './SectionLoadingFallback';
import { GlobalStudySearchBar, type GlobalSearchJumpTarget } from './StudyLibraryGlobalSearch';
import { useApp } from '../context/AppContext';
import { WhatsAppChannelButton } from './WhatsAppChannelButton';
import { DashboardCardIcon } from './DashboardCardArtwork';
import type {
  ClassLevel,
  EducationBoard,
  StudentProfile,
  SubjectName,
  AssignmentItem,
} from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';
import { ALL_10_CLASSES } from '../data/classCurriculumConfig';
import { BOARD_META_LIST } from '../data/boards/boardMeta';
import {
  getBoardShortLabel,
  hasActiveClassSubscriptionForExtraCourses,
} from '../utils/subscriptionAccess';
import { getSubjectMeta, getSubjectsForClass } from '../data/classCurriculumConfig';
import {
  getAvailableMediumsForBoard,
} from '../services/specialContentFirestoreService';
import { ALL_130_TEACHER_TOOLS, TEACHER_LEARNING_MATERIALS } from '../data/teacherTools/teacherToolsCatalog';
import { getEffectiveSyllabusForConsumer } from '../services/centralSyllabusService';
import { auth } from '../services/firebase';
import {
  createTeacherHomeworkAssignment,
  fetchHomeworkAssignmentsForTeacher,
  fetchHomeworkSubmissionsForTeacher,
  gradeTeacherHomeworkSubmission,
  type FirestoreHomeworkAssignment,
  type FirestoreHomeworkSubmission,
} from '../services/homeworkFirestoreService';

const TeacherToolsWorkbench = lazyWithRetry(() =>
  import('./teacher/TeacherToolsWorkbench').then((m) => ({ default: m.TeacherToolsWorkbench }))
);
const TeacherTeachingStudioPanel = lazyWithRetry(() =>
  import('./teacher/TeacherTeachingStudioPanel').then((m) => ({ default: m.TeacherTeachingStudioPanel }))
);

interface TeacherDashboardProps {
  onNavigateTab: (tab: string, subjectParam?: SubjectName, levelParam?: any, subSectionParam?: string) => void;
  onGlobalSearchJump?: (target: GlobalSearchJumpTarget) => void;
  onOpenAdditionalCurriculum?: (ctx: {
    board?: EducationBoard;
    classLevel?: ClassLevel;
    medium?: InstructionMedium;
    subjectId?: string;
  }) => void;
  onSwitchToStudentView?: () => void;
  controlledTab?: TeacherTab;
  onControlledTabChange?: (tab: TeacherTab) => void;
  hideBackToOverviewBar?: boolean;
}

export type TeacherTab = 'overview' | 'teaching-studio' | 'tools' | 'roster' | 'assignments' | 'analytics';

const DIVISIONS = ['All Divisions', 'Div A', 'Div B', 'Div C', 'Div D'];

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  onNavigateTab,
  onGlobalSearchJump,
  onOpenAdditionalCurriculum,
  onSwitchToStudentView,
  controlledTab,
  onControlledTabChange,
  hideBackToOverviewBar,
}) => {
  const { currentStudent, studentsList, addStudentAssignment, updateStudentAssignment, updateStudentAttendance, activeBoard } = useApp();

  const [internalTeacherTab, setInternalTeacherTab] = useState<TeacherTab>(controlledTab || 'overview');
  const activeTeacherTab = controlledTab ?? internalTeacherTab;
  const setActiveTeacherTab = (next: TeacherTab) => {
    setInternalTeacherTab(next);
    onControlledTabChange?.(next);
  };
  const [selectedBoard, setSelectedBoard] = useState<EducationBoard>(
    currentStudent?.board || activeBoard || 'Maharashtra'
  );
  const [selectedClass, setSelectedClass] = useState<ClassLevel>(
    currentStudent?.classLevel || 'Class 5'
  );
  const availableTeacherMediums = useMemo(
    () => getAvailableMediumsForBoard(selectedBoard),
    [selectedBoard]
  );
  const [selectedMedium, setSelectedMedium] = useState<InstructionMedium>(
    () => (currentStudent?.medium as InstructionMedium) || availableTeacherMediums[0] || 'English'
  );
  useEffect(() => {
    if (!availableTeacherMediums.includes(selectedMedium)) {
      setSelectedMedium(availableTeacherMediums[0] || 'English');
    }
  }, [availableTeacherMediums, selectedMedium]);
  const [showTeacherClassSwitcher, setShowTeacherClassSwitcher] = useState<boolean>(false);
  const teacherActivatedStorageKey = `msz_teacher_activated_classes_v1_${currentStudent?.id || 'teacher'}`;
  const [activatedTeachingClasses, setActivatedTeachingClasses] = useState<
    Array<{ key: string; board: EducationBoard; classLevel: ClassLevel; medium: InstructionMedium }>
  >(() => {
    try {
      const raw = localStorage.getItem(teacherActivatedStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [
      {
        key: `${selectedBoard}__${selectedClass}__${selectedMedium}`,
        board: selectedBoard,
        classLevel: selectedClass,
        medium: selectedMedium,
      },
    ];
  });
  useEffect(() => {
    const k = `${selectedBoard}__${selectedClass}__${selectedMedium}`;
    setActivatedTeachingClasses((prev) => {
      if (prev.some((item) => item.key === k)) return prev;
      const next = [
        ...prev,
        { key: k, board: selectedBoard, classLevel: selectedClass, medium: selectedMedium },
      ];
      try {
        localStorage.setItem(teacherActivatedStorageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, [selectedBoard, selectedClass, selectedMedium, teacherActivatedStorageKey]);
  const [selectedDivision, setSelectedDivision] = useState<string>('All Divisions');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [portalSearchQuery, setPortalSearchQuery] = useState<string>('');
  const [portalSearchOpen, setPortalSearchOpen] = useState<boolean>(false);
  const [assignmentStatusFilter, setAssignmentStatusFilter] = useState<'all' | 'submitted' | 'pending' | 'graded'>('all');
  const [attendanceFeedback, setAttendanceFeedback] = useState<string | null>(null);

  // Assignment creation modal state
  const [showNewAssignmentModal, setShowNewAssignmentModal] = useState<boolean>(false);
  const [asnTitle, setAsnTitle] = useState<string>('');
  const [asnSubject, setAsnSubject] = useState<SubjectName>('Mathematics');
  const [asnDueDate, setAsnDueDate] = useState<string>(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [asnMaxScore, setAsnMaxScore] = useState<number>(20);
  const [asnDescription, setAsnDescription] = useState<string>('');
  const [asnChapterTitle, setAsnChapterTitle] = useState<string>('');
  const [asnAttachmentName, setAsnAttachmentName] = useState<string>('');
  const [asnAttachmentUrl, setAsnAttachmentUrl] = useState<string>('');
  const [asnNotice, setAsnNotice] = useState<string | null>(null);
  const [asnError, setAsnError] = useState<string | null>(null);
  const [isDispatchingAsn, setIsDispatchingAsn] = useState<boolean>(false);

  // Cross-account Firestore homework assignments & submissions
  const [cloudAssignments, setCloudAssignments] = useState<FirestoreHomeworkAssignment[]>([]);
  const [cloudSubmissions, setCloudSubmissions] = useState<FirestoreHomeworkSubmission[]>([]);

  // Student detail modal state
  const [inspectingStudent, setInspectingStudent] = useState<StudentProfile | null>(null);

  // Evaluation modal state
  const [evaluatingAssignment, setEvaluatingAssignment] = useState<{
    student: StudentProfile;
    assignment: AssignmentItem;
  } | null>(null);
  const [evalScore, setEvalScore] = useState<number>(18);
  const [evalFeedback, setEvalFeedback] = useState<string>('Excellent work! Well explained.');
  const [evalError, setEvalError] = useState<string | null>(null);
  const [isSavingEval, setIsSavingEval] = useState<boolean>(false);
  const [printPreviewDoc, setPrintPreviewDoc] = useState<UniversalPdfDocument | null>(null);

  useEffect(() => {
    let active = true;
    const uid = auth.currentUser?.uid;
    if (!uid) {
      setCloudAssignments([]);
      setCloudSubmissions([]);
      return;
    }
    void Promise.all([
      fetchHomeworkAssignmentsForTeacher(uid),
      fetchHomeworkSubmissionsForTeacher(uid),
    ]).then(([assignments, submissions]) => {
      if (!active) return;
      setCloudAssignments(assignments);
      setCloudSubmissions(submissions);
    });
    return () => {
      active = false;
    };
  }, [currentStudent?.id]);

  const availableSubjects = useMemo(
    () => getSubjectsForClass(selectedClass, selectedBoard),
    [selectedClass, selectedBoard]
  );

  const asnVerifiedChapters = useMemo(() => {
    const resolved = getEffectiveSyllabusForConsumer({
      board: selectedBoard,
      classLevel: selectedClass,
      subject: asnSubject,
      useVerifiedPipelineOverride: true,
    });
    return resolved.mode === 'central_verified'
      ? resolved.structuredChapters.map((c) => c.chapterTitle)
      : [];
  }, [selectedBoard, selectedClass, asnSubject]);

  // Filter students for this teacher's selected board, class and division
  const filteredStudents = useMemo(() => {
    const teacherIdentifiers = new Set(
      [currentStudent?.id, currentStudent?.firebaseUid, auth.currentUser?.uid]
        .filter((v): v is string => Boolean(v && v.trim()))
    );
    return studentsList.filter((s) => {
      // Must be a student account
      if (s.accountRole === 'teacher') return false;
      // Strict teacher isolation when student carries explicit teacher assignments
      const assignedList = (s as unknown as { assignedTeacherUids?: string[]; ownerTeacherUid?: string }).assignedTeacherUids;
      const ownerTeacherUid = (s as unknown as { ownerTeacherUid?: string }).ownerTeacherUid;
      if (Array.isArray(assignedList) && assignedList.length > 0) {
        if (!assignedList.some((tid) => teacherIdentifiers.has(tid))) return false;
      } else if (ownerTeacherUid && !teacherIdentifiers.has(ownerTeacherUid)) {
        return false;
      }
      // Filter by board
      if (s.board && s.board !== selectedBoard) return false;
      // Filter by class
      if (s.classLevel && s.classLevel !== selectedClass) return false;
      // Filter by division if specified
      if (selectedDivision !== 'All Divisions' && (s as any).division && (s as any).division !== selectedDivision) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = s.name.toLowerCase().includes(q);
        const matchesEmail = s.email.toLowerCase().includes(q);
        const matchesMobile = (s.mobile || '').includes(q);
        const matchesSchool = (s.schoolName || '').toLowerCase().includes(q);
        if (!matchesName && !matchesEmail && !matchesMobile && !matchesSchool) return false;
      }
      return true;
    });
  }, [studentsList, selectedBoard, selectedClass, selectedDivision, searchQuery, currentStudent?.id, currentStudent?.firebaseUid]);

  // Aggregate assignments from Firestore cross-account records + local roster students
  const classAssignmentsList = useMemo(() => {
    const list: Array<{ student: StudentProfile; assignment: AssignmentItem }> = [];
    const assignmentsById = new Map<string, FirestoreHomeworkAssignment>();
    cloudAssignments.forEach((a) => assignmentsById.set(a.id, a));

    const coveredAssignmentIds = new Set<string>();
    const submissionPairs = new Set<string>();

    // 1. Live cross-account student submissions from Firestore
    cloudSubmissions.forEach((sub) => {
      if (sub.board !== selectedBoard || sub.classLevel !== selectedClass) return;
      const parentAsg = assignmentsById.get(sub.assignmentId);
      if (
        selectedDivision !== 'All Divisions' &&
        parentAsg?.division &&
        parentAsg.division !== selectedDivision
      ) {
        return;
      }
      coveredAssignmentIds.add(sub.assignmentId);
      submissionPairs.add(`${sub.studentId}__${sub.assignmentId}`);

      const matchedLocalStudent = filteredStudents.find((s) => s.id === sub.studentId);
      const studentObj: StudentProfile = matchedLocalStudent || ({
        id: sub.studentId,
        name: sub.studentName,
        parentName: '',
        mobile: '',
        email: '',
        board: sub.board,
        classLevel: sub.classLevel,
        parentConsent: true,
        points: 0,
        coins: 0,
        level: 1,
        streakDays: 0,
        lastActiveDate: '',
        badges: [],
        plan: 'free',
        registeredAt: sub.submittedAt,
        avatar: '🎓',
        attemptedQuestionIds: [],
        attemptedPuzzleIds: [],
        completedStoryIds: [],
      } as StudentProfile);

      list.push({
        student: studentObj,
        assignment: {
          id: sub.assignmentId,
          studentId: sub.studentId,
          title: parentAsg?.title || `${sub.subject} Homework`,
          subject: sub.subject,
          dueDate: parentAsg?.dueDate || sub.submittedAt.slice(0, 10),
          status: sub.status,
          maxScore: sub.maxScore,
          score: sub.score,
          obtainedScore: sub.score,
          teacherFeedback: sub.teacherFeedback,
          description: parentAsg?.description,
          submittedAt: sub.submittedAt,
          board: sub.board,
          classLevel: sub.classLevel,
          division: parentAsg?.division,
          chapterTitle: parentAsg?.chapterTitle,
          attachmentName: parentAsg?.attachmentName,
          attachmentUrl: parentAsg?.attachmentUrl,
          studentSubmissionFileName: sub.studentSubmissionFileName,
          studentSubmissionNote: sub.studentSubmissionNote,
          teacherUid: sub.teacherUid,
          submissionDocId: sub.id,
        },
      });
    });

    // 2. Dispatched Firestore assignments still awaiting first student submission
    cloudAssignments.forEach((asg) => {
      if (asg.board !== selectedBoard || asg.classLevel !== selectedClass) return;
      if (
        selectedDivision !== 'All Divisions' &&
        asg.division &&
        asg.division !== selectedDivision
      ) {
        return;
      }
      if (coveredAssignmentIds.has(asg.id)) return;
      coveredAssignmentIds.add(asg.id);

      const broadcastStudent: StudentProfile = {
        id: 'class_broadcast',
        name: `${asg.board} · ${asg.classLevel}${asg.division ? ` (${asg.division})` : ''} (Live Class Feed)`,
        parentName: '',
        mobile: '',
        email: '',
        board: asg.board,
        classLevel: asg.classLevel,
        parentConsent: true,
        points: 0,
        coins: 0,
        level: 1,
        streakDays: 0,
        lastActiveDate: '',
        badges: [],
        plan: 'free',
        registeredAt: asg.createdAt,
        avatar: '🏫',
        attemptedQuestionIds: [],
        attemptedPuzzleIds: [],
        completedStoryIds: [],
      };

      list.push({
        student: broadcastStudent,
        assignment: {
          id: asg.id,
          studentId: 'class_broadcast',
          title: asg.title,
          subject: asg.subject,
          dueDate: asg.dueDate,
          status: 'PENDING',
          maxScore: asg.maxScore,
          description: asg.description,
          board: asg.board,
          classLevel: asg.classLevel,
          division: asg.division,
          chapterTitle: asg.chapterTitle,
          attachmentName: asg.attachmentName,
          attachmentUrl: asg.attachmentUrl,
          teacherUid: asg.teacherUid,
          teacherName: asg.teacherName,
        },
      });
    });

    // 3. Fallback local roster assignments not yet represented in cloud feed
    filteredStudents.forEach((student) => {
      (student.assignments || []).forEach((assignment) => {
        if (submissionPairs.has(`${student.id}__${assignment.id}`)) return;
        if (coveredAssignmentIds.has(assignment.id)) return;
        list.push({ student, assignment });
      });
    });

    return list.sort((a, b) => b.assignment.dueDate.localeCompare(a.assignment.dueDate));
  }, [cloudAssignments, cloudSubmissions, filteredStudents, selectedBoard, selectedClass, selectedDivision]);

  const filteredAssignmentsList = useMemo(() => {
    if (assignmentStatusFilter === 'all') return classAssignmentsList;
    return classAssignmentsList.filter(({ assignment }) => {
      const s = (assignment.status || '').toLowerCase();
      if (assignmentStatusFilter === 'submitted') return s === 'submitted';
      if (assignmentStatusFilter === 'graded') return s === 'graded' || s === 'evaluated';
      return s === 'pending';
    });
  }, [classAssignmentsList, assignmentStatusFilter]);

  // Performance metrics
  const metrics = useMemo(() => {
    const totalStudents = filteredStudents.length;
    const activeStudents = filteredStudents.filter((s) => (s.streakDays || 0) > 0).length;
    const totalWorksheetsDone = filteredStudents.reduce(
      (sum, s) => sum + (s.completedWorksheetIds?.length || 0),
      0
    );
    const totalPoints = filteredStudents.reduce((sum, s) => sum + (s.points || 0), 0);
    const avgPoints = totalStudents > 0 ? Math.round(totalPoints / totalStudents) : 0;
    const pendingGradingCount = classAssignmentsList.filter(
      (item) => String(item.assignment.status).toLowerCase() === 'submitted'
    ).length;

    return {
      totalStudents,
      activeStudents,
      totalWorksheetsDone,
      avgPoints,
      pendingGradingCount,
    };
  }, [filteredStudents, classAssignmentsList]);

  // Create and dispatch an assignment to Firestore + matching local students
  const handleDispatchAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asnTitle.trim() || isDispatchingAsn) return;
    setAsnError(null);
    setIsDispatchingAsn(true);

    try {
      let createdCloudId: string | undefined;
      if (auth.currentUser?.uid && currentStudent?.id) {
        const created = await createTeacherHomeworkAssignment({
          teacherId: currentStudent.id,
          teacherName: currentStudent.name || 'Class Teacher',
          board: selectedBoard,
          classLevel: selectedClass,
          division: selectedDivision !== 'All Divisions' ? selectedDivision : undefined,
          subject: asnSubject,
          chapterTitle: asnChapterTitle.trim() || undefined,
          title: asnTitle.trim(),
          description: asnDescription.trim() || `Class assignment for ${selectedClass} · ${asnSubject}`,
          attachmentName: asnAttachmentName.trim() || undefined,
          attachmentUrl: asnAttachmentUrl.trim() || undefined,
          dueDate: asnDueDate,
          maxScore: Number(asnMaxScore) || 20,
        });
        createdCloudId = created.id;
        setCloudAssignments((prev) => [created, ...prev]);
      }

      let dispatchedCount = 0;
      filteredStudents.forEach((student) => {
        addStudentAssignment(student.id, {
          studentId: student.id,
          title: asnTitle.trim(),
          subject: asnSubject,
          board: selectedBoard,
          classLevel: selectedClass,
          division: selectedDivision !== 'All Divisions' ? selectedDivision : undefined,
          chapterTitle: asnChapterTitle.trim() || undefined,
          attachmentName: asnAttachmentName.trim() || undefined,
          attachmentUrl: asnAttachmentUrl.trim() || undefined,
          dueDate: asnDueDate,
          status: 'PENDING',
          maxScore: Number(asnMaxScore) || 20,
          description: asnDescription.trim() || `Class assignment for ${selectedClass} · ${asnSubject}`,
        });
        dispatchedCount += 1;
      });

      setAsnNotice(
        createdCloudId
          ? `Dispatched live assignment "${asnTitle.trim()}" to ${selectedBoard} · ${selectedClass}${dispatchedCount > 0 ? ` (${dispatchedCount} local roster match)` : ' (synced to all class student accounts)'}.`
          : `Dispatched assignment "${asnTitle.trim()}" to ${dispatchedCount} student(s) in ${selectedBoard} · ${selectedClass}.`
      );
      setAsnTitle('');
      setAsnDescription('');
      setAsnChapterTitle('');
      setAsnAttachmentName('');
      setAsnAttachmentUrl('');
      setShowNewAssignmentModal(false);
    } catch (err) {
      setAsnError(
        err instanceof Error ? err.message : 'Could not dispatch homework to Firestore.'
      );
    } finally {
      setIsDispatchingAsn(false);
    }
  };

  // Submit evaluation for an assignment
  const handleSaveEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evaluatingAssignment || isSavingEval) return;
    setEvalError(null);
    setIsSavingEval(true);

    try {
      const subDocId = evaluatingAssignment.assignment.submissionDocId;
      if (subDocId) {
        const updatedSub = await gradeTeacherHomeworkSubmission({
          submissionId: subDocId,
          score: Number(evalScore),
          maxScore: evaluatingAssignment.assignment.maxScore,
          teacherFeedback: evalFeedback.trim(),
        });
        if (updatedSub) {
          setCloudSubmissions((prev) =>
            prev.map((s) =>
              s.id === subDocId
                ? {
                    ...s,
                    status: 'graded',
                    score: updatedSub.score,
                    teacherFeedback: updatedSub.teacherFeedback,
                    gradedAt: updatedSub.gradedAt,
                    gradedByUid: updatedSub.gradedByUid,
                    updatedAt: updatedSub.updatedAt,
                  }
                : s
            )
          );
        }
      }

      if (evaluatingAssignment.student.id !== 'class_broadcast') {
        updateStudentAssignment(
          evaluatingAssignment.student.id,
          evaluatingAssignment.assignment.id,
          {
            status: 'graded',
            score: Number(evalScore),
            obtainedScore: Number(evalScore),
            teacherFeedback: evalFeedback.trim(),
          }
        );
      }

      setEvaluatingAssignment(null);
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Unable to save evaluation right now.');
    } finally {
      setIsSavingEval(false);
    }
  };

  const handlePrintRoster = () => {
    const rosterRows = filteredStudents.map((stu, idx) => {
      const attList = stu.attendanceRecords || [];
      const attPresent = attList.filter((r) => r.status === 'PRESENT').length;
      return [
        String(idx + 1),
        stu.name,
        stu.mobile || stu.email || '—',
        `${stu.board || selectedBoard} · ${stu.classLevel || selectedClass}`,
        `${stu.streakDays || 0}d`,
        `${stu.points || 0} XP`,
        String(stu.completedWorksheetIds?.length || 0),
        `${attPresent}/${attList.length}`,
      ];
    });
    const asnRows = classAssignmentsList.slice(0, 60).map(({ student, assignment }, idx) => [
      String(idx + 1),
      student.name,
      assignment.subject,
      assignment.title,
      assignment.dueDate,
      String(assignment.status || 'PENDING').toUpperCase(),
      assignment.score !== undefined ? `${assignment.score}/${assignment.maxScore}` : `—/${assignment.maxScore}`,
    ]);
    const consistencyPct =
      metrics.totalStudents > 0
        ? Math.round((metrics.activeStudents / metrics.totalStudents) * 100)
        : 0;
    setPrintPreviewDoc({
      title: `Class Roster & Academic Summary — ${getBoardShortLabel(selectedBoard)} ${selectedClass}`,
      subtitle: `${currentStudent?.schoolName || 'Central Educational Institute'} · ${selectedDivision} · Teacher: ${currentStudent?.name || 'Teacher'}`,
      filename: `teacher_class_report_${selectedClass.replace(/\s+/g, '_').toLowerCase()}`,
      metaLines: [
        `Board & Class: ${getBoardShortLabel(selectedBoard)} · ${selectedClass} (${selectedDivision})`,
        `Generated: ${new Date().toLocaleDateString('en-IN')}`,
      ],
      summaryCards: [
        { label: 'Total Students', value: String(metrics.totalStudents) },
        { label: 'Class Avg XP', value: `${metrics.avgPoints} XP` },
        { label: 'Consistency', value: `${consistencyPct}%` },
        { label: 'Worksheets Done', value: String(metrics.totalWorksheetsDone) },
      ],
      tables: [
        {
          caption: 'Student Roster & Attendance Summary',
          columns: ['#', 'Student Name', 'Contact', 'Board & Class', 'Streak', 'Points', 'Worksheets', 'Attendance'],
          rows: rosterRows.length > 0 ? rosterRows : [['1', 'No students in filter', '—', `${selectedBoard} ${selectedClass}`, '0d', '0 XP', '0', '0/0']],
        },
        ...(asnRows.length > 0
          ? [
              {
                caption: 'Homework & Assignments Tracker',
                columns: ['#', 'Student', 'Subject', 'Title', 'Due Date', 'Status', 'Marks'],
                rows: asnRows,
              },
            ]
          : []),
      ],
    });
  };

  type TeacherDrilldownSectionId =
    | 'my-subjects'
    | 'grammar-writing'
    | 'special-programmes'
    | 'knowledge-skills'
    | 'homework-assessment'
    | 'ai-studio'
    | 'professional-studio'
    | 'parent-communication'
    | null;

  const [activeTeacherSection, setActiveTeacherSection] = useState<TeacherDrilldownSectionId>(null);

  const teacherPastelThemes = [
    'bg-sky-50/90 border-sky-200 hover:border-sky-500',
    'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
    'bg-amber-50/90 border-amber-200 hover:border-amber-500',
    'bg-purple-50/90 border-purple-200 hover:border-purple-500',
    'bg-rose-50/90 border-rose-200 hover:border-rose-500',
    'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
    'bg-teal-50/90 border-teal-200 hover:border-teal-500',
  ];

  const extraCourseSub = hasActiveClassSubscriptionForExtraCourses(currentStudent);
  const isExtraExpired = extraCourseSub.status === 'EXPIRED';

  const teacherSectionDefinitions: Record<
    Exclude<TeacherDrilldownSectionId, null>,
    {
      numberLabel: string;
      title: string;
      subtitle: string;
      icon: string;
      items: {
        id: string;
        icon: string;
        title: string;
        description: string;
        badge: string;
        pastel: string;
        isPremiumExtraCourse?: boolean;
        onClick: () => void;
      }[];
    }
  > = {
    'my-subjects': {
      numberLabel: 'Section 1',
      title: `My Subjects — ${getBoardShortLabel(selectedBoard)} • ${selectedClass} (${selectedMedium} Medium)`,
      subtitle:
        'Each prescribed subject appears once for your active teaching class with 4-period lesson plans, blackboard layouts, narration, solutions, and tests',
      icon: '📘',
      items: [
        {
          id: 'teacher-master-chapter-studio',
          icon: '🎯',
          title: 'Master Teaching Studio (8-in-1 Lesson Plan · Blackboard · 25M Exam)',
          description: 'Synchronized 8-section Teacher View: 4-Period Lesson Plan, 3-Column Blackboard Layout, Tiered A4 Worksheets, Smartboard Aids, 25M Exam Blueprint & Rubric',
          badge: `${selectedClass} · 8-in-1 Teacher View`,
          pastel: 'bg-indigo-50/90 border-indigo-300 hover:border-indigo-600',
          onClick: () =>
            onNavigateTab('study-materials', availableSubjects[0], undefined, 'master_chapter_teacher'),
        },
        ...availableSubjects.map((sub, idx) => {
          const sMeta = getSubjectMeta(sub, selectedBoard);
          return {
            id: `teacher-sub-${sub}`,
            icon: sMeta.icon,
            title: sub,
            description: `${sMeta.description} • 4-Period Teacher Guide, Blackboard Layout, Narrated Notes, Solutions & Chapter Tests`,
            badge: `${selectedClass} • ${selectedMedium}`,
            pastel: teacherPastelThemes[idx % teacherPastelThemes.length],
            onClick: () => onNavigateTab('study-materials', sub),
          };
        }),
        {
          id: 'teacher-textbook-solutions',
          icon: '📘',
          title: 'Textbook Chapter-wise Exercise Solutions & Teacher Answer Keys',
          description: 'Complete solved back-of-chapter textbook exercises for classroom verification and board explanation',
          badge: 'Solved Exercises',
          pastel: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => onNavigateTab('study-materials', undefined, undefined, 'textbook_solutions'),
        },
        {
          id: 'teacher-video-lessons',
          icon: '🎬',
          title: 'Chapter Video Lessons & Narrated Classroom Slide Decks',
          description: 'Visual chapter presentations and narrated video lessons ready for smartboard projection',
          badge: 'Smartboard Ready',
          pastel: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => onNavigateTab('study-materials', undefined, undefined, 'video_lessons'),
        },
        {
          id: 'teacher-math-formula-library',
          icon: '📐',
          title: 'Mathematics Learning & Formula Library (Tables 1–200, Squares, Cubes & Formulas)',
          description: 'Interactive Tables 1 to 200, Squares 1–100, Cubes 1–100, Roots & Class-wise Formula Sheets',
          badge: 'Math Library',
          pastel: 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
          onClick: () => onNavigateTab('math-formula-library'),
        },
        {
          id: 'teacher-subject-improvement-labs',
          icon: '🧭',
          title: 'Subject Improvement & Interactive Science Practical Labs',
          description: 'Classroom slides with audio narration, labelled SVG science diagrams & virtual practical demonstrations',
          badge: 'Interactive Labs',
          pastel: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
          onClick: () => onNavigateTab('subject-improvement'),
        },
      ],
    },
    'grammar-writing': {
      numberLabel: 'Section 2',
      title: 'Grammar & Writing Library (English • मराठी • हिन्दी)',
      subtitle: 'Single-source teaching and practice modules for all 17 grammar topics and 14 writing formats across three languages',
      icon: '✍️',
      items: [
        {
          id: 'teacher-grammar-series',
          icon: '🔤',
          title: 'Complete Grammar Teaching Series (English • मराठी • हिन्दी — All 17 Topics)',
          description: 'Class-wise progressive grammar rules, examples, exercises & answer explanations with audio narration',
          badge: '17 Topics • 3 Lang',
          pastel: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => onNavigateTab('grammar-centre'),
        },
        {
          id: 'teacher-essay-writing-series',
          icon: '📝',
          title: 'Complete Essay, Comprehension & Writing Series (All 14 Formats)',
          description: 'Essays, Letters, Applications, Stories, Picture Composition, Dialogue, Notice, Report, Speech, Diary & Precis',
          badge: '14 Formats • 3 Lang',
          pastel: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
          onClick: () => onNavigateTab('essay-writing-centre'),
        },
      ],
    },
    'special-programmes': {
      numberLabel: 'Section 3',
      title: 'Special Learning Programmes',
      subtitle: 'Single-source teaching modules for Scholarship, Abacus, Vedic Mathematics, Phonics, and Logical Reasoning',
      icon: '🏅',
      items: [
        {
          id: 'teacher-scholarship-prog',
          icon: '🏆',
          title: 'Scholarship Programme (MSCE Primary & Upper Primary)',
          description: 'Paper I & Paper II teaching guides, intelligence test drills & full scholarship mock papers',
          badge: 'Scholarship',
          pastel: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => onNavigateTab('scholarship'),
        },
        {
          id: 'teacher-abacus-prog',
          icon: '🧮',
          title: 'Abacus — Japanese Soroban Mental Arithmetic Lab',
          description: '12-step Soroban bead value lessons, Flash Anzan & classroom mental arithmetic drills',
          badge: 'Soroban Abacus',
          pastel: 'bg-amber-50/90 border-amber-300 hover:border-amber-500',
          isPremiumExtraCourse: true,
          onClick: () => onNavigateTab('core-skills-lab-abacus'),
        },
        {
          id: 'teacher-vedic-maths-prog',
          icon: '🔢',
          title: 'Vedic Mathematics — 16 Sutras & High-Speed Calculation',
          description: 'All 16 Vedic Sutras with classroom step-by-step demonstrations & timed mental drills',
          badge: '16 Sutras',
          pastel: 'bg-amber-50/90 border-amber-300 hover:border-amber-500',
          isPremiumExtraCourse: true,
          onClick: () => onNavigateTab('core-skills-lab-vedic'),
        },
        {
          id: 'teacher-phonics-prog',
          icon: '🔤',
          title: 'Phonics — Sound Blending, Digraphs & Sight Words Lab',
          description: 'A–Z phonetic sounds, consonant blends, sight words & voice pronunciation guides',
          badge: 'Audio Phonics',
          pastel: 'bg-amber-50/90 border-amber-300 hover:border-amber-500',
          isPremiumExtraCourse: true,
          onClick: () => onNavigateTab('core-skills-lab-phonics'),
        },
        {
          id: 'teacher-reasoning-prog',
          icon: '🧠',
          title: 'Logical Reasoning, Olympiad Aptitude & Brain Sudoku',
          description: 'Pattern recognition, coding-decoding, number series & daily logic challenges',
          badge: 'Reasoning & Logic',
          pastel: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => onNavigateTab('puzzles'),
        },
      ],
    },
    'knowledge-skills': {
      numberLabel: 'Section 4',
      title: 'Knowledge & Skill Development',
      subtitle: 'Single-source enrichment modules for Current Affairs, Trilingual Dictionary, Suvichar, and Life Skills',
      icon: '🌍',
      items: [
        {
          id: 'teacher-daily-corner',
          icon: '📰',
          title: 'Current Affairs & Daily Learning Corner',
          description: 'Daily classroom assembly briefing, science updates & 5 daily vocabulary words',
          badge: 'Daily Corner',
          pastel: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => onNavigateTab('daily-learning-corner'),
        },
        {
          id: 'teacher-trilingual-dictionary',
          icon: '📖',
          title: 'Trilingual Dictionary (English • मराठी • हिन्दी)',
          description: 'Classroom word lookup with meanings, pronunciation, synonyms, antonyms & usage examples',
          badge: '3-Lang Dictionary',
          pastel: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
          onClick: () => onNavigateTab('trilingual-dictionary'),
        },
        {
          id: 'teacher-thought-of-the-day',
          icon: '🌅',
          title: 'Thought of the Day (1,085+ Trilingual Suvichar)',
          description: '1,085+ English, Marathi & Hindi daily thoughts with verified personality quotes for morning assembly',
          badge: '1,085+ Suvichar',
          pastel: 'bg-purple-50/90 border-purple-200 hover:border-purple-500',
          onClick: () => onNavigateTab('thought-of-the-day'),
        },
        {
          id: 'teacher-additional-curriculum',
          icon: '💻',
          title: 'Additional Curriculum & Life Skills (Computer, Environmental & Financial Literacy)',
          description: '10 supplementary classroom tracks including IT, Environmental Sustainability & Financial Literacy',
          badge: '10 Life Skills Tracks',
          pastel: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => {
            if (onOpenAdditionalCurriculum) {
              onOpenAdditionalCurriculum({
                board: selectedBoard,
                classLevel: selectedClass,
                medium: selectedMedium,
              });
            } else {
              onNavigateTab('additional-curriculum');
            }
          },
        },
      ],
    },
    'homework-assessment': {
      numberLabel: 'Section 5',
      title: 'Homework & Assessment',
      subtitle: 'Single-source tools to dispatch homework, assign auto-graded worksheets, and run 4-level subject quizzes',
      icon: '📝',
      items: [
        {
          id: 'teacher-homework-dispatch',
          icon: '📬',
          title: `Classroom Homework & Assignments (${classAssignmentsList.length})`,
          description: 'Dispatch daily homework to your active class and division, track submissions, and record marks & feedback',
          badge: `${metrics.pendingGradingCount} To Grade`,
          pastel: 'bg-rose-50/90 border-rose-200 hover:border-rose-500',
          onClick: () => {
            setActiveTeacherSection(null);
            setActiveTeacherTab('assignments');
          },
        },
        {
          id: 'teacher-worksheets-hub',
          icon: '📝',
          title: 'Online Chapter Worksheets Hub (With Answer Keys)',
          description: 'Auto-graded chapter-wise practice worksheets across all subjects for classroom and home practice',
          badge: 'Auto-Graded',
          pastel: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => onNavigateTab('worksheets'),
        },
        {
          id: 'teacher-subject-quizzes',
          icon: '🎯',
          title: 'Subject-wise Quiz — 4 Difficulty Levels (Basic, Intermediate, Advanced, Expert)',
          description: 'Level 1 (Easy), Level 2 (Medium), Level 3 (Hard) & Level 4 (Expert Challenge) chapter quizzes for live classroom assessment',
          badge: '4 Difficulty Levels',
          pastel: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => onNavigateTab('quizzes'),
        },
        {
          id: 'teacher-chapter-tests',
          icon: '⏱️',
          title: 'Online Chapter Tests (Instant Evaluation & Answer Keys)',
          description: 'Timed 10-MCQ chapter tests across all prescribed subjects for unit evaluation',
          badge: 'Chapter Tests',
          pastel: 'bg-purple-50/90 border-purple-200 hover:border-purple-500',
          onClick: () => onNavigateTab('study-materials', undefined, undefined, 'chapter_test'),
        },
        {
          id: 'teacher-model-question-papers',
          icon: '📄',
          title: 'Model Question Papers (Sets 1, 2 & Term I with Marking Scheme)',
          description: '40-mark and 80-mark Model Question Papers with complete step-by-step teacher marking schemes',
          badge: 'Model Papers',
          pastel: 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
          onClick: () => onNavigateTab('study-materials', undefined, undefined, 'model_papers'),
        },
        {
          id: 'teacher-pyq-question-papers',
          icon: '🗂️',
          title: 'Previous Year Question Papers (Solved PYQ Archive)',
          description: 'Past examination papers with solved answers and chapter-wise weightage breakdown',
          badge: 'Solved PYQs',
          pastel: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
          onClick: () => onNavigateTab('study-materials', undefined, undefined, 'pyq_papers'),
        },
      ],
    },
    'ai-studio': {
      numberLabel: 'Section 6',
      title: 'AI Learning & Teacher Productivity Studio',
      subtitle: 'Single-source AI question paper scanner and 40 educator productivity generators',
      icon: '📸',
      items: [
        {
          id: 'teacher-snapsolve-ai',
          icon: '📸',
          title: 'SnapSolve AI — Scan Question Papers & Print Teacher Answer Keys',
          description: 'Upload or photograph textbook problems or question papers and generate step-by-step printable answer keys',
          badge: 'Answer Key Scanner',
          pastel: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
          onClick: () => onNavigateTab('snapsolve'),
        },
        {
          id: 'teacher-40-ai-tools',
          icon: '✨',
          title: '40 AI Teacher Productivity & Question Paper Generators',
          description: 'Generate unit test papers, bilingual worksheets, evaluation rubrics & report card remarks',
          badge: '40 AI Generators',
          pastel: 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
          onClick: () => onNavigateTab('ai-tools'),
        },
      ],
    },
    'professional-studio': {
      numberLabel: 'Section 7',
      title: 'Professional Studio (Document, PDF, Print & QR)',
      subtitle: 'Zero-server-cost browser utilities for PDF conversion, A4 classroom charts, and QR certificates',
      icon: '🖨️',
      items: [
        {
          id: 'teacher-document-pdf-studio',
          icon: '📄',
          title: 'Document, PDF, Image & QR Print Studio (19 Utilities)',
          description: 'Merge/split PDFs, convert images/Word/Excel to PDF, resize ID photos & print QR attendance sheets',
          badge: '19 PDF Utilities',
          pastel: 'bg-purple-50/90 border-purple-200 hover:border-purple-500',
          onClick: () => onNavigateTab('document-studio'),
        },
        {
          id: 'teacher-printable-a4-centre',
          icon: '🖨️',
          title: 'Printable A4 Learning Centre',
          description: 'Print-ready A4 multiplication tables 1–200, Maths formula sheets, SVG Science diagrams & maps',
          badge: 'A4 Print Ready',
          pastel: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => onNavigateTab('printable-centre'),
        },
        {
          id: 'teacher-certificates-studio',
          icon: '🏅',
          title: 'QR-Verifiable Student Achievement Certificates',
          description: 'Generate and print official verifiable student merit and course completion certificates',
          badge: 'QR Certificates',
          pastel: 'bg-teal-50/90 border-teal-200 hover:border-teal-500',
          onClick: () => onNavigateTab('certificates'),
        },
      ],
    },
    'parent-communication': {
      numberLabel: 'Section 14',
      title: 'Parent Communication & PTM Printable Notices',
      subtitle: 'Single-source workspace for Parent-Teacher Meeting (PTM) summary sheets, attendance notices, and homework alerts',
      icon: '💬',
      items: [
        {
          id: 'ptm-printable-summary',
          icon: '🖨️',
          title: `Print A4 Parent-Teacher Meeting (PTM) Class Roster & Progress Report (${filteredStudents.length} Students)`,
          description: `Generate a print-ready A4 PTM attendance, homework completion & XP report for ${selectedBoard} ${selectedClass} (${selectedDivision})`,
          badge: 'Print A4 PTM Sheet',
          pastel: 'bg-teal-50/90 border-teal-200 hover:border-teal-500',
          onClick: () => handlePrintRoster(),
        },
        {
          id: 'ptm-homework-circular',
          icon: '📢',
          title: 'Dispatch Homework & Parent Circular to Active Class',
          description: 'Send a structured homework notice or parent circular directly to all students in the active class and division',
          badge: 'Class Circular',
          pastel: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
          onClick: () => setShowNewAssignmentModal(true),
        },
      ],
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6">
      {activeTeacherTab === 'overview' && activeTeacherSection === null && (
        <>
          {/* High-Contrast Deep Navy & Slate Teacher Command Header */}
          <div className="bg-gradient-to-r from-[#0b1930] via-[#0f2447] to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-700/90 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-teal-500/20 text-teal-200 border border-teal-400/40 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-teal-300" />
                <span>Teacher &amp; Educator Command Center</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/40 text-xs font-bold">
                {currentStudent?.schoolName || 'Central Educational Institute'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-display font-black tracking-tight text-white">
              Welcome, {currentStudent?.name || 'Teacher'}!
            </h1>
            {(currentStudent?.qualification || (currentStudent?.teachingSubjects && currentStudent.teachingSubjects.length > 0) || (currentStudent?.classesTaught && currentStudent.classesTaught.length > 0)) && (
              <p className="text-xs font-bold text-teal-200">
                {[
                  currentStudent?.qualification ? `Qualification: ${currentStudent.qualification}` : '',
                  currentStudent?.teachingSubjects?.length ? `Subjects: ${currentStudent.teachingSubjects.join(', ')}` : '',
                  currentStudent?.classesTaught?.length ? `Classes: ${currentStudent.classesTaught.join(', ')}` : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
            <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed">
              Manage your classroom roster, lesson plans, teaching resources, AI productivity tools,
              homework assignments, assessments, and printable reports from one organised workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <WhatsAppChannelButton variant="primary" testId="teacher-portal-whatsapp-btn" />
            {onSwitchToStudentView && (
              <button
                type="button"
                onClick={onSwitchToStudentView}
                className="min-h-[42px] px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-white font-bold text-xs border border-slate-600 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Eye className="w-3.5 h-3.5 text-amber-300" />
                <span>Student View Preview</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowNewAssignmentModal(true)}
              className="min-h-[42px] px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-all cursor-pointer shadow-md flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Dispatch Homework</span>
            </button>
          </div>
        </div>

        {/* Active Teaching Class Bar & Multi-Class Activation Switcher (Part 13) */}
        <div className="mt-6 pt-5 border-t border-slate-700/80 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-[11px] font-black uppercase tracking-wider">
                Active Teaching Class
              </span>
              <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-extrabold">
                {getBoardShortLabel(selectedBoard)} Board &bull; {selectedClass} &bull; {selectedMedium} Medium &bull; {selectedDivision}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowTeacherClassSwitcher((prev) => !prev)}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-amber-300 text-xs font-black cursor-pointer self-start md:self-auto transition-colors"
            >
              {showTeacherClassSwitcher
                ? 'Hide Class & Board Selector'
                : 'Change Teaching Class / Activate Another Class'}
            </button>
          </div>

          {activatedTeachingClasses.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-teal-300">
                Your Activated Teaching Classes:
              </span>
              {activatedTeachingClasses.map((tc) => {
                const isCur =
                  tc.board === selectedBoard &&
                  tc.classLevel === selectedClass &&
                  tc.medium === selectedMedium;
                return (
                  <button
                    key={tc.key}
                    type="button"
                    onClick={() => {
                      setSelectedBoard(tc.board);
                      setSelectedClass(tc.classLevel);
                      setSelectedMedium(tc.medium);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-extrabold cursor-pointer border transition-all ${
                      isCur
                        ? 'bg-amber-300 text-slate-950 border-white'
                        : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                    }`}
                  >
                    {getBoardShortLabel(tc.board)} • {tc.classLevel} ({tc.medium})
                  </button>
                );
              })}
            </div>
          )}

          {showTeacherClassSwitcher && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 animate-in fade-in duration-150">
              <div>
                <label className="block text-[11px] font-bold text-slate-200 uppercase tracking-wider mb-1">
                  Select Board
                </label>
                <select
                  value={selectedBoard}
                  onChange={(e) => setSelectedBoard(e.target.value as EducationBoard)}
                  className="w-full bg-slate-900/95 border border-slate-600 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-hidden focus:ring-2 focus:ring-amber-400 cursor-pointer"
                >
                  {BOARD_META_LIST.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.fullName} ({b.shortLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-200 uppercase tracking-wider mb-1">
                  Official Medium ({selectedBoard})
                </label>
                <select
                  value={selectedMedium}
                  onChange={(e) => setSelectedMedium(e.target.value as InstructionMedium)}
                  className="w-full bg-slate-900/95 border border-slate-600 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-hidden focus:ring-2 focus:ring-amber-400 cursor-pointer"
                >
                  {availableTeacherMediums.map((m) => (
                    <option key={m} value={m}>
                      {m} Medium
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-200 uppercase tracking-wider mb-1">
                  Select Class
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value as ClassLevel)}
                  className="w-full bg-slate-900/95 border border-slate-600 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-hidden focus:ring-2 focus:ring-amber-400 cursor-pointer"
                >
                  {ALL_10_CLASSES.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-200 uppercase tracking-wider mb-1">
                  Division / Section
                </label>
                <select
                  value={selectedDivision}
                  onChange={(e) => setSelectedDivision(e.target.value)}
                  className="w-full bg-slate-900/95 border border-slate-600 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-hidden focus:ring-2 focus:ring-amber-400 cursor-pointer"
                >
                  {DIVISIONS.map((div) => (
                    <option key={div} value={div}>
                      {div}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {asnNotice && (
        <div className="p-3.5 rounded-2xl bg-slate-900 border border-teal-500/60 text-white text-xs font-bold flex items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
            <span>{asnNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setAsnNotice(null)}
            className="text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Teacher Portal Scoped Search Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
              Teacher Portal Content Search
            </span>
            <h2 className="text-sm sm:text-base font-display font-black text-slate-900 mt-1">
              Search 130 Teacher Tools, Lesson Planner, TET/CTET Mocks, Roster Students &amp; Assignments
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: 'Lesson Planner', query: 'Lesson Planner' },
              { label: 'Question Paper', query: 'Question Paper' },
              { label: 'Rubric', query: 'Rubric' },
              { label: 'TET & CTET', query: 'TET' },
              { label: 'Report Card', query: 'Report Card' },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setPortalSearchQuery(chip.query);
                  setPortalSearchOpen(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 text-[11px] font-bold text-slate-700 hover:text-teal-800 border border-slate-200 cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPortalSearchOpen(true);
          }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={portalSearchQuery}
              onChange={(e) => {
                setPortalSearchQuery(e.target.value);
                setPortalSearchOpen(true);
              }}
              onFocus={() => setPortalSearchOpen(true)}
              placeholder="Search 130 Teacher Tools, Pedagogy Guides, Lesson Planner, TET/CTET, Students, or Homework..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:bg-white"
            />
            {portalSearchQuery && (
              <button
                type="button"
                onClick={() => {
                  setPortalSearchQuery('');
                  setPortalSearchOpen(false);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-200 text-slate-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#0f2447] hover:bg-slate-800 text-white font-black text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-xs shrink-0"
          >
            <Search className="w-4 h-4 text-amber-300" />
            <span>Search Teacher Portal</span>
          </button>
        </form>

        {portalSearchOpen && portalSearchQuery.trim().length > 0 && (() => {
          const q = portalSearchQuery.trim().toLowerCase();
          const matchedTools = ALL_130_TEACHER_TOOLS.filter(
            (t) =>
              t.name.toLowerCase().includes(q) ||
              t.category.toLowerCase().includes(q) ||
              t.shortDesc.toLowerCase().includes(q)
          ).slice(0, 6);

          const matchedGuides = TEACHER_LEARNING_MATERIALS.filter(
            (g) =>
              g.title.toLowerCase().includes(q) ||
              g.category.toLowerCase().includes(q) ||
              g.summary.toLowerCase().includes(q)
          ).slice(0, 4);

          const matchedStudents = filteredStudents
            .filter(
              (s) =>
                s.name.toLowerCase().includes(q) ||
                (s.email && s.email.toLowerCase().includes(q)) ||
                (s.schoolName && s.schoolName.toLowerCase().includes(q))
            )
            .slice(0, 4);

          const matchedAssignments = classAssignmentsList
            .filter(
              ({ assignment, student }) =>
                assignment.title.toLowerCase().includes(q) ||
                assignment.subject.toLowerCase().includes(q) ||
                student.name.toLowerCase().includes(q)
            )
            .slice(0, 4);

          const workspaceModules = [
            {
              title: 'Annual, Monthly & Daily Lesson Planner',
              badge: 'Planner',
              desc: 'Board-aligned 3-Tab Lesson Planner with printable PDF exports',
              keywords: 'lesson plan planner annual monthly daily syllabus teaching schedule',
              action: () => onNavigateTab('lesson-planner'),
            },
            {
              title: 'SnapSolve AI – Scan, Solve & Learn (Teacher Answer Key)',
              badge: 'SnapSolve AI',
              desc: 'Scan or upload question pages & generate structured teaching answer keys + PDF',
              keywords: 'snapsolve scan camera photo pdf question solver answer key teacher',
              action: () => onNavigateTab('snapsolve'),
            },
            {
              title: '40 AI Teacher Productivity & Paper Generators',
              badge: 'AI Studio',
              desc: 'Question papers, worksheets, rubrics, lesson notes & report remarks',
              keywords: 'ai tools generator question paper worksheet rubric quiz',
              action: () => onNavigateTab('ai-tools'),
            },
            {
              title: 'MAHA TET & CTET Exam Hub (200 Full Mocks)',
              badge: 'Exam Prep',
              desc: 'Paper 1 & Paper 2 full mock tests, pedagogy notes & OMR analytics',
              keywords: 'tet ctet maha tet mock exam teacher eligibility test pedagogy',
              action: () => onNavigateTab('tet-ctet'),
            },
            {
              title: 'Document, PDF, Image & QR Print Studio',
              badge: 'Studio',
              desc: 'Convert PDF/Word/Excel, resize exam photos & print ID QR codes',
              keywords: 'pdf word excel convert image resize qr barcode print',
              action: () => onNavigateTab('document-studio'),
            },
            {
              title: 'Trilingual Dictionary (English • मराठी • हिन्दी)',
              badge: 'Dictionary',
              desc: 'Classes 1–10 vocabulary with meanings, pronunciation, synonyms, antonyms & examples',
              keywords: 'dictionary vocabulary word meaning english marathi hindi synonym antonym',
              action: () => onNavigateTab('trilingual-dictionary'),
            },
            {
              title: 'Thought of the Day (1,085+ Trilingual Suvichar)',
              badge: 'Daily Thought',
              desc: '1,085+ English, Marathi & Hindi daily thoughts with verified personality quotes',
              keywords: 'thought of the day suvichar quotes motivational educational moral',
              action: () => onNavigateTab('thought-of-the-day'),
            },
            {
              title: 'DAILY ACTIVITY ZONE (Classroom Demo & Group Challenge)',
              badge: 'Activity Zone',
              desc: 'Project interactive board-wise activities, run Team A vs Team B challenges & reveal step-by-step solutions',
              keywords: 'daily activity zone demo group challenge interactive classroom quiz games',
              action: () => onNavigateTab('daily-activity-zone'),
            },
          ].filter(
            (m) =>
              m.title.toLowerCase().includes(q) ||
              m.desc.toLowerCase().includes(q) ||
              m.keywords.includes(q)
          );

          const totalMatches =
            matchedTools.length +
            matchedGuides.length +
            matchedStudents.length +
            matchedAssignments.length +
            workspaceModules.length;

          return (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-3 max-h-96 overflow-y-auto">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>
                  Found {totalMatches} matching Teacher Portal item{totalMatches === 1 ? '' : 's'} for &ldquo;{portalSearchQuery}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => setPortalSearchOpen(false)}
                  className="text-slate-500 hover:text-slate-900 font-black cursor-pointer"
                >
                  Close
                </button>
              </div>

              {totalMatches === 0 ? (
                <div className="text-xs text-slate-600 py-3 text-center">
                  No direct matches in Teacher Tools or Roster. Use the Syllabus &amp; Chapter Search below for class textbook notes and solutions.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {workspaceModules.map((mod) => (
                    <button
                      key={mod.title}
                      type="button"
                      onClick={() => {
                        mod.action();
                        setPortalSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-teal-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                          {mod.badge}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{mod.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">{mod.desc}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-teal-700 shrink-0" />
                    </button>
                  ))}

                  {matchedTools.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => {
                        setActiveTeacherTab('tools');
                        setPortalSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-teal-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-teal-100 text-teal-900">
                          Tool #{tool.number} · {tool.category}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{tool.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{tool.shortDesc}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-teal-700 shrink-0" />
                    </button>
                  ))}

                  {matchedGuides.map((guide) => (
                    <button
                      key={guide.id}
                      type="button"
                      onClick={() => {
                        setActiveTeacherTab('tools');
                        setPortalSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                          Pedagogy Guide · {guide.category}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{guide.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">{guide.summary}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-amber-700 shrink-0" />
                    </button>
                  ))}

                  {matchedStudents.map((stu) => (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => {
                        setActiveTeacherTab('roster');
                        setSearchQuery(stu.name);
                        setInspectingStudent(stu);
                        setPortalSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-sky-100 text-sky-900">
                          Classroom Student · {stu.classLevel}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{stu.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {stu.board || selectedBoard} · {stu.schoolName || selectedDivision}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-sky-700 shrink-0" />
                    </button>
                  ))}

                  {matchedAssignments.map(({ assignment, student }) => (
                    <button
                      key={`${student.id}_${assignment.id}`}
                      type="button"
                      onClick={() => {
                        setActiveTeacherTab('assignments');
                        setPortalSearchOpen(false);
                      }}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white hover:bg-purple-50 border border-slate-200 text-left cursor-pointer transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-purple-100 text-purple-900">
                          Assignment · {assignment.subject}
                        </span>
                        <div className="text-xs font-black text-slate-900 truncate mt-1">{assignment.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">
                          Student: {student.name} · Status: {assignment.status}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-purple-700 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </div>
        </>
      )}

      {/* Prominent Back Button when a Teacher Sub-Section is Open */}
      {!hideBackToOverviewBar && activeTeacherTab !== 'overview' && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border-2 border-slate-200 rounded-2xl px-4 py-3 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTeacherTab('overview')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Teacher Dashboard</span>
          </button>

          <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-slate-800">
            <span>Teacher Portal</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <span className="text-emerald-700">
              {activeTeacherTab === 'teaching-studio'
                ? 'Daily Teaching Studio & Blackboard'
                : activeTeacherTab === 'tools'
                ? '130 Teacher Tools & Pedagogy Guides'
                : activeTeacherTab === 'roster'
                ? 'My Classroom Roster & Attendance'
                : activeTeacherTab === 'assignments'
                ? 'Homework & Assignments'
                : 'Student Performance Summary'}
            </span>
          </div>
        </div>
      )}

      {/* TAB 1: SINGLE-SOURCE 14-SECTION TEACHER DASHBOARD (ZERO DUPLICATES) */}
      {activeTeacherTab === 'overview' && (
        <div className="space-y-5">
          {activeTeacherSection !== null ? (
            (() => {
              const sec = teacherSectionDefinitions[activeTeacherSection];
              return (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {/* Back Button + Breadcrumb Navigation Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-white border-2 border-slate-200 rounded-2xl px-4 py-3 shadow-xs">
                    <button
                      type="button"
                      onClick={() => setActiveTeacherSection(null)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Teacher Dashboard</span>
                    </button>

                    <nav
                      aria-label="Breadcrumb"
                      className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-black text-slate-800"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveTeacherSection(null)}
                        className="text-slate-500 hover:text-teal-700 cursor-pointer"
                      >
                        Teacher Dashboard
                      </button>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-slate-600">
                        {getBoardShortLabel(selectedBoard)} • {selectedClass} ({selectedMedium})
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-teal-700">
                        {sec.numberLabel}: {sec.title}
                      </span>
                    </nav>
                  </div>

                  {/* Full-Screen Dedicated Section Header */}
                  <div className="bg-gradient-to-r from-[#0b1930] via-[#0f2447] to-slate-900 text-white rounded-3xl p-6 shadow-md border border-slate-700">
                    <div className="flex items-center gap-3.5">
                      <DashboardCardIcon id={activeTeacherSection} title={sec.title} size="md" />
                      <div>
                        <span className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                          {sec.numberLabel} • Active Teaching Class: {selectedBoard} Board • {selectedClass} ({selectedMedium} Medium)
                        </span>
                        <h2 className="text-xl sm:text-2xl font-display font-black mt-0.5">
                          {sec.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-200 mt-1">{sec.subtitle}</p>
                      </div>
                    </div>
                  </div>

                  {/* Clean vertical list for My Subjects, grid for other sections */}
                  <div
                    className={
                      activeTeacherSection === 'my-subjects'
                        ? 'flex flex-col gap-3 max-w-4xl'
                        : 'grid grid-cols-1 md:grid-cols-2 gap-3.5'
                    }
                  >
                    {sec.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={item.onClick}
                        className={`group p-4 sm:p-5 rounded-2xl border-2 ${item.pastel} text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex items-center justify-between gap-4 cursor-pointer`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <DashboardCardIcon
                            id={item.id}
                            title={item.title}
                            size="md"
                            isExtraCourse={Boolean(item.isPremiumExtraCourse)}
                            unlocked={item.isPremiumExtraCourse ? extraCourseSub.unlocked : undefined}
                          />
                          <div className="min-w-0">
                            {item.isPremiumExtraCourse && (
                              <div className="mb-1">
                                <PremiumExtraCourseBadgeRow
                                  unlocked={extraCourseSub.unlocked}
                                  isExpired={isExtraExpired}
                                  compact
                                />
                              </div>
                            )}
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-indigo-800 leading-snug">
                                {item.title}
                              </h3>
                              <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-black text-slate-700 shrink-0">
                                {item.badge}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 font-medium mt-1 line-clamp-2 leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-colors">
                          <span className="hidden sm:inline">Open</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="space-y-5">
              {/* DAILY ACTIVITY ZONE — Shared Classroom Demonstration & Group Challenge Launcher */}
              <div className="rounded-3xl bg-gradient-to-r from-[#0b1930] via-[#0f2952] to-teal-900 text-white p-5 sm:p-6 shadow-md border border-teal-400/30">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <DashboardCardIcon id="daily-activity" title="DAILY ACTIVITY ZONE" size="md" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                          Classroom Demo &amp; Team Challenge
                        </span>
                        <span className="text-[11px] font-bold text-teal-200">
                          {selectedBoard} · {selectedClass} · {selectedMedium} Medium
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-display font-black tracking-tight mt-1">
                        DAILY ACTIVITY ZONE
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-200 mt-0.5 leading-relaxed">
                        Browse the Master Activity Bank by Board, Class, Subject &amp; Type. Present full-screen classroom demos or run Team A vs Team B group challenges.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('daily-activity-zone')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-300 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Open DAILY ACTIVITY ZONE</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* PART 12 & PART 14: 14 APPROVED TEACHER DASHBOARD SECTIONS (SINGLE-SOURCE HORIZONTAL RECTANGULAR PASTEL CARDS) */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-teal-700">
                    Complete Digital Classroom • Single-Source Teacher Architecture (14 Sections)
                  </span>
                  <h2 className="text-base sm:text-lg font-display font-black text-slate-900">
                    Approved 14-Section Teacher Dashboard — {getBoardShortLabel(selectedBoard)} • {selectedClass} ({selectedMedium} Medium)
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold self-start sm:self-auto">
                  1–7 Common Academic + 8–14 Teacher Command
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {[
                  {
                    num: '1',
                    icon: '📘',
                    title: 'My Subjects (Digital Classroom Chapters & Teacher Guides)',
                    desc: `Open all ${availableSubjects.length} subjects for ${selectedBoard} ${selectedClass} (${selectedMedium}), Math Formula Library & Interactive Science Labs`,
                    badge: `${availableSubjects.length} Subjects`,
                    pastel: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
                    onClick: () => setActiveTeacherSection('my-subjects'),
                  },
                  {
                    num: '2',
                    icon: '✍️',
                    title: 'Grammar & Writing Library (English • मराठी • हिन्दी)',
                    desc: '17 grammar topics & 14 writing formats with teacher rubrics, model compositions & narration',
                    badge: 'Grammar + Writing',
                    pastel: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
                    onClick: () => setActiveTeacherSection('grammar-writing'),
                  },
                  {
                    num: '3',
                    icon: '🏅',
                    title: 'Special Learning Programmes',
                    desc: 'Scholarship (Std 4 & 7), Soroban Abacus, Vedic Mathematics, Audio Phonics & Logical Reasoning',
                    badge: '5 Programmes',
                    pastel: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
                    onClick: () => setActiveTeacherSection('special-programmes'),
                  },
                  {
                    num: '4',
                    icon: '🌍',
                    title: 'Knowledge & Skill Development',
                    desc: 'Current Affairs, Trilingual Dictionary (EN/MR/HI), Thought of the Day (1,085+ Suvichar) & Life Skills Track',
                    badge: '4 Skill Hubs',
                    pastel: 'bg-purple-50/90 border-purple-200 hover:border-purple-500',
                    onClick: () => setActiveTeacherSection('knowledge-skills'),
                  },
                  {
                    num: '5',
                    icon: '📝',
                    title: 'Homework & Assessment',
                    desc: `Dispatch & grade homework (${classAssignmentsList.length}), auto-graded chapter worksheets & 4-level subject quizzes`,
                    badge: `${metrics.pendingGradingCount} To Grade`,
                    pastel: 'bg-rose-50/90 border-rose-200 hover:border-rose-500',
                    onClick: () => setActiveTeacherSection('homework-assessment'),
                  },
                  {
                    num: '6',
                    icon: '📸',
                    title: 'AI Learning & Teacher Productivity Studio',
                    desc: 'SnapSolve AI question paper & answer-key scanner + 40 AI Teacher Paper/Worksheet/Rubric generators',
                    badge: 'SnapSolve + 40 AI Tools',
                    pastel: 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
                    onClick: () => setActiveTeacherSection('ai-studio'),
                  },
                  {
                    num: '7',
                    icon: '🖨️',
                    title: 'Professional Studio (Document, PDF, Print & QR)',
                    desc: '19 browser PDF utilities, Printable A4 Learning Centre (Tables 1–200, Diagrams) & QR Certificates',
                    badge: 'PDF • Print • QR',
                    pastel: 'bg-teal-50/90 border-teal-200 hover:border-teal-500',
                    onClick: () => setActiveTeacherSection('professional-studio'),
                  },
                  {
                    num: '8',
                    icon: '🧰',
                    title: 'Teaching Resource Centre & Digital Blackboard',
                    desc: 'Live digital chalk/whiteboard drawing canvas, daily period timetable, teacher diary & classroom aids',
                    badge: 'Live Blackboard',
                    pastel: 'bg-sky-50/90 border-sky-200 hover:border-sky-500',
                    onClick: () => setActiveTeacherTab('teaching-studio'),
                  },
                  {
                    num: '9',
                    icon: '📅',
                    title: 'Lesson Planner (Annual, Monthly & Daily)',
                    desc: 'Official 3-Tab Lesson Planner mapped to Maharashtra, CBSE & ICSE chapters with PDF export',
                    badge: 'Annual • Monthly • Daily',
                    pastel: 'bg-amber-50/90 border-amber-200 hover:border-amber-500',
                    onClick: () => onNavigateTab('lesson-planner'),
                  },
                  {
                    num: '10',
                    icon: '🎓',
                    title: 'TET & CTET Preparation',
                    desc: '200 full-length MAHA TET & CTET Paper 1 and Paper 2 mock exams, Child Development & Pedagogy notes',
                    badge: '200 Full Mocks',
                    pastel: 'bg-purple-50/90 border-purple-200 hover:border-purple-500',
                    onClick: () => onNavigateTab('tet-ctet'),
                  },
                  {
                    num: '11',
                    icon: '📚',
                    title: 'Teacher Professional Development & 130 Teacher Tools',
                    desc: 'All 130 Teacher Tools across 8 educator toolkits + NEP 2020 / NCF-SE pedagogy guides & rubrics',
                    badge: '130 Tools + Guides',
                    pastel: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-500',
                    onClick: () => setActiveTeacherTab('tools'),
                  },
                  {
                    num: '12',
                    icon: '👥',
                    title: 'My Classes & Attendance',
                    desc: `Manage ${selectedBoard} ${selectedClass} (${selectedDivision}) student roster (${filteredStudents.length} students) & mark daily attendance`,
                    badge: `${filteredStudents.length} Students`,
                    pastel: 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-500',
                    onClick: () => setActiveTeacherTab('roster'),
                  },
                  {
                    num: '13',
                    icon: '📊',
                    title: 'Student Evaluation & Reports',
                    desc: 'Inspect student subject mastery, learning streaks, quiz scores & print A4 class performance reports',
                    badge: `${metrics.avgPoints} Avg XP`,
                    pastel: 'bg-rose-50/90 border-rose-200 hover:border-rose-500',
                    onClick: () => setActiveTeacherTab('analytics'),
                  },
                  {
                    num: '14',
                    icon: '💬',
                    title: 'Parent Communication & Class Notices',
                    desc: 'Print A4 Parent-Teacher Meeting (PTM) summary sheets and dispatch homework/parent circulars',
                    badge: 'PTM & Notices',
                    pastel: 'bg-teal-50/90 border-teal-200 hover:border-teal-500',
                    onClick: () => setActiveTeacherSection('parent-communication'),
                  },
                ].map((sec) => (
                  <button
                    key={sec.num}
                    type="button"
                    onClick={sec.onClick}
                    className={`group p-4 rounded-2xl border-2 ${sec.pastel} text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex items-center justify-between gap-3.5 cursor-pointer`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <DashboardCardIcon id={sec.title} title={sec.title} size="sm" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-black uppercase tracking-wider text-indigo-800">
                            Section {sec.num}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-black text-slate-700">
                            {sec.badge}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-indigo-800 leading-snug mt-0.5">
                          {sec.title}
                        </h3>
                        <p className="text-xs text-slate-600 font-medium mt-0.5 line-clamp-2 leading-relaxed">
                          {sec.desc}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-colors">
                      <span className="hidden sm:inline">Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: DAILY TEACHING STUDIO (BLACKBOARD, TIMETABLE, DIARY, ANNOUNCEMENTS) */}
      {activeTeacherTab === 'teaching-studio' && (
        <React.Suspense fallback={<SectionLoadingFallback label="Loading Daily Teaching Studio & Blackboard..." />}>
          <TeacherTeachingStudioPanel
            teacherId={currentStudent?.id || 'teacher_default'}
            teacherName={currentStudent?.name || 'Teacher'}
            board={selectedBoard}
            classLevel={selectedClass}
            division={selectedDivision}
            availableSubjects={availableSubjects}
            onNavigateTab={onNavigateTab}
          />
        </React.Suspense>
      )}

      {/* TAB: 130 TEACHER TOOLS & TEACHING GUIDES (Lazy Loaded) */}
      {activeTeacherTab === 'tools' && (
        <React.Suspense fallback={<SectionLoadingFallback label="Loading 130 Teacher Tools & Guides..." />}>
          <TeacherToolsWorkbench
            board={selectedBoard}
            classLevel={selectedClass}
            onOpenLessonPlanner={() => onNavigateTab('lesson-planner')}
          />
        </React.Suspense>
      )}

      {/* TAB 2: STUDENT ROSTER & MONITORING */}
      {activeTeacherTab === 'roster' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search students by name, mobile, email..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500">
                Showing {filteredStudents.length} student(s) in {selectedBoard} · {selectedClass}
              </span>
              <button
                type="button"
                onClick={handlePrintRoster}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / PDF Roster</span>
              </button>
            </div>
          </div>

          {attendanceFeedback && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between gap-2">
              <span>{attendanceFeedback}</span>
              <button type="button" onClick={() => setAttendanceFeedback(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {filteredStudents.length === 0 ? (
            <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-black text-slate-900">No Students Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No students match {selectedBoard} · {selectedClass} with the active search filter.
                Switch board/class above to view other class rosters.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-extrabold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Board &amp; Class</th>
                      <th className="py-3 px-4">Daily Streak</th>
                      <th className="py-3 px-4">Points (XP)</th>
                      <th className="py-3 px-4">Worksheets Solved</th>
                      <th className="py-3 px-4">Attendance (Mark Today)</th>
                      <th className="py-3 px-4">Assignments</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((student) => {
                      const completedWsCount = student.completedWorksheetIds?.length || 0;
                      const studentAsnCount = student.assignments?.length || 0;
                      const hasStreak = (student.streakDays || 0) > 0;
                      const attList = student.attendanceRecords || [];
                      const attPresent = attList.filter((r) => r.status === 'PRESENT').length;
                      const todayIso = new Date().toISOString().slice(0, 10);

                      return (
                        <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <span className="text-2xl shrink-0">{student.avatar || '🌟'}</span>
                              <div>
                                <div className="font-black text-slate-900">{student.name}</div>
                                <div className="text-[10px] text-slate-500">{student.mobile || student.email}</div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-700">
                              {student.board || selectedBoard} · {student.classLevel || selectedClass}
                            </span>
                          </td>

                          <td className="py-3 px-4">
                            {hasStreak ? (
                              <span className="inline-flex items-center gap-1 font-black text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                                🔥 {student.streakDays} Days
                              </span>
                            ) : (
                              <span className="text-slate-400 font-medium">Inactive</span>
                            )}
                          </td>

                          <td className="py-3 px-4 font-black text-slate-900 tabular-nums">
                            {student.points || 0} XP
                          </td>

                          <td className="py-3 px-4">
                            <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                              {completedWsCount} Solved
                            </span>
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] font-bold text-slate-700 mr-1">
                                {attPresent}/{attList.length}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  updateStudentAttendance(student.id, {
                                    id: `att_${Date.now().toString(36)}`,
                                    studentId: student.id,
                                    date: todayIso,
                                    status: 'PRESENT',
                                  });
                                  setAttendanceFeedback(`Marked ${student.name} PRESENT for ${todayIso}.`);
                                }}
                                className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] cursor-pointer"
                              >
                                P
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  updateStudentAttendance(student.id, {
                                    id: `att_${Date.now().toString(36)}`,
                                    studentId: student.id,
                                    date: todayIso,
                                    status: 'ABSENT',
                                  });
                                  setAttendanceFeedback(`Marked ${student.name} ABSENT for ${todayIso}.`);
                                }}
                                className="px-2 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[10px] cursor-pointer"
                              >
                                A
                              </button>
                            </div>
                          </td>

                          <td className="py-3 px-4 font-medium text-slate-600">
                            {studentAsnCount > 0 ? (
                              <span className="font-bold text-slate-800">{studentAsnCount} Assigned</span>
                            ) : (
                              <span className="text-slate-400">None</span>
                            )}
                          </td>

                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => setInspectingStudent(student)}
                              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-[11px] cursor-pointer transition-colors"
                            >
                              Inspect Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: HOMEWORK & ASSIGNMENTS MANAGER */}
      {activeTeacherTab === 'assignments' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div>
              <h2 className="text-sm font-display font-black text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-600" />
                <span>Classroom Homework &amp; Exercises</span>
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                Create curriculum tasks for your students, set due dates, and grade their submissions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={handlePrintRoster}
                className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / PDF Report</span>
              </button>
              <button
                type="button"
                onClick={() => setShowNewAssignmentModal(true)}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-black text-xs cursor-pointer shadow-xs transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Assignment</span>
              </button>
            </div>
          </div>

          {classAssignmentsList.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 bg-white p-3 rounded-2xl border border-slate-200">
              <Filter className="w-3.5 h-3.5 text-slate-500 mr-1" />
              {[
                { id: 'all' as const, label: `All (${classAssignmentsList.length})` },
                { id: 'submitted' as const, label: `Submitted / Needs Grading (${metrics.pendingGradingCount})` },
                { id: 'pending' as const, label: 'Pending Student Work' },
                { id: 'graded' as const, label: 'Graded' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAssignmentStatusFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                    assignmentStatusFilter === f.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}

          {filteredAssignmentsList.length === 0 ? (
            <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-black text-slate-900">
                {classAssignmentsList.length === 0 ? 'No Assignments Created Yet' : 'No Matching Assignments'}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {classAssignmentsList.length === 0
                  ? `Dispatch homework or revision tasks to all students in ${selectedBoard} · ${selectedClass}.`
                  : 'Try switching the status filter above to see other assignments.'}
              </p>
              {classAssignmentsList.length === 0 && (
                <button
                  type="button"
                  onClick={() => setShowNewAssignmentModal(true)}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs cursor-pointer"
                >
                  Create First Assignment
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredAssignmentsList.map(({ student, assignment }) => {
                const isSubmitted = assignment.status === 'submitted' || assignment.status === 'SUBMITTED';
                const isGraded = assignment.status === 'graded' || assignment.status === 'EVALUATED';

                return (
                  <div
                    key={`${student.id}_${assignment.id}`}
                    className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-teal-100 text-teal-900 mr-2">
                            {assignment.subject}
                          </span>
                          <span className="text-xs font-bold text-slate-500">
                            Student: {student.name}
                          </span>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            isGraded
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : isSubmitted
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {assignment.status}
                        </span>
                      </div>

                      <h3 className="text-sm font-black text-slate-900">{assignment.title}</h3>
                      {assignment.chapterTitle && (
                        <div className="text-[11px] font-bold text-indigo-700">
                          Chapter: {assignment.chapterTitle}
                        </div>
                      )}
                      <p className="text-xs text-slate-600 leading-relaxed">{assignment.description}</p>
                      {assignment.attachmentName && (
                        <div className="text-[11px] font-bold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-lg">
                          Attachment: {assignment.attachmentName}
                        </div>
                      )}
                      {(assignment.studentSubmissionNote || assignment.studentSubmissionFileName || assignment.teacherRemarks) && (
                        <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-950">
                          {assignment.studentSubmissionFileName && (
                            <div className="font-bold">Student File: {assignment.studentSubmissionFileName}</div>
                          )}
                          <div>{assignment.studentSubmissionNote || assignment.teacherRemarks}</div>
                        </div>
                      )}

                      <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Due: {assignment.dueDate}</span>
                        </span>
                        <span>Max Score: {assignment.maxScore}</span>
                      </div>

                      {assignment.teacherFeedback && (
                        <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 font-medium">
                          <strong>Feedback:</strong> {assignment.teacherFeedback} (Score: {assignment.score}/{assignment.maxScore})
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      {student.id === 'class_broadcast' ? (
                        <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
                          Dispatched to Class Feed
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEvalError(null);
                            setEvaluatingAssignment({ student, assignment });
                            setEvalScore(assignment.score || assignment.maxScore);
                            setEvalFeedback(assignment.teacherFeedback || 'Well done! Keep it up.');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs cursor-pointer transition-colors"
                        >
                          {isGraded ? 'Update Grade' : 'Grade / Evaluate'}
                        </button>
                      )}

                      <span className="text-[10px] text-slate-400">
                        {isSubmitted
                          ? 'Student submitted solution'
                          : isGraded
                          ? 'Graded'
                          : student.id === 'class_broadcast'
                          ? 'Awaiting first student submission'
                          : 'Awaiting student submission'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PERFORMANCE SUMMARY & ANALYTICS */}
      {activeTeacherTab === 'analytics' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-display font-black text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Classroom Performance &amp; Mastery Overview</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#0f2447] text-white border border-slate-700 space-y-1 shadow-sm">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Class Average XP</span>
                <div className="text-2xl font-black text-white tabular-nums">{metrics.avgPoints} Points</div>
                <p className="text-xs text-sky-200 font-medium">Based on regular quizzes and worksheets</p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-700 space-y-1 shadow-sm">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Learning Consistency Rate</span>
                <div className="text-2xl font-black text-teal-300 tabular-nums">
                  {metrics.totalStudents > 0
                    ? Math.round((metrics.activeStudents / metrics.totalStudents) * 100)
                    : 0}
                  %
                </div>
                <p className="text-xs text-slate-300 font-medium">Students with 1+ day streak</p>
              </div>

              <div className="p-5 rounded-2xl bg-[#0f2447] text-white border border-slate-700 space-y-1 shadow-sm">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Total Worksheets Solved</span>
                <div className="text-2xl font-black text-amber-300 tabular-nums">{metrics.totalWorksheetsDone}</div>
                <p className="text-xs text-sky-200 font-medium">Submitted across all subjects</p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-black text-slate-900">Official Board Curriculum Compliance</h3>
                <p className="text-[11px] text-slate-500">
                  All learning exercises mapped to Maharashtra State Board, CBSE &amp; ICSE syllabi.
                </p>
              </div>

              <button
                type="button"
                onClick={handlePrintRoster}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Summary</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CREATE NEW ASSIGNMENT */}
      {showNewAssignmentModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-display font-black text-slate-900">
                Dispatch Homework / Exercise
              </h2>
              <button
                type="button"
                onClick={() => setShowNewAssignmentModal(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleDispatchAssignment} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Assignment Title *</label>
                <input
                  type="text"
                  required
                  value={asnTitle}
                  onChange={(e) => setAsnTitle(e.target.value)}
                  placeholder="e.g. Chapter 1 Practice Exercise &amp; Worksheet"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Subject *</label>
                  <select
                    value={asnSubject}
                    onChange={(e) => setAsnSubject(e.target.value as SubjectName)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium cursor-pointer"
                  >
                    {availableSubjects.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Due Date *</label>
                  <input
                    type="date"
                    required
                    value={asnDueDate}
                    onChange={(e) => setAsnDueDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium cursor-pointer"
                  >
                  </input>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Verified Chapter (Optional)</label>
                  <select
                    value={asnChapterTitle}
                    onChange={(e) => setAsnChapterTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium cursor-pointer"
                  >
                    <option value="">
                      {asnVerifiedChapters.length > 0
                        ? 'Select Verified Chapter...'
                        : '[PENDING VERIFICATION] General Subject Task'}
                    </option>
                    {asnVerifiedChapters.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Max Score (Marks)</label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={asnMaxScore}
                    onChange={(e) => setAsnMaxScore(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Attachment Title (Optional)</label>
                  <input
                    type="text"
                    value={asnAttachmentName}
                    onChange={(e) => setAsnAttachmentName(e.target.value)}
                    placeholder="e.g. Chapter_Practice_Sheet.pdf"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Reference Link (Optional)</label>
                  <input
                    type="url"
                    value={asnAttachmentUrl}
                    onChange={(e) => setAsnAttachmentUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Instructions / Description</label>
                <textarea
                  rows={3}
                  value={asnDescription}
                  onChange={(e) => setAsnDescription(e.target.value)}
                  placeholder="Instructions for students (e.g. Complete chapter quiz and write 3 key takeaways)"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {asnError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                  {asnError}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAsnError(null);
                    setShowNewAssignmentModal(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isDispatchingAsn}
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-black cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isDispatchingAsn ? 'Dispatching...' : 'Dispatch to Class'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: GRADE / EVALUATE ASSIGNMENT */}
      {evaluatingAssignment && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-display font-black text-slate-900">
                Grade Student Assignment
              </h2>
              <button
                type="button"
                onClick={() => setEvaluatingAssignment(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1 text-xs">
              <div className="font-bold text-slate-700">
                Student: <span className="text-slate-900">{evaluatingAssignment.student.name}</span>
              </div>
              <div className="font-bold text-slate-700">
                Task: <span className="text-slate-900">{evaluatingAssignment.assignment.title}</span>
              </div>
            </div>

            <form onSubmit={handleSaveEvaluation} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Marks Awarded (out of {evaluatingAssignment.assignment.maxScore}) *
                </label>
                <input
                  type="number"
                  min="0"
                  max={evaluatingAssignment.assignment.maxScore}
                  required
                  value={evalScore}
                  onChange={(e) => setEvalScore(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Teacher Feedback / Notes</label>
                <textarea
                  rows={3}
                  required
                  value={evalFeedback}
                  onChange={(e) => setEvalFeedback(e.target.value)}
                  placeholder="Add encouragement and specific feedback for the student"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              {evalError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                  {evalError}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEvalError(null);
                    setEvaluatingAssignment(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEval}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isSavingEval ? 'Saving...' : 'Save Evaluation'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: INSPECT INDIVIDUAL STUDENT */}
      {inspectingStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{inspectingStudent.avatar || '🌟'}</span>
                <div>
                  <h2 className="text-base font-display font-black text-slate-900">
                    {inspectingStudent.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {inspectingStudent.board} · {inspectingStudent.classLevel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectingStudent(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-slate-500 font-bold">Contact</span>
                <div className="font-extrabold text-slate-900">{inspectingStudent.mobile || inspectingStudent.email}</div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-0.5">
                <span className="text-slate-500 font-bold">Streak &amp; Points</span>
                <div className="font-extrabold text-slate-900">
                  🔥 {inspectingStudent.streakDays || 0} Days · {inspectingStudent.points || 0} XP
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <h3 className="font-black text-slate-900">Worksheets Completed ({inspectingStudent.completedWorksheetIds?.length || 0})</h3>
              {inspectingStudent.completedWorksheetIds && inspectingStudent.completedWorksheetIds.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
                  {inspectingStudent.completedWorksheetIds.map((wsId) => (
                    <span
                      key={wsId}
                      className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-[10px] font-bold"
                    >
                      ✓ {wsId}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 italic">No worksheets recorded yet.</p>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectingStudent(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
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
};
