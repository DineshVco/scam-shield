import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../web/engine.js';
import { findMarks } from '../web/marks.js';
import { SAMPLES } from '../web/samples.js';

test('marks point at the real words in the original message', () => {
  const text = 'Please SEND me the OTP now, urgent!';
  const r = analyze(text);
  const marks = findMarks(text, r.findings);
  const words = marks.map((m) => text.slice(m.start, m.end).toLowerCase());
  assert.ok(words.includes('otp'));
});

test('marks never overlap and are in order', () => {
  for (const s of SAMPLES) {
    const marks = findMarks(s.text, analyze(s.text).findings);
    for (let i = 1; i < marks.length; i++) assert.ok(marks[i].start >= marks[i - 1].end);
  }
});

test('every scam sample gets at least one mark', () => {
  for (const s of SAMPLES.filter((x) => x.expect === 'high')) {
    assert.ok(findMarks(s.text, analyze(s.text).findings).length > 0, s.id);
  }
});

test('normal message gets no marks', () => {
  const s = SAMPLES.find((x) => x.id === 'normal');
  assert.equal(findMarks(s.text, analyze(s.text).findings).length, 0);
});
