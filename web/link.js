// Sus or Safe (formerly Scam Shield). Copyright (c) 2026 Dinesh Kumar (Nash), https://github.com/DineshVco/scam-shield
// Released under the PolyForm Noncommercial License 1.0.0 (see LICENSE). No commercial use. If you copy or reuse this code, keep this notice.

// Link (URL) analysis. Runs offline: it only looks at the address itself and never opens the link.
// Used two ways:
//   1. by engine.js for every link found inside a message
//   2. by the "Check a link" tab, which gives a full report on one address

export const LINK_MEDIUM_AT = 25;
export const LINK_HIGH_AT = 50;

const URL_RE = /\b((?:https?:\/\/|www\.)[^\s<>"']+|(?:[a-z0-9-]+\.)+(?:com|my|net|org|info|xyz|top|click|icu|vip|cyou|buzz|rest|monster|sbs|cfd|live|online|site|ly|gd|cc|id|at|asia|fr|su|link|app|shop|io|co|lol|mom|bond|win|de)(?:\.[a-z]{2})?(?:\/[^\s<>"']*)?)/gi;

// Country packs list more website endings (.uk, .sg, .gov ...). The list is fixed data, never user input.
const tldCache = new Map();
function urlPattern(tlds) {
  if (!tlds) return URL_RE;
  const key = tlds.join('|');
  if (!tldCache.has(key)) {
    tldCache.set(key, new RegExp(`\\b((?:https?:\\/\\/|www\\.)[^\\s<>"']+|(?:[a-z0-9-]+\\.)+(?:${key})(?![a-z0-9-])(?:\\/[^\\s<>"']*)?)`, 'gi'));
  }
  return tldCache.get(key);
}

export function parseLink(raw) {
  let s = String(raw ?? '').trim().replace(/[.,!?)\]]+$/, '');
  if (!s) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `http://${s}`;
  try {
    const url = new URL(withScheme);
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) return null;
    return {
      raw: s,
      host: url.hostname.toLowerCase().replace(/^www\./, ''),
      path: (url.pathname + url.search).toLowerCase(),
      https: url.protocol === 'https:',
      userinfo: Boolean(url.username || url.password),
      port: url.port,
    };
  } catch {
    return null;
  }
}

export function extractLinks(text, tlds) {
  const out = [];
  for (const m of String(text ?? '').matchAll(urlPattern(tlds))) {
    const l = parseLink(m[0]);
    if (l) out.push(l);
  }
  return out;
}

function endsWithDomain(host, d) {
  return host === d || host.endsWith(`.${d}`);
}

// Levenshtein distance, small strings only.
function distance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      // transposition ("whtasapp")
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
    }
  }
  return dp[a.length][b.length];
}

const PATH_BAIT = /(login|log-in|signin|verify|verification|update|claim|redeem|bayar|payment|semak|tuntut|secure|account|akaun|pengesahan|kemaskini|reward|bantuan|refund)/;

// Words that make an ambiguous brand name suspicious: "chase-login.com" yes, "chase-the-sun.com" no.
const BAIT_PART = /^(log-?in|signin|secure|security|verify|verification|support|help|helpdesk|account|accounts|alert|alerts|bank|banking|online|update|refund|refunds|rebate|claim|pay|payment|payments|bill|billing|delivery|parcel|package|tracking|track|redelivery|toll|tolls|fine|fines|notice|rewards?|points|service|services|gov|auth|confirm|customer|team)$/;

// Facts about one parsed link. K = knowledge.json
export function linkFacts(link, K) {
  const { official, brandTokens, typoTargets, shorteners, riskyTlds } = K.domains;
  const host = link.host;
  const flat = host.replace(/\./g, '');
  const isOfficial = official.some((d) => endsWithDomain(host, d));
  const officialName = isOfficial ? official.find((d) => endsWithDomain(host, d)) : null;
  const tld = host.split('.').pop();
  const labels = host.split('.');
  const tokens = host.split(/[.-]/).filter((t) => t.length >= 4);

  // A brand counts only as a whole part of the address (maybank2u-login.com, bantuan-str.com),
  // not hidden inside another word (deepfake.com contains "epf" but is not about EPF).
  const parts = host.split(/[.-]/);
  const brandHit = isOfficial ? null : brandTokens.find((raw) => {
    const b = raw.replace(/-$/, '');
    return parts.some((t) => t === b || (b.length >= 5 && (t.startsWith(b) || t.endsWith(b))));
  }) || (K.domains.cautiousTokens || []).find((b) =>
    parts.includes(b) && (/\.com-/.test(host) || parts.slice(0, -1).some((t) => t !== b && BAIT_PART.test(t)))) || null;
  let typoOf = null;
  if (!isOfficial && !brandHit) {
    for (const t of tokens) {
      const near = typoTargets.find((target) => target.length >= 5 && t !== target && distance(t, target) <= (K.domains.strictTypos && target.length < 9 ? 1 : 2));
      if (near) { typoOf = near; break; }
    }
  }
  const govClaim = !(K.domains.govSuffixes || ['gov.my']).some((d) => endsWithDomain(host, d))
    && /(^|[.-])(gov|kerajaan|govt|kementerian)([.-]|$)|gov-my|govmy/.test(host);

  return {
    official: isOfficial,
    officialName,
    brandHit,
    typoOf,
    govClaim,
    shortener: shorteners.includes(host),
    ip: /^\d{1,3}(\.\d{1,3}){3}$/.test(host),
    punycode: labels.some((l) => l.startsWith('xn--')),
    riskyTld: !isOfficial && riskyTlds.includes(tld),
    apk: /\.apk(\?|$)/.test(link.path),
    userinfo: link.userinfo,
    http: !link.https,
    bait: !isOfficial && PATH_BAIT.test(link.path + ' ' + host),
    messy: !isOfficial && ((host.match(/-/g) || []).length >= 3 || labels.length >= 5),
  };
}

// Full report for the "Check a link" tab.
// Dangerous signs come first: an .apk download, a fake brand or a lookalike name always gives high risk.
// If a link only looks odd (an IP address or punycode), it reaches medium risk.
// No single small sign, like plain http, is enough to call a link a scam on its own.
// Each check below adds its weight; any critical one lifts the score to at least 70.
// Scores of 50 and up are high risk, 25 and up are medium (see LINK_HIGH_AT, LINK_MEDIUM_AT).
// Higher weight means a stronger sign; the total is capped at 100.
const CHECKS = [
  { id: 'l_apk', weight: 55, critical: true, test: (f) => f.apk },
  { id: 'l_fake_brand', weight: 45, critical: true, test: (f) => f.brandHit, show: (f) => f.brandHit },
  { id: 'l_typo', weight: 45, critical: true, test: (f) => f.typoOf, show: (f) => f.typoOf },
  { id: 'l_gov', weight: 40, test: (f) => f.govClaim },
  { id: 'l_userinfo', weight: 35, test: (f) => f.userinfo },
  { id: 'l_punycode', weight: 35, test: (f) => f.punycode },
  { id: 'l_ip', weight: 30, test: (f) => f.ip },
  { id: 'l_shortener', weight: 22, test: (f) => f.shortener },
  { id: 'l_tld', weight: 15, test: (f) => f.riskyTld },
  { id: 'l_bait', weight: 10, test: (f) => f.bait },
  { id: 'l_messy', weight: 10, test: (f) => f.messy },
  { id: 'l_http', weight: 8, test: (f) => f.http },
];

export function analyzeLink(input, K) {
  const link = parseLink(input);
  if (!link) return { ok: false };
  const facts = linkFacts(link, K);
  const findings = [];
  for (const c of CHECKS) {
    const v = c.test(facts);
    if (v) findings.push({ id: c.id, weight: c.weight, critical: !!c.critical, matched: c.show ? [c.show(facts)] : [] });
  }
  let score = findings.reduce((s, f) => s + f.weight, 0);
  if (findings.some((f) => f.critical)) score = Math.max(score, 70);
  score = Math.min(100, score);
  const level = score >= LINK_HIGH_AT ? 'high' : score >= LINK_MEDIUM_AT ? 'medium' : 'low';
  return { ok: true, link, facts, findings, score, level };
}
