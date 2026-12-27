// Sus or Safe (formerly Scam Shield). Copyright (c) 2026 Dinesh Kumar (Nash), https://github.com/DineshVco/scam-shield
// Released under the PolyForm Noncommercial License 1.0.0 (see LICENSE). No commercial use. If you copy or reuse this code, keep this notice.

// Sus or Safe message engine.
// Runs fully offline (in the browser or in Node). No network calls, nothing stored.
//
// The scam knowledge (word patterns, rules, official websites, examples) lives in
// data/knowledge.json, so it can be updated every day without changing this code.
//
// How a message is checked:
//   1. Clean it: lowercase, remove hidden characters, undo tricks like "0TP".
//   2. Find every link and look at its address (link.js).
//   3. Run each rule from knowledge.json. A rule that matches adds its weight.
//   4. Dangerous combinations (e.g. "police" + "arrest warrant") add a bonus.
//   5. Critical signs (asking for your OTP, an .apk file) force a high score.

import { extractLinks, linkFacts } from './link.js';

export const LEVELS = { LOW: 'low', MEDIUM: 'medium', HIGH: 'high' };
export const MEDIUM_AT = 25;
export const HIGH_AT = 55;
const CRITICAL_FLOOR = 70;
export const ENGINE_BUILD = 'ss1-dk-406d47191e';

export function normalize(text) {
  return String(text ?? '')
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '') // hidden zero-width characters
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

// Undo simple spelling tricks scammers use to dodge filters: "0TP" -> "otp", "p@ssword" -> "password".
export function deobfuscate(text) {
  return text
    .replace(/(?<=[a-z])0(?=[a-z])|\b0(?=[a-z]{2})/g, 'o')
    .replace(/(?<=[a-z])1(?=[a-z])/g, 'i')
    .replace(/(?<=[a-z])3(?=[a-z])/g, 'e')
    .replace(/(?<=[a-z])@(?=[a-z])/g, 'a')
    .replace(/(?<=[a-z])\$(?=[a-z])/g, 's');
}

function hits(re, text) {
  const out = new Set();
  const g = new RegExp(re.source, 'g' + re.flags.replace('g', ''));
  for (const m of text.matchAll(g)) {
    const s = m[0].trim();
    if (s) out.add(s);
  }
  return [...out].slice(0, 4);
}

// Which link conditions are true for this message.
const PHONE_RE = /(?:\+?6?0\d{1,2}|\b03|\b1[38]00)[- ]?\d{2,4}[- ]?\d{3,4}\b/g;
const digits = (s) => s.replace(/\D/g, '').replace(/^6(?=0)/, '');

// Phone numbers look different in every country. A country pack can bring its own pattern and
// country code (see country.js). Without them, the Malaysian format above is used.
function phoneTools(K) {
  if (!K.phone) return { re: PHONE_RE, digits };
  const cc = new RegExp(`^(?:\\+|00)${K.phone.code}|^${K.phone.code}(?=\\d{${K.phone.length}}$)`);
  return {
    re: new RegExp(K.phone.pattern, 'g'),
    digits: (s) => s.replace(/[^\d+]/g, '').replace(cc, '').replace(/^0/, ''),
  };
}

function linkConditions(links, phones, K, digitsOf) {
  const official = new Set((K.domains.officialPhones || []).map(digitsOf));
  return {
    unofficial_phone: phones.filter((p) => !official.has(digitsOf(p))),
    fake_brand: links.filter((l) => l.facts.brandHit || l.facts.typoOf || l.facts.govClaim).map((l) => l.host),
    shortener: links.filter((l) => l.facts.shortener).map((l) => l.host),
    odd: links.filter((l) => l.facts.ip || l.facts.punycode || l.facts.riskyTld || l.facts.userinfo).map((l) => l.host),
    unofficial: links.filter((l) => !l.facts.official).map((l) => l.host),
  };
}

export function createEngine(K) {
  const P = {};
  for (const [name, src] of Object.entries(K.patterns)) P[name] = new RegExp(src, 'u');
  const phone = phoneTools(K);

  function ruleMatch(rule, t, conds) {
    const w = rule.when || {};
    const all = w.all || [];
    const any = w.any || [];
    const none = w.none || [];
    if (!all.every((p) => P[p].test(t))) return null;
    if (any.length && !any.some((p) => P[p].test(t))) return null;
    if (none.some((p) => P[p].test(t))) return null;
    let matched = [];
    for (const key of ['link', 'phone']) {
      if (!w[key]) continue;
      const found = conds[w[key]];
      if (!found || !found.length) return null;
      matched.push(...found);
    }
    for (const p of [...all, ...any]) matched.push(...hits(P[p], t));
    matched = [...new Set(matched)].slice(0, 5);
    return matched.length ? matched : null;
  }

  function analyze(message) {
    const t0 = normalize(message);
    const t = deobfuscate(t0);
    const links = extractLinks(t0, K.domains.linkTlds).map((l) => ({ ...l, facts: linkFacts(l, K) }));
    const phones = t0.match(phone.re) || [];
    const conds = linkConditions(links, phones, K, phone.digits);

    const findings = [];
    for (const rule of K.rules) {
      const matched = ruleMatch(rule, t, conds);
      if (matched) findings.push({ id: rule.id, weight: rule.weight, critical: !!rule.critical, matched, rule });
    }

    const fired = new Set(findings.map((f) => f.id));
    const combos = K.combos.filter((c) =>
      c.needs.every((n) => fired.has(n)) &&
      (c.patterns || []).every((p) => P[p].test(t)) &&
      (!c.link || conds[c.link].length > 0));

    let score = findings.reduce((s, f) => s + f.weight, 0) + combos.reduce((s, c) => s + c.bonus, 0);
    if (findings.some((f) => f.critical)) score = Math.max(score, CRITICAL_FLOOR);
    score = Math.min(100, score);

    const level = score >= HIGH_AT ? LEVELS.HIGH : score >= MEDIUM_AT ? LEVELS.MEDIUM : LEVELS.LOW;
    findings.sort((a, b) => Number(b.critical) - Number(a.critical) || b.weight - a.weight);

    return { score, level, findings, combos, links, empty: t0.length === 0 };
  }

  return { analyze, patterns: P };
}
