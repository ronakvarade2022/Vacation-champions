import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import type {
  AssignmentItem,
  ClassLevel,
  EducationBoard,
  SubjectName,
} from '../types';

export const HOMEWORK_ASSIGNMENTS_COLLECTION = 'homework_assignments';
export const HOMEWORK_SUBMISSIONS_COLLECTION = 'homework_submissions';

export interface FirestoreHomeworkAssignment {
  id: string;
  teacherId: string;
  teacherUid: string;
  teacherName: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  division?: string;
  subject: SubjectName;
  chapterTitle?: string;
  title: string;
  description?: string;
  attachmentName?: string;
  attachmentUrl?: string;
  dueDate: string;
  maxScore: number;
  status: 'ACTIVE' | 'CLOSED';
  createdAt: string;
  updatedAt: string;
}

export interface FirestoreHomeworkSubmission {
  id: string;
  assignmentId: string;
  teacherUid: string;
  studentId: string;
  studentUid: string;
  studentName: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  status: 'submitted' | 'graded';
  studentSubmissionNote: string;
  studentSubmissionFileName?: string;
  submittedAt: string;
  score?: number;
  maxScore: number;
  teacherFeedback?: string;
  gradedAt?: string;
  gradedByUid?: string;
  updatedAt: string;
}

function sanitizeIdPart(raw: string): string {
  const cleaned = String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleaned.slice(0, 60) || 'id';
}

export function buildHomeworkSubmissionDocId(
  assignmentId: string,
  studentUid: string
): string {
  return `${sanitizeIdPart(assignmentId)}__${sanitizeIdPart(studentUid)}`;
}

export async function createTeacherHomeworkAssignment(params: {
  teacherId: string;
  teacherName: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  division?: string;
  subject: SubjectName;
  chapterTitle?: string;
  title: string;
  description?: string;
  attachmentName?: string;
  attachmentUrl?: string;
  dueDate: string;
  maxScore: number;
}): Promise<FirestoreHomeworkAssignment> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with your verified Teacher account to dispatch homework.');
  }

  const now = new Date().toISOString();
  const id = `hw_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const safeTeacherId = sanitizeIdPart(params.teacherId || user.uid);
  const payload: FirestoreHomeworkAssignment = {
    id,
    teacherId: safeTeacherId,
    teacherUid: user.uid,
    teacherName: (params.teacherName.trim() || 'Class Teacher').slice(0, 100),
    board: params.board,
    classLevel: params.classLevel,
    ...(params.division && params.division !== 'All Divisions'
      ? { division: params.division.slice(0, 30) }
      : {}),
    subject: params.subject,
    ...(params.chapterTitle?.trim() ? { chapterTitle: params.chapterTitle.trim().slice(0, 180) } : {}),
    title: params.title.trim().slice(0, 180),
    description: ((params.description || '').trim() || `Class assignment for ${params.classLevel} · ${params.subject}`).slice(0, 2000),
    ...(params.attachmentName?.trim() ? { attachmentName: params.attachmentName.trim().slice(0, 200) } : {}),
    ...(params.attachmentUrl?.trim() ? { attachmentUrl: params.attachmentUrl.trim().slice(0, 500) } : {}),
    dueDate: params.dueDate,
    maxScore: Math.max(1, Math.min(1000, Number(params.maxScore) || 20)),
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
  };

  try {
    await setDoc(doc(db, HOMEWORK_ASSIGNMENTS_COLLECTION, id), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.CREATE,
      `${HOMEWORK_ASSIGNMENTS_COLLECTION}/${id}`
    );
    throw err;
  }
}

export async function fetchHomeworkAssignmentsForTeacher(
  _teacherUid?: string
): Promise<FirestoreHomeworkAssignment[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  try {
    const q = query(
      collection(db, HOMEWORK_ASSIGNMENTS_COLLECTION),
      where('teacherUid', '==', uid),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as FirestoreHomeworkAssignment)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, HOMEWORK_ASSIGNMENTS_COLLECTION);
    return [];
  }
}

export async function fetchHomeworkSubmissionsForTeacher(
  _teacherUid?: string
): Promise<FirestoreHomeworkSubmission[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  try {
    const q = query(
      collection(db, HOMEWORK_SUBMISSIONS_COLLECTION),
      where('teacherUid', '==', uid),
      limit(300)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as FirestoreHomeworkSubmission)
      .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, HOMEWORK_SUBMISSIONS_COLLECTION);
    return [];
  }
}

export async function gradeTeacherHomeworkSubmission(params: {
  submissionId: string;
  score: number;
  maxScore: number;
  teacherFeedback: string;
}): Promise<FirestoreHomeworkSubmission | null> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with your verified Teacher account to submit grades.');
  }

  const now = new Date().toISOString();
  const safeScore = Math.max(0, Math.min(params.maxScore || 100, Number(params.score) || 0));
  const cleanId = params.submissionId.trim();
  const path = `${HOMEWORK_SUBMISSIONS_COLLECTION}/${cleanId}`;

  try {
    await updateDoc(doc(db, HOMEWORK_SUBMISSIONS_COLLECTION, cleanId), {
      status: 'graded',
      score: safeScore,
      teacherFeedback: params.teacherFeedback.trim().slice(0, 1500),
      gradedAt: now,
      gradedByUid: user.uid,
      updatedAt: now,
    });
    return {
      id: cleanId,
      assignmentId: '',
      teacherUid: user.uid,
      studentId: '',
      studentUid: '',
      studentName: '',
      board: 'Maharashtra',
      classLevel: 'Class 5',
      subject: 'Mathematics',
      status: 'graded',
      studentSubmissionNote: '',
      submittedAt: now,
      maxScore: params.maxScore,
      score: safeScore,
      teacherFeedback: params.teacherFeedback.trim().slice(0, 1500),
      gradedAt: now,
      gradedByUid: user.uid,
      updatedAt: now,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
    throw err;
  }
}

export async function fetchStudentHomeworkFeed(params: {
  board: EducationBoard;
  classLevel: ClassLevel;
  studentId: string;
}): Promise<AssignmentItem[]> {
  const user = auth.currentUser;
  if (!user?.uid) return [];

  try {
    const fetchAssignmentsBounded = async () => {
      try {
        // Push board + classLevel filters directly to Firestore index for 25K+ student scalability
        return await getDocs(
          query(
            collection(db, HOMEWORK_ASSIGNMENTS_COLLECTION),
            where('status', '==', 'ACTIVE'),
            where('board', '==', params.board),
            where('classLevel', '==', params.classLevel),
            limit(100)
          )
        );
      } catch {
        // Graceful fallback if composite index is still building
        return await getDocs(
          query(
            collection(db, HOMEWORK_ASSIGNMENTS_COLLECTION),
            where('status', '==', 'ACTIVE'),
            limit(150)
          )
        );
      }
    };

    const [assignmentsSnap, submissionsSnap] = await Promise.all([
      fetchAssignmentsBounded(),
      getDocs(
        query(
          collection(db, HOMEWORK_SUBMISSIONS_COLLECTION),
          where('studentUid', '==', user.uid),
          limit(150)
        )
      ),
    ]);

    const submissionByAssignmentId = new Map<string, FirestoreHomeworkSubmission>();
    submissionsSnap.docs.forEach((d) => {
      const sub = d.data() as FirestoreHomeworkSubmission;
      submissionByAssignmentId.set(sub.assignmentId, sub);
    });

    const items: Array<AssignmentItem & { teacherUid?: string; submissionDocId?: string }> = [];
    assignmentsSnap.docs.forEach((d) => {
      const asg = d.data() as FirestoreHomeworkAssignment;
      if (asg.board !== params.board || asg.classLevel !== params.classLevel) {
        return;
      }
      const sub = submissionByAssignmentId.get(asg.id);
      items.push({
        id: asg.id,
        studentId: params.studentId,
        title: asg.title,
        subject: asg.subject,
        dueDate: asg.dueDate,
        status: sub ? sub.status : 'PENDING',
        maxScore: asg.maxScore,
        score: sub?.score,
        obtainedScore: sub?.score,
        teacherFeedback: sub?.teacherFeedback,
        description: asg.description,
        submittedAt: sub?.submittedAt,
        board: asg.board,
        classLevel: asg.classLevel,
        division: asg.division,
        chapterTitle: asg.chapterTitle,
        attachmentName: asg.attachmentName,
        attachmentUrl: asg.attachmentUrl,
        studentSubmissionFileName: sub?.studentSubmissionFileName,
        studentSubmissionNote: sub?.studentSubmissionNote,
        teacherUid: asg.teacherUid,
        teacherName: asg.teacherName,
        submissionDocId: sub?.id,
      });
    });

    return items.sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, HOMEWORK_ASSIGNMENTS_COLLECTION);
    return [];
  }
}

export async function submitStudentHomeworkToFirestore(params: {
  assignmentId: string;
  teacherUid: string;
  studentId: string;
  studentName: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  maxScore: number;
  studentSubmissionNote: string;
  studentSubmissionFileName?: string;
}): Promise<FirestoreHomeworkSubmission> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in to your Student account to submit homework.');
  }

  const now = new Date().toISOString();
  const docId = buildHomeworkSubmissionDocId(params.assignmentId, user.uid);
  const path = `${HOMEWORK_SUBMISSIONS_COLLECTION}/${docId}`;
  const safeStudentId = sanitizeIdPart(params.studentId || user.uid);

  const payload: FirestoreHomeworkSubmission = {
    id: docId,
    assignmentId: sanitizeIdPart(params.assignmentId),
    teacherUid: params.teacherUid,
    studentId: safeStudentId,
    studentUid: user.uid,
    studentName: (params.studentName.trim() || 'Student').slice(0, 100),
    board: params.board,
    classLevel: params.classLevel,
    subject: params.subject,
    status: 'submitted',
    studentSubmissionNote: params.studentSubmissionNote.trim().slice(0, 3000),
    ...(params.studentSubmissionFileName?.trim()
      ? { studentSubmissionFileName: params.studentSubmissionFileName.trim().slice(0, 200) }
      : {}),
    submittedAt: now,
    maxScore: Math.max(1, Math.min(1000, Number(params.maxScore) || 20)),
    updatedAt: now,
  };

  const subRef = doc(db, HOMEWORK_SUBMISSIONS_COLLECTION, docId);
  try {
    // O(1) direct document lookup instead of scanning all student submissions
    const existingSnap = await getDoc(subRef);
    if (existingSnap.exists()) {
      const existing = existingSnap.data() as FirestoreHomeworkSubmission;
      if (existing.status === 'graded') {
        throw new Error('This assignment has already been graded by your teacher.');
      }
      await updateDoc(subRef, {
        studentSubmissionNote: payload.studentSubmissionNote,
        ...(payload.studentSubmissionFileName
          ? { studentSubmissionFileName: payload.studentSubmissionFileName }
          : {}),
        submittedAt: now,
        updatedAt: now,
      });
      return {
        ...existing,
        studentSubmissionNote: payload.studentSubmissionNote,
        studentSubmissionFileName: payload.studentSubmissionFileName ?? existing.studentSubmissionFileName,
        submittedAt: now,
        updatedAt: now,
      };
    }

    await setDoc(subRef, payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
    throw err;
  }
}
