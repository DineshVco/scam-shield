import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeLink, extractLinks } from '../web/link.js';
import { K } from './helpers.js';

const cases = [
  ['https://whtasapp-a.com', 'high', 'l_typo'],
  ['maybank2u-secure-verify.com/login', 'high', 'l_fake_brand'],
  ['https://bantuan-str2026.com', 'high', 'l_fake_brand'],
  ['http://kerajaan-gov.com/str', 'medium', 'l_gov'],
  ['https://bit.ly/3xYz', 'low', 'l_shortener'],
  ['http://192.168.4.20/pay', 'medium', 'l_ip'],
  ['https://example.com/kad_jemputan.apk', 'high', 'l_apk'],
  ['https://xn--maybnk2u-46g.com', 'medium', 'l_punycode'],
  ['https://maybаnk2u.com', 'medium', 'l_punycode'],
  ['https://www.maybank2u.com.my/home/m2u/common/login.do', 'low', null],
  ['https://mytax.hasil.gov.my', 'low', null],
  ['https://github.com/DineshVco/scam-shield', 'low', null],
];
for (const [url, level, id] of cases) {
  test(`link ${url} → ${level}`, () => {
    const r = analyzeLink(url, K);
    assert.ok(r.ok);
    if (id) assert.ok(r.findings.some((f) => f.id === id), `expected ${id}, got ${r.findings.map((f) => f.id)}`);
    if (level === 'low') assert.equal(r.level, 'low', `${r.score} ${r.findings.map((f) => f.id)}`);
    else assert.ok(level === 'high' ? r.level === 'high' : r.level !== 'low', `${r.level} ${r.score} ${r.findings.map((f) => f.id)}`);
  });
}

test('official domains are recognised', () => {
  assert.equal(analyzeLink('https://www.touchngo.com.my', K).facts.official, true);
});

test('not a link', () => {
  assert.equal(analyzeLink('hello there', K).ok, false);
});

test('extractLinks finds links with and without https', () => {
  assert.deepEqual(extractLinks('go to bit.ly/abc or https://www.maybank2u.com.my/home now').map((l) => l.host), ['bit.ly', 'maybank2u.com.my']);
});
