// Scam Shield. Copyright (c) 2026 Dinesh Kumar (Nash), https://github.com/DineshVco/scam-shield
// Released under the PolyForm Noncommercial License 1.0.0 (see LICENSE). No commercial use. If you copy or reuse this code, keep this notice.

import { createEngine } from './engine.js';
import { analyzeLink } from './link.js';
import { analyzeFile } from './file.js';
import { findMarks } from './marks.js';
import { UI, LINK_TEXT, FILE_TEXT } from './i18n.js';

const $ = (id) => document.getElementById(id);

const LINK_EXAMPLES = [
  ['whtasapp-a.com', 'WhatsApp?'],
  ['https://bantuan-str2026.com/semak', 'STR'],
  ['https://bit.ly/pos-my-redelivery', 'Pos'],
  ['https://www.maybank2u.com.my', 'Maybank2u'],
];

const SOURCE_NAMES = {
  'thestar.com.my': 'The Star', 'malaymail.com': 'Malay Mail', 'thevibes.com': 'The Vibes', 'bernama.com': 'Bernama',
  'mof.gov.my': 'Ministry of Finance', 'hasil.gov.my': 'LHDN', 'says.com': 'SAYS', 'lowyat.net': 'Lowyat.NET',
  'theborneopost.com': 'Borneo Post', 'thesun.my': 'The Sun', 'securelist.com': 'Kaspersky Securelist',
  'police.gov.sg': 'Singapore Police Force', 'malaysia.gov.my': 'MyGOV Malaysia', 'h5-web.tngdigital.com.my': "Touch 'n Go eWallet",
  'soyacincau.com': 'SoyaCincau', 'nst.com.my': 'New Straits Times',
};

const LANG_KEY = 'scamshield.lang';
function loadLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'ms') return saved;
  } catch { /* storage blocked */ }
  return (navigator.language || '').toLowerCase().startsWith('ms') ? 'ms' : 'en';
}

let lang = loadLang();
let mode = 'message';
let K = null;
let engine = null;
let pickedFile = null;
let loadFailed = false;
let last = null; // { mode, input, r }

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else node.setAttribute(k, v);
  }
  for (const c of children) if (c != null) node.append(c); // strings become text, never HTML
  return node;
}

const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; } };
const sourceName = (url) => SOURCE_NAMES[hostOf(url)] || hostOf(url);
const fmtDate = (iso) => new Intl.DateTimeFormat(lang === 'ms' ? 'ms-MY' : 'en-MY', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${iso}T00:00:00`));
const fmtSize = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1)} MB`);

// ---------------------------------------------------------------- static parts

function renderStatic() {
  const t = UI[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((n) => {
    const v = t[n.dataset.i18n];
    if (typeof v === 'string') n.textContent = v;
  });
  $('lang').textContent = t.lang;
  $('msg').placeholder = t.msgPlaceholder;
  $('url').placeholder = t.linkPlaceholder;
  for (const m of ['message', 'link', 'file']) $(`tab-${m}`).textContent = t.tabs[m];
  $('check').textContent = t.check[mode];

  $('trust').replaceChildren(...t.trust.map(([a, b]) => el('li', {}, el('strong', {}, a), el('span', {}, b))));
  $('howSteps').replaceChildren(...t.how.map(([a, b]) => el('li', {}, el('strong', {}, a), el('p', {}, b))));
  $('steps').replaceChildren(...t.steps.map((s) => el('li', {}, s)));
  renderExamples();
  if (K) renderKnowledge();
}

function renderExamples() {
  const t = UI[lang];
  const box = $('exampleButtons');
  box.replaceChildren();
  if (mode === 'message' && K) {
    for (const s of K.samples) {
      const b = el('button', { type: 'button' }, s.label[lang]);
      b.addEventListener('click', () => { $('msg').value = s.text; runCheck(); });
      box.append(b);
    }
  } else if (mode === 'link') {
    for (const [url, label] of LINK_EXAMPLES) {
      const b = el('button', { type: 'button' }, label);
      b.addEventListener('click', () => { $('url').value = url; runCheck(); });
      box.append(b);
    }
  }
  $('examples').hidden = mode === 'file';
  $('examples').querySelector('span').textContent = t.tryExample;
}

function renderKnowledge() {
  const t = UI[lang];
  const sources = new Set();
  for (const r of K.rules) for (const s of r.sources || []) sources.add(hostOf(s));
  for (const s of K.samples) for (const u of s.basedOn || []) sources.add(hostOf(u));
  $('statRules').textContent = String(K.rules.length);
  $('statSources').textContent = String(sources.size);
  $('statUpdated').textContent = fmtDate(K.updated);

  const recent = [...K.rules]
    .filter((r) => r.sources && r.sources.length)
    .sort((a, b) => b.added.localeCompare(a.added) || b.weight - a.weight)
    .slice(0, 8);
  $('latestList').replaceChildren(...recent.map((r) => el('li', {},
    el('time', { datetime: r.added }, fmtDate(r.added)),
    el('div', {},
      el('strong', {}, r.text[lang][0]),
      el('p', {}, ...r.sources.slice(0, 2).flatMap((s, i) => [i ? ', ' : `${t.learnMore}: `, el('a', { href: s, target: '_blank', rel: 'noopener noreferrer' }, sourceName(s))]))))));

  const byHost = new Map();
  for (const r of K.rules) for (const s of r.sources || []) if (!byHost.has(hostOf(s))) byHost.set(hostOf(s), s);
  $('sourceList').replaceChildren(...[...byHost.entries()]
    .sort((a, b) => sourceName(a[1]).localeCompare(sourceName(b[1])))
    .map(([, url]) => el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, sourceName(url)))));
}

// ---------------------------------------------------------------- tabs

function setMode(next, focus = true) {
  mode = next;
  for (const m of ['message', 'link', 'file']) {
    const on = m === mode;
    $(`tab-${m}`).setAttribute('aria-selected', String(on));
    $(`tab-${m}`).tabIndex = on ? 0 : -1;
    $(`panel-${m}`).hidden = !on;
  }
  $('check').textContent = UI[lang].check[mode];
  $('hint').textContent = '';
  renderExamples();
  if (focus) ({ message: $('msg'), link: $('url'), file: $('drop') })[mode].focus?.();
}

document.querySelectorAll('[role="tab"]').forEach((tab, i, all) => {
  tab.addEventListener('click', () => setMode(tab.dataset.mode));
  tab.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length];
    next.focus(); setMode(next.dataset.mode, false);
  });
});

// ---------------------------------------------------------------- results

function reasonItem(num, title, why, { critical, positive, sources } = {}) {
  const li = el('li', { class: critical ? 'critical' : positive ? 'positive' : null },
    el('span', { class: 'num', 'aria-hidden': 'true' }, positive ? '✓' : String(num)),
    el('strong', {}, title),
    why ? el('p', {}, why) : null);
  if (sources && sources.length) {
    li.append(el('p', { class: 'src' }, `${UI[lang].learnMore}: `, el('a', { href: sources[0], target: '_blank', rel: 'noopener noreferrer' }, sourceName(sources[0]))));
  }
  return li;
}

function renderBubble(text, marks) {
  const bubble = $('bubble');
  bubble.replaceChildren();
  let pos = 0;
  for (const m of marks) {
    if (m.start > pos) bubble.append(text.slice(pos, m.start));
    bubble.append(el('mark', { class: m.critical ? 'critical' : null }, text.slice(m.start, m.end), m.num ? el('sup', {}, String(m.num)) : null));
    pos = m.end;
  }
  if (pos < text.length) bubble.append(text.slice(pos));
}

function showResult({ level, score, title, help, note, marked, reasons, showTodo }) {
  const t = UI[lang];
  $('result').className = `result level-${level}`;
  $('verdictTitle').textContent = title;
  $('verdictHelp').textContent = help;
  $('verdictNote').hidden = !note;
  $('verdictNote').textContent = note || '';
  $('scoreNum').textContent = String(score);
  $('markedBox').hidden = !marked;
  if (marked) {
    $('markedBox').querySelector('h2').textContent = marked.title;
    renderBubble(marked.text, marked.marks);
  }
  $('reasons').replaceChildren(...reasons);
  $('reasonsBox').hidden = reasons.length === 0;
  $('todoBox').hidden = !showTodo;
  $('copy').hidden = level === 'low';
  $('hotlineBox').hidden = level !== 'high';
  $('result').hidden = false;
  $('copy').textContent = t.copy;
  resetFeedback();
}

function renderMessage(text, r) {
  const t = UI[lang];
  const items = [];
  if (r.combos.length) items.push(el('li', { class: 'combo' }, el('p', {}, r.combos[0].text[lang])));
  r.findings.forEach((f, i) => items.push(reasonItem(i + 1, f.rule.text[lang][0], f.rule.text[lang][1], { critical: f.critical, sources: f.rule.sources })));
  const marks = findMarks(text, r.findings);
  showResult({
    level: r.level, score: r.score,
    title: t.level[r.level], help: t.levelHelp[r.level],
    marked: marks.length ? { title: t.yourMessage, text, marks } : null,
    reasons: items, showTodo: r.level !== 'low',
  });
}

function renderLink(input, r) {
  const t = UI[lang];
  const items = r.findings.map((f, i) => {
    const [title, why] = LINK_TEXT[f.id][lang];
    return reasonItem(i + 1, f.matched.length ? `${title}: ${f.matched[0]}` : title, why, { critical: f.critical });
  });
  if (r.facts.official && !r.findings.some((f) => f.critical)) {
    items.unshift(reasonItem(0, t.officialSite(r.facts.officialName), null, { positive: true }));
  }
  const host = r.link.host;
  const text = r.link.raw;
  const at = text.toLowerCase().indexOf(host);
  const marks = r.findings.length && at >= 0 ? [{ start: at, end: at + host.length, critical: r.findings.some((f) => f.critical) }] : [];
  showResult({
    level: r.level, score: r.score,
    title: t.linkLevel[r.level], help: t.levelHelp[r.level],
    marked: { title: host, text, marks },
    reasons: items, showTodo: r.level !== 'low',
  });
}

function renderFile(r) {
  const t = UI[lang];
  const items = r.findings.map((f, i) => {
    const [title, why] = FILE_TEXT[f.id][lang];
    return reasonItem(i + 1, f.detail ? `${title} (${f.detail})` : title, why, { critical: f.critical });
  });
  showResult({
    level: r.level, score: r.score,
    title: t.fileLevel[r.level], help: t.levelHelp[r.level],
    note: `${t.fileFacts(r.realName, fmtSize(r.size), r.entries)} ${t.fileNotAv}`,
    marked: null, reasons: items, showTodo: r.level !== 'low',
  });
}

function rerender() {
  if (!last) return;
  if (last.mode === 'message') renderMessage(last.input, last.r);
  if (last.mode === 'link') renderLink(last.input, last.r);
  if (last.mode === 'file') renderFile(last.r);
}

function reveal() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('result').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  $('result').focus({ preventScroll: true });
}

async function runCheck() {
  const t = UI[lang];
  $('hint').textContent = '';
  if (!engine && mode !== 'file') {
    $('hint').textContent = loadFailed ? t.loadFailed : t.loading;
    if (loadFailed) loadKnowledge();
    return;
  }
  if (mode === 'message') {
    const text = $('msg').value;
    const r = engine.analyze(text);
    if (r.empty) { $('hint').textContent = t.empty.message; return; }
    last = { mode, input: text, r };
    renderMessage(text, r);
  } else if (mode === 'link') {
    const input = $('url').value.trim();
    if (!input) { $('hint').textContent = t.empty.link; return; }
    const r = analyzeLink(input, K);
    if (!r.ok) { $('hint').textContent = t.badLink; return; }
    last = { mode, input, r };
    renderLink(input, r);
  } else {
    if (!pickedFile) { $('hint').textContent = t.empty.file; return; }
    $('hint').textContent = t.reading;
    const r = await analyzeFile(pickedFile);
    $('hint').textContent = '';
    last = { mode, input: pickedFile.name, r };
    renderFile(r);
  }
  reveal();
}

function shareText() {
  const t = UI[lang];
  const r = last.r;
  const titles = { message: t.level, link: t.linkLevel, file: t.fileLevel }[last.mode];
  const lines = [t.shareIntro];
  if (last.mode !== 'message') lines.push(last.input);
  lines.push(`⚠️ ${titles[r.level]} (${r.score}/100)`);
  const names = r.findings.slice(0, 4).map((f) =>
    last.mode === 'message' ? f.rule.text[lang][0] : (last.mode === 'link' ? LINK_TEXT : FILE_TEXT)[f.id][lang][0]);
  for (const n of names) lines.push(`• ${n}`);
  lines.push('', t.steps[0], `NSRC: 997`, '', location.href.split('#')[0]);
  return lines.join('\n');
}

// ---------------------------------------------------------------- report a miss
// Nothing is sent unless the person presses "Send report". Netlify Forms stores it.

function resetFeedback() {
  $('reportForm').hidden = true;
  $('reportStatus').textContent = '';
  $('reportStatus').className = 'report-status';
  document.querySelectorAll('[data-verdict]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
}

function reportDraft() {
  if (!last) return '';
  if (last.mode === 'file') {
    const ids = last.r.findings.map((f) => f.id).join(', ') || '-';
    return `${last.input} ${UI[lang].fbFileNote}\nreal type: ${last.r.realName}\nfound: ${ids}`;
  }
  return last.input;
}

document.querySelectorAll('[data-verdict]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-verdict]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const f = $('reportForm');
    f.elements.verdict.value = btn.dataset.verdict;
    f.elements.mode.value = last ? last.mode : '';
    f.elements.our_result.value = last ? `${last.r.level} ${last.r.score} ${last.r.findings.map((x) => x.id).join(',')}` : '';
    f.elements.language.value = lang;
    $('reportText').value = reportDraft();
    $('reportStatus').textContent = '';
    f.hidden = false;
    $('reportText').focus();
  });
});

$('reportCancel').addEventListener('click', resetFeedback);

$('reportForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = $('reportForm');
  const body = new URLSearchParams(new FormData(f)).toString();
  const btn = f.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    if (!res.ok) throw new Error(res.status);
    f.hidden = true;
    f.reset();
    $('reportStatus').textContent = UI[lang].fbThanks;
    $('reportStatus').className = 'report-status ok';
  } catch {
    $('reportStatus').textContent = UI[lang].fbFailed;
    $('reportStatus').className = 'report-status err';
  } finally {
    btn.disabled = false;
  }
});

// ---------------------------------------------------------------- events

function pickFile(file) {
  pickedFile = file || null;
  $('dropName').textContent = file ? `${file.name} (${fmtSize(file.size)})` : '';
}

$('check').addEventListener('click', runCheck);
$('url').addEventListener('keydown', (e) => { if (e.key === 'Enter') runCheck(); });
$('fileInput').addEventListener('change', (e) => { pickFile(e.target.files[0]); if (pickedFile) runCheck(); });
const drop = $('drop');
['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => { pickFile(e.dataTransfer.files[0]); if (pickedFile) runCheck(); });
drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('fileInput').click(); } });
drop.tabIndex = 0;

$('clear').addEventListener('click', () => {
  $('msg').value = ''; $('url').value = ''; $('fileInput').value = ''; pickFile(null);
  $('result').hidden = true; $('hint').textContent = ''; last = null;
  setMode(mode);
});
$('lang').addEventListener('click', () => {
  lang = lang === 'en' ? 'ms' : 'en';
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
  renderStatic();
  rerender();
});
$('copy').addEventListener('click', async () => {
  if (!last) return;
  try {
    await navigator.clipboard.writeText(shareText());
    $('copy').textContent = UI[lang].copied;
  } catch { /* clipboard blocked */ }
  setTimeout(() => { $('copy').textContent = UI[lang].copy; }, 2500);
});

function loadKnowledge() {
  loadFailed = false;
  return fetch('data/knowledge.json', { cache: 'no-cache' })
    .then((res) => { if (!res.ok) throw new Error(res.status); return res.json(); })
    .then((data) => { K = data; engine = createEngine(K); renderStatic(); $('hint').textContent = ''; })
    .catch(() => { loadFailed = true; $('hint').textContent = UI[lang].loadFailed; });
}

renderStatic();
loadKnowledge();
