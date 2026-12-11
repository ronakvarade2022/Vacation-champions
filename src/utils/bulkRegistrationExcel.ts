import * as XLSXNamespace from 'xlsx';
import type { WorkBook, WorkSheet } from 'xlsx';
import type { ClassLevel, EducationBoard } from '../types';
import type { InstructionMedium } from '../types/lessonPlanner';

const XLSX: typeof XLSXNamespace =
  (XLSXNamespace as unknown as { CFB?: typeof XLSXNamespace.CFB }).CFB &&
  XLSXNamespace.utils
    ? XLSXNamespace
    : ((XLSXNamespace as unknown as { default?: typeof XLSXNamespace }).default ??
        XLSXNamespace);

export const BULK_EXCEL_BOARDS: readonly EducationBoard[] = ['Maharashtra', 'CBSE', 'ICSE'];

export const BULK_EXCEL_KG_CLASSES: readonly ClassLevel[] = ['Nursery', 'LKG', 'UKG'];

export const BULK_EXCEL_SCHOOL_CLASSES: readonly ClassLevel[] = [
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
];

export const BULK_EXCEL_CLASSES: readonly ClassLevel[] = [
  ...BULK_EXCEL_KG_CLASSES,
  ...BULK_EXCEL_SCHOOL_CLASSES,
];

export const BULK_EXCEL_MEDIUMS: readonly InstructionMedium[] = [
  'English',
  'Marathi',
  'Hindi',
  'Semi-English',
];

export const BULK_MAX_ROWS_PER_UPLOAD = 1000;
export const BULK_TEMPLATE_DROPDOWN_ROW_LIMIT = 1001;

export type BulkFieldKey =
  | 'serialNumber'
  | 'studentFullName'
  | 'parentName'
  | 'email'
  | 'mobile'
  | 'board'
  | 'classLevel'
  | 'medium';

export interface BulkColumnDefinition {
  columnLetter: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
  key: BulkFieldKey;
  header: string;
  plainTitle: string;
  required: boolean;
  allowedValuesNote: string;
  example: string;
  widthChars: number;
}

export const BULK_EXCEL_COLUMNS: readonly BulkColumnDefinition[] = [
  {
    columnLetter: 'A',
    key: 'serialNumber',
    header: 'Serial Number',
    plainTitle: 'Serial Number',
    required: false,
    allowedValuesNote: 'Optional row number (1, 2, 3...). Auto-assigned if left blank.',
    example: '1',
    widthChars: 15,
  },
  {
    columnLetter: 'B',
    key: 'studentFullName',
    header: 'Student Full Name *',
    plainTitle: 'Student Full Name',
    required: true,
    allowedValuesNote: 'Compulsory. Full student name (2 to 100 letters).',
    example: 'Aarav Rajesh Kulkarni',
    widthChars: 28,
  },
  {
    columnLetter: 'C',
    key: 'parentName',
    header: 'Parent Name',
    plainTitle: 'Parent Name',
    required: false,
    allowedValuesNote: 'Optional. Father / Mother / Guardian name (2 to 100 letters if entered).',
    example: 'Rajesh Kulkarni',
    widthChars: 24,
  },
  {
    columnLetter: 'D',
    key: 'email',
    header: 'Email Address *',
    plainTitle: 'Email Address',
    required: true,
    allowedValuesNote: 'Compulsory. Valid unique student/parent email address.',
    example: 'aarav.kulkarni01@example.com',
    widthChars: 32,
  },
  {
    columnLetter: 'E',
    key: 'mobile',
    header: 'Mobile Number *',
    plainTitle: 'Mobile Number',
    required: true,
    allowedValuesNote: 'Compulsory. Exact 10-digit Indian mobile starting with 6, 7, 8 or 9.',
    example: '9823011223',
    widthChars: 18,
  },
  {
    columnLetter: 'F',
    key: 'board',
    header: 'Board *',
    plainTitle: 'Board',
    required: true,
    allowedValuesNote: 'Compulsory dropdown: Maharashtra, CBSE, ICSE.',
    example: 'Maharashtra',
    widthChars: 18,
  },
  {
    columnLetter: 'G',
    key: 'classLevel',
    header: 'Class *',
    plainTitle: 'Class',
    required: true,
    allowedValuesNote: 'Compulsory dropdown: Nursery, LKG, UKG, Class 1 to Class 10.',
    example: 'Class 4',
    widthChars: 16,
  },
  {
    columnLetter: 'H',
    key: 'medium',
    header: 'Medium',
    plainTitle: 'Medium',
    required: false,
    allowedValuesNote:
      'Optional dropdown: English, Marathi, Hindi, Semi-English (defaults to English).',
    example: 'Semi-English',
    widthChars: 18,
  },
] as const;

export const BULK_REGISTRATION_9_STEPS: readonly string[] = [
  'Download the Excel registration template using the Download Excel Template button.',
  'Open the Excel file on your computer or phone (Microsoft Excel, Google Sheets, or LibreOffice).',
  'Fill student details from Row 2 onwards in columns A to H. Do not rename or delete the Row 1 column headers.',
  'Fill all compulsory (*) fields: Student Full Name, Email Address, Mobile Number (10 digits), Board, and Class.',
  'Use the dropdown arrows in the Board, Class, and Medium columns to avoid spelling mistakes.',
  'Enter a unique Email Address and 10-digit Mobile Number for every student. Parent Name and Medium are optional (Medium defaults to English).',
  'Do not add any Password column. Students set their own password safely during first login.',
  'Save the completed Excel (.xlsx) file and upload it using Upload Completed Excel File to run strict validation.',
  'Review any Failed Rows report, fix only the failed rows in Excel, and re-upload without duplicating already valid/processed rows.',
];

export type BulkSamplePresetId = 'school_general' | 'scholarship_coaching' | 'validation_demo';

export interface BulkSampleRowInput {
  serialNumber: string;
  studentFullName: string;
  parentName: string;
  email: string;
  mobile: string;
  board: string;
  classLevel: string;
  medium: string;
}

export interface BulkSamplePreset {
  id: BulkSamplePresetId;
  title: string;
  description: string;
  filename: string;
  rows: readonly BulkSampleRowInput[];
}

export const BULK_SAMPLE_PRESETS: Record<BulkSamplePresetId, BulkSamplePreset> = {
  school_general: {
    id: 'school_general',
    title: 'Sample 1: General School Batch (KG to Class 10)',
    description:
      '8 valid sample students covering Kindergarten (Nursery, LKG, UKG), Class 1 to Class 10, Maharashtra/CBSE/ICSE boards, and all 4 mediums.',
    filename: 'MyStudyZone_Sample_School_Batch.xlsx',
    rows: [
      {
        serialNumber: '1',
        studentFullName: 'Ananya Vivek Deshmukh',
        parentName: 'Vivek Deshmukh',
        email: 'ananya.deshmukh.demo@example.in',
        mobile: '9822010001',
        board: 'Maharashtra',
        classLevel: 'Nursery',
        medium: 'English',
      },
      {
        serialNumber: '2',
        studentFullName: 'Reyansh Amit Joshi',
        parentName: 'Amit Joshi',
        email: 'reyansh.joshi.demo@example.in',
        mobile: '9822010002',
        board: 'CBSE',
        classLevel: 'LKG',
        medium: 'English',
      },
      {
        serialNumber: '3',
        studentFullName: 'Ira Pranav Kulkarni',
        parentName: '',
        email: 'ira.kulkarni.demo@example.in',
        mobile: '9822010003',
        board: 'Maharashtra',
        classLevel: 'UKG',
        medium: '',
      },
      {
        serialNumber: '4',
        studentFullName: 'Aarav Suresh Patil',
        parentName: 'Suresh Patil',
        email: 'aarav.patil.demo@example.in',
        mobile: '9822010004',
        board: 'Maharashtra',
        classLevel: 'Class 4',
        medium: 'Semi-English',
      },
      {
        serialNumber: '5',
        studentFullName: 'Kavya Mahesh Shinde',
        parentName: 'Mahesh Shinde',
        email: 'kavya.shinde.demo@example.in',
        mobile: '9822010005',
        board: 'Maharashtra',
        classLevel: 'Class 7',
        medium: 'Marathi',
      },
      {
        serialNumber: '6',
        studentFullName: 'Vihaan Rohit Sharma',
        parentName: 'Rohit Sharma',
        email: 'vihaan.sharma.demo@example.in',
        mobile: '9822010006',
        board: 'CBSE',
        classLevel: 'Class 8',
        medium: 'Hindi',
      },
      {
        serialNumber: '7',
        studentFullName: 'Diya Nikhil Nair',
        parentName: 'Nikhil Nair',
        email: 'diya.nair.demo@example.in',
        mobile: '9822010007',
        board: 'ICSE',
        classLevel: 'Class 9',
        medium: 'English',
      },
      {
        serialNumber: '8',
        studentFullName: 'Arjun Pradeep Jadhav',
        parentName: 'Pradeep Jadhav',
        email: 'arjun.jadhav.demo@example.in',
        mobile: '9822010008',
        board: 'Maharashtra',
        classLevel: 'Class 10',
        medium: 'Marathi',
      },
    ],
  },
  scholarship_coaching: {
    id: 'scholarship_coaching',
    title: 'Sample 2: MSCE Scholarship & Coaching Batch',
    description:
      '6 valid sample students focused on Class 4 (PSE) and Class 7 (UPS) Scholarship & Foundation batches across Marathi, English, Hindi & Semi-English.',
    filename: 'MyStudyZone_Sample_Scholarship_Coaching.xlsx',
    rows: [
      {
        serialNumber: '1',
        studentFullName: 'Tanvi Ganesh Pawar',
        parentName: 'Ganesh Pawar',
        email: 'tanvi.pawar.msce@example.in',
        mobile: '9765020001',
        board: 'Maharashtra',
        classLevel: 'Class 4',
        medium: 'Marathi',
      },
      {
        serialNumber: '2',
        studentFullName: 'Omkar Santosh Bhosale',
        parentName: 'Santosh Bhosale',
        email: 'omkar.bhosale.msce@example.in',
        mobile: '9765020002',
        board: 'Maharashtra',
        classLevel: 'Class 4',
        medium: 'Semi-English',
      },
      {
        serialNumber: '3',
        studentFullName: 'Saanvi Deepak Verma',
        parentName: 'Deepak Verma',
        email: 'saanvi.verma.msce@example.in',
        mobile: '9765020003',
        board: 'CBSE',
        classLevel: 'Class 4',
        medium: 'English',
      },
      {
        serialNumber: '4',
        studentFullName: 'Pranav Ramesh Chavan',
        parentName: 'Ramesh Chavan',
        email: 'pranav.chavan.msce@example.in',
        mobile: '9765020004',
        board: 'Maharashtra',
        classLevel: 'Class 7',
        medium: 'Marathi',
      },
      {
        serialNumber: '5',
        studentFullName: 'Meera Sanjay Gupta',
        parentName: 'Sanjay Gupta',
        email: 'meera.gupta.msce@example.in',
        mobile: '9765020005',
        board: 'CBSE',
        classLevel: 'Class 7',
        medium: 'Hindi',
      },
      {
        serialNumber: '6',
        studentFullName: 'Aditya Prakash More',
        parentName: '',
        email: 'aditya.more.msce@example.in',
        mobile: '9765020006',
        board: 'ICSE',
        classLevel: 'Class 7',
        medium: 'English',
      },
    ],
  },
  validation_demo: {
    id: 'validation_demo',
    title: 'Sample 3: Validation & Duplicate Test File',
    description:
      'Practice file containing 2 valid rows plus intentional errors (duplicate email, duplicate mobile, invalid mobile, unknown board/class) to preview Failed Rows reports.',
    filename: 'MyStudyZone_Sample_Validation_Test.xlsx',
    rows: [
      {
        serialNumber: '1',
        studentFullName: 'Riya Tukaram Sawant',
        parentName: 'Tukaram Sawant',
        email: 'riya.sawant.test@example.in',
        mobile: '9890030001',
        board: 'Maharashtra',
        classLevel: 'Class 5',
        medium: 'English',
      },
      {
        serialNumber: '2',
        studentFullName: 'Kabir Manoj Mane',
        parentName: 'Manoj Mane',
        email: 'kabir.mane.test@example.in',
        mobile: '9890030002',
        board: 'CBSE',
        classLevel: 'Class 6',
        medium: 'Hindi',
      },
      {
        serialNumber: '3',
        studentFullName: 'Duplicate Email Student',
        parentName: 'Parent One',
        email: 'riya.sawant.test@example.in',
        mobile: '9890030003',
        board: 'Maharashtra',
        classLevel: 'Class 5',
        medium: 'English',
      },
      {
        serialNumber: '4',
        studentFullName: 'Duplicate Mobile Student',
        parentName: 'Parent Two',
        email: 'unique.student4@example.in',
        mobile: '9890030002',
        board: 'ICSE',
        classLevel: 'Class 6',
        medium: 'English',
      },
      {
        serialNumber: '5',
        studentFullName: 'A',
        parentName: '',
        email: 'bad-email-format',
        mobile: '12345',
        board: 'NIOS',
        classLevel: 'Class 12',
        medium: 'French',
      },
    ],
  },
};

export interface ExistingAccountLookupEntry {
  uid?: string;
  studentId?: string;
  name: string;
  email: string;
  mobile: string;
  role: 'student' | 'teacher' | 'parent' | 'school_admin' | 'institute_admin';
  board?: EducationBoard;
  classLevel?: ClassLevel;
}

export interface ExistingAccountsIndex {
  byEmail: Map<string, ExistingAccountLookupEntry>;
  byMobile: Map<string, ExistingAccountLookupEntry>;
}

export interface BulkValidatedStudentRow {
  excelRowNumber: number;
  serialNumber: string;
  studentFullName: string;
  parentName: string;
  email: string;
  mobile: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  accountAction: 'VALID_READY' | 'NEW_ACCOUNT' | 'LINK_EXISTING';
  existingStudentId?: string;
  existingStudentName?: string;
  note: string;
}

export interface BulkFailedStudentRow {
  excelRowNumber: number;
  serialNumber: string;
  rawStudentFullName: string;
  rawParentName: string;
  rawEmail: string;
  rawMobile: string;
  rawBoard: string;
  rawClassLevel: string;
  rawMedium: string;
  errorType:
    | 'FIELD_VALIDATION'
    | 'DUPLICATE_IN_FILE'
    | 'EXISTING_CONFLICT'
    | 'PORTAL_ROLE_CONFLICT';
  errors: string[];
  errorSummary: string;
  fixHint: string;
}

export interface BulkDuplicateSummary {
  inFileDuplicateEmails: number;
  inFileDuplicateMobiles: number;
  inFileExactPairDuplicates: number;
  existingStudentLinks: number;
  existingAccountConflicts: number;
  portalRoleConflicts: number;
}

export interface BulkExcelParseResult {
  success: boolean;
  fatalError?: string;
  sheetNameUsed: string;
  hasPasswordColumnIgnored: boolean;
  totalSheetDataRows: number;
  blankRowsSkipped: number;
  validRows: BulkValidatedStudentRow[];
  failedRows: BulkFailedStudentRow[];
  duplicateSummary: BulkDuplicateSummary;
}

export interface BulkProcessedReportRecord {
  excelRowNumber: number;
  serialNumber: string;
  studentId: string;
  studentFullName: string;
  parentName: string;
  email: string;
  mobile: string;
  board: EducationBoard;
  classLevel: ClassLevel;
  medium: InstructionMedium;
  registrationStatus: 'NEW_CREATED' | 'EXISTING_LINKED' | 'VALID_READY';
  passwordSetup: string;
  remarks: string;
}

export interface BulkReportMetadata {
  batchId?: string;
  portalLabel?: string;
  uploadedByName?: string;
  uploadedByEmail?: string;
  institutionOrInstituteName?: string;
  generatedAtIso?: string;
}

function escapeXmlAttr(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXmlText(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function sanitizeSpreadsheetText(raw: unknown): string {
  let str = String(raw ?? '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Neutralize Excel/CSV formula injection prefixes when exporting or reading untrusted text
  while (/^[=+\-@\t\r]/.test(str)) {
    str = str.slice(1).trim();
  }
  return str;
}

function sanitizeHeaderToken(raw: unknown): string {
  return String(raw ?? '')
    .toLowerCase()
    .replace(/\*/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function normalizeStudentName(raw: unknown): string {
  return sanitizeSpreadsheetText(raw).slice(0, 120);
}

export function validateStudentName(name: string): string | null {
  if (!name) return 'Student Full Name is compulsory.';
  if (name.length < 2) return 'Student Full Name must be at least 2 characters.';
  if (name.length > 100) return 'Student Full Name must not exceed 100 characters.';
  if (!/[A-Za-z\u0900-\u097F]{2,}/.test(name)) {
    return 'Student Full Name must contain valid letters.';
  }
  return null;
}

export function normalizeParentName(raw: unknown): string {
  return sanitizeSpreadsheetText(raw).slice(0, 120);
}

export function validateParentName(parentName: string): string | null {
  if (!parentName) return null; // Optional field
  if (parentName.length < 2) return 'Parent Name must be at least 2 characters if entered.';
  if (parentName.length > 100) return 'Parent Name must not exceed 100 characters.';
  if (!/[A-Za-z\u0900-\u097F]{2,}/.test(parentName)) {
    return 'Parent Name must contain valid letters if entered.';
  }
  return null;
}

export function normalizeEmailAddress(raw: unknown): string {
  return String(raw ?? '')
    .replace(/[\u200B-\u200D\uFEFF\s]/g, '')
    .toLowerCase()
    .trim();
}

export function validateEmailAddress(email: string): string | null {
  if (!email) return 'Email Address is compulsory.';
  if (email.length > 120) return 'Email Address must not exceed 120 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return `Invalid Email Address "${email}".`;
  }
  return null;
}

export function normalizeMobileNumber(raw: unknown): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function validateMobileNumber(mobile: string): string | null {
  if (!mobile) return 'Mobile Number is compulsory.';
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return `Invalid Mobile Number "${mobile}". Must be a 10-digit Indian mobile starting with 6–9.`;
  }
  return null;
}

export function normalizeEducationBoard(raw: unknown): EducationBoard | null {
  const token = String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  if (!token) return null;
  if (
    token === 'maharashtra' ||
    token === 'maharashtra board' ||
    token === 'maharashtra state board' ||
    token === 'msbshse' ||
    token === 'ssc' ||
    token === 'mh' ||
    token === 'maha'
  ) {
    return 'Maharashtra';
  }
  if (
    token === 'cbse' ||
    token === 'central board' ||
    token === 'central board of secondary education'
  ) {
    return 'CBSE';
  }
  if (
    token === 'icse' ||
    token === 'cisce' ||
    token === 'indian certificate of secondary education'
  ) {
    return 'ICSE';
  }
  return null;
}

export function normalizeClassLevel(raw: unknown): ClassLevel | null {
  const token = String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  if (!token) return null;

  if (token === 'nursery' || token === 'nur' || token === 'playgroup') return 'Nursery';
  if (
    token === 'lkg' ||
    token === 'jr kg' ||
    token === 'junior kg' ||
    token === 'lower kg' ||
    token === 'kg 1' ||
    token === 'kg1'
  ) {
    return 'LKG';
  }
  if (
    token === 'ukg' ||
    token === 'sr kg' ||
    token === 'senior kg' ||
    token === 'upper kg' ||
    token === 'kg 2' ||
    token === 'kg2'
  ) {
    return 'UKG';
  }

  const numericMatch = token.match(
    /^(?:class|std|standard|grade)?\s*(10|[1-9])(?:st|nd|rd|th)?$/
  );
  if (numericMatch && numericMatch[1]) {
    const num = Number(numericMatch[1]);
    if (num >= 1 && num <= 10) {
      return `Class ${num}` as ClassLevel;
    }
  }

  return null;
}

export function normalizeMedium(raw: unknown): {
  valid: boolean;
  value: InstructionMedium;
  wasDefaulted: boolean;
} {
  const cleanRaw = String(raw ?? '').trim();
  if (!cleanRaw) {
    return { valid: true, value: 'English', wasDefaulted: true };
  }

  const token = cleanRaw
    .toLowerCase()
    .replace(/[^a-z]+/g, ' ')
    .trim();

  if (token === 'english' || token === 'eng') {
    return { valid: true, value: 'English', wasDefaulted: false };
  }
  if (token === 'marathi' || token === 'mar') {
    return { valid: true, value: 'Marathi', wasDefaulted: false };
  }
  if (token === 'hindi' || token === 'hin') {
    return { valid: true, value: 'Hindi', wasDefaulted: false };
  }
  if (token === 'semi english' || token === 'semienglish') {
    return { valid: true, value: 'Semi-English', wasDefaulted: false };
  }

  return { valid: false, value: 'English', wasDefaulted: false };
}

export function buildExistingAccountsIndex(
  entries: readonly ExistingAccountLookupEntry[]
): ExistingAccountsIndex {
  const byEmail = new Map<string, ExistingAccountLookupEntry>();
  const byMobile = new Map<string, ExistingAccountLookupEntry>();
  for (const entry of entries) {
    const email = normalizeEmailAddress(entry.email);
    const mobile = normalizeMobileNumber(entry.mobile);
    if (email && !byEmail.has(email)) {
      byEmail.set(email, { ...entry, email, mobile });
    }
    if (mobile && !byMobile.has(mobile)) {
      byMobile.set(mobile, { ...entry, email, mobile });
    }
  }
  return { byEmail, byMobile };
}

interface ExcelDropdownSpec {
  sqref: string;
  values: readonly string[];
  promptTitle: string;
  promptBody: string;
  errorTitle: string;
  errorBody: string;
}

const STUDENT_UPLOAD_DROPDOWNS: readonly ExcelDropdownSpec[] = [
  {
    sqref: `F2:F${BULK_TEMPLATE_DROPDOWN_ROW_LIMIT}`,
    values: BULK_EXCEL_BOARDS,
    promptTitle: 'Select Education Board',
    promptBody: 'Choose from dropdown: Maharashtra, CBSE, or ICSE.',
    errorTitle: 'Invalid Board Value',
    errorBody: 'Please select Maharashtra, CBSE, or ICSE from the Board dropdown list.',
  },
  {
    sqref: `G2:G${BULK_TEMPLATE_DROPDOWN_ROW_LIMIT}`,
    values: BULK_EXCEL_CLASSES,
    promptTitle: 'Select Class',
    promptBody: 'Choose Nursery, LKG, UKG, or Class 1 to Class 10.',
    errorTitle: 'Invalid Class Value',
    errorBody: 'Please select Nursery, LKG, UKG, or Class 1 to Class 10 from the dropdown.',
  },
  {
    sqref: `H2:H${BULK_TEMPLATE_DROPDOWN_ROW_LIMIT}`,
    values: BULK_EXCEL_MEDIUMS,
    promptTitle: 'Select Medium (Optional)',
    promptBody: 'Choose English, Marathi, Hindi, or Semi-English. Blank defaults to English.',
    errorTitle: 'Invalid Medium Value',
    errorBody: 'Please select English, Marathi, Hindi, or Semi-English from the Medium dropdown.',
  },
];

const SCHEMA_ANCHORS_BEFORE_DATA_VALIDATIONS = [
  '<phoneticPr',
  '<conditionalFormatting',
  '<hyperlinks',
  '<printOptions',
  '<pageMargins',
  '<pageSetup',
  '<headerFooter',
  '<rowBreaks',
  '<colBreaks',
  '<customProperties',
  '<cellWatches',
  '<ignoredErrors',
  '<smartTags',
  '<drawing',
  '<legacyDrawing',
  '<extLst',
  '</worksheet>',
] as const;

function injectWorksheetEnhancements(
  xlsxArrayBuffer: ArrayBuffer | Uint8Array,
  options: {
    sheetXmlPath?: string;
    dropdowns?: readonly ExcelDropdownSpec[];
    freezeTopRow?: boolean;
  }
): Uint8Array {
  const inputBytes =
    xlsxArrayBuffer instanceof Uint8Array ? xlsxArrayBuffer : new Uint8Array(xlsxArrayBuffer);
  const cfb = XLSX.CFB.read(inputBytes, { type: 'array' });
  const targetPath = options.sheetXmlPath || '/xl/worksheets/sheet1.xml';
  const sheetEntry = XLSX.CFB.find(cfb, targetPath);

  if (sheetEntry && sheetEntry.content) {
    let xml = new TextDecoder().decode(new Uint8Array(sheetEntry.content as ArrayLike<number>));

    // Freeze row 1 so headers stay visible while scrolling student rows
    if (options.freezeTopRow && !xml.includes('<pane ')) {
      xml = xml.replace(
        /<sheetView([^>]*)\/>/,
        '<sheetView$1><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView>'
      );
    }

    if (options.dropdowns && options.dropdowns.length > 0 && !xml.includes('<dataValidations')) {
      const itemsXml = options.dropdowns
        .map(
          (dv) =>
            `<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" sqref="${escapeXmlAttr(
              dv.sqref
            )}" promptTitle="${escapeXmlAttr(dv.promptTitle)}" prompt="${escapeXmlAttr(
              dv.promptBody
            )}" errorTitle="${escapeXmlAttr(dv.errorTitle)}" error="${escapeXmlAttr(
              dv.errorBody
            )}"><formula1>&quot;${escapeXmlText(dv.values.join(','))}&quot;</formula1></dataValidation>`
        )
        .join('');

      const dvBlock = `<dataValidations count="${options.dropdowns.length}">${itemsXml}</dataValidations>`;

      let insertIdx = -1;
      for (const anchor of SCHEMA_ANCHORS_BEFORE_DATA_VALIDATIONS) {
        const idx = xml.indexOf(anchor);
        if (idx !== -1 && (insertIdx === -1 || idx < insertIdx)) {
          insertIdx = idx;
        }
      }

      if (insertIdx !== -1) {
        xml = xml.slice(0, insertIdx) + dvBlock + xml.slice(insertIdx);
      }
    }

    const updatedBytes = new TextEncoder().encode(xml);
    sheetEntry.content = updatedBytes;
    sheetEntry.size = updatedBytes.length;
  }

  return XLSX.CFB.write(cfb, { type: 'array', fileType: 'zip' }) as Uint8Array;
}

function formatTextColumnsForSheet(ws: WorkSheet, maxRowIndex: number): void {
  // Ensure Email (D) and Mobile (E) cells have text format '@' so mobile numbers don't turn into 9.82E+09
  for (let r = 1; r <= maxRowIndex; r++) {
    for (const c of [3, 4]) {
      const addr = XLSX.utils.encode_cell({ r, c });
      if (ws[addr]) {
        ws[addr].z = '@';
        if (c === 4 && typeof ws[addr].v === 'number') {
          ws[addr].v = String(ws[addr].v);
          ws[addr].t = 's';
        }
      }
    }
  }
}

function buildStudentRowsSheet(rows: readonly BulkSampleRowInput[]): WorkSheet {
  const headers = BULK_EXCEL_COLUMNS.map((c) => c.header);
  const aoa: string[][] = [headers];

  for (const row of rows) {
    aoa.push([
      row.serialNumber,
      row.studentFullName,
      row.parentName,
      row.email,
      row.mobile,
      row.board,
      row.classLevel,
      row.medium,
    ]);
  }

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = BULK_EXCEL_COLUMNS.map((c) => ({ wch: c.widthChars }));
  formatTextColumnsForSheet(ws, Math.max(rows.length, 1));
  return ws;
}

function appendGuideAndReferenceSheets(wb: WorkBook): void {
  const guideAoa: string[][] = [
    ['MYSTUDYZONE.IN — BULK STUDENT REGISTRATION TEMPLATE GUIDE'],
    ['Do not add any Password column. Students set their own password safely on first login.'],
    [''],
    ['STEP-BY-STEP INSTRUCTIONS FOR TEACHERS & ADMINISTRATORS'],
    ...BULK_REGISTRATION_9_STEPS.map((step, idx) => [`Step ${idx + 1}`, step]),
    [''],
    ['COLUMN RULES (SHEET: Students Upload)'],
    ['Column', 'Header Name', 'Required?', 'Allowed Values / Format', 'Example'],
    ...BULK_EXCEL_COLUMNS.map((col) => [
      `Column ${col.columnLetter}`,
      col.header,
      col.required ? 'COMPULSORY (*)' : 'Optional',
      col.allowedValuesNote,
      col.example,
    ]),
  ];

  const guideWs = XLSX.utils.aoa_to_sheet(guideAoa);
  guideWs['!cols'] = [
    { wch: 16 },
    { wch: 24 },
    { wch: 18 },
    { wch: 62 },
    { wch: 30 },
  ];
  XLSX.utils.book_append_sheet(wb, guideWs, 'Instructions & Rules');

  const maxLen = Math.max(
    BULK_EXCEL_BOARDS.length,
    BULK_EXCEL_CLASSES.length,
    BULK_EXCEL_MEDIUMS.length
  );
  const refAoa: string[][] = [['Allowed Boards', 'Allowed Classes', 'Allowed Mediums']];
  for (let i = 0; i < maxLen; i++) {
    refAoa.push([
      BULK_EXCEL_BOARDS[i] || '',
      BULK_EXCEL_CLASSES[i] || '',
      BULK_EXCEL_MEDIUMS[i] || '',
    ]);
  }
  const refWs = XLSX.utils.aoa_to_sheet(refAoa);
  refWs['!cols'] = [{ wch: 22 }, { wch: 22 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, refWs, 'Allowed Dropdown Values');
}

/**
 * Generates the official MyStudyZone Bulk Student Registration .xlsx template
 * with Columns A-H, native Excel dropdown validations (Board, Class, Medium),
 * frozen Row 1 header, plain-English instructions tab, and reference lists tab.
 */
export function buildBulkTemplateWorkbookBytes(): Uint8Array {
  const wb = XLSX.utils.book_new();
  const mainWs = buildStudentRowsSheet([]);
  XLSX.utils.book_append_sheet(wb, mainWs, 'Students Upload');
  appendGuideAndReferenceSheets(wb);

  const rawBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  return injectWorksheetEnhancements(rawBuffer, {
    sheetXmlPath: '/xl/worksheets/sheet1.xml',
    dropdowns: STUDENT_UPLOAD_DROPDOWNS,
    freezeTopRow: true,
  });
}

/**
 * Generates a ready-to-inspect / ready-to-upload sample .xlsx workbook for one of the presets.
 */
export function buildSampleBulkWorkbookBytes(presetId: BulkSamplePresetId): Uint8Array {
  const preset = BULK_SAMPLE_PRESETS[presetId] || BULK_SAMPLE_PRESETS.school_general;
  const wb = XLSX.utils.book_new();
  const mainWs = buildStudentRowsSheet(preset.rows);
  XLSX.utils.book_append_sheet(wb, mainWs, 'Students Upload');
  appendGuideAndReferenceSheets(wb);

  const rawBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  return injectWorksheetEnhancements(rawBuffer, {
    sheetXmlPath: '/xl/worksheets/sheet1.xml',
    dropdowns: STUDENT_UPLOAD_DROPDOWNS,
    freezeTopRow: true,
  });
}

function mapColumnIndices(headerRow: unknown[]): {
  colMap: Partial<Record<BulkFieldKey, number>>;
  hasPasswordColumn: boolean;
  missingRequiredHeaders: string[];
} {
  const colMap: Partial<Record<BulkFieldKey, number>> = {};
  let hasPasswordColumn = false;

  headerRow.forEach((rawCell, idx) => {
    const token = sanitizeHeaderToken(rawCell);
    if (!token) return;

    if (token.includes('password') || token === 'pass' || token === 'pwd') {
      hasPasswordColumn = true;
      return;
    }

    if (
      colMap.serialNumber === undefined &&
      (token === 'serial number' || token === 'sr no' || token === 's no' || token === 'serial no')
    ) {
      colMap.serialNumber = idx;
      return;
    }

    if (
      colMap.studentFullName === undefined &&
      (token === 'student full name' ||
        token === 'student name' ||
        token === 'full name' ||
        token === 'name')
    ) {
      colMap.studentFullName = idx;
      return;
    }

    if (
      colMap.parentName === undefined &&
      (token === 'parent name' ||
        token === 'guardian name' ||
        token === 'father name' ||
        token === 'mother name')
    ) {
      colMap.parentName = idx;
      return;
    }

    if (
      colMap.email === undefined &&
      (token === 'email address' || token === 'email' || token === 'student email' || token === 'e mail')
    ) {
      colMap.email = idx;
      return;
    }

    if (
      colMap.mobile === undefined &&
      (token === 'mobile number' ||
        token === 'mobile' ||
        token === 'phone' ||
        token === 'phone number' ||
        token === 'contact number')
    ) {
      colMap.mobile = idx;
      return;
    }

    if (colMap.board === undefined && (token === 'board' || token === 'education board')) {
      colMap.board = idx;
      return;
    }

    if (
      colMap.classLevel === undefined &&
      (token === 'class' || token === 'class level' || token === 'standard' || token === 'std')
    ) {
      colMap.classLevel = idx;
      return;
    }

    if (
      colMap.medium === undefined &&
      (token === 'medium' || token === 'instruction medium')
    ) {
      colMap.medium = idx;
    }
  });

  const missingRequiredHeaders: string[] = [];
  for (const col of BULK_EXCEL_COLUMNS) {
    if (col.required && colMap[col.key] === undefined) {
      missingRequiredHeaders.push(col.plainTitle);
    }
  }

  return { colMap, hasPasswordColumn, missingRequiredHeaders };
}

function pickStudentWorksheet(wb: WorkBook): {
  sheetName: string;
  matrix: unknown[][];
  colMap: Partial<Record<BulkFieldKey, number>>;
  hasPasswordColumn: boolean;
  missingRequiredHeaders: string[];
} {
  const preferredOrder = [
    ...wb.SheetNames.filter((n) => /student|upload|failed/i.test(n)),
    ...wb.SheetNames.filter((n) => !/instruction|guide|reference|allowed|summary|fix/i.test(n)),
    ...wb.SheetNames,
  ];
  const seen = new Set<string>();
  const uniqueNames = preferredOrder.filter((n) => {
    if (seen.has(n)) return false;
    seen.add(n);
    return true;
  });

  let bestCandidate: {
    sheetName: string;
    matrix: unknown[][];
    colMap: Partial<Record<BulkFieldKey, number>>;
    hasPasswordColumn: boolean;
    missingRequiredHeaders: string[];
  } | null = null;

  for (const sheetName of uniqueNames) {
    const ws = wb.Sheets[sheetName];
    if (!ws) continue;
    const matrix = XLSX.utils.sheet_to_json<unknown[]>(ws, {
      header: 1,
      defval: '',
      blankrows: true,
      raw: false,
    });
    if (!matrix || matrix.length === 0) continue;

    const headerInfo = mapColumnIndices(matrix[0] || []);
    if (headerInfo.missingRequiredHeaders.length === 0) {
      return { sheetName, matrix, ...headerInfo };
    }
    if (
      !bestCandidate ||
      headerInfo.missingRequiredHeaders.length < bestCandidate.missingRequiredHeaders.length
    ) {
      bestCandidate = { sheetName, matrix, ...headerInfo };
    }
  }

  return (
    bestCandidate || {
      sheetName: wb.SheetNames[0] || 'Sheet1',
      matrix: [],
      colMap: {},
      hasPasswordColumn: false,
      missingRequiredHeaders: BULK_EXCEL_COLUMNS.filter((c) => c.required).map((c) => c.plainTitle),
    }
  );
}

function buildFixHint(errors: readonly string[]): string {
  const joined = errors.join(' ');
  const hints: string[] = [];
  if (/Email/i.test(joined) && /Duplicate/i.test(joined)) {
    hints.push('Use a unique Email Address or remove duplicate row');
  } else if (/Email/i.test(joined)) {
    hints.push('Enter a valid email like student@example.com');
  }
  if (/Mobile/i.test(joined) && /Duplicate/i.test(joined)) {
    hints.push('Use a unique 10-digit Mobile Number or remove duplicate row');
  } else if (/Mobile/i.test(joined)) {
    hints.push('Enter 10 digits starting with 6, 7, 8 or 9 (e.g., 9823011223)');
  }
  if (/Student Full Name/i.test(joined)) {
    hints.push('Enter Student Full Name (min 2 letters)');
  }
  if (/Board/i.test(joined)) {
    hints.push('Choose Maharashtra, CBSE, or ICSE from dropdown');
  }
  if (/Class/i.test(joined)) {
    hints.push('Choose Nursery, LKG, UKG, or Class 1 to Class 10 from dropdown');
  }
  if (/Medium/i.test(joined)) {
    hints.push('Choose English, Marathi, Hindi, or Semi-English (or leave blank for English)');
  }
  if (/Portal/i.test(joined) || /mismatch|belongs to/i.test(joined)) {
    hints.push('Verify student Email & Mobile pair matches the exact MyStudyZone account');
  }
  return hints.length > 0 ? `${hints.join('; ')}.` : 'Correct the highlighted values and re-upload.';
}

/**
 * Strictly parses an uploaded Excel buffer/Uint8Array, validates all compulsory & optional fields,
 * identifies in-file duplicate Email/Mobile/student rows, and optionally reconciles against
 * existing database accounts for unified MyStudyZone account linking.
 */
export function parseAndValidateBulkExcel(
  fileData: ArrayBuffer | Uint8Array,
  options?: {
    existingAccounts?: ExistingAccountsIndex;
    maxRows?: number;
  }
): BulkExcelParseResult {
  const emptyDupSummary: BulkDuplicateSummary = {
    inFileDuplicateEmails: 0,
    inFileDuplicateMobiles: 0,
    inFileExactPairDuplicates: 0,
    existingStudentLinks: 0,
    existingAccountConflicts: 0,
    portalRoleConflicts: 0,
  };

  let wb: WorkBook;
  try {
    const bytes = fileData instanceof Uint8Array ? fileData : new Uint8Array(fileData);
    if (!bytes || bytes.byteLength === 0) {
      return {
        success: false,
        fatalError: 'Uploaded Excel file is empty. Please download and fill the official template.',
        sheetNameUsed: '',
        hasPasswordColumnIgnored: false,
        totalSheetDataRows: 0,
        blankRowsSkipped: 0,
        validRows: [],
        failedRows: [],
        duplicateSummary: emptyDupSummary,
      };
    }
    wb = XLSX.read(bytes, { type: 'array', raw: false, cellDates: false });
  } catch {
    return {
      success: false,
      fatalError:
        'Could not read the uploaded file. Please upload a valid .xlsx Excel workbook created from the template.',
      sheetNameUsed: '',
      hasPasswordColumnIgnored: false,
      totalSheetDataRows: 0,
      blankRowsSkipped: 0,
      validRows: [],
      failedRows: [],
      duplicateSummary: emptyDupSummary,
    };
  }

  if (!wb.SheetNames || wb.SheetNames.length === 0) {
    return {
      success: false,
      fatalError: 'Excel workbook contains no sheets.',
      sheetNameUsed: '',
      hasPasswordColumnIgnored: false,
      totalSheetDataRows: 0,
      blankRowsSkipped: 0,
      validRows: [],
      failedRows: [],
      duplicateSummary: emptyDupSummary,
    };
  }

  const picked = pickStudentWorksheet(wb);
  if (picked.missingRequiredHeaders.length > 0) {
    return {
      success: false,
      fatalError: `Missing compulsory Excel column header(s): ${picked.missingRequiredHeaders.join(
        ', '
      )}. Please download and use the official MyStudyZone Excel Template.`,
      sheetNameUsed: picked.sheetName,
      hasPasswordColumnIgnored: picked.hasPasswordColumn,
      totalSheetDataRows: 0,
      blankRowsSkipped: 0,
      validRows: [],
      failedRows: [],
      duplicateSummary: emptyDupSummary,
    };
  }

  const maxRows = options?.maxRows ?? BULK_MAX_ROWS_PER_UPLOAD;
  const colMap = picked.colMap;
  const dataRows = picked.matrix.slice(1);

  const readCell = (row: unknown[], key: BulkFieldKey): string => {
    const idx = colMap[key];
    if (idx === undefined || idx < 0 || idx >= row.length) return '';
    return String(row[idx] ?? '').trim();
  };

  let blankRowsSkipped = 0;
  let nonEmptyCount = 0;

  const validRows: BulkValidatedStudentRow[] = [];
  const failedRows: BulkFailedStudentRow[] = [];
  const dupSummary: BulkDuplicateSummary = { ...emptyDupSummary };

  const seenEmails = new Map<string, number>();
  const seenMobiles = new Map<string, number>();

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i] || [];
    const excelRowNumber = i + 2; // Row 1 is headers

    const rawSerial = sanitizeSpreadsheetText(readCell(row, 'serialNumber'));
    const rawName = readCell(row, 'studentFullName');
    const rawParent = readCell(row, 'parentName');
    const rawEmail = readCell(row, 'email');
    const rawMobile = readCell(row, 'mobile');
    const rawBoard = readCell(row, 'board');
    const rawClass = readCell(row, 'classLevel');
    const rawMedium = readCell(row, 'medium');

    // Ignore completely blank rows or template rows where ONLY Serial Number was pre-filled
    const hasAnyStudentData = Boolean(
      rawName || rawParent || rawEmail || rawMobile || rawBoard || rawClass || rawMedium
    );
    if (!hasAnyStudentData) {
      blankRowsSkipped++;
      continue;
    }

    nonEmptyCount++;
    if (nonEmptyCount > maxRows) {
      return {
        success: false,
        fatalError: `Too many student rows in a single file (${nonEmptyCount}+ rows). Maximum allowed per upload is ${maxRows} students. Please split into smaller batches.`,
        sheetNameUsed: picked.sheetName,
        hasPasswordColumnIgnored: picked.hasPasswordColumn,
        totalSheetDataRows: nonEmptyCount,
        blankRowsSkipped,
        validRows: [],
        failedRows: [],
        duplicateSummary: emptyDupSummary,
      };
    }

    const serialNumber = rawSerial || String(nonEmptyCount);
    const errors: string[] = [];
    let errorType: BulkFailedStudentRow['errorType'] = 'FIELD_VALIDATION';

    const studentFullName = normalizeStudentName(rawName);
    const nameErr = validateStudentName(studentFullName);
    if (nameErr) errors.push(nameErr);

    const parentName = normalizeParentName(rawParent);
    const parentErr = validateParentName(parentName);
    if (parentErr) errors.push(parentErr);

    const email = normalizeEmailAddress(rawEmail);
    const emailErr = validateEmailAddress(email);
    if (emailErr) errors.push(emailErr);

    const mobile = normalizeMobileNumber(rawMobile);
    const mobileErr = validateMobileNumber(mobile);
    if (mobileErr) errors.push(mobileErr);

    const board = normalizeEducationBoard(rawBoard);
    if (!board) {
      errors.push(
        rawBoard
          ? `Invalid Board "${rawBoard}". Allowed values: Maharashtra, CBSE, ICSE.`
          : 'Board is compulsory. Allowed values: Maharashtra, CBSE, ICSE.'
      );
    }

    const classLevel = normalizeClassLevel(rawClass);
    if (!classLevel) {
      errors.push(
        rawClass
          ? `Invalid Class "${rawClass}". Allowed values: Nursery, LKG, UKG, Class 1 to Class 10.`
          : 'Class is compulsory. Allowed values: Nursery, LKG, UKG, Class 1 to Class 10.'
      );
    }

    const mediumCheck = normalizeMedium(rawMedium);
    if (!mediumCheck.valid) {
      errors.push(
        `Invalid Medium "${rawMedium}". Allowed values: English, Marathi, Hindi, Semi-English.`
      );
    }

    // In-file duplicate checks (always run even if another column failed, while recording first valid/parsed key)
    const dupEmailRow = !emailErr ? seenEmails.get(email) : undefined;
    const dupMobileRow = !mobileErr ? seenMobiles.get(mobile) : undefined;

    if (dupEmailRow !== undefined && dupMobileRow !== undefined && dupEmailRow === dupMobileRow) {
      errorType = 'DUPLICATE_IN_FILE';
      dupSummary.inFileExactPairDuplicates++;
      errors.push(
        `Duplicate student row in file (Email & Mobile already entered at Excel Row #${dupEmailRow}).`
      );
    } else {
      if (dupEmailRow !== undefined) {
        errorType = 'DUPLICATE_IN_FILE';
        dupSummary.inFileDuplicateEmails++;
        errors.push(`Duplicate Email Address in file (already appears at Excel Row #${dupEmailRow}).`);
      }
      if (dupMobileRow !== undefined) {
        errorType = 'DUPLICATE_IN_FILE';
        dupSummary.inFileDuplicateMobiles++;
        errors.push(`Duplicate Mobile Number in file (already appears at Excel Row #${dupMobileRow}).`);
      }
    }

    if (!emailErr && !seenEmails.has(email)) {
      seenEmails.set(email, excelRowNumber);
    }
    if (!mobileErr && !seenMobiles.has(mobile)) {
      seenMobiles.set(mobile, excelRowNumber);
    }

    // Optional Phase 2 Existing Account Reconciliation
    let accountAction: BulkValidatedStudentRow['accountAction'] = 'VALID_READY';
    let existingStudentId: string | undefined;
    let existingStudentName: string | undefined;
    let note = mediumCheck.wasDefaulted ? 'Medium defaulted to English' : 'Ready';

    if (options?.existingAccounts && !emailErr && !mobileErr) {
      const emailMatch = options.existingAccounts.byEmail.get(email);
      const mobileMatch = options.existingAccounts.byMobile.get(mobile);

      if (emailMatch && emailMatch.role !== 'student') {
        errorType = 'PORTAL_ROLE_CONFLICT';
        dupSummary.portalRoleConflicts++;
        errors.push(
          `Email "${email}" already belongs to a ${emailMatch.role.replace('_', ' ')} account (${emailMatch.name}).`
        );
      } else if (mobileMatch && mobileMatch.role !== 'student') {
        errorType = 'PORTAL_ROLE_CONFLICT';
        dupSummary.portalRoleConflicts++;
        errors.push(
          `Mobile "${mobile}" already belongs to a ${mobileMatch.role.replace('_', ' ')} account (${mobileMatch.name}).`
        );
      } else if (emailMatch && mobileMatch) {
        const sameId =
          (emailMatch.studentId || emailMatch.uid) === (mobileMatch.studentId || mobileMatch.uid);
        if (sameId) {
          accountAction = 'LINK_EXISTING';
          existingStudentId = emailMatch.studentId || emailMatch.uid;
          existingStudentName = emailMatch.name;
          dupSummary.existingStudentLinks++;
          note = `Existing MyStudyZone student matched (${emailMatch.name}) — will link safely without modifying password or exam history.`;
        } else {
          errorType = 'EXISTING_CONFLICT';
          dupSummary.existingAccountConflicts++;
          errors.push(
            `Conflict: Email belongs to "${emailMatch.name}" while Mobile belongs to "${mobileMatch.name}".`
          );
        }
      } else if (emailMatch && !mobileMatch) {
        errorType = 'EXISTING_CONFLICT';
        dupSummary.existingAccountConflicts++;
        errors.push(
          `Email "${email}" is already registered with "${emailMatch.name}" under a different Mobile Number.`
        );
      } else if (!emailMatch && mobileMatch) {
        errorType = 'EXISTING_CONFLICT';
        dupSummary.existingAccountConflicts++;
        errors.push(
          `Mobile "${mobile}" is already registered with "${mobileMatch.name}" under a different Email Address.`
        );
      } else {
        accountAction = 'NEW_ACCOUNT';
      }
    }

    if (errors.length > 0 || !board || !classLevel) {
      failedRows.push({
        excelRowNumber,
        serialNumber,
        rawStudentFullName: sanitizeSpreadsheetText(rawName),
        rawParentName: sanitizeSpreadsheetText(rawParent),
        rawEmail: email || sanitizeSpreadsheetText(rawEmail),
        rawMobile: mobile || sanitizeSpreadsheetText(rawMobile),
        rawBoard: sanitizeSpreadsheetText(rawBoard),
        rawClassLevel: sanitizeSpreadsheetText(rawClass),
        rawMedium: sanitizeSpreadsheetText(rawMedium),
        errorType,
        errors,
        errorSummary: errors.join(' | '),
        fixHint: buildFixHint(errors),
      });
    } else {
      validRows.push({
        excelRowNumber,
        serialNumber,
        studentFullName,
        parentName,
        email,
        mobile,
        board,
        classLevel,
        medium: mediumCheck.value,
        accountAction,
        existingStudentId,
        existingStudentName,
        note,
      });
    }
  }

  if (nonEmptyCount === 0) {
    return {
      success: false,
      fatalError:
        'No student records found in the uploaded Excel file. Please fill student details starting at Row 2.',
      sheetNameUsed: picked.sheetName,
      hasPasswordColumnIgnored: picked.hasPasswordColumn,
      totalSheetDataRows: 0,
      blankRowsSkipped,
      validRows: [],
      failedRows: [],
      duplicateSummary: dupSummary,
    };
  }

  return {
    success: true,
    sheetNameUsed: picked.sheetName,
    hasPasswordColumnIgnored: picked.hasPasswordColumn,
    totalSheetDataRows: nonEmptyCount,
    blankRowsSkipped,
    validRows,
    failedRows,
    duplicateSummary: dupSummary,
  };
}

/**
 * Generates the Processed Rows Excel report (.xlsx) WITHOUT any password columns.
 */
export function buildProcessedRowsReportBytes(
  records: readonly BulkProcessedReportRecord[],
  meta?: BulkReportMetadata
): Uint8Array {
  const wb = XLSX.utils.book_new();
  const generatedAt = meta?.generatedAtIso || new Date().toISOString();

  const newCreated = records.filter((r) => r.registrationStatus === 'NEW_CREATED').length;
  const existingLinked = records.filter((r) => r.registrationStatus === 'EXISTING_LINKED').length;
  const readyOnly = records.filter((r) => r.registrationStatus === 'VALID_READY').length;

  const summaryAoa: string[][] = [
    ['MYSTUDYZONE.IN — PROCESSED STUDENTS REPORT'],
    ['Generated At', generatedAt],
    ['Batch ID', meta?.batchId || 'VALIDATION_PREVIEW'],
    ['Portal', meta?.portalLabel || 'Authorized Portal'],
    ['Organization / Teacher', meta?.institutionOrInstituteName || meta?.uploadedByName || '—'],
    ['Uploaded By', meta?.uploadedByEmail || '—'],
    ['Total Processed Rows', String(records.length)],
    ['New Student Accounts Created', String(newCreated)],
    ['Existing Students Linked', String(existingLinked)],
    ['Validated Ready Rows', String(readyOnly)],
    [
      'Security Policy',
      'Zero plain-text passwords stored, logged, or exported. Students set their own password on first login.',
    ],
  ];
  const summaryWs = XLSX.utils.aoa_to_sheet(summaryAoa);
  summaryWs['!cols'] = [{ wch: 30 }, { wch: 68 }];

  const headers = [
    'Excel Row',
    'Serial Number',
    'Student ID',
    'Student Full Name',
    'Parent Name',
    'Email Address',
    'Mobile Number',
    'Board',
    'Class',
    'Medium',
    'Registration Status',
    'Password Setup',
    'Remarks',
  ];

  const rowsAoa: string[][] = [
    headers,
    ...records.map((r) => [
      String(r.excelRowNumber),
      r.serialNumber,
      r.studentId || 'Pending Assignment',
      r.studentFullName,
      r.parentName || '—',
      r.email,
      r.mobile,
      r.board,
      r.classLevel,
      r.medium,
      r.registrationStatus,
      r.passwordSetup || 'Set via First-Login / Password Setup Link',
      r.remarks || '',
    ]),
  ];

  const rowsWs = XLSX.utils.aoa_to_sheet(rowsAoa);
  rowsWs['!cols'] = [
    { wch: 11 },
    { wch: 14 },
    { wch: 24 },
    { wch: 26 },
    { wch: 22 },
    { wch: 30 },
    { wch: 16 },
    { wch: 14 },
    { wch: 12 },
    { wch: 15 },
    { wch: 18 },
    { wch: 36 },
    { wch: 40 },
  ];

  // Ensure Email (F=5) and Mobile (G=6) are formatted as text
  for (let r = 1; r <= records.length; r++) {
    for (const c of [5, 6]) {
      const addr = XLSX.utils.encode_cell({ r, c });
      if (rowsWs[addr]) rowsWs[addr].z = '@';
    }
  }

  XLSX.utils.book_append_sheet(wb, rowsWs, 'Processed Rows');
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Batch Summary');

  const rawBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  return injectWorksheetEnhancements(rawBuffer, {
    sheetXmlPath: '/xl/worksheets/sheet1.xml',
    freezeTopRow: true,
  });
}

/**
 * Generates the Failed Rows Excel report (.xlsx) keeping exact Columns A-H at their
 * template positions plus Columns I-J (Error Reason & Fix Hint), with live Board/Class/Medium
 * dropdowns so teachers can fix failed rows directly and re-upload safely.
 */
export function buildFailedRowsReportBytes(
  failedRows: readonly BulkFailedStudentRow[],
  meta?: BulkReportMetadata
): Uint8Array {
  const wb = XLSX.utils.book_new();
  const generatedAt = meta?.generatedAtIso || new Date().toISOString();

  const headers = [
    ...BULK_EXCEL_COLUMNS.map((c) => c.header),
    'Error Reason',
    'How To Fix',
  ];

  const rowsAoa: string[][] = [
    headers,
    ...failedRows.map((row) => [
      row.serialNumber || String(row.excelRowNumber - 1),
      row.rawStudentFullName,
      row.rawParentName,
      row.rawEmail,
      row.rawMobile,
      row.rawBoard,
      row.rawClassLevel,
      row.rawMedium,
      row.errorSummary,
      row.fixHint,
    ]),
  ];

  const failedWs = XLSX.utils.aoa_to_sheet(rowsAoa);
  failedWs['!cols'] = [
    ...BULK_EXCEL_COLUMNS.map((c) => ({ wch: c.widthChars })),
    { wch: 48 },
    { wch: 42 },
  ];
  formatTextColumnsForSheet(failedWs, Math.max(failedRows.length, 1));

  const fixGuideAoa: string[][] = [
    ['MYSTUDYZONE.IN — FAILED ROWS CORRECTION GUIDE'],
    ['Generated At', generatedAt],
    ['Batch ID', meta?.batchId || 'VALIDATION_PREVIEW'],
    ['Failed Rows Count', String(failedRows.length)],
    [
      'How to Re-upload Safely',
      '1. Open the "Failed Rows" tab and correct Columns B to H (Board/Class/Medium dropdowns are enabled).',
    ],
    [
      'Step 2',
      '2. Save this workbook. You may leave "Error Reason" and "How To Fix" columns as-is — MyStudyZone ignores them on upload.',
    ],
    [
      'Step 3',
      '3. Re-upload ONLY this corrected file. Already processed valid rows will not be duplicated.',
    ],
  ];
  const guideWs = XLSX.utils.aoa_to_sheet(fixGuideAoa);
  guideWs['!cols'] = [{ wch: 24 }, { wch: 76 }];

  XLSX.utils.book_append_sheet(wb, failedWs, 'Failed Rows');
  XLSX.utils.book_append_sheet(wb, guideWs, 'Fix & Re-Upload Guide');

  const rawBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  return injectWorksheetEnhancements(rawBuffer, {
    sheetXmlPath: '/xl/worksheets/sheet1.xml',
    dropdowns: STUDENT_UPLOAD_DROPDOWNS,
    freezeTopRow: true,
  });
}

function triggerXlsxBrowserDownload(bytes: Uint8Array, filename: string): void {
  const cleanName = filename.toLowerCase().endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = cleanName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadBulkRegistrationTemplateXlsx(): void {
  const bytes = buildBulkTemplateWorkbookBytes();
  triggerXlsxBrowserDownload(bytes, 'MyStudyZone_Bulk_Student_Registration_Template.xlsx');
}

export function downloadSampleBulkExcelXlsx(presetId: BulkSamplePresetId): void {
  const preset = BULK_SAMPLE_PRESETS[presetId] || BULK_SAMPLE_PRESETS.school_general;
  const bytes = buildSampleBulkWorkbookBytes(preset.id);
  triggerXlsxBrowserDownload(bytes, preset.filename);
}

export function downloadProcessedRowsReportXlsx(
  records: readonly BulkProcessedReportRecord[],
  meta?: BulkReportMetadata
): void {
  const bytes = buildProcessedRowsReportBytes(records, meta);
  const stamp = new Date().toISOString().slice(0, 10);
  triggerXlsxBrowserDownload(bytes, `MyStudyZone_Processed_Rows_Report_${stamp}.xlsx`);
}

export function downloadFailedRowsReportXlsx(
  failedRows: readonly BulkFailedStudentRow[],
  meta?: BulkReportMetadata
): void {
  const bytes = buildFailedRowsReportBytes(failedRows, meta);
  const stamp = new Date().toISOString().slice(0, 10);
  triggerXlsxBrowserDownload(bytes, `MyStudyZone_Failed_Rows_To_Fix_${stamp}.xlsx`);
}
