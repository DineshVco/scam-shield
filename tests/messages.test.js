import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, deobfuscate } from '../web/engine.js';
import { K, analyze, ids } from './helpers.js';

// Every example in knowledge.json is a test. Most are rebuilt from real police / MOF / news reports.
for (const s of K.samples) {
  test(`sample "${s.id}" is rated ${s.expect}`, () => {
    const r = analyze(s.text);
    assert.equal(r.level, s.expect, `score ${r.score}: ${ids(r).join(', ')}`);
  });
}

// Real messages that must NOT be flagged. Crying wolf makes people stop trusting the tool.
for (const text of K.safeExamples) {
  test(`safe message stays low: "${text.slice(0, 40)}…"`, () => {
    const r = analyze(text);
    assert.equal(r.level, 'low', `got ${r.level} (${r.score}) from ${ids(r).join(', ')}`);
  });
}

const MUST_CATCH = [
  ['OTP request (EN)', 'Hi this is Maybank security team. We detected unusual login. Please reply with the 6-digit code we just sent to verify your account immediately.', 'secret_code'],
  ['TAC request (BM)', 'Pegawai bank di sini. Sila berikan nombor TAC yang anda terima untuk batalkan transaksi.', 'secret_code'],
  ['obfuscated 0TP', 'Pls send me the 0TP you received, wrong number sent to you', 'secret_code'],
  ['fake bank link', 'Your account is suspended. Login to restore: https://maybank2u-secure-verify.com/login', 'fake_link'],
  ['lookalike typo domain', 'Log masuk segera: https://rnaybank2u.com/login', 'fake_link'],
  ['investment %', 'Pelaburan emas digital, pulangan dijamin 30% seminggu! Tanpa risiko. Daftar sekarang.', 'investment'],
  ['prize', 'Tahniah! Anda telah menang cabutan bertuah Shopee, hadiah iPhone 16. Tuntut di http://shopee-hadiah.xyz', 'prize'],
  ['LHDN threat', 'Notis LHDN: Anda gagal bayar cukai. Tindakan undang-undang akan diambil. Akaun anda akan dibekukan hari ini.', 'threat'],
  ['tax refund link', 'LHDN: Anda layak menerima bayaran balik cukai RM1,240. Sahkan di https://mytax-refund.com', 'tax_refund'],
  ['COD rider', 'Hi saya rider J&T, parcel COD awak RM89, boleh transfer dulu? Saya ada banyak lagi nak hantar.', 'cod_rider'],
];
for (const [name, text, mustHave] of MUST_CATCH) {
  test(`caught: ${name}`, () => {
    const r = analyze(text);
    assert.notEqual(r.level, 'low', `got low (${r.score})`);
    assert.ok(ids(r).includes(mustHave), `expected ${mustHave}, got ${ids(r).join(', ')}`);
  });
}

test('critical rule forces HIGH', () => {
  assert.equal(analyze('Boleh bagi OTP tadi?').level, 'high');
});

test('Macau combo bonus applies', () => {
  const r = analyze('Ini polis. Waran tangkap telah dikeluarkan atas nama anda.');
  assert.ok(r.combos.some((c) => c.id === 'macau_scam'));
  assert.equal(r.level, 'high');
});

test('official link alone is not flagged', () => {
  const r = analyze('Login at https://www.maybank2u.com.my to see your statement.');
  assert.ok(!ids(r).includes('fake_link') && !ids(r).includes('brand_link'));
});

test('empty input', () => {
  assert.equal(analyze('   ').empty, true);
  assert.equal(analyze(null).score, 0);
});

test('helpers: normalize + deobfuscate', () => {
  assert.equal(normalize('  O\u200BTP   Sekarang '), 'otp sekarang');
  assert.equal(deobfuscate('0tp p@ssw0rd'), 'otp password');
});

test('score is capped at 100', () => {
  const all = K.samples.map((s) => s.text).join(' ');
  assert.ok(analyze(all).score <= 100);
});
