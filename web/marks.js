// Sus or Safe (formerly Scam Shield). Copyright (c) 2026 Dinesh Kumar (Nash), https://github.com/DineshVco/scam-shield
// Released under the PolyForm Noncommercial License 1.0.0 (see LICENSE). No commercial use. If you copy or reuse this code, keep this notice.

// Find where each matched phrase appears in the original message, so the page can highlight it.
// Returns non-overlapping ranges, each tagged with the number of the reason it belongs to.
// Kept separate from app.js so it can be tested in Node.

export function findMarks(text, findings) {
  const lower = String(text ?? '').toLowerCase();
  const ranges = [];
  findings.forEach((f, i) => {
    for (const phrase of f.matched) {
      const p = phrase.toLowerCase();
      if (p.length < 2) continue;
      let from = 0;
      let at;
      while ((at = lower.indexOf(p, from)) !== -1) {
        ranges.push({ start: at, end: at + p.length, num: i + 1, critical: f.critical });
        from = at + p.length;
      }
    }
  });
  // Earlier start first; for the same start, longer first. Then drop overlaps.
  ranges.sort((a, b) => a.start - b.start || b.end - a.end);
  const kept = [];
  for (const r of ranges) {
    const prev = kept[kept.length - 1];
    if (prev && r.start < prev.end) continue;
    kept.push(r);
  }
  return kept;
}
