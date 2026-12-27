// Sus or Safe (formerly Scam Shield). Copyright (c) 2026 Dinesh Kumar (Nash), https://github.com/DineshVco/scam-shield
// Released under the PolyForm Noncommercial License 1.0.0 (see LICENSE). No commercial use. If you copy or reuse this code, keep this notice.

// File checker. Reads the file inside the browser only: nothing is uploaded anywhere.
//
// This is NOT an antivirus. It answers simpler questions that catch the tricks
// scammers in Malaysia actually use:
//   - Is it really the type of file its name says? (a "PDF" that is really an app)
//   - Is it an Android app (.apk), like the fake wedding invitations?
//   - Is it a program that can run on a computer (.exe, .bat, .js …)?
//   - Does an Office file contain macros, or a PDF contain scripts or auto-actions?
//   - Does the file look broken or cut off (corrupted)?

export const FILE_MEDIUM_AT = 25;
export const FILE_HIGH_AT = 50;
export const MAX_BYTES = 30 * 1024 * 1024;

const RUNNABLE = ['exe', 'scr', 'bat', 'cmd', 'com', 'pif', 'msi', 'js', 'jse', 'vbs', 'vbe', 'wsf', 'hta', 'ps1', 'jar', 'lnk', 'reg', 'dll', 'cpl', 'sh', 'app', 'dmg', 'pkg', 'xapk', 'apks'];
const MACRO_EXT = ['docm', 'xlsm', 'pptm', 'dotm', 'xltm', 'xlam', 'ppsm'];
const ARCHIVE_EXT = ['zip', 'rar', '7z', 'tar', 'gz'];

// What a file's first bytes say it really is.
function sniff(b) {
  const at = (i, ...v) => v.every((x, k) => b[i + k] === x);
  const ascii = (i, s) => [...s].every((ch, k) => b[i + k] === ch.charCodeAt(0));
  if (b.length === 0) return 'empty';
  if (ascii(0, '%PDF')) return 'pdf';
  if (at(0, 0x50, 0x4b, 0x03, 0x04) || at(0, 0x50, 0x4b, 0x05, 0x06)) return 'zip';
  if (at(0, 0x89, 0x50, 0x4e, 0x47)) return 'png';
  if (at(0, 0xff, 0xd8, 0xff)) return 'jpg';
  if (ascii(0, 'GIF8')) return 'gif';
  if (ascii(0, 'RIFF') && ascii(8, 'WEBP')) return 'webp';
  if (ascii(4, 'ftyp')) return /^ftyp(heic|heix|mif1)/.test(String.fromCharCode(...b.slice(4, 12))) ? 'heic' : 'mp4';
  if (at(0, 0x4d, 0x5a)) return 'exe';
  if (at(0, 0x7f, 0x45, 0x4c, 0x46)) return 'elf';
  if (at(0, 0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1)) return 'ole';
  if (ascii(0, 'Rar!')) return 'rar';
  if (at(0, 0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c)) return '7z';
  if (at(0, 0x1f, 0x8b)) return 'gz';
  if (ascii(0, 'ID3') || at(0, 0xff, 0xfb) || at(0, 0xff, 0xf3)) return 'mp3';
  if (ascii(0, 'OggS')) return 'ogg';
  if (ascii(0, '{\\rtf')) return 'rtf';
  if (at(0, 0xca, 0xfe, 0xba, 0xbe) || at(0, 0xcf, 0xfa, 0xed, 0xfe)) return 'macho';
  // Plain text (scripts, csv, txt, html): mostly printable bytes
  const n = Math.min(b.length, 2048);
  let printable = 0;
  for (let i = 0; i < n; i++) { const c = b[i]; if (c === 9 || c === 10 || c === 13 || (c >= 32 && c < 127) || c >= 128) printable++; }
  if (printable / n > 0.95) return 'text';
  return 'unknown';
}

// Which real types are fine for which extension.
const EXPECT = {
  pdf: ['pdf'], jpg: ['jpg'], jpeg: ['jpg'], png: ['png'], gif: ['gif'], webp: ['webp'], heic: ['heic'],
  mp4: ['mp4'], mov: ['mp4'], m4a: ['mp4'], mp3: ['mp3'], ogg: ['ogg'], opus: ['ogg'],
  docx: ['zip'], xlsx: ['zip'], pptx: ['zip'], docm: ['zip'], xlsm: ['zip'], pptm: ['zip'],
  doc: ['ole', 'rtf'], xls: ['ole'], ppt: ['ole'],
  zip: ['zip'], apk: ['zip'], jar: ['zip'], rar: ['rar'], '7z': ['7z'], gz: ['gz'],
  txt: ['text'], csv: ['text'], html: ['text'], htm: ['text'], js: ['text'], vbs: ['text'], bat: ['text'], cmd: ['text'], ps1: ['text'], sh: ['text'], svg: ['text'], rtf: ['rtf'],
  exe: ['exe'], dll: ['exe'], scr: ['exe'], msi: ['ole'],
};

const NAMES = {
  pdf: 'PDF document', zip: 'ZIP archive (also used by Word/Excel/PowerPoint and Android apps)', png: 'PNG image', jpg: 'JPEG photo', gif: 'GIF image', webp: 'WebP image', heic: 'iPhone photo (HEIC)',
  mp4: 'video / audio', exe: 'Windows program', elf: 'Linux/Android program', ole: 'old Microsoft Office file', rar: 'RAR archive', '7z': '7-Zip archive', gz: 'GZip archive',
  mp3: 'MP3 audio', ogg: 'voice note / audio', rtf: 'rich-text document', macho: 'Mac program', text: 'plain text', unknown: 'unknown', empty: 'empty file',
};

// Read the list of files inside a ZIP without unpacking (central directory).
// offsetBase: where this buffer starts inside the real file (used for big files read from the end).
export function zipEntries(b, offsetBase = 0) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let eocd = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return null; // no end record: the zip is cut off or broken
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true) - offsetBase;
  if (p < 0) return null;
  const names = [];
  const dec = new TextDecoder();
  for (let k = 0; k < count && p + 46 <= b.length; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) return names.length ? names : null;
    const nlen = dv.getUint16(p + 28, true);
    const xlen = dv.getUint16(p + 30, true);
    const clen = dv.getUint16(p + 32, true);
    names.push(dec.decode(b.subarray(p + 46, p + 46 + nlen)));
    p += 46 + nlen + xlen + clen;
  }
  return names;
}

function latin1(b, start = 0, end = b.length) {
  let s = '';
  for (let i = start; i < end; i += 8192) s += String.fromCharCode(...b.subarray(i, Math.min(i + 8192, end)));
  return s;
}

export function analyzeFileBytes(name, bytes, size = bytes.length, big = null) {
  const lower = String(name || '').toLowerCase().trim();
  const parts = lower.split('.');
  const ext = parts.length > 1 ? parts.pop() : '';
  const innerExt = parts.length > 1 ? parts[parts.length - 1] : '';
  const real = sniff(bytes);
  const findings = [];
  const add = (id, weight, critical = false, detail = null) => findings.push({ id, weight, critical, detail });

  let entries = null;
  if (real === 'zip') entries = big ? zipEntries(big.tail, big.tailStart) : zipEntries(bytes);
  const isApk = real === 'zip' && entries && entries.some((e) => e === 'AndroidManifest.xml') && entries.some((e) => /^classes\d*\.dex$/.test(e));

  // Android apps: the #1 file trick in Malaysia (fake wedding cards, parcel apps, "bank" apps).
  if (isApk || ext === 'apk' || ext === 'xapk' || ext === 'apks') add('f_apk', 70, true);
  else if (['exe', 'elf', 'macho'].includes(real) || RUNNABLE.includes(ext)) add('f_runnable', 55, true, ext || NAMES[real]);

  // Name says one thing, content says another ("invoice.pdf" that is really a program).
  const expected = EXPECT[ext];
  if (expected && !expected.includes(real) && real !== 'empty' && !(isApk && ext === 'apk')) {
    if (['exe', 'elf', 'macho'].includes(real) || isApk) add('f_disguised', 60, true, NAMES[isApk ? 'elf' : real]);
    else if (real === 'unknown') add('f_corrupt_type', 30, false, ext.toUpperCase());
    else add('f_mismatch', 25, false, NAMES[real]);
  }

  // Double extension: "kad_jemputan.pdf.apk", "photo.jpg.exe"
  if (innerExt && EXPECT[innerExt] && (RUNNABLE.includes(ext) || ext === 'apk') && innerExt !== ext) add('f_double_ext', 30, false, `.${innerExt}.${ext}`);

  // Office macros
  if (MACRO_EXT.includes(ext) || (entries && entries.some((e) => /vbaProject\.bin$/i.test(e)))) add('f_macro', 45);
  if (real === 'ole') {
    const s = latin1(bytes, 0, Math.min(bytes.length, 4 * 1024 * 1024));
    if (/_VBA_PROJECT|VBA[\s\S]{0,40}Module|Macros/.test(s)) add('f_macro', 45);
  }

  // Archives that hide programs or apps
  if (entries && !isApk && !['docx', 'xlsx', 'pptx', 'docm', 'xlsm', 'pptm'].includes(ext)) {
    const bad = entries.filter((e) => /\.(apk|exe|scr|bat|cmd|js|vbs|msi|jar|lnk|hta|ps1)$/i.test(e));
    if (bad.length) add('f_archive_runnable', 45, false, bad.slice(0, 3).join(', '));
  }
  if (['rar', '7z'].includes(real)) add('f_archive_closed', 15);

  // PDF with scripts / auto actions / attachments
  if (real === 'pdf') {
    const s = latin1(bytes, 0, Math.min(bytes.length, 8 * 1024 * 1024));
    if (/\/JavaScript|\/JS\s*[(<]/.test(s)) add('f_pdf_js', 40);
    if (/\/Launch\b/.test(s)) add('f_pdf_launch', 50, true);
    if (/\/OpenAction|\/AA\s*<</.test(s) && /\/JavaScript|\/JS|\/URI|\/Launch/.test(s)) add('f_pdf_auto', 15);
    if (/\/EmbeddedFile/.test(s)) add('f_pdf_embedded', 20);
    const tail = latin1(bytes, Math.max(0, bytes.length - 2048));
    if (!/%%EOF/.test(tail) && size === bytes.length) add('f_truncated', 20, false, 'PDF');
  }

  // Broken / corrupted
  if (real === 'empty') add('f_empty', 20);
  if (real === 'zip' && entries === null && size === bytes.length) add('f_truncated', 20, false, 'ZIP');
  if (real === 'jpg' && size === bytes.length && !(bytes[bytes.length - 2] === 0xff && bytes[bytes.length - 1] === 0xd9)) add('f_truncated', 10, false, 'JPEG');

  // Scam-flavoured file names
  if (/(jemputan|kahwin|perkahwinan|wedding|walimah|invitation|undangan|saman|summons|resit|receipt|bayaran|payment|parcel|bungkusan|pos ?laju|bank|statement|penyata|polis|pdrm|lhdn|cukai)/.test(lower)
      && findings.some((f) => ['f_apk', 'f_runnable', 'f_disguised'].includes(f.id))) add('f_bait_name', 10);

  // De-duplicate by id (keep strongest)
  const byId = new Map();
  for (const f of findings) if (!byId.has(f.id) || byId.get(f.id).weight < f.weight) byId.set(f.id, f);
  const list = [...byId.values()].sort((a, b) => Number(b.critical) - Number(a.critical) || b.weight - a.weight);

  let score = list.reduce((s, f) => s + f.weight, 0);
  if (list.some((f) => f.critical)) score = Math.max(score, 70);
  score = Math.min(100, score);
  const level = score >= FILE_HIGH_AT ? 'high' : score >= FILE_MEDIUM_AT ? 'medium' : 'low';

  return { name, ext, real, realName: isApk ? 'Android app (APK)' : (NAMES[real] || real), size, findings: list, score, level, entries: entries ? entries.length : null };
}

export async function analyzeFile(file) {
  if (file.size <= MAX_BYTES) {
    return analyzeFileBytes(file.name, new Uint8Array(await file.arrayBuffer()), file.size);
  }
  // Big file: read the start (for the real type) and the end (where a ZIP/APK keeps its file list).
  const head = new Uint8Array(await file.slice(0, 4 * 1024 * 1024).arrayBuffer());
  const tailStart = Math.max(0, file.size - 8 * 1024 * 1024);
  const tail = new Uint8Array(await file.slice(tailStart).arrayBuffer());
  return analyzeFileBytes(file.name, head, file.size, { tail, tailStart });
}
