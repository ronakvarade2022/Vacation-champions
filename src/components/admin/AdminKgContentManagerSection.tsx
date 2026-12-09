import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  Lock,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  BookOpen,
  Music,
  Play,
  Square,
  Palette,
  Puzzle,
  HelpCircle,
  Award,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { KgClassLevel } from '../../types';
import { getKgClassDisplayLabel } from '../../utils/subscriptionAccess';
import {
  KG_PICTURE_CATEGORIES,
  getPictureAssetById,
  type KgPictureAsset,
  type KgPictureCategory,
} from '../../data/kg/kgPictureLibrary';
import type {
  KgFlashcardCategory,
  KgFlashcardItem,
  KgSubjectId,
} from '../../data/kg/kgFlashcardsData';
import type { KgLessonItem, KgVisualLessonCard } from '../../data/kg/kgLessonsAndGamesData';
import {
  KG_SUPPORTED_LANGUAGES,
  type KgLanguageCode,
  type KgPictureStoryItem,
  type KgRhymeItem,
} from '../../data/kg/kgPhase3RhymesAndStoriesData';
import {
  KG_DRAWING_CATEGORIES,
  type KgDrawingActivityMode,
  type KgDrawingCategoryId,
  type KgDrawingTemplateItem,
} from '../../data/kg/kgPhase4DrawingData';
import {
  KG_PUZZLE_TYPE_META,
  type KgPuzzleActivityItem,
  type KgPuzzleActivityType,
  type KgPuzzleDifficulty,
} from '../../data/kg/kgPhase4PuzzlesData';
import {
  KG_13_CURRICULUM_SUBJECTS,
  type KgFinalAssessmentItem,
  type KgPhase5ChallengeFormat,
  type KgRevisionActivityItem,
} from '../../data/kg/kgPhase5RevisionAndAssessmentData';
import {
  compressKgImageFileToDataUrl,
  deleteKgLearningItem,
  deleteKgPictureAsset,
  getAllMergedKgDrawingTemplates,
  getAllMergedKgFinalAssessmentItems,
  getAllMergedKgFlashcards,
  getAllMergedKgLessons,
  getAllMergedKgPuzzleActivities,
  getAllMergedKgQuestions,
  getAllMergedKgRevisionActivities,
  getAllMergedKgRhymes,
  getAllMergedKgStories,
  getMergedKgPictureLibrary,
  readKgAudioFileToDataUrl,
  saveKgDrawingTemplate,
  saveKgFinalAssessmentItem,
  saveKgFlashcard,
  saveKgLesson,
  saveKgPictureAsset,
  saveKgPuzzleActivity,
  saveKgQuestion,
  saveKgRevisionActivity,
  saveKgRhyme,
  saveKgStory,
  subscribeKgCmsUpdates,
  syncKgCmsFromFirestore,
  toggleKgLearningItemPublishState,
  toggleKgPictureApprovalState,
  toggleKgPicturePublishState,
  type KgManagedQuestionItem,
} from '../../services/kgCmsFirestoreService';
import { kgAudioService, type KgAudioLang } from '../../services/kgAudioService';
import { KgPictureAssetView } from '../kg/KgPictureAssetView';

type AdminKgCmsTab =
  | 'flashcards'
  | 'lessons'
  | 'rhymes'
  | 'stories'
  | 'drawing_templates'
  | 'puzzles'
  | 'questions'
  | 'revision_activities'
  | 'final_assessment_items'
  | 'picture_library';

const KG_CLASSES: KgClassLevel[] = ['Nursery', 'LKG', 'UKG'];
const KG_ALL_SUBJECTS: Array<{ id: KgSubjectId; label: string; audioLang: KgAudioLang }> = [
  { id: 'english', label: 'English', audioLang: 'en-IN' },
  { id: 'english-phonics', label: 'English Phonics', audioLang: 'en-IN' },
  { id: 'mathematics', label: 'Mathematics', audioLang: 'en-IN' },
  { id: 'marathi', label: 'Marathi (मराठी)', audioLang: 'mr-IN' },
  { id: 'hindi', label: 'Hindi (हिंदी)', audioLang: 'hi-IN' },
  { id: 'environmental-studies', label: 'EVS (Environmental Studies)', audioLang: 'en-IN' },
  { id: 'general-knowledge', label: 'General Knowledge (GK)', audioLang: 'en-IN' },
  { id: 'rhymes', label: 'Rhymes', audioLang: 'en-IN' },
  { id: 'stories', label: 'Picture Stories', audioLang: 'en-IN' },
  { id: 'drawing-colouring', label: 'Drawing & Colouring', audioLang: 'en-IN' },
  { id: 'puzzles-games', label: 'Puzzles & Brain Games', audioLang: 'en-IN' },
  { id: 'computer-basics', label: 'Computer Basics', audioLang: 'en-IN' },
  { id: 'good-habits', label: 'Good Habits & Life Skills', audioLang: 'en-IN' },
  { id: 'revision-hub', label: 'Revision Activities', audioLang: 'en-IN' },
  { id: 'final-assessment', label: 'Final Assessment', audioLang: 'en-IN' },
];

function getSubjectAudioLang(subject: KgSubjectId): KgAudioLang {
  return KG_ALL_SUBJECTS.find((s) => s.id === subject)?.audioLang || 'en-IN';
}

const FLASHCARD_CATEGORIES: Array<{ id: KgFlashcardCategory; label: string }> = [
  { id: 'alphabet_az', label: 'A–Z Alphabet' },
  { id: 'capital_small', label: 'Capital & Small' },
  { id: 'alphabet_picture', label: 'Alphabet + Picture' },
  { id: 'vocabulary_picture', label: 'Vocabulary Picture' },
  { id: 'word_recognition', label: 'Word Recognition' },
  { id: 'letter_sound', label: 'Letter Sounds' },
  { id: 'sound_picture_match', label: 'Sound + Picture' },
  { id: 'beginning_sound', label: 'Beginning Sound' },
  { id: 'rhyming_words', label: 'Rhyming Words' },
  { id: 'cvc_words', label: 'CVC Words' },
  { id: 'numbers', label: 'Numbers' },
  { id: 'counting_picture', label: 'Counting Pictures' },
  { id: 'number_names', label: 'Number Names' },
  { id: 'shapes', label: 'Shapes' },
  { id: 'colours', label: 'Colours' },
  { id: 'addition_subtraction', label: 'Addition & Subtraction' },
  { id: 'marathi_swar', label: 'Marathi — स्वर (Vowels)' },
  { id: 'marathi_vyanjan', label: 'Marathi — व्यंजन (Consonants)' },
  { id: 'marathi_words', label: 'Marathi — शब्द (Words)' },
  { id: 'marathi_sentences', label: 'Marathi — वाक्ये (Sentences)' },
  { id: 'hindi_swar', label: 'Hindi — स्वर (Vowels)' },
  { id: 'hindi_vyanjan', label: 'Hindi — व्यंजन (Consonants)' },
  { id: 'hindi_words', label: 'Hindi — शब्द (Words)' },
  { id: 'hindi_sentences', label: 'Hindi — वाक्य (Sentences)' },
  { id: 'evs_body_senses', label: 'EVS — Body & Five Senses' },
  { id: 'evs_family_home', label: 'EVS — Family, Home & School' },
  { id: 'evs_fruits_vegetables', label: 'EVS — Fruits & Vegetables' },
  { id: 'evs_animals_birds', label: 'EVS — Animals, Birds & Homes' },
  { id: 'evs_nature_seasons', label: 'EVS — Nature, Water & Day/Night' },
  { id: 'evs_helpers_safety', label: 'EVS — Helpers & Road Safety' },
  { id: 'evs_habits_living', label: 'EVS — Good Habits & Living Things' },
  { id: 'gk_family_school', label: 'GK — Family & School' },
  { id: 'gk_colours_shapes_food', label: 'GK — Colours, Shapes, Food & Clothes' },
  { id: 'gk_animals_birds_insects', label: 'GK — Animals, Birds, Insects & Homes' },
  { id: 'gk_vehicles_helpers', label: 'GK — Vehicles & Community Helpers' },
  { id: 'gk_india_festivals', label: 'GK — India, Symbols, Places & Festivals' },
  { id: 'gk_nature_weather_time', label: 'GK — Nature, Weather, Seasons & Calendar' },
  { id: 'gk_safety_objects', label: 'GK — Body, Basic Safety & Everyday Objects' },
  { id: 'comp_parts', label: 'Computer — Parts (Monitor, CPU, Keyboard, Mouse)' },
  { id: 'comp_devices', label: 'Computer — Speakers, Printer, Headphones, Laptop, Tablet' },
  { id: 'comp_actions_uses', label: 'Computer — Keyboard Keys, Mouse Actions & Uses' },
  { id: 'comp_safety_habits', label: 'Computer — Safety & Good Digital Habits' },
  { id: 'habits_hygiene', label: 'Good Habits — Hygiene & Cleanliness' },
  { id: 'habits_food_tidiness', label: 'Good Habits — Food & Tidiness' },
  { id: 'habits_manners_respect', label: 'Good Habits — Manners, Emotions & Sharing' },
  { id: 'habits_safety_earth', label: 'Good Habits — Safety, Earth & Care' },
];

export const AdminKgContentManagerSection: React.FC = () => {
  const { currentUser, activeRole } = useApp();
  const isAuthorizedAdmin = Boolean(
    activeRole === 'admin' && currentUser && currentUser.role === 'admin'
  );

  const [activeTab, setActiveTab] = useState<AdminKgCmsTab>('flashcards');
  const [cmsRevision, setCmsRevision] = useState(0);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Filters
  const [filterClass, setFilterClass] = useState<'all' | KgClassLevel>('Nursery');
  const [filterSubject, setFilterSubject] = useState<'all' | KgSubjectId>('all');
  const [filterLanguage, setFilterLanguage] = useState<'all' | KgLanguageCode>('all');
  const [filterDrawingCat, setFilterDrawingCat] = useState<'all' | KgDrawingCategoryId>('all');
  const [filterPuzzleType, setFilterPuzzleType] = useState<'all' | KgPuzzleActivityType>('all');
  const [filterQuestionKind, setFilterQuestionKind] = useState<'all' | 'practice' | 'assessment'>('all');
  const [filterPictureCat, setFilterPictureCat] = useState<'all' | KgPictureCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Flashcard Editor State
  const [editingCard, setEditingCard] = useState<KgFlashcardItem | null>(null);
  const [previewCard, setPreviewCard] = useState<KgFlashcardItem | null>(null);

  // Lesson Editor State
  const [editingLesson, setEditingLesson] = useState<KgLessonItem | null>(null);
  const [previewLesson, setPreviewLesson] = useState<KgLessonItem | null>(null);

  // Rhyme & Story Editor State
  const [editingRhyme, setEditingRhyme] = useState<KgRhymeItem | null>(null);
  const [rhymeLinesText, setRhymeLinesText] = useState('');
  const [rhymePhoneticsText, setRhymePhoneticsText] = useState('');
  const [editingStory, setEditingStory] = useState<KgPictureStoryItem | null>(null);

  // Phase 4 Editors (Drawing Templates, Puzzles, Practice/Assessment Questions)
  const [editingDrawing, setEditingDrawing] = useState<KgDrawingTemplateItem | null>(null);
  const [guidedStepsText, setGuidedStepsText] = useState('');
  const [editingPuzzle, setEditingPuzzle] = useState<KgPuzzleActivityItem | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<KgManagedQuestionItem | null>(null);

  // Phase 5 Editors (Revision Activities & Final Assessments)
  const [editingRevision, setEditingRevision] = useState<KgRevisionActivityItem | null>(null);
  const [editingFinalItem, setEditingFinalItem] = useState<KgFinalAssessmentItem | null>(null);

  // Picture Editor State
  const [editingPicture, setEditingPicture] = useState<KgPictureAsset | null>(null);

  useEffect(() => {
    if (!isAuthorizedAdmin) return;
    void syncKgCmsFromFirestore({ includeUnpublished: true, force: true });
    const unsub = subscribeKgCmsUpdates(() => {
      setCmsRevision((r) => r + 1);
    });
    return () => unsub();
  }, [isAuthorizedAdmin]);

  const pictureLibrary = useMemo(() => {
    void cmsRevision;
    return getMergedKgPictureLibrary({ includeUnpublished: true, includeUnapproved: true });
  }, [cmsRevision]);

  const allFlashcards = useMemo(() => {
    void cmsRevision;
    return getAllMergedKgFlashcards(true);
  }, [cmsRevision]);

  const allLessons = useMemo(() => {
    void cmsRevision;
    return getAllMergedKgLessons(true);
  }, [cmsRevision]);

  const allRhymes = useMemo(() => {
    void cmsRevision;
    return getAllMergedKgRhymes(true);
  }, [cmsRevision]);

  const allStories = useMemo(() => {
    void cmsRevision;
    return getAllMergedKgStories(true);
  }, [cmsRevision]);

  const allDrawings = useMemo(() => {
    void cmsRevision;
    return getAllMergedKgDrawingTemplates(true);
  }, [cmsRevision]);

  const allPuzzles = useMemo(() => {
    void cmsRevision;
    return getAllMergedKgPuzzleActivities(true);
  }, [cmsRevision]);

  const allQuestions = useMemo(() => {
    void cmsRevision;
    return getAllMergedKgQuestions(undefined, true);
  }, [cmsRevision]);

  const allRevisions = useMemo(() => {
    void cmsRevision;
    return getAllMergedKgRevisionActivities(true);
  }, [cmsRevision]);

  const allFinalItems = useMemo(() => {
    void cmsRevision;
    return getAllMergedKgFinalAssessmentItems(true);
  }, [cmsRevision]);

  const filteredFlashcards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFlashcards.filter((c) => {
      if (filterClass !== 'all' && c.kgClass !== filterClass) return false;
      if (filterSubject !== 'all' && c.subject !== filterSubject) return false;
      if (q) {
        const hay = `${c.frontPrimary} ${c.backTitle} ${c.backSubtitle} ${c.deckTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allFlashcards, filterClass, filterSubject, searchQuery]);

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLessons.filter((l) => {
      if (filterClass !== 'all' && l.kgClass !== filterClass) return false;
      if (filterSubject !== 'all' && l.subject !== filterSubject) return false;
      if (q) {
        const hay = `${l.title} ${l.subtitle} ${l.objective}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allLessons, filterClass, filterSubject, searchQuery]);

  const filteredRhymes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRhymes.filter((r) => {
      if (filterClass !== 'all' && r.kgClass !== filterClass) return false;
      if (filterLanguage !== 'all' && r.language !== filterLanguage) return false;
      if (q) {
        const hay = `${r.title} ${r.subtitle} ${r.theme} ${r.lines.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allRhymes, filterClass, filterLanguage, searchQuery]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allStories.filter((s) => {
      if (filterClass !== 'all' && s.kgClass !== filterClass) return false;
      if (filterLanguage !== 'all' && s.language !== filterLanguage) return false;
      if (q) {
        const hay = `${s.title} ${s.topic} ${s.moralMessage}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allStories, filterClass, filterLanguage, searchQuery]);

  const filteredDrawings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDrawings.filter((d) => {
      if (filterClass !== 'all' && d.kgClass !== filterClass) return false;
      if (filterDrawingCat !== 'all' && d.category !== filterDrawingCat) return false;
      if (q) {
        const hay = `${d.title} ${d.titleHi} ${d.titleMr} ${d.instruction}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allDrawings, filterClass, filterDrawingCat, searchQuery]);

  const filteredPuzzles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPuzzles.filter((p) => {
      if (filterClass !== 'all' && p.kgClass !== filterClass) return false;
      if (filterPuzzleType !== 'all' && p.puzzleType !== filterPuzzleType) return false;
      if (q) {
        const hay = `${p.title} ${p.titleHi} ${p.titleMr} ${p.instruction}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allPuzzles, filterClass, filterPuzzleType, searchQuery]);

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allQuestions.filter((item) => {
      if (filterClass !== 'all' && item.kgClass !== filterClass) return false;
      if (filterSubject !== 'all' && item.subject !== filterSubject) return false;
      if (filterQuestionKind !== 'all' && item.kind !== filterQuestionKind) return false;
      if (q) {
        const hay = `${item.prompt} ${item.encouragement} ${item.options.map((o) => o.label).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allQuestions, filterClass, filterSubject, filterQuestionKind, searchQuery]);

  const filteredRevisions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRevisions.filter((item) => {
      if (filterClass !== 'all' && item.kgClass !== filterClass) return false;
      if (filterSubject !== 'all' && item.subject !== filterSubject) return false;
      if (q) {
        const hay = `${item.title} ${item.prompt} ${item.subject}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allRevisions, filterClass, filterSubject, searchQuery]);

  const filteredFinalItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFinalItems.filter((item) => {
      if (filterClass !== 'all' && item.kgClass !== filterClass) return false;
      if (filterSubject !== 'all' && item.subject !== filterSubject) return false;
      if (q) {
        const hay = `${item.title} ${item.prompt} ${item.subject}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allFinalItems, filterClass, filterSubject, searchQuery]);

  const filteredPictures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pictureLibrary.filter((p) => {
      if (filterPictureCat !== 'all' && p.category !== filterPictureCat) return false;
      if (filterClass !== 'all' && !p.ageTags.includes(filterClass)) return false;
      if (q) {
        const hay = `${p.title} ${p.word} ${p.marathiWord || ''} ${p.hindiWord || ''} ${p.tags.join(' ')} ${p.phonicsCue || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [pictureLibrary, filterPictureCat, filterClass, searchQuery]);

  if (!isAuthorizedAdmin) {
    return (
      <div className="max-w-lg mx-auto my-12 bg-white rounded-3xl p-8 border-2 border-rose-200 shadow-md text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 mx-auto flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-display font-black text-slate-900">
          Administrator Authorization Required
        </h2>
        <p className="text-xs text-slate-600">
          KG Content &amp; Picture Library CMS is restricted to authorized administrators.
        </p>
      </div>
    );
  }

  // Flashcard handlers
  const handleStartNewFlashcard = () => {
    setEditingCard({
      id: `fc-custom-${Date.now()}`,
      kgClass: filterClass === 'all' ? 'Nursery' : filterClass,
      subject: filterSubject === 'all' ? 'english' : filterSubject,
      category: 'vocabulary_picture',
      deckTitle: 'Admin Picture Deck',
      frontPrimary: '',
      frontSecondary: 'Tap to reveal answer!',
      backTitle: '',
      backSubtitle: '',
      instruction: 'Look at the picture, tap Listen, and flip the card!',
      audioText: '',
      pictureId: pictureLibrary[0]?.id || 'pic-alpha-a',
      published: true,
      orderIndex: filteredFlashcards.length + 1,
    });
  };

  const handleSaveFlashcardForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard) return;
    if (!editingCard.frontPrimary.trim() || !editingCard.backTitle.trim()) {
      setStatusBanner({
        type: 'error',
        message: 'Please provide both the Front text and the Back Answer title.',
      });
      return;
    }
    const res = await saveKgFlashcard(editingCard);
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: res.cloudSynced
          ? `Flashcard "${editingCard.backTitle}" saved and synced to Firestore.`
          : `Flashcard "${editingCard.backTitle}" saved locally and ready for KG dashboards.`,
      });
      setEditingCard(null);
    } else {
      setStatusBanner({ type: 'error', message: res.error || 'Failed to save flashcard.' });
    }
  };

  // Lesson handlers
  const handleStartNewLesson = () => {
    setEditingLesson({
      id: `les-custom-${Date.now()}`,
      kgClass: filterClass === 'all' ? 'Nursery' : filterClass,
      subject: filterSubject === 'all' ? 'english' : filterSubject,
      title: '',
      subtitle: '',
      objective: '',
      heroPictureId: pictureLibrary[0]?.id || 'pic-alpha-a',
      heroEmoji: '🌟',
      audioNarration: '',
      cards: [
        {
          label: 'Sample Item',
          subLabel: 'Visual caption',
          pictureId: 'pic-alpha-a',
          audioText: 'Sample Item',
        },
      ],
      published: true,
      orderIndex: filteredLessons.length + 1,
    });
  };

  const handleSaveLessonForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLesson) return;
    if (!editingLesson.title.trim()) {
      setStatusBanner({ type: 'error', message: 'Please enter a Lesson Title.' });
      return;
    }
    const res = await saveKgLesson(editingLesson);
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: res.cloudSynced
          ? `Lesson "${editingLesson.title}" saved and synced to Firestore.`
          : `Lesson "${editingLesson.title}" saved locally.`,
      });
      setEditingLesson(null);
    } else {
      setStatusBanner({ type: 'error', message: res.error || 'Failed to save lesson.' });
    }
  };

  // Picture handlers
  const handleStartNewPicture = () => {
    setEditingPicture({
      id: `pic-custom-${Date.now()}`,
      title: '',
      category: filterPictureCat === 'all' ? 'alphabet' : filterPictureCat,
      svgKey: 'apple',
      accentColor: '#EF4444',
      bgGradient: 'from-rose-100 to-amber-100',
      word: '',
      phonicsCue: '',
      marathiWord: '',
      hindiWord: '',
      ageTags: ['Nursery', 'LKG', 'UKG'],
      altText: '',
      tags: ['custom'],
      approved: true,
      published: true,
    });
  };

  const handleSavePictureForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPicture) return;
    if (!editingPicture.word.trim() || !editingPicture.title.trim()) {
      setStatusBanner({
        type: 'error',
        message: 'Please enter both a Picture Title and Word.',
      });
      return;
    }
    const res = await saveKgPictureAsset(editingPicture);
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: res.cloudSynced
          ? `Picture "${editingPicture.title}" saved & synced to Firestore Picture Library.`
          : `Picture "${editingPicture.title}" saved to Picture Library.`,
      });
      setEditingPicture(null);
    } else {
      setStatusBanner({ type: 'error', message: res.error || 'Failed to save picture asset.' });
    }
  };

  // Rhyme handlers
  const handleStartNewRhyme = () => {
    const nextRhyme: KgRhymeItem = {
      id: `rhyme-custom-${Date.now()}`,
      kgClass: filterClass === 'all' ? 'Nursery' : filterClass,
      language: filterLanguage === 'all' ? 'en-IN' : filterLanguage,
      title: '',
      subtitle: 'Joyful Kindergarten Rhyme',
      theme: 'Nature & Joy',
      lines: [''],
      pictureId: pictureLibrary[0]?.id || 'pic-count-stars',
      published: true,
      orderIndex: filteredRhymes.length + 1,
    };
    setEditingRhyme(nextRhyme);
    setRhymeLinesText('');
    setRhymePhoneticsText('');
  };

  const handleOpenEditRhyme = (rhyme: KgRhymeItem) => {
    setEditingRhyme(rhyme);
    setRhymeLinesText(rhyme.lines.join('\n'));
    setRhymePhoneticsText((rhyme.phoneticLines || []).join('\n'));
  };

  const handleSaveRhymeForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRhyme) return;
    const lines = rhymeLinesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const phoneticLines = rhymePhoneticsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (!editingRhyme.title.trim() || lines.length === 0) {
      setStatusBanner({
        type: 'error',
        message: 'Please provide both a Rhyme Title and at least one rhyme line.',
      });
      return;
    }
    const res = await saveKgRhyme({
      ...editingRhyme,
      lines,
      phoneticLines: phoneticLines.length > 0 ? phoneticLines : undefined,
    });
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: res.cloudSynced
          ? `Rhyme "${editingRhyme.title}" saved and synced to Firestore.`
          : `Rhyme "${editingRhyme.title}" saved locally.`,
      });
      setEditingRhyme(null);
    } else {
      setStatusBanner({ type: 'error', message: res.error || 'Failed to save rhyme.' });
    }
  };

  // Picture Story handlers
  const handleStartNewStory = () => {
    setEditingStory({
      id: `story-custom-${Date.now()}`,
      kgClass: filterClass === 'all' ? 'Nursery' : filterClass,
      language: filterLanguage === 'all' ? 'en-IN' : filterLanguage,
      title: '',
      topic: 'Kindness & Sharing',
      moralMessage: '',
      heroPictureId: pictureLibrary[0]?.id || 'pic-story-sharing',
      pages: [
        {
          pageNumber: 1,
          text: '',
          pictureId: pictureLibrary[0]?.id || 'pic-story-sharing',
        },
      ],
      published: true,
      orderIndex: filteredStories.length + 1,
    });
  };

  const handleSaveStoryForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStory) return;
    const validPages = editingStory.pages.filter((p) => p.text.trim().length > 0);
    if (!editingStory.title.trim() || validPages.length === 0) {
      setStatusBanner({
        type: 'error',
        message: 'Please enter a Story Title and at least one page with text.',
      });
      return;
    }
    const res = await saveKgStory({
      ...editingStory,
      pages: validPages.map((p, idx) => ({ ...p, pageNumber: idx + 1 })),
    });
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: res.cloudSynced
          ? `Picture Story "${editingStory.title}" saved and synced to Firestore.`
          : `Picture Story "${editingStory.title}" saved locally.`,
      });
      setEditingStory(null);
    } else {
      setStatusBanner({ type: 'error', message: res.error || 'Failed to save picture story.' });
    }
  };

  // Phase 4: Drawing Template Handlers
  const handleStartNewDrawing = () => {
    setEditingDrawing({
      id: `draw-custom-${Date.now()}`,
      kgClass: filterClass === 'all' ? 'Nursery' : filterClass,
      category: filterDrawingCat === 'all' ? 'shapes' : filterDrawingCat,
      activityType: 'colouring',
      title: '',
      titleHi: '',
      titleMr: '',
      instruction: 'Tap colours and fill this drawing nicely!',
      instructionHi: 'रंग चुनें और इस चित्र को सुंदर भरें!',
      instructionMr: 'रंग निवडा आणि हे चित्र छान रंगवा!',
      emoji: '🎨',
      svgOutline:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><circle cx="400" cy="300" r="160" fill="none" stroke="#111827" stroke-width="6"/><rect x="330" y="230" width="140" height="140" fill="none" stroke="#111827" stroke-width="6"/></svg>',
      recommendedColours: ['#EF4444', '#FACC15', '#3B82F6'],
      published: true,
      orderIndex: filteredDrawings.length + 1,
    });
    setGuidedStepsText('');
  };

  const handleOpenEditDrawing = (tpl: KgDrawingTemplateItem) => {
    setEditingDrawing(tpl);
    setGuidedStepsText((tpl.guidedSteps || []).join('\n'));
  };

  const handleSaveDrawingForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDrawing) return;
    if (!editingDrawing.title.trim()) {
      setStatusBanner({ type: 'error', message: 'Please enter a Drawing Template Title.' });
      return;
    }
    const steps = guidedStepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await saveKgDrawingTemplate({
      ...editingDrawing,
      guidedSteps: steps.length > 0 ? steps : undefined,
    });
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: res.cloudSynced
          ? `Drawing template "${editingDrawing.title}" saved and synced to Firestore.`
          : `Drawing template "${editingDrawing.title}" saved locally.`,
      });
      setEditingDrawing(null);
    } else {
      setStatusBanner({ type: 'error', message: res.error || 'Failed to save drawing template.' });
    }
  };

  // Phase 4: Puzzle Activity Handlers
  const handleStartNewPuzzle = () => {
    setEditingPuzzle({
      id: `puz-custom-${Date.now()}`,
      kgClass: filterClass === 'all' ? 'Nursery' : filterClass,
      puzzleType: filterPuzzleType === 'all' ? 'odd_one_out' : filterPuzzleType,
      difficulty: 'easy',
      title: '',
      titleHi: '',
      titleMr: '',
      instruction: 'Look carefully at the pictures and pick the right answer!',
      instructionHi: 'चित्रों को ध्यान से देखें और सही उत्तर चुनें!',
      instructionMr: 'चित्रे नीट पहा आणि बरोबर उत्तर निवडा!',
      emoji: '🧩',
      published: true,
      orderIndex: filteredPuzzles.length + 1,
      promptText: 'Which one is the odd one out?',
      promptPictureId: pictureLibrary[0]?.id,
      options: [
        { id: 'opt-1', label: 'Apple', pictureId: 'pic-alpha-a', isCorrect: false },
        { id: 'opt-2', label: 'Mango', pictureId: 'pic-alpha-m', isCorrect: false },
        { id: 'opt-3', label: 'School Bus', pictureId: 'pic-gk-bus', isCorrect: true },
      ],
    });
  };

  const handleSavePuzzleForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPuzzle) return;
    if (!editingPuzzle.title.trim()) {
      setStatusBanner({ type: 'error', message: 'Please provide a Puzzle Title.' });
      return;
    }
    const res = await saveKgPuzzleActivity(editingPuzzle);
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: res.cloudSynced
          ? `Puzzle "${editingPuzzle.title}" saved and synced to Firestore.`
          : `Puzzle "${editingPuzzle.title}" saved locally.`,
      });
      setEditingPuzzle(null);
    } else {
      setStatusBanner({ type: 'error', message: res.error || 'Failed to save puzzle.' });
    }
  };

  // Phase 4: Practice & Assessment Question Handlers
  const handleStartNewQuestion = () => {
    const chosenKind: 'practice' | 'assessment' =
      filterQuestionKind === 'assessment' ? 'assessment' : 'practice';
    setEditingQuestion({
      id: `${chosenKind === 'assessment' ? 'aq' : 'pq'}-custom-${Date.now()}`,
      kgClass: filterClass === 'all' ? 'Nursery' : filterClass,
      subject: filterSubject === 'all' ? 'computer-basics' : filterSubject,
      kind: chosenKind,
      prompt: '',
      audioText: '',
      audioLang: getSubjectAudioLang(filterSubject === 'all' ? 'computer-basics' : filterSubject),
      encouragement: 'Great job! You found the right answer!',
      promptPictureId: pictureLibrary[0]?.id,
      options: [
        { id: 'o1', label: 'Option 1', pictureId: pictureLibrary[0]?.id, isCorrect: true },
        { id: 'o2', label: 'Option 2', pictureId: pictureLibrary[1]?.id, isCorrect: false },
        { id: 'o3', label: 'Option 3', pictureId: pictureLibrary[2]?.id, isCorrect: false },
      ],
      published: true,
    });
  };

  const handleSaveQuestionForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion) return;
    if (!editingQuestion.prompt.trim()) {
      setStatusBanner({ type: 'error', message: 'Please enter the question prompt.' });
      return;
    }
    if (!editingQuestion.options.some((o) => o.isCorrect)) {
      setStatusBanner({ type: 'error', message: 'Please mark at least one option as correct.' });
      return;
    }
    const res = await saveKgQuestion(editingQuestion);
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: res.cloudSynced
          ? `${editingQuestion.kind === 'assessment' ? 'Assessment' : 'Practice'} question saved & synced to Firestore.`
          : `${editingQuestion.kind === 'assessment' ? 'Assessment' : 'Practice'} question saved locally.`,
      });
      setEditingQuestion(null);
    } else {
      setStatusBanner({ type: 'error', message: res.error || 'Failed to save question.' });
    }
  };

  // Phase 5: Revision Activity Handlers
  const handleStartNewRevision = () => {
    const subj: KgSubjectId =
      filterSubject === 'all' ? 'good-habits' : filterSubject;
    setEditingRevision({
      id: `rev-custom-${Date.now()}`,
      kgClass: filterClass === 'all' ? 'Nursery' : filterClass,
      subject: subj,
      isMixedChallenge: false,
      activityType: 'mcq',
      title: '',
      prompt: '',
      audioText: '',
      audioLang: getSubjectAudioLang(subj),
      promptPictureId: pictureLibrary[0]?.id,
      options: [
        { id: 'o1', label: 'Choice 1', pictureId: pictureLibrary[0]?.id, isCorrect: true },
        { id: 'o2', label: 'Choice 2', pictureId: pictureLibrary[1]?.id, isCorrect: false },
        { id: 'o3', label: 'Choice 3', pictureId: pictureLibrary[2]?.id, isCorrect: false },
      ],
      encouragement: 'Super revision work! You remembered that well!',
      published: true,
      orderIndex: filteredRevisions.length + 1,
    });
  };

  const handleSaveRevisionForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRevision) return;
    if (!editingRevision.title.trim() || !editingRevision.prompt.trim()) {
      setStatusBanner({
        type: 'error',
        message: 'Please provide both a Title and a Prompt for the revision activity.',
      });
      return;
    }
    if (!editingRevision.options.some((o) => o.isCorrect)) {
      setStatusBanner({
        type: 'error',
        message: 'Please mark one option as the correct answer.',
      });
      return;
    }
    const res = await saveKgRevisionActivity({
      ...editingRevision,
      audioText: editingRevision.audioText.trim() || editingRevision.prompt,
    });
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: res.cloudSynced
          ? `Revision activity "${editingRevision.title}" saved & synced to Firestore.`
          : `Revision activity "${editingRevision.title}" saved locally.`,
      });
      setEditingRevision(null);
    } else {
      setStatusBanner({ type: 'error', message: res.error || 'Failed to save revision activity.' });
    }
  };

  // Phase 5: Final Assessment Handlers
  const handleStartNewFinalItem = () => {
    const subj: KgSubjectId =
      filterSubject === 'all' ? 'good-habits' : filterSubject;
    setEditingFinalItem({
      id: `final-custom-${Date.now()}`,
      kgClass: filterClass === 'all' ? 'Nursery' : filterClass,
      subject: subj,
      questionFormat: 'mcq',
      title: '',
      prompt: '',
      audioText: '',
      audioLang: getSubjectAudioLang(subj),
      promptPictureId: pictureLibrary[0]?.id,
      options: [
        { id: 'o1', label: 'Option 1', pictureId: pictureLibrary[0]?.id, isCorrect: true },
        { id: 'o2', label: 'Option 2', pictureId: pictureLibrary[1]?.id, isCorrect: false },
        { id: 'o3', label: 'Option 3', pictureId: pictureLibrary[2]?.id, isCorrect: false },
      ],
      encouragement: 'Wonderful! Keep smiling and thinking gently!',
      published: true,
      orderIndex: filteredFinalItems.length + 1,
    });
  };

  const handleSaveFinalItemForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFinalItem) return;
    if (!editingFinalItem.title.trim() || !editingFinalItem.prompt.trim()) {
      setStatusBanner({
        type: 'error',
        message: 'Please provide both a Title and a Prompt for the final assessment item.',
      });
      return;
    }
    if (!editingFinalItem.options.some((o) => o.isCorrect)) {
      setStatusBanner({
        type: 'error',
        message: 'Please mark one option as the correct answer.',
      });
      return;
    }
    const res = await saveKgFinalAssessmentItem({
      ...editingFinalItem,
      audioText: editingFinalItem.audioText.trim() || editingFinalItem.prompt,
    });
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: res.cloudSynced
          ? `Final assessment item "${editingFinalItem.title}" saved & synced to Firestore.`
          : `Final assessment item "${editingFinalItem.title}" saved locally.`,
      });
      setEditingFinalItem(null);
    } else {
      setStatusBanner({
        type: 'error',
        message: res.error || 'Failed to save final assessment item.',
      });
    }
  };

  return (
    <div data-testid="admin-kg-content-cms" className="space-y-5">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 border-2 border-indigo-500/40 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>KG Content &amp; Central Picture Library CMS</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-black">
            Manage All Kindergarten Phases (Lessons, Flashcards, Drawing, Puzzles, Computer Basics &amp; Pictures)
          </h2>
          <p className="text-xs text-slate-300 max-w-3xl">
            Add or edit Nursery, LKG &amp; UKG flashcards, lessons, rhymes, picture stories, drawing templates, brain puzzles, practice/assessment quizzes,
            and the {KG_PICTURE_CATEGORIES.length}-category Central Picture Library. Changes publish instantly to student dashboards.
          </p>
        </div>

        {/* CMS Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="admin-kg-cms-tab-flashcards"
            onClick={() => setActiveTab('flashcards')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'flashcards'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Flashcards ({allFlashcards.length})</span>
          </button>

          <button
            type="button"
            data-testid="admin-kg-cms-tab-lessons"
            onClick={() => setActiveTab('lessons')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'lessons'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Lessons ({allLessons.length})</span>
          </button>

          <button
            type="button"
            data-testid="admin-kg-cms-tab-rhymes"
            onClick={() => setActiveTab('rhymes')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'rhymes'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Music className="w-4 h-4" />
            <span>Rhymes ({allRhymes.length})</span>
          </button>

          <button
            type="button"
            data-testid="admin-kg-cms-tab-stories"
            onClick={() => setActiveTab('stories')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'stories'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Stories ({allStories.length})</span>
          </button>

          <button
            type="button"
            data-testid="admin-kg-cms-tab-drawing-templates"
            onClick={() => setActiveTab('drawing_templates')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'drawing_templates'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>Drawings ({allDrawings.length})</span>
          </button>

          <button
            type="button"
            data-testid="admin-kg-cms-tab-puzzles"
            onClick={() => setActiveTab('puzzles')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'puzzles'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Puzzle className="w-4 h-4" />
            <span>Puzzles ({allPuzzles.length})</span>
          </button>

          <button
            type="button"
            data-testid="admin-kg-cms-tab-questions"
            onClick={() => setActiveTab('questions')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'questions'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Quizzes ({allQuestions.length})</span>
          </button>

          <button
            type="button"
            data-testid="admin-kg-cms-tab-revisions"
            onClick={() => setActiveTab('revision_activities')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'revision_activities'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            <span>Revision ({allRevisions.length})</span>
          </button>

          <button
            type="button"
            data-testid="admin-kg-cms-tab-final-assessments"
            onClick={() => setActiveTab('final_assessment_items')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'final_assessment_items'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Final Exam ({allFinalItems.length})</span>
          </button>

          <button
            type="button"
            data-testid="admin-kg-cms-tab-pictures"
            onClick={() => setActiveTab('picture_library')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
              activeTab === 'picture_library'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Pictures ({pictureLibrary.length})</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div
          className={`p-4 rounded-2xl border-2 text-xs sm:text-sm font-black flex items-center justify-between gap-3 ${
            statusBanner.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <span>{statusBanner.message}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="px-2.5 py-1 rounded-lg bg-white/80 text-xs font-black cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* FILTER & ACTION TOOLBAR */}
      <div className="bg-white rounded-3xl p-4 border-2 border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Class Filter */}
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value as 'all' | KgClassLevel)}
            aria-label="Filter by KG Class"
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-black text-slate-800 bg-slate-50"
          >
            <option value="all">All KG Classes</option>
            {KG_CLASSES.map((cls) => (
              <option key={cls} value={cls}>
                {getKgClassDisplayLabel(cls)}
              </option>
            ))}
          </select>

          {activeTab === 'flashcards' ||
          activeTab === 'lessons' ||
          activeTab === 'questions' ||
          activeTab === 'revision_activities' ||
          activeTab === 'final_assessment_items' ? (
            <>
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value as 'all' | KgSubjectId)}
                aria-label="Filter by KG Subject"
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-black text-slate-800 bg-slate-50"
              >
                <option value="all">All KG Subjects ({KG_ALL_SUBJECTS.length})</option>
                {KG_ALL_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>

              {activeTab === 'questions' && (
                <select
                  value={filterQuestionKind}
                  onChange={(e) =>
                    setFilterQuestionKind(e.target.value as 'all' | 'practice' | 'assessment')
                  }
                  aria-label="Filter by Question Kind"
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-black text-slate-800 bg-slate-50"
                >
                  <option value="all">Practice &amp; Assessment</option>
                  <option value="practice">Practice Only</option>
                  <option value="assessment">Assessment Only</option>
                </select>
              )}
            </>
          ) : activeTab === 'rhymes' || activeTab === 'stories' ? (
            <select
              value={filterLanguage}
              onChange={(e) => setFilterLanguage(e.target.value as 'all' | KgLanguageCode)}
              aria-label="Filter by Language"
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-black text-slate-800 bg-slate-50"
            >
              <option value="all">All Languages (EN · HI · MR)</option>
              {KG_SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.badgeEmoji} {l.label} ({l.nativeLabel})
                </option>
              ))}
            </select>
          ) : activeTab === 'drawing_templates' ? (
            <select
              value={filterDrawingCat}
              onChange={(e) => setFilterDrawingCat(e.target.value as 'all' | KgDrawingCategoryId)}
              aria-label="Filter Drawing Category"
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-black text-slate-800 bg-slate-50"
            >
              <option value="all">All {KG_DRAWING_CATEGORIES.length} Drawing Categories</option>
              {KG_DRAWING_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.emoji} {cat.label}
                </option>
              ))}
            </select>
          ) : activeTab === 'puzzles' ? (
            <select
              value={filterPuzzleType}
              onChange={(e) => setFilterPuzzleType(e.target.value as 'all' | KgPuzzleActivityType)}
              aria-label="Filter Puzzle Type"
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-black text-slate-800 bg-slate-50"
            >
              <option value="all">All 10 Puzzle Types</option>
              {(Object.keys(KG_PUZZLE_TYPE_META) as KgPuzzleActivityType[]).map((pt) => (
                <option key={pt} value={pt}>
                  {KG_PUZZLE_TYPE_META[pt].emoji} {KG_PUZZLE_TYPE_META[pt].label}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={filterPictureCat}
              onChange={(e) => setFilterPictureCat(e.target.value as 'all' | KgPictureCategory)}
              aria-label="Filter Picture Category"
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-black text-slate-800 bg-slate-50"
            >
              <option value="all">All {KG_PICTURE_CATEGORIES.length} Categories</option>
              {KG_PICTURE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.emoji} {cat.label}
                </option>
              ))}
            </select>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, word..."
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 w-48 sm:w-60"
            />
          </div>
        </div>

        <div>
          {activeTab === 'flashcards' && (
            <button
              type="button"
              data-testid="admin-kg-add-flashcard-btn"
              onClick={handleStartNewFlashcard}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Flashcard</span>
            </button>
          )}
          {activeTab === 'lessons' && (
            <button
              type="button"
              data-testid="admin-kg-add-lesson-btn"
              onClick={handleStartNewLesson}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Visual Lesson</span>
            </button>
          )}
          {activeTab === 'rhymes' && (
            <button
              type="button"
              data-testid="admin-kg-add-rhyme-btn"
              onClick={handleStartNewRhyme}
              className="px-4 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Rhyme</span>
            </button>
          )}
          {activeTab === 'stories' && (
            <button
              type="button"
              data-testid="admin-kg-add-story-btn"
              onClick={handleStartNewStory}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Picture Story</span>
            </button>
          )}
          {activeTab === 'drawing_templates' && (
            <button
              type="button"
              data-testid="admin-kg-add-drawing-btn"
              onClick={handleStartNewDrawing}
              className="px-4 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Drawing Template</span>
            </button>
          )}
          {activeTab === 'puzzles' && (
            <button
              type="button"
              data-testid="admin-kg-add-puzzle-btn"
              onClick={handleStartNewPuzzle}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Puzzle Activity</span>
            </button>
          )}
          {activeTab === 'questions' && (
            <button
              type="button"
              data-testid="admin-kg-add-question-btn"
              onClick={handleStartNewQuestion}
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Quiz Question</span>
            </button>
          )}
          {activeTab === 'revision_activities' && (
            <button
              type="button"
              data-testid="admin-kg-add-revision-btn"
              onClick={handleStartNewRevision}
              className="px-4 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Revision Activity</span>
            </button>
          )}
          {activeTab === 'final_assessment_items' && (
            <button
              type="button"
              data-testid="admin-kg-add-final-item-btn"
              onClick={handleStartNewFinalItem}
              className="px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Final Exam Item</span>
            </button>
          )}
          {activeTab === 'picture_library' && (
            <button
              type="button"
              data-testid="admin-kg-add-picture-btn"
              onClick={handleStartNewPicture}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Picture Asset</span>
            </button>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: FLASHCARDS CMS                                                 */}
      {/* ===================================================================== */}
      {activeTab === 'flashcards' && (
        <div className="space-y-4">
          {editingCard && (
            <form
              onSubmit={handleSaveFlashcardForm}
              className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-indigo-300 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-display font-black text-slate-900">
                  Edit / Add Kindergarten Flashcard
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingCard(null)}
                  className="text-xs font-black text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>KG Class</span>
                  <select
                    value={editingCard.kgClass}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, kgClass: e.target.value as KgClassLevel })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {getKgClassDisplayLabel(c)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Subject</span>
                  <select
                    value={editingCard.subject}
                    onChange={(e) => {
                      const nextSubj = e.target.value as KgSubjectId;
                      setEditingCard({
                        ...editingCard,
                        subject: nextSubj,
                        audioLang: getSubjectAudioLang(nextSubj),
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_ALL_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Category</span>
                  <select
                    value={editingCard.category}
                    onChange={(e) =>
                      setEditingCard({
                        ...editingCard,
                        category: e.target.value as KgFlashcardCategory,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {FLASHCARD_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Front Big Text (Letter / Number / Word) *</span>
                  <input
                    type="text"
                    required
                    value={editingCard.frontPrimary}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, frontPrimary: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Back Answer Title *</span>
                  <input
                    type="text"
                    required
                    value={editingCard.backTitle}
                    onChange={(e) => setEditingCard({ ...editingCard, backTitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Back Subtitle / Phonics Clue</span>
                  <input
                    type="text"
                    value={editingCard.backSubtitle}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, backSubtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Audio Pronunciation Script</span>
                  <input
                    type="text"
                    value={editingCard.audioText}
                    onChange={(e) => setEditingCard({ ...editingCard, audioText: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              {/* Picture Library Picker + Custom Upload + Audio Upload */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Select Picture from Central Library</span>
                  <select
                    value={editingCard.pictureId || ''}
                    onChange={(e) => setEditingCard({ ...editingCard, pictureId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value="">None</option>
                    {pictureLibrary.map((pic) => (
                      <option key={pic.id} value={pic.id}>
                        {pic.title} ({pic.word})
                      </option>
                    ))}
                  </select>
                </label>

                <div className="space-y-1 text-xs font-black text-slate-700">
                  <span>Upload / Replace Custom Image</span>
                  <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-indigo-400 bg-indigo-50/60 hover:bg-indigo-100 cursor-pointer text-indigo-900">
                    <Upload className="w-4 h-4" />
                    <span>{editingCard.customImageUrl ? 'Replace Image' : 'Upload Image File'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        const res = await compressKgImageFileToDataUrl(file);
                        if (res.dataUrl) {
                          setEditingCard({ ...editingCard, customImageUrl: res.dataUrl });
                        } else if (res.error) {
                          setStatusBanner({ type: 'error', message: res.error });
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="space-y-1 text-xs font-black text-slate-700">
                  <span>Attach Custom Audio Clip</span>
                  <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-violet-400 bg-violet-50/60 hover:bg-violet-100 cursor-pointer text-violet-900">
                    <Volume2 className="w-4 h-4" />
                    <span>{editingCard.customAudioUrl ? 'Replace Audio' : 'Upload Audio File'}</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        const res = await readKgAudioFileToDataUrl(file);
                        if (res.dataUrl) {
                          setEditingCard({ ...editingCard, customAudioUrl: res.dataUrl });
                        } else if (res.error) {
                          setStatusBanner({ type: 'error', message: res.error });
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingCard.published}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, published: e.target.checked })
                    }
                  />
                  <span>Publish immediately to {getKgClassDisplayLabel(editingCard.kgClass)} Dashboard</span>
                </label>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs cursor-pointer"
                >
                  Save Flashcard
                </button>
              </div>
            </form>
          )}

          {/* Inline Flashcard Preview Modal */}
          {previewCard && (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <KgPictureAssetView
                  asset={getPictureAssetById(previewCard.pictureId, pictureLibrary)}
                  customImageUrl={previewCard.customImageUrl}
                  count={previewCard.countingQuantity}
                  size="md"
                />
                <div className="space-y-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[11px] font-black">
                    Flashcard Inline Preview • {getKgClassDisplayLabel(previewCard.kgClass)}
                  </span>
                  <div className="text-2xl font-display font-black text-slate-900">
                    Front: {previewCard.frontPrimary} → Back: {previewCard.backTitle}
                  </div>
                  <p className="text-xs font-bold text-slate-600">{previewCard.backSubtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void kgAudioService.playPronunciation(previewCard.audioText, {
                      lang: previewCard.audioLang || getSubjectAudioLang(previewCard.subject),
                      customAudioUrl: previewCard.customAudioUrl,
                      phoneticCue: previewCard.phoneticPronunciation,
                      callbacks: {
                        onError: (reason) => setStatusBanner({ type: 'error', message: reason }),
                      },
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-yellow-300 text-slate-950 font-black text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Test Audio</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewCard(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-black text-xs cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            </div>
          )}

          {/* Flashcards List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredFlashcards.slice(0, 60).map((card) => (
              <div
                key={card.id}
                className={`bg-white rounded-3xl p-4 border-2 shadow-xs flex flex-col justify-between gap-3 ${
                  card.published ? 'border-slate-200' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <KgPictureAssetView
                    asset={getPictureAssetById(card.pictureId, pictureLibrary)}
                    customImageUrl={card.customImageUrl}
                    count={card.countingQuantity}
                    size="xs"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 text-[10px] font-black">
                        {card.kgClass}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-black">
                        {card.subject}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          card.published
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {card.published ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                    <h4 className="text-sm font-display font-black text-slate-900 mt-1 truncate">
                      {card.frontPrimary} — {card.backTitle}
                    </h4>
                    <p className="text-[11px] font-bold text-slate-500 truncate">
                      {card.backSubtitle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewCard(card)}
                      className="px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCard(card)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid={`admin-kg-toggle-pub-${card.id}`}
                      onClick={async () => {
                        await toggleKgLearningItemPublishState('flashcard', card.id, !card.published);
                        setStatusBanner({
                          type: 'success',
                          message: `Flashcard "${card.backTitle}" is now ${
                            !card.published ? 'Published' : 'Unpublished'
                          }.`,
                        });
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer ${
                        card.published
                          ? 'bg-amber-100 hover:bg-amber-200 text-amber-950'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      {card.published ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Unpublish</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        await deleteKgLearningItem('flashcard', card.id);
                      }}
                      className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: LESSONS CMS                                                    */}
      {/* ===================================================================== */}
      {activeTab === 'lessons' && (
        <div className="space-y-4">
          {editingLesson && (
            <form
              onSubmit={handleSaveLessonForm}
              className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-indigo-300 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-display font-black text-slate-900">
                  Edit / Add Visual KG Lesson
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingLesson(null)}
                  className="text-xs font-black text-slate-500 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>KG Class</span>
                  <select
                    value={editingLesson.kgClass}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        kgClass: e.target.value as KgClassLevel,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {getKgClassDisplayLabel(c)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Subject</span>
                  <select
                    value={editingLesson.subject}
                    onChange={(e) => {
                      const nextSubj = e.target.value as KgSubjectId;
                      setEditingLesson({
                        ...editingLesson,
                        subject: nextSubj,
                        audioLang: getSubjectAudioLang(nextSubj),
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_ALL_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Hero Picture</span>
                  <select
                    value={editingLesson.heroPictureId || ''}
                    onChange={(e) =>
                      setEditingLesson({ ...editingLesson, heroPictureId: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {pictureLibrary.map((pic) => (
                      <option key={pic.id} value={pic.id}>
                        {pic.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Lesson Title *</span>
                  <input
                    type="text"
                    required
                    value={editingLesson.title}
                    onChange={(e) => setEditingLesson({ ...editingLesson, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Subtitle</span>
                  <input
                    type="text"
                    value={editingLesson.subtitle}
                    onChange={(e) =>
                      setEditingLesson({ ...editingLesson, subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Learning Objective</span>
                  <input
                    type="text"
                    value={editingLesson.objective}
                    onChange={(e) =>
                      setEditingLesson({ ...editingLesson, objective: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Audio Narration Text</span>
                  <input
                    type="text"
                    value={editingLesson.audioNarration}
                    onChange={(e) =>
                      setEditingLesson({ ...editingLesson, audioNarration: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              {/* Editable Lesson Visual Cards */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-700">
                    Lesson Visual Cards ({editingLesson.cards.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingLesson({
                        ...editingLesson,
                        cards: [
                          ...editingLesson.cards,
                          {
                            label: 'New Card',
                            subLabel: 'Visual item',
                            pictureId: pictureLibrary[0]?.id || 'pic-alpha-a',
                            audioText: 'New Card',
                          },
                        ],
                      })
                    }
                    className="px-3 py-1 rounded-xl bg-sky-100 text-sky-900 text-[11px] font-black cursor-pointer"
                  >
                    + Add Card
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {editingLesson.cards.map((lc, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-2"
                    >
                      <input
                        type="text"
                        value={lc.label}
                        placeholder="Label"
                        onChange={(e) => {
                          const updated: KgVisualLessonCard[] = [...editingLesson.cards];
                          updated[idx] = { ...lc, label: e.target.value, audioText: e.target.value };
                          setEditingLesson({ ...editingLesson, cards: updated });
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                      />
                      <select
                        value={lc.pictureId || ''}
                        onChange={(e) => {
                          const updated: KgVisualLessonCard[] = [...editingLesson.cards];
                          updated[idx] = { ...lc, pictureId: e.target.value };
                          setEditingLesson({ ...editingLesson, cards: updated });
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                      >
                        {pictureLibrary.map((pic) => (
                          <option key={pic.id} value={pic.id}>
                            {pic.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingLesson.published}
                    onChange={(e) =>
                      setEditingLesson({ ...editingLesson, published: e.target.checked })
                    }
                  />
                  <span>Publish to {getKgClassDisplayLabel(editingLesson.kgClass)} Students</span>
                </label>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs cursor-pointer"
                >
                  Save Lesson
                </button>
              </div>
            </form>
          )}

          {previewLesson && (
            <div className="bg-sky-50 border-2 border-sky-300 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-base font-display font-black text-slate-900">
                  Lesson Preview: {previewLesson.title} ({getKgClassDisplayLabel(previewLesson.kgClass)})
                </h4>
                <button
                  type="button"
                  onClick={() => setPreviewLesson(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-black cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                {previewLesson.cards.map((c, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-white border border-sky-200 flex items-center gap-2.5"
                  >
                    <KgPictureAssetView
                      asset={getPictureAssetById(c.pictureId, pictureLibrary)}
                      count={c.countingQuantity}
                      size="xs"
                    />
                    <span className="text-xs font-black text-slate-900">{c.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLessons.map((les) => (
              <div
                key={les.id}
                className={`bg-white rounded-3xl p-4 border-2 shadow-xs space-y-3 ${
                  les.published ? 'border-slate-200' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <KgPictureAssetView
                    asset={getPictureAssetById(les.heroPictureId, pictureLibrary)}
                    size="xs"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 text-[10px] font-black">
                        {les.kgClass}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-black">
                        {les.subject}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          les.published
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {les.published ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                    <h4 className="text-base font-display font-black text-slate-900 mt-1">
                      {les.title}
                    </h4>
                    <p className="text-xs font-bold text-slate-500">
                      {les.cards.length} illustrated picture cards • {les.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewLesson(les)}
                      className="px-2.5 py-1.5 rounded-xl bg-sky-50 text-sky-900 text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLesson(les)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleKgLearningItemPublishState('lesson', les.id, !les.published);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        les.published
                          ? 'bg-amber-100 text-amber-950'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {les.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteKgLearningItem('lesson', les.id);
                      }}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: RHYMES CMS (ENGLISH, HINDI, MARATHI)                           */}
      {/* ===================================================================== */}
      {activeTab === 'rhymes' && (
        <div className="space-y-4">
          {editingRhyme && (
            <form
              onSubmit={handleSaveRhymeForm}
              className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-pink-300 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-display font-black text-slate-900">
                  Add / Edit Kindergarten Rhyme
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingRhyme(null)}
                  className="text-xs font-black text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>KG Class</span>
                  <select
                    value={editingRhyme.kgClass}
                    onChange={(e) =>
                      setEditingRhyme({ ...editingRhyme, kgClass: e.target.value as KgClassLevel })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {getKgClassDisplayLabel(c)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Language</span>
                  <select
                    value={editingRhyme.language}
                    onChange={(e) =>
                      setEditingRhyme({ ...editingRhyme, language: e.target.value as KgLanguageCode })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label} ({l.nativeLabel})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Illustration Picture</span>
                  <select
                    value={editingRhyme.pictureId}
                    onChange={(e) =>
                      setEditingRhyme({ ...editingRhyme, pictureId: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {pictureLibrary.map((pic) => (
                      <option key={pic.id} value={pic.id}>
                        {pic.title} ({pic.word})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Rhyme Title *</span>
                  <input
                    type="text"
                    required
                    value={editingRhyme.title}
                    onChange={(e) => setEditingRhyme({ ...editingRhyme, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Subtitle</span>
                  <input
                    type="text"
                    value={editingRhyme.subtitle}
                    onChange={(e) => setEditingRhyme({ ...editingRhyme, subtitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Theme</span>
                  <input
                    type="text"
                    value={editingRhyme.theme}
                    onChange={(e) => setEditingRhyme({ ...editingRhyme, theme: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Full Rhyme Lyrics (1 line per line) *</span>
                  <textarea
                    rows={5}
                    required
                    value={rhymeLinesText}
                    onChange={(e) => setRhymeLinesText(e.target.value)}
                    placeholder="Enter each rhyme line on a new line..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Phonetic Reading Aid Lines (Optional — helpful for Hindi/Marathi)</span>
                  <textarea
                    rows={5}
                    value={rhymePhoneticsText}
                    onChange={(e) => setRhymePhoneticsText(e.target.value)}
                    placeholder="Optional Roman pronunciation lines..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-2">
                  <KgPictureAssetView
                    asset={getPictureAssetById(editingRhyme.pictureId, pictureLibrary)}
                    customImageUrl={editingRhyme.customImageUrl}
                    size="xs"
                  />
                  <label className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-black cursor-pointer flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{editingRhyme.customImageUrl ? 'Replace Art' : 'Upload Art'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        const res = await compressKgImageFileToDataUrl(file);
                        if (res.dataUrl) {
                          setEditingRhyme({ ...editingRhyme, customImageUrl: res.dataUrl });
                        } else if (res.error) {
                          setStatusBanner({ type: 'error', message: res.error });
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="p-3 rounded-2xl bg-violet-50 border border-violet-200 flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-violet-950 truncate">
                    {editingRhyme.customAudioUrl ? 'Custom Rhyme Audio Attached' : 'Upload Full Rhyme Audio (opt)'}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <label className="px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-black cursor-pointer flex items-center gap-1">
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Audio File</span>
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={async (ev) => {
                          const file = ev.target.files?.[0];
                          if (!file) return;
                          const res = await readKgAudioFileToDataUrl(file);
                          if (res.dataUrl) {
                            setEditingRhyme({ ...editingRhyme, customAudioUrl: res.dataUrl });
                          } else if (res.error) {
                            setStatusBanner({ type: 'error', message: res.error });
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const segs = rhymeLinesText
                          .split('\n')
                          .map((t) => t.trim())
                          .filter(Boolean)
                          .map((text) => ({ text }));
                        void kgAudioService.playSequence(segs, {
                          lang: editingRhyme.language,
                          customFullAudioUrl: editingRhyme.customAudioUrl,
                          onError: (msg) => setStatusBanner({ type: 'error', message: msg }),
                        });
                      }}
                      className="px-2.5 py-2 rounded-xl bg-emerald-600 text-white text-[11px] font-black cursor-pointer flex items-center gap-1"
                    >
                      <Play className="w-3 h-3" />
                      <span>Test</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => kgAudioService.stopAll()}
                      className="px-2 py-2 rounded-xl bg-slate-200 text-slate-800 text-[11px] font-black cursor-pointer"
                      title="Stop Audio Preview"
                    >
                      <Square className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingRhyme.published}
                    onChange={(e) =>
                      setEditingRhyme({ ...editingRhyme, published: e.target.checked })
                    }
                  />
                  <span>Publish Immediately</span>
                </label>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white font-black text-xs cursor-pointer"
                >
                  Save Rhyme
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRhymes.map((rhyme) => (
              <div
                key={rhyme.id}
                className={`bg-white rounded-3xl p-4 border-2 shadow-xs space-y-3 ${
                  rhyme.published ? 'border-slate-200' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <KgPictureAssetView
                    asset={getPictureAssetById(rhyme.pictureId, pictureLibrary)}
                    customImageUrl={rhyme.customImageUrl}
                    size="xs"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-pink-100 text-pink-900 text-[10px] font-black">
                        {rhyme.kgClass}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 text-[10px] font-black">
                        {rhyme.language}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          rhyme.published
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {rhyme.published ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                    <h4 className="text-base font-display font-black text-slate-900 mt-1">
                      {rhyme.title}
                    </h4>
                    <p className="text-xs font-bold text-slate-500">
                      {rhyme.lines.length} lines • {rhyme.theme}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void kgAudioService.playSequence(
                          rhyme.lines.map((text) => ({ text })),
                          {
                            lang: rhyme.language,
                            customFullAudioUrl: rhyme.customAudioUrl,
                            onError: (msg) => setStatusBanner({ type: 'error', message: msg }),
                          }
                        )
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-sky-50 text-sky-900 text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Audio Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEditRhyme(rhyme)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleKgLearningItemPublishState('rhyme', rhyme.id, !rhyme.published);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        rhyme.published
                          ? 'bg-amber-100 text-amber-950'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {rhyme.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteKgLearningItem('rhyme', rhyme.id);
                      }}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: PICTURE STORIES CMS (ENGLISH, HINDI, MARATHI)                  */}
      {/* ===================================================================== */}
      {activeTab === 'stories' && (
        <div className="space-y-4">
          {editingStory && (
            <form
              onSubmit={handleSaveStoryForm}
              className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-indigo-300 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-display font-black text-slate-900">
                  Add / Edit Kindergarten Picture Story
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingStory(null)}
                  className="text-xs font-black text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>KG Class</span>
                  <select
                    value={editingStory.kgClass}
                    onChange={(e) =>
                      setEditingStory({ ...editingStory, kgClass: e.target.value as KgClassLevel })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {getKgClassDisplayLabel(c)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Language</span>
                  <select
                    value={editingStory.language}
                    onChange={(e) =>
                      setEditingStory({ ...editingStory, language: e.target.value as KgLanguageCode })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label} ({l.nativeLabel})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Cover Illustration</span>
                  <select
                    value={editingStory.heroPictureId}
                    onChange={(e) =>
                      setEditingStory({ ...editingStory, heroPictureId: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {pictureLibrary.map((pic) => (
                      <option key={pic.id} value={pic.id}>
                        {pic.title} ({pic.word})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Story Title *</span>
                  <input
                    type="text"
                    required
                    value={editingStory.title}
                    onChange={(e) => setEditingStory({ ...editingStory, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Topic</span>
                  <input
                    type="text"
                    value={editingStory.topic}
                    onChange={(e) => setEditingStory({ ...editingStory, topic: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Moral Message</span>
                  <input
                    type="text"
                    value={editingStory.moralMessage}
                    onChange={(e) =>
                      setEditingStory({ ...editingStory, moralMessage: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              {/* Story Pages Editor */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-slate-700">
                    Illustrated Story Pages ({editingStory.pages.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingStory({
                        ...editingStory,
                        pages: [
                          ...editingStory.pages,
                          {
                            pageNumber: editingStory.pages.length + 1,
                            text: '',
                            pictureId: editingStory.heroPictureId,
                          },
                        ],
                      })
                    }
                    className="px-3 py-1.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Page</span>
                  </button>
                </div>

                {editingStory.pages.map((pg, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-indigo-800">
                        Page {idx + 1}
                      </span>
                      {editingStory.pages.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingStory({
                              ...editingStory,
                              pages: editingStory.pages.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-[11px] font-black text-rose-600 cursor-pointer"
                        >
                          Remove Page
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      <textarea
                        rows={2}
                        required
                        value={pg.text}
                        placeholder="Story sentence for this page..."
                        onChange={(e) => {
                          const nextPages = [...editingStory.pages];
                          nextPages[idx] = { ...pg, text: e.target.value };
                          setEditingStory({ ...editingStory, pages: nextPages });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                      />

                      <div className="space-y-2">
                        <select
                          value={pg.pictureId}
                          onChange={(e) => {
                            const nextPages = [...editingStory.pages];
                            nextPages[idx] = { ...pg, pictureId: e.target.value };
                            setEditingStory({ ...editingStory, pages: nextPages });
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                        >
                          {pictureLibrary.map((pic) => (
                            <option key={pic.id} value={pic.id}>
                              {pic.title} ({pic.word})
                            </option>
                          ))}
                        </select>

                        <div className="flex flex-wrap items-center gap-2">
                          <label className="px-2.5 py-1.5 rounded-xl bg-sky-600 text-white text-[10px] font-black cursor-pointer flex items-center gap-1">
                            <Upload className="w-3 h-3" />
                            <span>{pg.customImageUrl ? 'Replace Page Art' : 'Page Art'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (ev) => {
                                const file = ev.target.files?.[0];
                                if (!file) return;
                                const res = await compressKgImageFileToDataUrl(file);
                                if (res.dataUrl) {
                                  const nextPages = [...editingStory.pages];
                                  nextPages[idx] = { ...pg, customImageUrl: res.dataUrl };
                                  setEditingStory({ ...editingStory, pages: nextPages });
                                }
                              }}
                            />
                          </label>

                          <label className="px-2.5 py-1.5 rounded-xl bg-violet-600 text-white text-[10px] font-black cursor-pointer flex items-center gap-1">
                            <Volume2 className="w-3 h-3" />
                            <span>{pg.customAudioUrl ? 'Replace Audio' : 'Page Audio'}</span>
                            <input
                              type="file"
                              accept="audio/*"
                              className="hidden"
                              onChange={async (ev) => {
                                const file = ev.target.files?.[0];
                                if (!file) return;
                                const res = await readKgAudioFileToDataUrl(file);
                                if (res.dataUrl) {
                                  const nextPages = [...editingStory.pages];
                                  nextPages[idx] = { ...pg, customAudioUrl: res.dataUrl };
                                  setEditingStory({ ...editingStory, pages: nextPages });
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingStory.published}
                    onChange={(e) =>
                      setEditingStory({ ...editingStory, published: e.target.checked })
                    }
                  />
                  <span>Publish Immediately</span>
                </label>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs cursor-pointer"
                >
                  Save Picture Story
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredStories.map((story) => (
              <div
                key={story.id}
                className={`bg-white rounded-3xl p-4 border-2 shadow-xs space-y-3 ${
                  story.published ? 'border-slate-200' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <KgPictureAssetView
                    asset={getPictureAssetById(story.heroPictureId, pictureLibrary)}
                    customImageUrl={story.customImageUrl}
                    size="xs"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 text-[10px] font-black">
                        {story.kgClass}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-900 text-[10px] font-black">
                        {story.language}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          story.published
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {story.published ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                    <h4 className="text-base font-display font-black text-slate-900 mt-1">
                      {story.title}
                    </h4>
                    <p className="text-xs font-bold text-slate-500">
                      {story.pages.length} illustrated pages • {story.topic}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void kgAudioService.playSequence(
                          story.pages.map((pg) => ({
                            text: pg.text,
                            audioUrl: pg.customAudioUrl,
                          })),
                          {
                            lang: story.language,
                            customFullAudioUrl: story.customAudioUrl,
                            onError: (msg) => setStatusBanner({ type: 'error', message: msg }),
                          }
                        )
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-sky-50 text-sky-900 text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Narrate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingStory(story)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleKgLearningItemPublishState('story', story.id, !story.published);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        story.published
                          ? 'bg-amber-100 text-amber-950'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {story.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteKgLearningItem('story', story.id);
                      }}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4B: DRAWING & COLOURING TEMPLATES CMS                             */}
      {/* ===================================================================== */}
      {activeTab === 'drawing_templates' && (
        <div className="space-y-4">
          {editingDrawing && (
            <form
              onSubmit={handleSaveDrawingForm}
              className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-pink-300 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-display font-black text-slate-900">
                  Add / Edit Drawing &amp; Colouring Template
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingDrawing(null)}
                  className="text-xs font-black text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>KG Class</span>
                  <select
                    value={editingDrawing.kgClass}
                    onChange={(e) =>
                      setEditingDrawing({
                        ...editingDrawing,
                        kgClass: e.target.value as KgClassLevel,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {getKgClassDisplayLabel(c)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Category</span>
                  <select
                    value={editingDrawing.category}
                    onChange={(e) =>
                      setEditingDrawing({
                        ...editingDrawing,
                        category: e.target.value as KgDrawingCategoryId,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_DRAWING_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.emoji} {cat.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Activity Mode</span>
                  <select
                    value={editingDrawing.activityType}
                    onChange={(e) =>
                      setEditingDrawing({
                        ...editingDrawing,
                        activityType: e.target.value as KgDrawingActivityMode,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value="colouring">Free Colouring</option>
                    <option value="guided_step">Step-by-Step Guided</option>
                    <option value="connect_dots">Connect the Dots</option>
                    <option value="pattern_colour">Pattern Colouring</option>
                    <option value="creative_challenge">Creative Drawing Scene</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Emoji Icon</span>
                  <input
                    type="text"
                    value={editingDrawing.emoji}
                    onChange={(e) =>
                      setEditingDrawing({ ...editingDrawing, emoji: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Title (English) *</span>
                  <input
                    type="text"
                    required
                    value={editingDrawing.title}
                    onChange={(e) =>
                      setEditingDrawing({ ...editingDrawing, title: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Title (Hindi)</span>
                  <input
                    type="text"
                    value={editingDrawing.titleHi}
                    onChange={(e) =>
                      setEditingDrawing({ ...editingDrawing, titleHi: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Title (Marathi)</span>
                  <input
                    type="text"
                    value={editingDrawing.titleMr}
                    onChange={(e) =>
                      setEditingDrawing({ ...editingDrawing, titleMr: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Instruction (English)</span>
                  <input
                    type="text"
                    value={editingDrawing.instruction}
                    onChange={(e) =>
                      setEditingDrawing({ ...editingDrawing, instruction: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Instruction (Hindi)</span>
                  <input
                    type="text"
                    value={editingDrawing.instructionHi}
                    onChange={(e) =>
                      setEditingDrawing({ ...editingDrawing, instructionHi: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Instruction (Marathi)</span>
                  <input
                    type="text"
                    value={editingDrawing.instructionMr}
                    onChange={(e) =>
                      setEditingDrawing({ ...editingDrawing, instructionMr: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>SVG Colouring Outline XML (800×600 viewBox)</span>
                  <textarea
                    rows={4}
                    value={editingDrawing.svgOutline}
                    onChange={(e) =>
                      setEditingDrawing({ ...editingDrawing, svgOutline: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-[11px]"
                  />
                </label>

                <div className="space-y-2">
                  <label className="space-y-1 text-xs font-black text-slate-700 block">
                    <span>Guided Drawing Steps (1 step per line, optional)</span>
                    <textarea
                      rows={3}
                      value={guidedStepsText}
                      onChange={(e) => setGuidedStepsText(e.target.value)}
                      placeholder="Step 1: Draw a big circle..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-xs"
                    />
                  </label>

                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-pink-400 bg-pink-50 text-pink-950 text-xs font-black cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>
                      {editingDrawing.customImageUrl
                        ? 'Replace Custom Outline Image'
                        : 'Upload Custom Outline Image (opt)'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        const res = await compressKgImageFileToDataUrl(file);
                        if (res.dataUrl) {
                          setEditingDrawing({ ...editingDrawing, customImageUrl: res.dataUrl });
                        } else if (res.error) {
                          setStatusBanner({ type: 'error', message: res.error });
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingDrawing.published}
                    onChange={(e) =>
                      setEditingDrawing({ ...editingDrawing, published: e.target.checked })
                    }
                  />
                  <span>Publish Immediately</span>
                </label>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white font-black text-xs cursor-pointer"
                >
                  Save Drawing Template
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDrawings.map((tpl) => (
              <div
                key={tpl.id}
                className={`bg-white rounded-3xl p-4 border-2 shadow-xs space-y-3 ${
                  tpl.published ? 'border-slate-200' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                    {tpl.customImageUrl ? (
                      <img
                        src={tpl.customImageUrl}
                        alt={tpl.title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div
                        className="w-full h-full p-1 [&>svg]:w-full [&>svg]:h-full"
                        dangerouslySetInnerHTML={{ __html: tpl.svgOutline }}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-pink-100 text-pink-900 text-[10px] font-black">
                        {tpl.kgClass}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-black">
                        {tpl.activityType.replace(/_/g, ' ')}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          tpl.published
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {tpl.published ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                    <h4 className="text-sm font-display font-black text-slate-900 mt-1 truncate">
                      {tpl.emoji} {tpl.title}
                    </h4>
                    <p className="text-[11px] font-bold text-slate-500 truncate">
                      {tpl.instruction}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEditDrawing(tpl)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleKgLearningItemPublishState(
                          'drawing_template',
                          tpl.id,
                          !tpl.published
                        );
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        tpl.published
                          ? 'bg-amber-100 text-amber-950'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {tpl.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteKgLearningItem('drawing_template', tpl.id);
                      }}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-700 cursor-pointer"
                      title="Delete Drawing Template"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4C: PUZZLES & BRAIN GAMES CMS                                     */}
      {/* ===================================================================== */}
      {activeTab === 'puzzles' && (
        <div className="space-y-4">
          {editingPuzzle && (
            <form
              onSubmit={handleSavePuzzleForm}
              className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-indigo-300 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-display font-black text-slate-900">
                  Add / Edit Kindergarten Puzzle &amp; Brain Game
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingPuzzle(null)}
                  className="text-xs font-black text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>KG Class</span>
                  <select
                    value={editingPuzzle.kgClass}
                    onChange={(e) =>
                      setEditingPuzzle({
                        ...editingPuzzle,
                        kgClass: e.target.value as KgClassLevel,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {getKgClassDisplayLabel(c)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Puzzle Type</span>
                  <select
                    value={editingPuzzle.puzzleType}
                    onChange={(e) =>
                      setEditingPuzzle({
                        ...editingPuzzle,
                        puzzleType: e.target.value as KgPuzzleActivityType,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {(Object.keys(KG_PUZZLE_TYPE_META) as KgPuzzleActivityType[]).map((pt) => (
                      <option key={pt} value={pt}>
                        {KG_PUZZLE_TYPE_META[pt].emoji} {KG_PUZZLE_TYPE_META[pt].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Difficulty Tier</span>
                  <select
                    value={editingPuzzle.difficulty}
                    onChange={(e) =>
                      setEditingPuzzle({
                        ...editingPuzzle,
                        difficulty: e.target.value as KgPuzzleDifficulty,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="challenging">Challenging</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Emoji Icon</span>
                  <input
                    type="text"
                    value={editingPuzzle.emoji}
                    onChange={(e) =>
                      setEditingPuzzle({ ...editingPuzzle, emoji: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Puzzle Title (English) *</span>
                  <input
                    type="text"
                    required
                    value={editingPuzzle.title}
                    onChange={(e) =>
                      setEditingPuzzle({ ...editingPuzzle, title: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Puzzle Title (Hindi)</span>
                  <input
                    type="text"
                    value={editingPuzzle.titleHi}
                    onChange={(e) =>
                      setEditingPuzzle({ ...editingPuzzle, titleHi: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Puzzle Title (Marathi)</span>
                  <input
                    type="text"
                    value={editingPuzzle.titleMr}
                    onChange={(e) =>
                      setEditingPuzzle({ ...editingPuzzle, titleMr: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Child Instruction (English)</span>
                  <input
                    type="text"
                    value={editingPuzzle.instruction}
                    onChange={(e) =>
                      setEditingPuzzle({ ...editingPuzzle, instruction: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Child Instruction (Hindi)</span>
                  <input
                    type="text"
                    value={editingPuzzle.instructionHi}
                    onChange={(e) =>
                      setEditingPuzzle({ ...editingPuzzle, instructionHi: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Child Instruction (Marathi)</span>
                  <input
                    type="text"
                    value={editingPuzzle.instructionMr}
                    onChange={(e) =>
                      setEditingPuzzle({ ...editingPuzzle, instructionMr: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              {Array.isArray(editingPuzzle.options) && editingPuzzle.options.length > 0 && (
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <span className="text-xs font-black uppercase text-slate-700 block">
                    Visual Puzzle Choices ({editingPuzzle.options.length})
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {editingPuzzle.options.map((opt, idx) => (
                      <div
                        key={opt.id}
                        className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                      >
                        <input
                          type="text"
                          value={opt.label}
                          onChange={(e) => {
                            const nextOpts = [...(editingPuzzle.options || [])];
                            nextOpts[idx] = { ...opt, label: e.target.value };
                            setEditingPuzzle({ ...editingPuzzle, options: nextOpts });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                        />
                        <select
                          value={opt.pictureId || ''}
                          onChange={(e) => {
                            const nextOpts = [...(editingPuzzle.options || [])];
                            nextOpts[idx] = { ...opt, pictureId: e.target.value || undefined };
                            setEditingPuzzle({ ...editingPuzzle, options: nextOpts });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                        >
                          <option value="">No Picture</option>
                          {pictureLibrary.map((pic) => (
                            <option key={pic.id} value={pic.id}>
                              {pic.title} ({pic.word})
                            </option>
                          ))}
                        </select>
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-black text-emerald-900 cursor-pointer">
                          <input
                            type="radio"
                            name="puzzleCorrectOption"
                            checked={opt.isCorrect}
                            onChange={() => {
                              const nextOpts = (editingPuzzle.options || []).map((o, i) => ({
                                ...o,
                                isCorrect: i === idx,
                              }));
                              setEditingPuzzle({ ...editingPuzzle, options: nextOpts });
                            }}
                          />
                          <span>Correct Choice</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPuzzle.published}
                    onChange={(e) =>
                      setEditingPuzzle({ ...editingPuzzle, published: e.target.checked })
                    }
                  />
                  <span>Publish Immediately</span>
                </label>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs cursor-pointer"
                >
                  Save Puzzle Activity
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPuzzles.map((puz) => (
              <div
                key={puz.id}
                className={`bg-white rounded-3xl p-4 border-2 shadow-xs space-y-3 ${
                  puz.published ? 'border-slate-200' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 text-[10px] font-black">
                      {puz.kgClass}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-900 text-[10px] font-black uppercase">
                      {puz.difficulty}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-black">
                      {KG_PUZZLE_TYPE_META[puz.puzzleType]?.label}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                        puz.published
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-amber-200 text-amber-950'
                      }`}
                    >
                      {puz.published ? 'Published' : 'Unpublished'}
                    </span>
                  </div>
                  <h4 className="text-sm font-display font-black text-slate-900 mt-1">
                    {puz.emoji} {puz.title}
                  </h4>
                  <p className="text-[11px] font-bold text-slate-500 line-clamp-2">
                    {puz.instruction}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingPuzzle(puz)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleKgLearningItemPublishState(
                          'puzzle_activity',
                          puz.id,
                          !puz.published
                        );
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        puz.published
                          ? 'bg-amber-100 text-amber-950'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {puz.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteKgLearningItem('puzzle_activity', puz.id);
                      }}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-700 cursor-pointer"
                      title="Delete Puzzle"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4D: PRACTICE & ASSESSMENT QUESTIONS CMS (INCL. COMPUTER BASICS)   */}
      {/* ===================================================================== */}
      {activeTab === 'questions' && (
        <div className="space-y-4">
          {editingQuestion && (
            <form
              onSubmit={handleSaveQuestionForm}
              className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-emerald-300 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-display font-black text-slate-900">
                  Add / Edit KG Practice or Assessment Question
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingQuestion(null)}
                  className="text-xs font-black text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>KG Class</span>
                  <select
                    value={editingQuestion.kgClass}
                    onChange={(e) =>
                      setEditingQuestion({
                        ...editingQuestion,
                        kgClass: e.target.value as KgClassLevel,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {getKgClassDisplayLabel(c)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Subject</span>
                  <select
                    value={editingQuestion.subject}
                    onChange={(e) => {
                      const nextSubj = e.target.value as KgSubjectId;
                      setEditingQuestion({
                        ...editingQuestion,
                        subject: nextSubj,
                        audioLang: getSubjectAudioLang(nextSubj),
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_ALL_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Question Type</span>
                  <select
                    value={editingQuestion.kind}
                    onChange={(e) =>
                      setEditingQuestion({
                        ...editingQuestion,
                        kind: e.target.value as 'practice' | 'assessment',
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value="practice">Practice Exercise</option>
                    <option value="assessment">Visual Assessment Quiz</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Question Prompt *</span>
                  <input
                    type="text"
                    required
                    value={editingQuestion.prompt}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, prompt: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Prompt Picture (Optional)</span>
                  <select
                    value={editingQuestion.promptPictureId || ''}
                    onChange={(e) =>
                      setEditingQuestion({
                        ...editingQuestion,
                        promptPictureId: e.target.value || undefined,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value="">None</option>
                    {pictureLibrary.map((pic) => (
                      <option key={pic.id} value={pic.id}>
                        {pic.title} ({pic.word})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Audio Script</span>
                  <input
                    type="text"
                    value={editingQuestion.audioText}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, audioText: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Encouragement Message</span>
                  <input
                    type="text"
                    value={editingQuestion.encouragement}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, encouragement: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                {editingQuestion.options.map((opt, idx) => (
                  <div
                    key={opt.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <input
                      type="text"
                      required
                      value={opt.label}
                      placeholder={`Option ${idx + 1} label`}
                      onChange={(e) => {
                        const nextOpts = [...editingQuestion.options];
                        nextOpts[idx] = { ...opt, label: e.target.value };
                        setEditingQuestion({ ...editingQuestion, options: nextOpts });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                    />
                    <select
                      value={opt.pictureId || ''}
                      onChange={(e) => {
                        const nextOpts = [...editingQuestion.options];
                        nextOpts[idx] = { ...opt, pictureId: e.target.value || undefined };
                        setEditingQuestion({ ...editingQuestion, options: nextOpts });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option value="">No Option Picture</option>
                      {pictureLibrary.map((pic) => (
                        <option key={pic.id} value={pic.id}>
                          {pic.title} ({pic.word})
                        </option>
                      ))}
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-black text-emerald-900 cursor-pointer">
                      <input
                        type="radio"
                        name="kgQuestionCorrectOption"
                        checked={opt.isCorrect}
                        onChange={() => {
                          const nextOpts = editingQuestion.options.map((o, i) => ({
                            ...o,
                            isCorrect: i === idx,
                          }));
                          setEditingQuestion({ ...editingQuestion, options: nextOpts });
                        }}
                      />
                      <span>Correct Answer</span>
                    </label>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingQuestion.published !== false}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, published: e.target.checked })
                    }
                  />
                  <span>Publish Immediately</span>
                </label>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs cursor-pointer"
                >
                  Save Question
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredQuestions.slice(0, 60).map((q) => (
              <div
                key={q.id}
                className={`bg-white rounded-3xl p-4 border-2 shadow-xs space-y-3 ${
                  q.published !== false ? 'border-slate-200' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  {q.promptPictureId && (
                    <KgPictureAssetView
                      asset={getPictureAssetById(q.promptPictureId, pictureLibrary)}
                      size="xs"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 text-[10px] font-black">
                        {q.kgClass}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-black">
                        {q.subject}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-violet-100 text-violet-900 text-[10px] font-black uppercase">
                        {q.kind}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          q.published !== false
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {q.published !== false ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                    <h4 className="text-sm font-display font-black text-slate-900 mt-1">
                      {q.prompt}
                    </h4>
                    <p className="text-[11px] font-bold text-slate-500 truncate">
                      Options: {q.options.map((o) => (o.isCorrect ? `✓ ${o.label}` : o.label)).join(' • ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingQuestion(q)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleKgLearningItemPublishState(
                          q.kind === 'assessment' ? 'assessment_question' : 'practice_question',
                          q.id,
                          q.published === false
                        );
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        q.published !== false
                          ? 'bg-amber-100 text-amber-950'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {q.published !== false ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteKgLearningItem(
                          q.kind === 'assessment' ? 'assessment_question' : 'practice_question',
                          q.id
                        );
                      }}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-700 cursor-pointer"
                      title="Delete Question"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4E: REVISION ACTIVITIES CMS                                       */}
      {/* ===================================================================== */}
      {activeTab === 'revision_activities' && (
        <div className="space-y-4">
          {editingRevision && (
            <form
              onSubmit={handleSaveRevisionForm}
              className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-amber-300 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-display font-black text-slate-900">
                  Add / Edit Kindergarten Revision Activity
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingRevision(null)}
                  className="text-xs font-black text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>KG Class</span>
                  <select
                    value={editingRevision.kgClass}
                    onChange={(e) =>
                      setEditingRevision({
                        ...editingRevision,
                        kgClass: e.target.value as KgClassLevel,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {getKgClassDisplayLabel(c)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>KG Subject (13 Subjects)</span>
                  <select
                    value={editingRevision.subject}
                    onChange={(e) => {
                      const nextSubj = e.target.value as KgSubjectId;
                      setEditingRevision({
                        ...editingRevision,
                        subject: nextSubj,
                        audioLang: getSubjectAudioLang(nextSubj),
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_13_CURRICULUM_SUBJECTS.map((s) => (
                      <option key={s.subjectId} value={s.subjectId}>
                        {s.emoji} {s.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Challenge Format</span>
                  <select
                    value={editingRevision.activityType}
                    onChange={(e) =>
                      setEditingRevision({
                        ...editingRevision,
                        activityType: e.target.value as KgPhase5ChallengeFormat,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value="mcq">Multiple Choice (MCQ)</option>
                    <option value="picture_id">Picture Identification</option>
                    <option value="listen_identify">Listen &amp; Identify</option>
                    <option value="counting_letters">Counting / Letters</option>
                    <option value="sequencing">Sequencing / Order</option>
                    <option value="reasoning">Logic / Reasoning</option>
                    <option value="practical_drawing">Drawing / Colour Recall</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Audio Language</span>
                  <select
                    value={editingRevision.audioLang || 'en-IN'}
                    onChange={(e) =>
                      setEditingRevision({
                        ...editingRevision,
                        audioLang: e.target.value as 'en-IN' | 'hi-IN' | 'mr-IN',
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value="en-IN">English (en-IN)</option>
                    <option value="hi-IN">Hindi (hi-IN)</option>
                    <option value="mr-IN">Marathi (mr-IN)</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Activity Title *</span>
                  <input
                    type="text"
                    required
                    value={editingRevision.title}
                    onChange={(e) =>
                      setEditingRevision({ ...editingRevision, title: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Child-Friendly Prompt *</span>
                  <input
                    type="text"
                    required
                    value={editingRevision.prompt}
                    onChange={(e) =>
                      setEditingRevision({ ...editingRevision, prompt: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Prompt Picture</span>
                  <select
                    value={editingRevision.promptPictureId || ''}
                    onChange={(e) =>
                      setEditingRevision({
                        ...editingRevision,
                        promptPictureId: e.target.value || undefined,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value="">None</option>
                    {pictureLibrary.map((pic) => (
                      <option key={pic.id} value={pic.id}>
                        {pic.title} ({pic.word})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Audio Script + Custom Clip</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editingRevision.audioText}
                      onChange={(e) =>
                        setEditingRevision({ ...editingRevision, audioText: e.target.value })
                      }
                      placeholder="Spoken sentence for TTS..."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 font-bold"
                    />
                    <label className="px-3 py-2 rounded-xl bg-amber-100 text-amber-950 text-[11px] font-black cursor-pointer shrink-0">
                      <span>{editingRevision.customAudioUrl ? 'Clip Set' : 'Audio'}</span>
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={async (ev) => {
                          const file = ev.target.files?.[0];
                          if (!file) return;
                          const res = await readKgAudioFileToDataUrl(file);
                          if (res.dataUrl) {
                            setEditingRevision({ ...editingRevision, customAudioUrl: res.dataUrl });
                          } else if (res.error) {
                            setStatusBanner({ type: 'error', message: res.error });
                          }
                        }}
                      />
                    </label>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                {editingRevision.options.map((opt, idx) => (
                  <div
                    key={opt.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <input
                      type="text"
                      required
                      value={opt.label}
                      placeholder={`Choice ${idx + 1}`}
                      onChange={(e) => {
                        const nextOpts = [...editingRevision.options];
                        nextOpts[idx] = { ...opt, label: e.target.value };
                        setEditingRevision({ ...editingRevision, options: nextOpts });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                    />
                    <select
                      value={opt.pictureId || ''}
                      onChange={(e) => {
                        const nextOpts = [...editingRevision.options];
                        nextOpts[idx] = { ...opt, pictureId: e.target.value || undefined };
                        setEditingRevision({ ...editingRevision, options: nextOpts });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option value="">No Picture</option>
                      {pictureLibrary.map((pic) => (
                        <option key={pic.id} value={pic.id}>
                          {pic.title} ({pic.word})
                        </option>
                      ))}
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-black text-emerald-900 cursor-pointer">
                      <input
                        type="radio"
                        name="kgRevCorrectOption"
                        checked={opt.isCorrect}
                        onChange={() => {
                          const nextOpts = editingRevision.options.map((o, i) => ({
                            ...o,
                            isCorrect: i === idx,
                          }));
                          setEditingRevision({ ...editingRevision, options: nextOpts });
                        }}
                      />
                      <span>Correct Answer</span>
                    </label>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingRevision.published}
                      onChange={(e) =>
                        setEditingRevision({ ...editingRevision, published: e.target.checked })
                      }
                    />
                    <span>Publish Immediately</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingRevision.isMixedChallenge)}
                      onChange={(e) =>
                        setEditingRevision({
                          ...editingRevision,
                          isMixedChallenge: e.target.checked,
                        })
                      }
                    />
                    <span>Include in Mixed Challenge</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs cursor-pointer"
                >
                  Save Revision Activity
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRevisions.map((rev) => (
              <div
                key={rev.id}
                className={`bg-white rounded-3xl p-4 border-2 shadow-xs space-y-3 ${
                  rev.published ? 'border-slate-200' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  {rev.promptPictureId && (
                    <KgPictureAssetView
                      asset={getPictureAssetById(rev.promptPictureId, pictureLibrary)}
                      size="xs"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 text-[10px] font-black">
                        {rev.kgClass}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-black">
                        {rev.subject}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                        {rev.activityType.replace(/_/g, ' ')}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          rev.published
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {rev.published ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                    <h4 className="text-sm font-display font-black text-slate-900 mt-1">
                      {rev.title}
                    </h4>
                    <p className="text-[11px] font-bold text-slate-600 truncate">
                      {rev.prompt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingRevision(rev)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleKgLearningItemPublishState(
                          'revision_activity',
                          rev.id,
                          !rev.published
                        );
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        rev.published
                          ? 'bg-amber-100 text-amber-950'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {rev.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteKgLearningItem('revision_activity', rev.id);
                      }}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-700 cursor-pointer"
                      title="Delete Revision Activity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4F: KINDERGARTEN FINAL ASSESSMENTS CMS                            */}
      {/* ===================================================================== */}
      {activeTab === 'final_assessment_items' && (
        <div className="space-y-4">
          {editingFinalItem && (
            <form
              onSubmit={handleSaveFinalItemForm}
              className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-rose-300 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-display font-black text-slate-900">
                  Add / Edit Kindergarten Final Assessment Item
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingFinalItem(null)}
                  className="text-xs font-black text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>KG Class</span>
                  <select
                    value={editingFinalItem.kgClass}
                    onChange={(e) =>
                      setEditingFinalItem({
                        ...editingFinalItem,
                        kgClass: e.target.value as KgClassLevel,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {getKgClassDisplayLabel(c)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>KG Subject (13 Subjects)</span>
                  <select
                    value={editingFinalItem.subject}
                    onChange={(e) => {
                      const nextSubj = e.target.value as KgSubjectId;
                      setEditingFinalItem({
                        ...editingFinalItem,
                        subject: nextSubj,
                        audioLang: getSubjectAudioLang(nextSubj),
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_13_CURRICULUM_SUBJECTS.map((s) => (
                      <option key={s.subjectId} value={s.subjectId}>
                        {s.emoji} {s.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Assessment Format</span>
                  <select
                    value={editingFinalItem.questionFormat}
                    onChange={(e) =>
                      setEditingFinalItem({
                        ...editingFinalItem,
                        questionFormat: e.target.value as KgPhase5ChallengeFormat,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value="mcq">Multiple Choice (MCQ)</option>
                    <option value="picture_id">Picture Identification</option>
                    <option value="listen_identify">Listen &amp; Identify</option>
                    <option value="counting_letters">Counting / Letters</option>
                    <option value="sequencing">Sequencing</option>
                    <option value="reasoning">Logic / Reasoning</option>
                    <option value="practical_drawing">Drawing / Colour Check</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Audio Language</span>
                  <select
                    value={editingFinalItem.audioLang || 'en-IN'}
                    onChange={(e) =>
                      setEditingFinalItem({
                        ...editingFinalItem,
                        audioLang: e.target.value as 'en-IN' | 'hi-IN' | 'mr-IN',
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value="en-IN">English (en-IN)</option>
                    <option value="hi-IN">Hindi (hi-IN)</option>
                    <option value="mr-IN">Marathi (mr-IN)</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Question Title *</span>
                  <input
                    type="text"
                    required
                    value={editingFinalItem.title}
                    onChange={(e) =>
                      setEditingFinalItem({ ...editingFinalItem, title: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Prompt *</span>
                  <input
                    type="text"
                    required
                    value={editingFinalItem.prompt}
                    onChange={(e) =>
                      setEditingFinalItem({ ...editingFinalItem, prompt: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Prompt Picture</span>
                  <select
                    value={editingFinalItem.promptPictureId || ''}
                    onChange={(e) =>
                      setEditingFinalItem({
                        ...editingFinalItem,
                        promptPictureId: e.target.value || undefined,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value="">None</option>
                    {pictureLibrary.map((pic) => (
                      <option key={pic.id} value={pic.id}>
                        {pic.title} ({pic.word})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Audio Script + Custom Clip</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editingFinalItem.audioText}
                      onChange={(e) =>
                        setEditingFinalItem({ ...editingFinalItem, audioText: e.target.value })
                      }
                      placeholder="Spoken sentence for TTS..."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 font-bold"
                    />
                    <label className="px-3 py-2 rounded-xl bg-rose-100 text-rose-950 text-[11px] font-black cursor-pointer shrink-0">
                      <span>{editingFinalItem.customAudioUrl ? 'Clip Set' : 'Audio'}</span>
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={async (ev) => {
                          const file = ev.target.files?.[0];
                          if (!file) return;
                          const res = await readKgAudioFileToDataUrl(file);
                          if (res.dataUrl) {
                            setEditingFinalItem({
                              ...editingFinalItem,
                              customAudioUrl: res.dataUrl,
                            });
                          } else if (res.error) {
                            setStatusBanner({ type: 'error', message: res.error });
                          }
                        }}
                      />
                    </label>
                  </div>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                {editingFinalItem.options.map((opt, idx) => (
                  <div
                    key={opt.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                  >
                    <input
                      type="text"
                      required
                      value={opt.label}
                      placeholder={`Option ${idx + 1}`}
                      onChange={(e) => {
                        const nextOpts = [...editingFinalItem.options];
                        nextOpts[idx] = { ...opt, label: e.target.value };
                        setEditingFinalItem({ ...editingFinalItem, options: nextOpts });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                    />
                    <select
                      value={opt.pictureId || ''}
                      onChange={(e) => {
                        const nextOpts = [...editingFinalItem.options];
                        nextOpts[idx] = { ...opt, pictureId: e.target.value || undefined };
                        setEditingFinalItem({ ...editingFinalItem, options: nextOpts });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option value="">No Picture</option>
                      {pictureLibrary.map((pic) => (
                        <option key={pic.id} value={pic.id}>
                          {pic.title} ({pic.word})
                        </option>
                      ))}
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-black text-emerald-900 cursor-pointer">
                      <input
                        type="radio"
                        name="kgFinalCorrectOption"
                        checked={opt.isCorrect}
                        onChange={() => {
                          const nextOpts = editingFinalItem.options.map((o, i) => ({
                            ...o,
                            isCorrect: i === idx,
                          }));
                          setEditingFinalItem({ ...editingFinalItem, options: nextOpts });
                        }}
                      />
                      <span>Correct Answer</span>
                    </label>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-black text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingFinalItem.published}
                    onChange={(e) =>
                      setEditingFinalItem({ ...editingFinalItem, published: e.target.checked })
                    }
                  />
                  <span>Publish Immediately</span>
                </label>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs cursor-pointer"
                >
                  Save Final Assessment Item
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFinalItems.map((fi) => (
              <div
                key={fi.id}
                className={`bg-white rounded-3xl p-4 border-2 shadow-xs space-y-3 ${
                  fi.published ? 'border-slate-200' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  {fi.promptPictureId && (
                    <KgPictureAssetView
                      asset={getPictureAssetById(fi.promptPictureId, pictureLibrary)}
                      size="xs"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 text-[10px] font-black">
                        {fi.kgClass}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-black">
                        {fi.subject}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-900 text-[10px] font-black uppercase">
                        {fi.questionFormat.replace(/_/g, ' ')}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          fi.published
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {fi.published ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                    <h4 className="text-sm font-display font-black text-slate-900 mt-1">
                      {fi.title}
                    </h4>
                    <p className="text-[11px] font-bold text-slate-600 truncate">
                      {fi.prompt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingFinalItem(fi)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleKgLearningItemPublishState(
                          'final_assessment_item',
                          fi.id,
                          !fi.published
                        );
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        fi.published
                          ? 'bg-amber-100 text-amber-950'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {fi.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteKgLearningItem('final_assessment_item', fi.id);
                      }}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-700 cursor-pointer"
                      title="Delete Final Assessment Item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 5: REUSABLE CENTRAL EDUCATIONAL PICTURE LIBRARY                   */}
      {/* ===================================================================== */}
      {activeTab === 'picture_library' && (
        <div className="space-y-4">
          {editingPicture && (
            <form
              onSubmit={handleSavePictureForm}
              className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-indigo-300 shadow-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-display font-black text-slate-900">
                  Add / Edit Picture Asset in Central Library
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingPicture(null)}
                  className="text-xs font-black text-slate-500 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Picture Title *</span>
                  <input
                    type="text"
                    required
                    value={editingPicture.title}
                    onChange={(e) =>
                      setEditingPicture({ ...editingPicture, title: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Picture Word *</span>
                  <input
                    type="text"
                    required
                    value={editingPicture.word}
                    onChange={(e) =>
                      setEditingPicture({ ...editingPicture, word: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Category</span>
                  <select
                    value={editingPicture.category}
                    onChange={(e) =>
                      setEditingPicture({
                        ...editingPicture,
                        category: e.target.value as KgPictureCategory,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  >
                    {KG_PICTURE_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.emoji} {cat.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Marathi Label (मराठी नाव)</span>
                  <input
                    type="text"
                    value={editingPicture.marathiWord || ''}
                    placeholder="उदा. आंबा"
                    onChange={(e) =>
                      setEditingPicture({ ...editingPicture, marathiWord: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Hindi Label (हिंदी नाम)</span>
                  <input
                    type="text"
                    value={editingPicture.hindiWord || ''}
                    placeholder="उदा. आम"
                    onChange={(e) =>
                      setEditingPicture({ ...editingPicture, hindiWord: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Phonics / Educational Cue</span>
                  <input
                    type="text"
                    value={editingPicture.phonicsCue || ''}
                    onChange={(e) =>
                      setEditingPicture({ ...editingPicture, phonicsCue: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs font-black text-slate-700">
                  <span>Alt Text Description</span>
                  <input
                    type="text"
                    value={editingPicture.altText}
                    onChange={(e) =>
                      setEditingPicture({ ...editingPicture, altText: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                  />
                </label>
              </div>

              {/* Upload / Replace Picture + Custom Audio (EN, MR, HI) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-2">
                  <KgPictureAssetView asset={editingPicture} size="xs" />
                  <label className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-black cursor-pointer flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{editingPicture.customImageUrl ? 'Replace Image' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        const res = await compressKgImageFileToDataUrl(file);
                        if (res.dataUrl) {
                          setEditingPicture({ ...editingPicture, customImageUrl: res.dataUrl });
                        } else if (res.error) {
                          setStatusBanner({ type: 'error', message: res.error });
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="p-3 rounded-2xl bg-violet-50 border border-violet-200 flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold text-violet-950 truncate">
                    {editingPicture.customAudioUrl ? 'English audio set' : 'EN Audio (opt)'}
                  </div>
                  <label className="px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-black cursor-pointer flex items-center gap-1 shrink-0">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>EN Clip</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        const res = await readKgAudioFileToDataUrl(file);
                        if (res.dataUrl) {
                          setEditingPicture({ ...editingPicture, customAudioUrl: res.dataUrl });
                        } else if (res.error) {
                          setStatusBanner({ type: 'error', message: res.error });
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold text-amber-950 truncate">
                    {editingPicture.marathiAudioUrl ? 'Marathi audio set' : 'MR Audio (opt)'}
                  </div>
                  <label className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-black cursor-pointer flex items-center gap-1 shrink-0">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>MR Clip</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        const res = await readKgAudioFileToDataUrl(file);
                        if (res.dataUrl) {
                          setEditingPicture({ ...editingPicture, marathiAudioUrl: res.dataUrl });
                        } else if (res.error) {
                          setStatusBanner({ type: 'error', message: res.error });
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold text-emerald-950 truncate">
                    {editingPicture.hindiAudioUrl ? 'Hindi audio set' : 'HI Audio (opt)'}
                  </div>
                  <label className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black cursor-pointer flex items-center gap-1 shrink-0">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>HI Clip</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        if (!file) return;
                        const res = await readKgAudioFileToDataUrl(file);
                        if (res.dataUrl) {
                          setEditingPicture({ ...editingPicture, hindiAudioUrl: res.dataUrl });
                        } else if (res.error) {
                          setStatusBanner({ type: 'error', message: res.error });
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Class Tags */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-3 text-xs font-black text-slate-800">
                  <span>Age Groups:</span>
                  {KG_CLASSES.map((cls) => {
                    const checked = editingPicture.ageTags.includes(cls);
                    return (
                      <label key={cls} className="inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const nextTags = e.target.checked
                              ? Array.from(new Set([...editingPicture.ageTags, cls]))
                              : editingPicture.ageTags.filter((t) => t !== cls);
                            setEditingPicture({ ...editingPicture, ageTags: nextTags });
                          }}
                        />
                        <span>{cls}</span>
                      </label>
                    );
                  })}
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs cursor-pointer"
                >
                  Save Picture Asset
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredPictures.map((pic) => (
              <div
                key={pic.id}
                className={`bg-white rounded-3xl p-4 border-2 shadow-xs flex flex-col justify-between gap-3 ${
                  pic.published ? 'border-slate-200' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <KgPictureAssetView asset={pic} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          pic.approved
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-rose-100 text-rose-900'
                        }`}
                      >
                        {pic.approved ? 'Approved' : 'Pending'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                          pic.published
                            ? 'bg-sky-100 text-sky-900'
                            : 'bg-amber-200 text-amber-950'
                        }`}
                      >
                        {pic.published ? 'Published' : 'Hidden'}
                      </span>
                    </div>
                    <h4 className="text-sm font-display font-black text-slate-900 mt-1 truncate">
                      {pic.title}
                    </h4>
                    <p className="text-[11px] font-bold text-slate-500 truncate">
                      EN: {pic.word}
                      {pic.marathiWord ? ` • MR: ${pic.marathiWord}` : ''}
                      {pic.hindiWord ? ` • HI: ${pic.hindiWord}` : ''}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 truncate">
                      {pic.category.replace(/_/g, ' ')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingPicture(pic)}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit / Replace</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleKgPictureApprovalState(pic.id, !pic.approved);
                      }}
                      className="px-2 py-1.5 rounded-xl bg-emerald-50 text-emerald-900 text-[10px] font-black cursor-pointer"
                    >
                      {pic.approved ? 'Unapprove' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleKgPicturePublishState(pic.id, !pic.published);
                      }}
                      className={`px-2 py-1.5 rounded-xl text-[10px] font-black cursor-pointer ${
                        pic.published
                          ? 'bg-amber-100 text-amber-950'
                          : 'bg-sky-600 text-white'
                      }`}
                    >
                      {pic.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteKgPictureAsset(pic.id);
                      }}
                      className="p-1.5 rounded-xl bg-rose-50 text-rose-700 cursor-pointer"
                      title="Delete Picture"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
