import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, extractLinks, normalize, deobfuscate, RULES } from '../web/engine.js';
import { RULE_TEXT, COMBO_TEXT } from '../web/i18n.js';
import { COMBOS } from '../web/engine.js';
import { SAMPLES } from '../web/samples.js';

const ids = (r) => r.findings.map((f) => f.id);

// ---------- Built-in examples ----------
for (const s of SAMPLES) {
  test(`sample "${s.id}" is rated ${s.expect}`, () => {
    assert.equal(analyze(s.text).level, s.expect);
  });
}

// ---------- Scams that MUST be caught ----------
const SCAMS = [
  ['OTP request (EN)', 'Hi this is Maybank security team. We detected unusual login. Please reply with the 6-digit code we just sent to verify your account immediately.', 'secret_code'],
  ['TAC request (BM)', 'Pegawai bank di sini. Sila berikan nombor TAC yang anda terima untuk batalkan transaksi.', 'secret_code'],
  ['obfuscated 0TP', 'Pls send me the 0TP you received, wrong number sent to you', 'secret_code'],
  ['APK file', 'Jemputan kahwin kami 🎉 sila buka kad digital: jemputan_kahwin.apk', 'apk_file'],
  ['fake bank link', 'Your account is suspended. Login to restore: https://maybank2u-secure-verify.com/login', 'fake_link'],
  ['investment', 'Pelaburan emas digital, pulangan dijamin 30% seminggu! Tanpa risiko. Daftar sekarang.', 'investment'],
  ['prize', 'Tahniah! Anda telah menang cabutan bertuah Shopee, hadiah iPhone 16. Tuntut di http://shopee-hadiah.xyz', 'prize'],
  ['LHDN threat', 'Notis LHDN: Anda gagal bayar cukai. Tindakan undang-undang akan diambil. Akaun anda akan dibekukan hari ini.', 'threat'],
];

for (const [name, text, mustHave] of SCAMS) {
  test(`scam caught: ${name}`, () => {
    const r = analyze(text);
    assert.notEqual(r.level, 'low', `expected medium/high, got low (score ${r.score})`);
    assert.ok(ids(r).includes(mustHave), `expected rule ${mustHave}, got ${ids(r).join(', ')}`);
  });
}

test('critical rules force a HIGH result', () => {
  const r = analyze('Boleh bagi OTP tadi?');
  assert.equal(r.level, 'high');
  assert.ok(r.score >= 70);
});

test('Macau combo bonus is applied', () => {
  const r = analyze('Ini polis. Waran tangkap telah dikeluarkan atas nama anda.');
  assert.ok(r.combos.includes('macau_scam'));
  assert.equal(r.level, 'high');
});

// ---------- Normal messages that must NOT be flagged as scams ----------
const SAFE = [
  'RM0.00 Maybank2u: Your TAC for fund transfer is 482913. Do NOT share this TAC with anyone. Valid for 3 mins.',
  'CIMB: Kod TAC anda ialah 774421. Jangan kongsi kod ini dengan sesiapa.',
  'Your Shopee order #2412ABC has been shipped. Track it in the Shopee app.',
  'Bro saya dah buat laporan polis pasal motor kena curi semalam.',
  'Meeting moved to 3pm, room 2.04. See you there!',
  'Mak, saya sampai rumah pukul 8 malam nanti. Nak kirim apa-apa?',
  'Check out my project https://github.com/DineshVco/scam-shield',
  'Bayaran yuran semester boleh dibuat melalui portal pelajar sebelum 20 Januari.',
];

for (const text of SAFE) {
  test(`safe message not flagged: "${text.slice(0, 40)}…"`, () => {
    const r = analyze(text);
    assert.equal(r.level, 'low', `got ${r.level} (score ${r.score}) from: ${ids(r).join(', ')}`);
  });
}

// ---------- Helpers ----------
test('empty input is handled', () => {
  const r = analyze('   ');
  assert.equal(r.empty, true);
  assert.equal(r.score, 0);
  assert.equal(analyze(null).score, 0);
});

test('normalize removes hidden characters and extra spaces', () => {
  assert.equal(normalize('  O\u200BTP   Sekarang '), 'otp sekarang');
});

test('deobfuscate fixes number tricks', () => {
  assert.equal(deobfuscate('0tp p@ssw0rd'), 'otp password');
});

test('extractLinks finds links with and without https', () => {
  const links = extractLinks('go to bit.ly/abc or https://www.maybank2u.com.my/home now');
  assert.deepEqual(links.map((l) => l.host), ['bit.ly', 'maybank2u.com.my']);
});

test('official domains are not marked as fake', () => {
  const r = analyze('Login at https://www.maybank2u.com.my to see your statement.');
  assert.ok(!ids(r).includes('fake_link'));
});

test('score never goes above 100', () => {
  const r = analyze(SAMPLES[0].text + ' ' + SAMPLES[1].text + ' send OTP now');
  assert.ok(r.score <= 100);
});

// ---------- Every rule and combo has text in both languages ----------
test('every rule has English and Malay text', () => {
  for (const rule of RULES) {
    assert.ok(RULE_TEXT[rule.id]?.en?.length === 2, `missing en text for ${rule.id}`);
    assert.ok(RULE_TEXT[rule.id]?.ms?.length === 2, `missing ms text for ${rule.id}`);
  }
  for (const c of COMBOS) {
    assert.ok(COMBO_TEXT[c.id]?.en && COMBO_TEXT[c.id]?.ms, `missing text for combo ${c.id}`);
  }
});
