import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeFileBytes, zipEntries } from '../web/file.js';
import { makeZip } from './helpers.js';

const ids = (r) => r.findings.map((f) => f.id);
const bytes = (s) => new TextEncoder().encode(s);
const PDF_OK = bytes('%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\ntrailer\n%%EOF\n');

test('real Android app named like a wedding card is HIGH', () => {
  const apk = makeZip(['AndroidManifest.xml', 'classes.dex', 'res/a.png']);
  const r = analyzeFileBytes('KAD JEMPUTAN PERKAHWINAN.apk', apk);
  assert.equal(r.level, 'high');
  assert.ok(ids(r).includes('f_apk') && ids(r).includes('f_bait_name'));
});

test('APK renamed to .pdf is caught as disguised', () => {
  const apk = makeZip(['AndroidManifest.xml', 'classes.dex']);
  const r = analyzeFileBytes('resit_bayaran.pdf', apk);
  assert.equal(r.level, 'high');
  assert.ok(ids(r).includes('f_disguised'));
});

test('Windows program pretending to be a photo', () => {
  const exe = new Uint8Array([0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0]);
  const r = analyzeFileBytes('gambar.jpg', exe);
  assert.equal(r.level, 'high');
  assert.ok(ids(r).includes('f_disguised'));
});

test('double extension', () => {
  const r = analyzeFileBytes('invoice.pdf.exe', new Uint8Array([0x4d, 0x5a, 0, 0]));
  assert.ok(ids(r).includes('f_double_ext'));
});

test('Word file with macros', () => {
  const docm = makeZip(['[Content_Types].xml', 'word/document.xml', 'word/vbaProject.bin']);
  const r = analyzeFileBytes('notis_saman.docx', docm);
  assert.ok(ids(r).includes('f_macro'));
  assert.notEqual(r.level, 'low');
});

test('clean PDF is LOW', () => {
  const r = analyzeFileBytes('statement.pdf', PDF_OK);
  assert.equal(r.level, 'low', ids(r).join(','));
});

test('PDF with JavaScript + auto-run is flagged', () => {
  const r = analyzeFileBytes('notis.pdf', bytes('%PDF-1.4\n<< /OpenAction << /S /JavaScript /JS (app.alert(1)) >> >>\n%%EOF'));
  assert.ok(ids(r).includes('f_pdf_js'));
  assert.notEqual(r.level, 'low');
});

test('cut-off PDF is reported as damaged', () => {
  const r = analyzeFileBytes('report.pdf', bytes('%PDF-1.7\n1 0 obj << /Type /Catalog'));
  assert.ok(ids(r).includes('f_truncated'));
});

test('file with wrong insides (corrupted) is reported', () => {
  const r = analyzeFileBytes('photo.png', new Uint8Array([0x00, 0x13, 0x88, 0x02, 0xfe, 0x01, 0x00, 0x9c]));
  assert.ok(ids(r).includes('f_corrupt_type'));
});

test('ZIP hiding an app inside', () => {
  const r = analyzeFileBytes('gambar.zip', makeZip(['img1.jpg', 'Lihat Gambar.apk']));
  assert.ok(ids(r).includes('f_archive_runnable'));
});

test('normal photo and normal Word doc are LOW', () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
  assert.equal(analyzeFileBytes('photo.png', png).level, 'low');
  const docx = makeZip(['[Content_Types].xml', 'word/document.xml']);
  assert.equal(analyzeFileBytes('cv.docx', docx).level, 'low');
});

test('empty file', () => {
  assert.ok(ids(analyzeFileBytes('x.pdf', new Uint8Array())).includes('f_empty'));
});

test('zipEntries reads names', () => {
  assert.deepEqual(zipEntries(makeZip(['a.txt', 'b/c.xml'])), ['a.txt', 'b/c.xml']);
});
