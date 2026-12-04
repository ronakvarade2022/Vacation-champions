import React, { useState, useMemo } from 'react';
import {
  Eye,
  BookOpen,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { EducationBoard, ClassLevel, SubjectName } from '../../types';
import { ALL_BOARDS, getBoardShortLabel } from '../../utils/subscriptionAccess';
import { ALL_10_CLASSES, getSubjectsForClass } from '../../data/classCurriculumConfig';
import { getStudyMaterialChaptersIndex, getStudyMaterialForChapter } from '../../data/notes/studyMaterialsData';
import { StudyMaterialsView } from '../StudyMaterialsView';
import { TeacherTeachingStudioPanel } from '../teacher/TeacherTeachingStudioPanel';

export const AdminContentPreviewSection: React.FC = () => {
  const [previewBoard, setPreviewBoard] = useState<EducationBoard>('Maharashtra');
  const [previewClass, setPreviewClass] = useState<ClassLevel>('Class 1');
  const subjects = useMemo(() => getSubjectsForClass(previewClass, previewBoard), [previewClass, previewBoard]);
  const [previewSubject, setPreviewSubject] = useState<SubjectName>(subjects[0] || 'English');
  const [portalMode, setPortalMode] = useState<'student' | 'teacher'>('student');

  const chaptersIndex = useMemo(
    () => getStudyMaterialChaptersIndex(previewBoard, previewClass, previewSubject),
    [previewBoard, previewClass, previewSubject]
  );
  const [selectedChapterNum, setSelectedChapterNum] = useState<number>(1);

  const activeChapterMaterial = useMemo(
    () => getStudyMaterialForChapter(previewBoard, previewClass, previewSubject, selectedChapterNum),
    [previewBoard, previewClass, previewSubject, selectedChapterNum]
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Admin Preview Mode Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-purple-500/30">
        <div className="absolute right-0 bottom-0 translate-x-6 translate-y-6 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 font-bold text-xs uppercase tracking-wider mb-3">
              <Eye className="w-3.5 h-3.5" /> ADMIN PREVIEW MODE (Read-Only)
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-black">
              Universal Content Preview &amp; Testing Studio
            </h1>
            <p className="text-sm text-purple-100/80 mt-1 max-w-2xl">
              Inspect and test any Board, Class, Standard 1–10, Subject, and Chapter in either Student Portal or Teacher Portal view without modifying user accounts, subscriptions, or activation status.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPortalMode('student')}
              className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 cursor-pointer transition-all ${
                portalMode === 'student'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <BookOpen className="w-4 h-4" /> Student Portal View
            </button>
            <button
              type="button"
              onClick={() => setPortalMode('teacher')}
              className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 cursor-pointer transition-all ${
                portalMode === 'teacher'
                  ? 'bg-teal-400 text-slate-950 shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <GraduationCap className="w-4 h-4" /> Teacher Portal View
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Board, Class, Subject, Chapter Selectors */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Education Board</label>
          <select
            value={previewBoard}
            onChange={(e) => setPreviewBoard(e.target.value as EducationBoard)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white"
          >
            {ALL_BOARDS.map((b) => (
              <option key={b} value={b}>
                {getBoardShortLabel(b)} ({b})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Class / Standard</label>
          <select
            value={previewClass}
            onChange={(e) => setPreviewClass(e.target.value as ClassLevel)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white"
          >
            {ALL_10_CLASSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Subject Name</label>
          <select
            value={previewSubject}
            onChange={(e) => {
              setPreviewSubject(e.target.value as SubjectName);
              setSelectedChapterNum(1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white"
          >
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Chapter ({chaptersIndex.length} available)</label>
          <select
            value={selectedChapterNum}
            onChange={(e) => setSelectedChapterNum(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white truncate"
          >
            {chaptersIndex.map((ch) => (
              <option key={ch.chapterNumber} value={ch.chapterNumber}>
                Ch {ch.chapterNumber}: {ch.chapterTitle}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Live Rendered Portal Preview Container */}
      <div className="bg-white rounded-3xl border-2 border-purple-300 shadow-xl overflow-hidden p-2 sm:p-4">
        <div className="bg-purple-900 text-white px-4 py-2.5 rounded-2xl flex items-center justify-between text-xs font-bold mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>
              Live Preview: {previewBoard} • {previewClass} • {previewSubject} • Chapter {selectedChapterNum} ({portalMode === 'student' ? 'Student Portal Mode' : 'Teacher Portal Mode'})
            </span>
          </div>
          <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black">
            ADMIN BYPASS ACTIVE
          </span>
        </div>

        {portalMode === 'student' ? (
          <StudyMaterialsView
            initialBoard={previewBoard}
            initialClass={previewClass}
            initialSubject={previewSubject}
            initialChapterNumber={selectedChapterNum}
            initialSectionTab="chapter_explanation"
            onNavigateTab={() => {}}
          />
        ) : (
          <TeacherTeachingStudioPanel
            teacherId="admin_preview_teacher"
            teacherName="Admin Preview Educator"
            board={previewBoard}
            classLevel={previewClass}
            division="Div A"
            availableSubjects={subjects}
            onNavigateTab={() => {}}
          />
        )}
      </div>
    </div>
  );
};
