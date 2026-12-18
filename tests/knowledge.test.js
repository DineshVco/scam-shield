import { test } from 'node:test';
import assert from 'node:assert/strict';
import { K } from './helpers.js';

// These checks protect the daily updates: a broken knowledge.json must never go live.
test('every pattern compiles in JavaScript', () => {
  for (const [name, src] of Object.entries(K.patterns)) {
    assert.doesNotThrow(() => new RegExp(src, 'u'), `pattern ${name}`);
  }
});

test('rules reference real patterns and have both languages', () => {
  const ids = new Set();
  for (const r of K.rules) {
    assert.ok(!ids.has(r.id), `duplicate rule id ${r.id}`); ids.add(r.id);
    for (const k of ['all', 'any', 'none']) for (const p of r.when[k] || []) assert.ok(K.patterns[p], `${r.id} uses missing pattern ${p}`);
    if (r.when.link) assert.ok(['fake_brand', 'shortener', 'odd', 'unofficial', 'unofficial_phone'].includes(r.when.link), `${r.id} bad link condition`);
    if (r.when.phone) assert.equal(r.when.phone, 'unofficial_phone');
    assert.ok((r.when.all || r.when.any || r.when.link), `${r.id} has no condition`);
    for (const lang of ['en', 'ms']) assert.equal(r.text[lang]?.length, 2, `${r.id} text.${lang}`);
    assert.ok(r.weight > 0 && r.weight <= 70, `${r.id} weight`);
    for (const s of r.sources || []) assert.match(s, /^https:\/\//, `${r.id} source must be https`);
  }
});

test('combos reference real rules', () => {
  const ruleIds = new Set(K.rules.map((r) => r.id));
  for (const c of K.combos) {
    for (const n of c.needs) assert.ok(ruleIds.has(n), `${c.id} needs unknown rule ${n}`);
    for (const p of c.patterns || []) assert.ok(K.patterns[p], `${c.id} uses missing pattern ${p}`);
    assert.ok(c.text.en && c.text.ms, `${c.id} text`);
  }
});

test('samples and updates are well formed', () => {
  for (const s of K.samples) {
    assert.ok(['low', 'medium', 'high'].includes(s.expect));
    assert.ok(s.label.en && s.label.ms && s.text);
  }
  assert.match(K.updated, /^\d{4}-\d{2}-\d{2}$/);
  for (const u of K.updates) assert.ok(u.date && u.en && u.ms);
});
