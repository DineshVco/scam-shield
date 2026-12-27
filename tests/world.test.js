import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createEngine } from '../web/engine.js';
import { analyzeLink } from '../web/link.js';
import { COUNTRIES, HOME, buildKnowledge, pickCountry } from '../web/country.js';
import { K as MY } from './helpers.js';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const world = read('../web/data/world.json');
const bench = read('../bench/world.json');
const codes = COUNTRIES.map((c) => c.code).filter((c) => c !== HOME);
const packs = Object.fromEntries(codes.map((c) => [c, read(`../web/data/countries/${c}.json`)]));
const kits = Object.fromEntries(codes.map((c) => {
  const K = buildKnowledge(world, packs[c]);
  return [c, { K, analyze: createEngine(K).analyze }];
}));
const why = (r) => `${r.level} ${r.score}: ${[...r.findings, ...r.combos].map((f) => f.id).join(', ')}`;

test('Malaysia does not use the world file or any country setting', () => {
  assert.equal(HOME, 'my');
  assert.equal(MY.phone, undefined);
  for (const k of ['linkTlds', 'govSuffixes', 'cautiousTokens', 'strictTypos']) assert.equal(MY.domains[k], undefined, k);
});

for (const c of codes) {
  const { K, analyze } = kits[c];

  test(`${c}: data file is complete`, () => {
    const p = packs[c];
    assert.equal(p.code, c);
    assert.match(p.updated, /^\d{4}-\d{2}-\d{2}$/);
    for (const name of Object.keys(p.words)) assert.ok(world.patterns[name]?.includes('{+}'), `${name} has no {+} mark in world.json`);
    for (const id of Object.keys(p.ruleText || {})) assert.ok(world.rules.some((r) => r.id === id), `ruleText for unknown rule ${id}`);
    for (const l of ['en', 'ms']) {
      assert.ok(p.help.hotline[l] && p.help.step[l], `help ${l}`);
      if (p.notice) assert.ok(p.notice[l]);
    }
    if (p.help.href) assert.match(p.help.href, /^(tel:[\d+]+|https:\/\/.+)$/);
    assert.match(p.help.source, /^https:\/\//);
    assert.ok(bench[c].scam.length >= 5 && bench[c].legit.length >= 5, 'needs practice messages');
  });

  test(`${c}: patterns compile and stay fast`, () => {
    const nasty = ['a'.repeat(20000), ' '.repeat(20000) + '!', '$100 '.repeat(4000), 'pay the '.repeat(2500), '0 '.repeat(9000), 'your account '.repeat(1500), 'send me the money '.repeat(1000)];
    const all = { ...K.patterns, phone: K.phone.pattern };
    for (const [name, src] of Object.entries(all)) {
      assert.ok(!src.includes('{+}'), name);
      const re = new RegExp(src, 'gu');
      for (const s of nasty) {
        const t = Date.now();
        s.match(re);
        assert.ok(Date.now() - t < 200, `pattern ${name} is too slow (${Date.now() - t} ms)`);
      }
    }
  });

  test(`${c}: rules point to real patterns, have both languages and https sources`, () => {
    const ids = new Set();
    for (const r of K.rules) {
      assert.ok(!ids.has(r.id), `duplicate ${r.id}`); ids.add(r.id);
      for (const k of ['all', 'any', 'none']) for (const p of r.when[k] || []) assert.ok(K.patterns[p], `${r.id} uses missing pattern ${p}`);
      for (const l of ['en', 'ms']) assert.equal(r.text[l]?.length, 2, `${r.id} ${l}`);
      assert.ok(r.sources.length, `${r.id} needs a source`);
      for (const s of r.sources) assert.match(s, /^https:\/\//);
    }
    for (const x of K.combos) {
      for (const n of x.needs) assert.ok(ids.has(n), `${x.id} needs unknown rule ${n}`);
      for (const p of x.patterns || []) assert.ok(K.patterns[p], `${x.id} uses missing pattern ${p}`);
    }
  });

  test(`${c}: no Malaysian advice leaks in`, () => {
    const text = JSON.stringify([K.rules.map((r) => r.text), K.combos.map((x) => x.text), K.help]);
    assert.doesNotMatch(text, /semakmule|\b997\b|PDRM|LHDN|Bank Negara|NSRC|\.gov\.my/i);
  });

  test(`${c}: samples and safe messages`, () => {
    for (const s of K.samples) {
      const r = analyze(s.text);
      assert.equal(r.level, s.expect, `${s.id} → ${why(r)}`);
    }
    for (const t of K.safeExamples) {
      const r = analyze(t);
      assert.equal(r.level, 'low', `"${t}" → ${why(r)}`);
    }
  });

  test(`${c}: practice messages`, () => {
    const bad = [];
    for (const t of bench[c].scam) { const r = analyze(t); if (r.level !== 'high') bad.push(`MISS ${why(r)} | ${t}`); }
    for (const t of bench[c].legit) { const r = analyze(t); if (r.level !== 'low') bad.push(`FALSE ${why(r)} | ${t}`); }
    assert.deepEqual(bad, []);
  });

  test(`${c}: official websites are not flagged and link examples work`, () => {
    for (const d of K.domains.official.filter((x) => x.includes('.'))) {
      const r = analyzeLink(`https://www.${d}/login`, K);
      assert.equal(r.facts.official, true, d);
      assert.equal(r.level, 'low', d);
    }
    for (const [url] of K.linkExamples) assert.ok(analyzeLink(url, K).ok, url);
    assert.equal(analyzeLink(K.linkExamples[0][0], K).level, 'high');
    assert.equal(analyzeLink(K.linkExamples.at(-1)[0], K).level, 'low');
  });
}

test('ambiguous names are only flagged next to a bait word', () => {
  const { K } = kits.us;
  assert.equal(analyzeLink('https://chase-secure-login.com', K).level, 'high');
  assert.equal(analyzeLink('https://usps.com-track.top/x', K).level, 'high');
  for (const u of ['https://chasethesun.org', 'https://cut-to-the-chase.org', 'https://pineapple.com', 'https://applewood-inn.com', 'https://cheese.com']) {
    assert.equal(analyzeLink(u, K).level, 'low', u);
  }
});

test('foreign government sites are not called fake', () => {
  for (const u of ['https://www.gov.uk/tax', 'https://www.irs.gov', 'https://www.mom.gov.sg', 'https://my.gov.au', 'https://hasil.gov.my']) {
    for (const c of codes) assert.equal(analyzeLink(u, kits[c].K).level, 'low', `${c} ${u}`);
  }
});

test('the starting country comes from the time zone, and a saved choice wins', () => {
  assert.equal(pickCountry({ zone: 'Asia/Kuala_Lumpur', languages: ['en-US'] }), 'my');
  assert.equal(pickCountry({ zone: 'Asia/Kuching' }), 'my');
  assert.equal(pickCountry({ zone: 'Asia/Singapore' }), 'sg');
  assert.equal(pickCountry({ zone: 'Europe/London' }), 'gb');
  assert.equal(pickCountry({ zone: 'Australia/Perth' }), 'au');
  assert.equal(pickCountry({ zone: 'America/Los_Angeles' }), 'us');
  assert.equal(pickCountry({ zone: 'America/Toronto' }), 'int');
  assert.equal(pickCountry({ zone: 'Asia/Tokyo' }), 'int');
  assert.equal(pickCountry({ zone: 'UTC', languages: ['en-GB'] }), 'gb');
  assert.equal(pickCountry({}), 'my');
  assert.equal(pickCountry({ saved: 'au', zone: 'Asia/Kuala_Lumpur' }), 'au');
  assert.equal(pickCountry({ saved: 'zz', zone: 'Asia/Kuala_Lumpur' }), 'my');
});

test('money sent "by mistake" gets a warning', () => {
  const r = kits.us.analyze('Hello, I accidentally sent you $500 on Zelle. Can you please send it back to this number?');
  assert.notEqual(r.level, 'low');
  assert.ok(r.findings.some((f) => f.id === 'wrong_transfer'));
});
