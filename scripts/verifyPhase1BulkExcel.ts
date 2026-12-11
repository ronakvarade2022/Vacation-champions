import fs from 'fs';
import path from 'path';
import assert from 'assert';
import * as XLSXNamespace from 'xlsx';
import {
  BULK_EXCEL_BOARDS,
  BULK_EXCEL_CLASSES,
  BULK_EXCEL_COLUMNS,
  BULK_EXCEL_MEDIUMS,
  BULK_SAMPLE_PRESETS,
  buildBulkTemplateWorkbookBytes,
  buildExistingAccountsIndex,
  buildFailedRowsReportBytes,
  buildProcessedRowsReportBytes,
  buildSampleBulkWorkbookBytes,
  parseAndValidateBulkExcel,
  type BulkProcessedReportRecord,
} from '../src/utils/bulkRegistrationExcel';

const XLSX: typeof XLSXNamespace =
  (XLSXNamespace as unknown as { CFB?: typeof XLSXNamespace.CFB }).CFB &&
  XLSXNamespace.utils
    ? XLSXNamespace
    : ((XLSXNamespace as unknown as { default?: typeof XLSXNamespace }).default ??
        XLSXNamespace);

function getSheet1Xml(bytes: Uint8Array): string {
  const cfb = XLSX.CFB.read(bytes, { type: 'array' });
  const entry = XLSX.CFB.find(cfb, '/xl/worksheets/sheet1.xml');
  assert(entry && entry.content, 'sheet1.xml must exist inside generated .xlsx archive');
  return new TextDecoder().decode(new Uint8Array(entry.content as ArrayLike<number>));
}

function run() {
  console.log('=== PHASE 1 BULK REGISTRATION EXCEL VERIFICATION ===');

  // 1. Verify official template structure, tabs, frozen header, dropdowns & zero password column
  const templateBytes = buildBulkTemplateWorkbookBytes();
  const templateWb = XLSX.read(templateBytes, { type: 'array' });
  assert.deepStrictEqual(
    templateWb.SheetNames,
    ['Students Upload', 'Instructions & Rules', 'Allowed Dropdown Values'],
    'Template workbook sheet names must match'
  );
  const templateHeaders = XLSX.utils.sheet_to_json<string[]>(templateWb.Sheets['Students Upload'], {
    header: 1,
  })[0];
  assert.deepStrictEqual(
    templateHeaders,
    BULK_EXCEL_COLUMNS.map((c) => c.header),
    'Template A-H headers must match'
  );
  assert(
    !templateHeaders.some((h) => /password/i.test(String(h))),
    'Template must NOT contain a Password column'
  );

  const templateXml = getSheet1Xml(templateBytes);
  assert(templateXml.includes('state="frozen"'), 'Row 1 must be frozen in template');
  assert(templateXml.includes('<dataValidations count="3">'), 'Template must contain 3 Excel dropdowns');
  assert(templateXml.includes('sqref="F2:F1001"'), 'Board dropdown sqref missing');
  assert(templateXml.includes('sqref="G2:G1001"'), 'Class dropdown sqref missing');
  assert(templateXml.includes('sqref="H2:H1001"'), 'Medium dropdown sqref missing');
  assert(templateXml.includes(BULK_EXCEL_BOARDS.join(',')), 'Board dropdown options missing');
  assert(templateXml.includes(BULK_EXCEL_CLASSES.join(',')), 'Class dropdown options missing');
  assert(templateXml.includes(BULK_EXCEL_MEDIUMS.join(',')), 'Medium dropdown options missing');
  console.log('PASS 1: Official .xlsx template, frozen header, instructions tab, and 3 native dropdowns verified.');

  // 2. Empty template parse must fail gracefully with helpful error
  const emptyTemplateParse = parseAndValidateBulkExcel(templateBytes);
  assert.strictEqual(emptyTemplateParse.success, false, 'Empty template must report no student rows');
  assert(emptyTemplateParse.fatalError, 'Empty template should provide fatalError message');
  console.log('PASS 2: Empty template rejection verified.');

  // 3. Sample Preset 1 (School General Batch - 8 students, optional Parent Name & Medium defaults)
  const sample1Bytes = buildSampleBulkWorkbookBytes('school_general');
  const sample1Xml = getSheet1Xml(sample1Bytes);
  assert(sample1Xml.includes('<dataValidations count="3">'), 'Sample 1 must also include dropdowns');
  const sample1Parse = parseAndValidateBulkExcel(sample1Bytes);
  assert.strictEqual(sample1Parse.success, true, 'Sample 1 must parse');
  assert.strictEqual(sample1Parse.validRows.length, 8, 'Sample 1 must have 8 valid rows');
  assert.strictEqual(sample1Parse.failedRows.length, 0, 'Sample 1 must have 0 failed rows');
  assert.strictEqual(sample1Parse.validRows[2].parentName, '', 'Optional blank Parent Name allowed');
  assert.strictEqual(sample1Parse.validRows[2].medium, 'English', 'Blank Medium defaults to English');
  console.log('PASS 3: Sample 1 (School General Batch: 8/8 valid) verified.');

  // 4. Sample Preset 2 (MSCE Scholarship & Coaching Batch - 6 students)
  const sample2Bytes = buildSampleBulkWorkbookBytes('scholarship_coaching');
  const sample2Parse = parseAndValidateBulkExcel(sample2Bytes);
  assert.strictEqual(sample2Parse.success, true, 'Sample 2 must parse');
  assert.strictEqual(sample2Parse.validRows.length, 6, 'Sample 2 must have 6 valid rows');
  assert.strictEqual(sample2Parse.failedRows.length, 0, 'Sample 2 must have 0 failed rows');
  console.log('PASS 4: Sample 2 (Scholarship & Coaching Batch: 6/6 valid) verified.');

  // 5. Sample Preset 3 (Validation & Duplicate Demo)
  const sample3Bytes = buildSampleBulkWorkbookBytes('validation_demo');
  const sample3Parse = parseAndValidateBulkExcel(sample3Bytes);
  assert.strictEqual(sample3Parse.success, true, 'Sample 3 must parse');
  assert.strictEqual(sample3Parse.validRows.length, 2, 'Sample 3 must have 2 valid rows');
  assert.strictEqual(sample3Parse.failedRows.length, 3, 'Sample 3 must have 3 failed rows');
  assert.strictEqual(sample3Parse.duplicateSummary.inFileDuplicateEmails, 1, 'Must detect 1 duplicate email');
  assert.strictEqual(sample3Parse.duplicateSummary.inFileDuplicateMobiles, 1, 'Must detect 1 duplicate mobile');
  assert.strictEqual(sample3Parse.failedRows[0].errorType, 'DUPLICATE_IN_FILE');
  assert.strictEqual(sample3Parse.failedRows[1].errorType, 'DUPLICATE_IN_FILE');
  assert.strictEqual(sample3Parse.failedRows[2].errorType, 'FIELD_VALIDATION');
  console.log('PASS 5: Sample 3 (Duplicate Email/Mobile + Strict Field Validation) verified.');

  // 6. Edge-case normalization, formula sanitization, password-column blocking & blank row skipping
  const customWb = XLSX.utils.book_new();
  const customAoa: unknown[][] = [
    [
      'Serial Number',
      'Student Full Name *',
      'Parent Name',
      'Email Address *',
      'Mobile Number *',
      'Board *',
      'Class *',
      'Medium',
      'Password', // Intentionally present to verify parser ignores passwords safely
    ],
    ['1', '', '', '', '', '', '', '', ''], // Serial-only blank row should be skipped silently
    [
      '2',
      '=CMD|Aarav Sharma',
      'Parent Sharma',
      '  AARAV.NEW@EXAMPLE.COM ',
      '+91 98230-44556',
      'Maharashtra State Board',
      'Junior KG',
      'semi english',
      'Secret123!',
    ],
    [
      '3',
      'Sneha Verma',
      '',
      'sneha.v@example.com',
      9876543210,
      'cbse',
      'Std 4',
      '',
      'ShouldIgnore99',
    ],
  ];
  const customWs = XLSX.utils.aoa_to_sheet(customAoa);
  XLSX.utils.book_append_sheet(customWb, customWs, 'Students');
  const customBytes = new Uint8Array(XLSX.write(customWb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer);
  const customParse = parseAndValidateBulkExcel(customBytes);
  assert.strictEqual(customParse.success, true);
  assert.strictEqual(customParse.hasPasswordColumnIgnored, true, 'Must warn and ignore Password column');
  assert.strictEqual(customParse.blankRowsSkipped, 1, 'Must skip serial-only blank row');
  assert.strictEqual(customParse.validRows.length, 2);
  assert(!customParse.validRows[0].studentFullName.startsWith('='), 'Formula injection must be stripped');
  assert.strictEqual(customParse.validRows[0].excelRowNumber, 3, 'Must preserve real Excel row #3');
  assert.strictEqual(customParse.validRows[0].email, 'aarav.new@example.com');
  assert.strictEqual(customParse.validRows[0].mobile, '9823044556');
  assert.strictEqual(customParse.validRows[0].board, 'Maharashtra');
  assert.strictEqual(customParse.validRows[0].classLevel, 'LKG');
  assert.strictEqual(customParse.validRows[0].medium, 'Semi-English');
  assert.strictEqual(customParse.validRows[1].mobile, '9876543210');
  assert.strictEqual(customParse.validRows[1].classLevel, 'Class 4');
  assert.strictEqual(customParse.validRows[1].medium, 'English');
  console.log('PASS 6: Alias normalization, +91/numeric mobile, formula sanitization, and password ignore verified.');

  // 7. Existing DB Account Reconciliation & Conflict Detection
  const existingIdx = buildExistingAccountsIndex([
    {
      uid: 'stu_existing_1',
      studentId: 'stu_existing_1',
      name: 'Riya Tukaram Sawant',
      email: 'riya.sawant.test@example.in',
      mobile: '9890030001',
      role: 'student',
      board: 'Maharashtra',
      classLevel: 'Class 5',
    },
    {
      uid: 'parent_1',
      name: 'Manoj Parent',
      email: 'kabir.mane.test@example.in',
      mobile: '9890030099',
      role: 'parent',
    },
  ]);
  const reconParse = parseAndValidateBulkExcel(sample3Bytes, { existingAccounts: existingIdx });
  assert.strictEqual(reconParse.validRows.length, 1, 'Only Riya should remain valid & linked');
  assert.strictEqual(reconParse.validRows[0].accountAction, 'LINK_EXISTING');
  assert.strictEqual(reconParse.validRows[0].existingStudentId, 'stu_existing_1');
  assert.strictEqual(reconParse.duplicateSummary.existingStudentLinks, 1);
  assert.strictEqual(reconParse.duplicateSummary.portalRoleConflicts, 1);
  console.log('PASS 7: Existing student account linking & portal role conflict detection verified.');

  // 8. Processed Rows Excel Report generation & round-trip check (zero password column)
  const processedRecords: BulkProcessedReportRecord[] = sample1Parse.validRows.map((row, idx) => ({
    excelRowNumber: row.excelRowNumber,
    serialNumber: row.serialNumber,
    studentId: `MSZ_STU_2026_${String(idx + 1).padStart(3, '0')}`,
    studentFullName: row.studentFullName,
    parentName: row.parentName,
    email: row.email,
    mobile: row.mobile,
    board: row.board,
    classLevel: row.classLevel,
    medium: row.medium,
    registrationStatus: idx === 0 ? 'EXISTING_LINKED' : 'NEW_CREATED',
    passwordSetup: 'Password setup link ready / Self-set on Login',
    remarks: row.note,
  }));
  const processedBytes = buildProcessedRowsReportBytes(processedRecords, {
    batchId: 'BATCH_TEST_001',
    portalLabel: 'Teacher Portal',
    uploadedByName: 'Sunita Deshmukh',
    uploadedByEmail: 'sunita.teacher@example.in',
  });
  const processedWb = XLSX.read(processedBytes, { type: 'array' });
  assert.deepStrictEqual(processedWb.SheetNames, ['Processed Rows', 'Batch Summary']);
  const processedHeaders = XLSX.utils.sheet_to_json<string[]>(processedWb.Sheets['Processed Rows'], {
    header: 1,
  })[0];
  assert(
    !processedHeaders.some((h) => /password/i.test(String(h)) && !/password setup/i.test(String(h))),
    'Processed report must never expose any password column'
  );
  const processedRowsJson = XLSX.utils.sheet_to_json(processedWb.Sheets['Processed Rows']);
  assert.strictEqual(processedRowsJson.length, 8, 'Processed report must contain all 8 rows');
  console.log('PASS 8: Processed Rows .xlsx report generation & zero-password audit verified.');

  // 9. Failed Rows Excel Report generation + fix & safe re-upload simulation
  const failedBytes = buildFailedRowsReportBytes(sample3Parse.failedRows, {
    batchId: 'BATCH_TEST_002',
    portalLabel: 'School Portal',
  });
  const failedWb = XLSX.read(failedBytes, { type: 'array' });
  assert.deepStrictEqual(failedWb.SheetNames, ['Failed Rows', 'Fix & Re-Upload Guide']);
  const failedXml = getSheet1Xml(failedBytes);
  assert(failedXml.includes('<dataValidations count="3">'), 'Failed Rows sheet must also keep dropdowns');

  // Simulate teacher fixing the 3 failed rows inside the downloaded Failed Rows workbook and re-uploading it
  const failedSheetAoa = XLSX.utils.sheet_to_json<string[]>(failedWb.Sheets['Failed Rows'], {
    header: 1,
  });
  // Row 1 (failed row #1) -> fix duplicate email
  failedSheetAoa[1][3] = 'fixed.row1@example.in';
  // Row 2 (failed row #2) -> fix duplicate mobile
  failedSheetAoa[2][4] = '9890039992';
  // Row 3 (failed row #3) -> fix all invalid fields
  failedSheetAoa[3][1] = 'Aarohi Kiran Kale';
  failedSheetAoa[3][3] = 'aarohi.kale@example.in';
  failedSheetAoa[3][4] = '9890039993';
  failedSheetAoa[3][5] = 'ICSE';
  failedSheetAoa[3][6] = 'Class 8';
  failedSheetAoa[3][7] = 'English';

  const fixedWb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(fixedWb, XLSX.utils.aoa_to_sheet(failedSheetAoa), 'Failed Rows');
  const fixedBytes = new Uint8Array(XLSX.write(fixedWb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer);
  const reuploadParse = parseAndValidateBulkExcel(fixedBytes);
  assert.strictEqual(reuploadParse.success, true);
  assert.strictEqual(reuploadParse.validRows.length, 3, 'All 3 fixed failed rows must validate on re-upload');
  assert.strictEqual(reuploadParse.failedRows.length, 0, 'Zero failed rows after fixing');
  console.log('PASS 9: Failed Rows .xlsx report generation + fix & re-upload flow verified.');

  // 10. Generate static verified template and sample .xlsx files in public/bulk-templates
  const outDir = path.resolve(process.cwd(), 'public', 'bulk-templates');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'MyStudyZone_Bulk_Student_Registration_Template.xlsx'),
    templateBytes
  );
  for (const preset of Object.values(BULK_SAMPLE_PRESETS)) {
    fs.writeFileSync(path.join(outDir, preset.filename), buildSampleBulkWorkbookBytes(preset.id));
  }
  console.log('PASS 10: Static template & sample Excel files generated in public/bulk-templates/.');
  console.log('=== ALL 10 PHASE 1 VERIFICATION CHECKS PASSED ===');
}

run();
