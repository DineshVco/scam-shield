import { analyze } from './engine.js';
import { UI, RULE_TEXT, COMBO_TEXT } from './i18n.js';
import { SAMPLES } from './samples.js';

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
let last = null; // last result, so we can re-render when language changes

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else node.setAttribute(k, v);
  }
  for (const c of children) node.append(c); // append() treats strings as text, never HTML
  return node;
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

  $('steps').replaceChildren(...t.steps.map((s) => el('li', {}, s)));
}

function renderResult(r) {
  const t = UI[lang];
  const box = $('result');
  box.className = `result level-${r.level}`;
  $('verdictTitle').textContent = t.level[r.level];
  $('verdictHelp').textContent = t.levelHelp[r.level];
  $('scoreNum').textContent = String(r.score);
  $('meterFill').style.width = `${Math.max(r.score, 4)}%`;

  const list = $('reasons');
  list.replaceChildren();
  for (const c of r.combos) list.append(el('li', { class: 'combo' }, COMBO_TEXT[c][lang]));
  for (const f of r.findings) {
    const [title, why] = RULE_TEXT[f.id][lang];
    const found = el('p', { class: 'found' }, `${t.found}: `);
    f.matched.forEach((m, i) => { if (i) found.append(', '); found.append(el('code', {}, m)); });
    list.append(el('li', { class: f.critical ? 'critical' : '' }, el('strong', {}, title), el('p', {}, why), found));
  }
  $('reasonsBox').hidden = r.findings.length === 0;
  // A normal message should not get scary "do not send money" advice.
  $('todoBox').hidden = r.level === 'low';
  $('copy').hidden = r.level === 'low';
  box.hidden = false;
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
  last = r;
  renderResult(r);
  $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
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
  if (last) renderResult(last);
});
$('copy').addEventListener('click', async () => {
  if (!last) return;
  try {
    await navigator.clipboard.writeText(shareText(last));
    $('copy').textContent = UI[lang].copied;
  } catch {
    $('copy').textContent = '❌';
  }
  setTimeout(() => { $('copy').textContent = UI[lang].copy; }, 2500);
});

renderStatic();
