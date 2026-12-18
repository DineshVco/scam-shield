import { test } from 'node:test';
import assert from 'node:assert/strict';
import { K, analyze } from './helpers.js';
import { analyzeFileBytes } from '../web/file.js';
import { makeZip } from './helpers.js';

// A badly written pattern can freeze a phone (catastrophic backtracking).
// Daily updates add patterns automatically, so every pattern must stay fast on nasty input.
const NASTY = [
  'a'.repeat(20000),
  ' '.repeat(20000) + '!',
  'rm1'.repeat(5000),
  ('kod ' + 'x'.repeat(50) + ' ').repeat(400),
  ('http://' + 'a.'.repeat(4000) + 'com '),
  ('100% '.repeat(4000)),
];
test('every pattern stays fast on very long input', () => {
  for (const [name, src] of Object.entries(K.patterns)) {
    const re = new RegExp(src, 'gu');
    for (const s of NASTY) {
      const t = Date.now();
      s.match(re);
      assert.ok(Date.now() - t < 150, `pattern ${name} is too slow (${Date.now() - t} ms)`);
    }
  }
});

test('whole message check stays fast on a huge message', () => {
  const t = Date.now();
  analyze(NASTY.join(' '));
  assert.ok(Date.now() - t < 1500, `took ${Date.now() - t} ms`);
});

test('big APK is still recognised from the end of the file', () => {
  const apk = makeZip(['AndroidManifest.xml', 'classes.dex']);
  // pretend we only read the first 4 bytes and the whole file as "tail" starting at 0
  const r = analyzeFileBytes('big.apk', apk.slice(0, 4), 80 * 1024 * 1024, { tail: apk, tailStart: 0 });
  assert.equal(r.level, 'high');
});

test('knowledge size stays sensible', () => {
  assert.ok(K.rules.length < 400, 'too many rules: review before adding more');
  for (const [name, src] of Object.entries(K.patterns)) assert.ok(src.length < 2500, `pattern ${name} is very long`);
});
