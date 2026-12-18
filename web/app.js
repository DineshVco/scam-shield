import { analyze } from './engine.js';
import { UI, RULE_TEXT, COMBO_TEXT } from './i18n.js';
import { SAMPLES } from './samples.js';
import { findMarks } from './marks.js';

const $ = (id) => document.getElementById(id);

const LANG_KEY = 'scamshield.lang';
function loadLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'ms') return saved;
  } catch { /* storage blocked: fall back */ }
  return (navigator.language || '').toLowerCase().startsWith('ms') ? 'ms' : 'en';
}
let lang = loadLang();
let last = null; // { text, r } so we can re-render when language changes

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else node.setAttribute(k, v);
  }
  for (const c of children) node.append(c); // append() treats strings as text, never HTML
  return node;
}

function renderBubble(text, findings) {
  const bubble = $('bubble');
  bubble.replaceChildren();
  const marks = findMarks(text, findings);
  let pos = 0;
  for (const m of marks) {
    if (m.start > pos) bubble.append(text.slice(pos, m.start));
    bubble.append(el('mark', { class: m.critical ? 'critical' : '' }, text.slice(m.start, m.end), el('sup', {}, String(m.num))));
    pos = m.end;
  }
  if (pos < text.length) bubble.append(text.slice(pos));
  return marks.length;
}

function renderStatic() {
  const t = UI[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = t[n.dataset.i18n]; });
  $('msg').placeholder = t.placeholder;
  $('lang').textContent = t.lang;

  const box = $('exampleButtons');
  box.replaceChildren();
  SAMPLES.forEach((s, i) => {
    const b = el('button', { type: 'button' }, t.examples[i]);
    b.addEventListener('click', () => { $('msg').value = s.text; runCheck(); });
    box.append(b);
  });

  // Step 4 (call 997) is shown as its own block, so the list only has the first three.
  $('steps').replaceChildren(...t.steps.slice(0, 3).map((s) => el('li', {}, s)));
}

function renderResult(text, r) {
  const t = UI[lang];
  $('result').className = `result level-${r.level}`;
  $('verdictTitle').textContent = t.level[r.level];
  $('verdictHelp').textContent = t.levelHelp[r.level];
  $('scoreNum').textContent = String(r.score);

  const marked = renderBubble(text, r.findings);
  $('markedBox').hidden = marked === 0;

  const list = $('reasons');
  list.replaceChildren();
  // Show only the strongest pattern so the list stays short.
  for (const c of r.combos.slice(0, 1)) list.append(el('li', { class: 'combo' }, el('p', {}, COMBO_TEXT[c][lang])));
  r.findings.forEach((f, i) => {
    const [title, why] = RULE_TEXT[f.id][lang];
    list.append(el('li', { class: f.critical ? 'critical' : '' },
      el('span', { class: 'num', 'aria-hidden': 'true' }, String(i + 1)),
      el('strong', {}, title),
      el('p', {}, why)));
  });
  $('reasonsBox').hidden = r.findings.length === 0;

  // A normal message should not get scary "do not send money" advice.
  $('todoBox').hidden = r.level === 'low';
  $('copy').hidden = r.level === 'low';
  $('result').hidden = false;
}

function runCheck() {
  const text = $('msg').value;
  const r = analyze(text);
  if (r.empty) {
    $('hint').textContent = UI[lang].empty;
    $('result').hidden = true;
    last = null;
    return;
  }
  $('hint').textContent = '';
  last = { text, r };
  renderResult(text, r);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('result').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

function shareText(r) {
  const t = UI[lang];
  const lines = [t.shareIntro, `⚠️ ${t.level[r.level]} (${r.score}/100)`];
  for (const f of r.findings.slice(0, 4)) lines.push(`• ${RULE_TEXT[f.id][lang][0]}`);
  lines.push('', t.steps[0], t.steps[3], '', location.href.split('#')[0]);
  return lines.join('\n');
}

$('check').addEventListener('click', runCheck);
$('clear').addEventListener('click', () => {
  $('msg').value = '';
  $('result').hidden = true;
  $('hint').textContent = '';
  last = null;
  $('msg').focus();
});
$('lang').addEventListener('click', () => {
  lang = lang === 'en' ? 'ms' : 'en';
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
  renderStatic();
  if (last) renderResult(last.text, last.r);
});
$('copy').addEventListener('click', async () => {
  if (!last) return;
  try {
    await navigator.clipboard.writeText(shareText(last.r));
    $('copy').textContent = UI[lang].copied;
  } catch {
    $('copy').textContent = UI[lang].copy;
  }
  setTimeout(() => { $('copy').textContent = UI[lang].copy; }, 2500);
});

renderStatic();
