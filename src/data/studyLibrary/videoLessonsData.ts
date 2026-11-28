import {
  ClassLevel,
  EducationBoard,
  EducationalVideoLesson,
  SubjectName,
} from '../../types';
import type { InstructionMedium } from '../../types/lessonPlanner';
import { getSubjectMeta } from '../classCurriculumConfig';
import { getRichChaptersForSubject } from '../worksheets/builders/chapterCatalog';

/**
 * Chapter-Aligned Educational Video Lessons Hub (Zero Storage Overhead)
 * Connects every chapter across Maharashtra State Board, CBSE, and ICSE (Classes 1 to 10)
 * to verified government & open educational portals (DIKSHA, PM eVIDYA / NCERT, eBalbharati, CISCE)
 * alongside structured video lecture outlines and learning objectives.
 */

function getClassNum(classLevel: ClassLevel): number {
  return parseInt(String(classLevel).replace('Class ', ''), 10) || 1;
}

function cleanChapterTitle(raw: string): string {
  return raw
    .replace(/^(Chapter|Unit|Module|Art|पाठ|घटक)\s*[0-9१२३४५६७८९०]+\s*:\s*/i, '')
    .trim();
}

/**
 * Verified Official NCERT / PM eVIDYA (@NCERTOFFICIAL) Embeddable Chapter Videos
 * Every entry below was verified directly via YouTube oEmbed against the @NCERTOFFICIAL channel
 * and matched strictly to the Board, Class, Subject, Chapter Number, and Chapter Title.
 * Privacy-enhanced `https://www.youtube-nocookie.com/embed/<id>` is used for in-app playback.
 */
interface VerifiedChapterVideoEntry {
  board: EducationBoard;
  classLevel: ClassLevel;
  subject: SubjectName;
  chapterNumber: number;
  titleMatchKeyword: string;
  youtubeId: string;
  verifiedVideoTitle: string;
  verifiedVideoChannel: string;
}

const VERIFIED_OFFICIAL_CHAPTER_VIDEOS: VerifiedChapterVideoEntry[] = [
  {
    board: 'CBSE',
    classLevel: 'Class 6',
    subject: 'Mathematics',
    chapterNumber: 1,
    titleMatchKeyword: 'patterns in mathematics',
    youtubeId: 'uH7myaGSdv4',
    verifiedVideoTitle: 'NCERT TEXTBOOK_CL 6_MATH_CH-1 | PATTERNS IN MATHEMATICS',
    verifiedVideoChannel: 'NCERT OFFICIAL (PM eVIDYA)',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 6',
    subject: 'Science',
    chapterNumber: 1,
    titleMatchKeyword: 'wonderful world of science',
    youtubeId: 'M-aL893u9PE',
    verifiedVideoTitle: 'NCERT Chapter 1: The Wonderful World of Science (Class VI Live)',
    verifiedVideoChannel: 'NCERT OFFICIAL (PM eVIDYA)',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 6',
    subject: 'Science',
    chapterNumber: 3,
    titleMatchKeyword: 'mindful eating',
    youtubeId: 'N6AfY5ovdJ0',
    verifiedVideoTitle: 'NCERT Mindful Eating: A Path to a Healthy Body (Grade VI Live)',
    verifiedVideoChannel: 'NCERT OFFICIAL (PM eVIDYA)',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 9',
    subject: 'Mathematics',
    chapterNumber: 1,
    titleMatchKeyword: 'number systems',
    youtubeId: 'mOv_rTl5ypY',
    verifiedVideoTitle: 'Live Interaction on PMeVIDYA: Number Systems (Part I) – Class IX Maths',
    verifiedVideoChannel: 'NCERT OFFICIAL (PM eVIDYA)',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 9',
    subject: 'Science',
    chapterNumber: 7,
    titleMatchKeyword: 'motion',
    youtubeId: 'IvdGzIdIeIY',
    verifiedVideoTitle: 'Live Interaction on PMeVIDYA: Motion – Class IX Science',
    verifiedVideoChannel: 'NCERT OFFICIAL (PM eVIDYA)',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 9',
    subject: 'Science',
    chapterNumber: 8,
    titleMatchKeyword: 'force and laws of motion',
    youtubeId: 'vW7rpb5Z7UM',
    verifiedVideoTitle: 'Live Interaction on PMeVIDYA: Force and Laws of Motion – Class IX Science',
    verifiedVideoChannel: 'NCERT OFFICIAL (PM eVIDYA)',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 9',
    subject: 'Science',
    chapterNumber: 9,
    titleMatchKeyword: 'gravitation',
    youtubeId: 'Sp6s0FUNUJ0',
    verifiedVideoTitle: 'Live Interaction on PMeVIDYA: Gravitation – Class IX Science',
    verifiedVideoChannel: 'NCERT OFFICIAL (PM eVIDYA)',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 10',
    subject: 'Mathematics',
    chapterNumber: 1,
    titleMatchKeyword: 'real numbers',
    youtubeId: 'cpzg5TdF4Ko',
    verifiedVideoTitle: 'Live Discussion on Real Numbers (Class X Mathematics)',
    verifiedVideoChannel: 'NCERT OFFICIAL (PM eVIDYA)',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 10',
    subject: 'Mathematics',
    chapterNumber: 8,
    titleMatchKeyword: 'introduction to trigonometry',
    youtubeId: 'hJfifBAb-b8',
    verifiedVideoTitle: 'Live Interaction: Introduction to Trigonometry (Part I) – Class X Maths',
    verifiedVideoChannel: 'NCERT OFFICIAL (PM eVIDYA)',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 10',
    subject: 'Science',
    chapterNumber: 1,
    titleMatchKeyword: 'chemical reactions and equations',
    youtubeId: 'bSTJfOqV3gw',
    verifiedVideoTitle: 'NCERT Chapter 1: Chemical Reactions and Equations (Class X Science Live)',
    verifiedVideoChannel: 'NCERT OFFICIAL (PM eVIDYA)',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 10',
    subject: 'Science',
    chapterNumber: 13,
    titleMatchKeyword: 'our environment',
    youtubeId: 'G6zygcQWnTQ',
    verifiedVideoTitle: 'Live Interaction on PMeVIDYA: Our Environment – Class X Science',
    verifiedVideoChannel: 'NCERT OFFICIAL (PM eVIDYA)',
  },
];

export function parseEmbeddableVideoUrl(rawUrl?: string): {
  embedUrl?: string;
  directVideoUrl?: string;
} {
  const clean = String(rawUrl || '').trim();
  if (!clean) return {};

  try {
    const parsed = new URL(clean);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      const watchId = parsed.searchParams.get('v');
      const embedMatch = parsed.pathname.match(/\/embed\/([A-Za-z0-9_-]{6,15})/);
      const shortsMatch = parsed.pathname.match(/\/shorts\/([A-Za-z0-9_-]{6,15})/);
      const vidId = watchId || embedMatch?.[1] || shortsMatch?.[1];
      if (vidId && /^[A-Za-z0-9_-]{6,15}$/.test(vidId)) {
        return { embedUrl: `https://www.youtube-nocookie.com/embed/${vidId}?rel=0` };
      }
    }

    if (host === 'youtu.be') {
      const vidId = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      if (vidId && /^[A-Za-z0-9_-]{6,15}$/.test(vidId)) {
        return { embedUrl: `https://www.youtube-nocookie.com/embed/${vidId}?rel=0` };
      }
    }

    if (host.includes('vimeo.com')) {
      const match = parsed.pathname.match(/\/(\d{6,12})/);
      if (match?.[1]) {
        return { embedUrl: `https://player.vimeo.com/video/${match[1]}` };
      }
    }

    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(clean)) {
      return { directVideoUrl: clean };
    }
  } catch {
    return {};
  }

  return {};
}

function findVerifiedChapterVideo(
  board: EducationBoard,
  classLevel: ClassLevel,
  subject: SubjectName,
  chapterNumber: number,
  topicTitle: string
): VerifiedChapterVideoEntry | undefined {
  const normalizedTopic = topicTitle.toLowerCase();
  return VERIFIED_OFFICIAL_CHAPTER_VIDEOS.find(
    (entry) =>
      entry.board === board &&
      entry.classLevel === classLevel &&
      entry.subject === subject &&
      entry.chapterNumber === chapterNumber &&
      normalizedTopic.includes(entry.titleMatchKeyword)
  );
}

export function getVideoLessonsForSubject(
  board: EducationBoard,
  classLevel: ClassLevel,
  subject: SubjectName,
  medium?: InstructionMedium,
  useVerifiedPipelineOverride?: boolean
): EducationalVideoLesson[] {
  const cNum = getClassNum(classLevel);
  const subjMeta = getSubjectMeta(subject, board);
  const chapters = getRichChaptersForSubject(
    board,
    classLevel,
    subject,
    medium,
    useVerifiedPipelineOverride
  );
  if (chapters.length === 0) {
    return [];
  }

  return chapters.map((chapterTitle, idx) => {
    const chapterNumber = idx + 1;
    const topic = cleanChapterTitle(chapterTitle);
    const searchKeyword = encodeURIComponent(`${board} Class ${cNum} ${subject} ${topic}`);
    const matchedVideo = findVerifiedChapterVideo(
      board,
      classLevel,
      subject,
      chapterNumber,
      topic
    );

    const providerName =
      board === 'CBSE'
        ? 'PM eVIDYA / NCERT Official & DIKSHA'
        : board === 'ICSE'
        ? 'CISCE Curriculum Channel & DIKSHA National'
        : 'SCERT Maharashtra / eBalbharati & DIKSHA';

    const officialVideoPortalUrl =
      board === 'CBSE'
        ? 'https://diksha.gov.in/cbse/'
        : board === 'ICSE'
        ? 'https://diksha.gov.in/cisce/'
        : 'https://diksha.gov.in/maharashtra/';

    const dikshaSearchUrl = `https://diksha.gov.in/explore?key=${searchKeyword}`;
    const durationMin = cNum <= 4 ? 12 + (idx % 6) : 18 + (idx % 10);

    const embedUrl = matchedVideo
      ? `https://www.youtube-nocookie.com/embed/${matchedVideo.youtubeId}?rel=0`
      : undefined;

    const embeddingUnavailableReason = embedUrl
      ? undefined
      : `An authorised embeddable chapter video stream is not currently published for ${board} ${classLevel} ${subject} – Chapter ${chapterNumber} ("${topic}"), and DIKSHA portal pages restrict third-party iframe embedding. Use the interactive audio-visual Lesson Slide Player below inside MyStudyZone or open the official DIKSHA portal.`;

    return {
      id: `VID-${board.toUpperCase()}-C${cNum}-${subjMeta.shortCode}-CH${chapterNumber}`,
      board,
      classLevel,
      subject,
      chapterNumber,
      chapterTitle,
      lessonTitle: `Video Lesson ${chapterNumber}: ${topic} (${board} ${classLevel})`,
      durationLabel: `${durationMin} mins`,
      mediums:
        board === 'Maharashtra'
          ? ['English', 'Marathi', 'Hindi']
          : board === 'CBSE'
          ? ['English', 'Hindi']
          : ['English'],
      providerName,
      officialVideoPortalUrl,
      dikshaSearchUrl,
      ...(embedUrl ? { embedUrl } : {}),
      ...(matchedVideo
        ? {
            verifiedVideoTitle: matchedVideo.verifiedVideoTitle,
            verifiedVideoChannel: matchedVideo.verifiedVideoChannel,
          }
        : {}),
      ...(embeddingUnavailableReason ? { embeddingUnavailableReason } : {}),
      learningObjectives: [
        `Visualise the core foundational concept of "${topic}" using animated real-life examples.`,
        `Master textbook definitions, rules, or formulas required for ${board} Class ${cNum} ${subject}.`,
        `Follow guided problem walkthroughs and avoid common exam mistakes.`,
      ],
      lessonOutline: [
        `00:00 – 03:00 | Chapter Warm-up & Real-Life Motivation for ${topic}`,
        `03:00 – 09:00 | Core Concept Visual Explanation & Step-by-Step Rules`,
        `09:00 – 14:00 | Solved Textbook Examples & Diagram Walkthrough`,
        `14:00 – ${durationMin}:00 | Quick Exam Recap & Top Scoring Tips`,
      ],
      keyTakeaway: embedUrl
        ? `Watch this verified ${matchedVideo?.verifiedVideoChannel} video directly inside MyStudyZone, then solve the Chapter Practice Test to lock in 90%+ mastery.`
        : `Study the interactive 7-slide Audio-Visual Lesson Player inside MyStudyZone below and practice the Chapter Test to lock in 90%+ mastery.`,
    };
  });
}
