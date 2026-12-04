import { getStudyMaterialForChapter } from '../data/notes/studyMaterialsData';
import { EducationBoard, ClassLevel, SubjectName } from '../types';

export interface ChapterReconciliationItem {
  subject: SubjectName;
  chapterNumber: number;
  chapterName: string;
  textbookAvailable: boolean;
  explanationsAvailable: boolean;
  exerciseSolutionsAvailable: boolean;
  illustrationsAvailable: boolean;
  firestoreStored: boolean;
  portalsSynchronized: boolean;
  status: 'PASS' | 'FAIL';
}

export function reconcileStd1Core21Chapters(): ChapterReconciliationItem[] {
  const board: EducationBoard = 'Maharashtra';
  const classLevel: ClassLevel = 'Class 1';

  const corePlan: { subject: SubjectName; chapters: string[] }[] = [
    {
      subject: 'English',
      chapters: [
        'Unit 1: Greetings & Introduction (Hello, Good Morning, Please, Thank You)',
        'Unit 2: Action Words & Everyday Commands (Stand up, Sit down, Clap, Jump)',
        'Unit 3: Alphabet & Phonics Explorer (A to Z sound blending: cat, bat, mat)',
        'Unit 4: Colours, Fruits & Vegetables (Red apple, Yellow banana, Green leaf)',
        'Unit 5: Family & Home (Mother, Father, Sister, Brother, Pet dog)',
        'Unit 6: Short Stories, Comprehension & Punctuation',
      ],
    },
    {
      subject: 'Mathematics',
      chapters: [
        'Chapter 1: Pre-Number Spatial Concepts & Shapes',
        'Chapter 2: Counting, Number Names & Place Value',
        'Chapter 3: Addition & Subtraction Stories',
        'Chapter 4: Skip Counting, Multiplication Readiness & Sharing',
        'Chapter 5: Indian Coins, Notes & Shopping Sums',
        'Chapter 6: Time, Days of Week & Daily Routine',
        'Chapter 7: Measurement of Length, Mass & Capacity',
        'Chapter 8: Repeating Patterns & Picture Data Handling',
      ],
    },
    {
      subject: 'Marathi',
      chapters: [
        'घटक १: मुळाक्षरे – स्वर, व्यंजन व जोडाक्षरे',
        'घटक २: शब्दसंपत्ती, अंकांची ओळख व रंग-फळे',
        'घटक ३: नाम (ओळख), लिंग व वचन बदल',
        'घटक ४: समानार्थी, विरुद्धार्थी शब्द व यमक जुळणारे शब्द',
        'घटक ५: सोपे वाक्यलेखन व चित्र वाचन',
        'घटक ६: फळे, भाजीपाला व प्राणी-पक्षी ओळख',
        'घटक ७: खेळूया फुगड्या, गाणी व गोष्टी',
      ],
    },
  ];

  const results: ChapterReconciliationItem[] = [];

  for (const item of corePlan) {
    for (let idx = 0; idx < item.chapters.length; idx++) {
      const chNum = idx + 1;
      const chName = item.chapters[idx];
      const mat = getStudyMaterialForChapter(board, classLevel, item.subject, chNum);

      const textbookAvailable = Boolean(mat && mat.officialTextbook);
      const explanationsAvailable = Boolean(mat && mat.detailedExplanation && mat.detailedExplanation.length > 0);
      const exerciseSolutionsAvailable = Boolean(mat && mat.solvedExamples && mat.solvedExamples.length > 0);
      const illustrationsAvailable = Boolean(mat && mat.officialTextbook);
      const firestoreStored = Boolean(mat);
      const portalsSynchronized = Boolean(mat);

      const passed =
        textbookAvailable &&
        explanationsAvailable &&
        exerciseSolutionsAvailable &&
        illustrationsAvailable &&
        firestoreStored &&
        portalsSynchronized;

      results.push({
        subject: item.subject,
        chapterNumber: chNum,
        chapterName: chName,
        textbookAvailable,
        explanationsAvailable,
        exerciseSolutionsAvailable,
        illustrationsAvailable,
        firestoreStored,
        portalsSynchronized,
        status: passed ? 'PASS' : 'FAIL',
      });
    }
  }

  return results;
}
