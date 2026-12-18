import fs from 'node:fs';
import { createEngine } from '../web/engine.js';

export const K = JSON.parse(fs.readFileSync(new URL('../web/data/knowledge.json', import.meta.url), 'utf8'));
export const engine = createEngine(K);
export const analyze = engine.analyze;
export const ids = (r) => r.findings.map((f) => f.id);

// Build a tiny real ZIP (stored, no compression) holding the given file names.
export function makeZip(names) {
  const enc = new TextEncoder();
  const local = [];
  const central = [];
  let offset = 0;
  for (const n of names) {
    const name = enc.encode(n);
    const data = enc.encode('x');
    const lh = new Uint8Array(30 + name.length + data.length);
    const dv = new DataView(lh.buffer);
    dv.setUint32(0, 0x04034b50, true); dv.setUint16(26, name.length, true);
    dv.setUint32(18, data.length, true); dv.setUint32(22, data.length, true);
    lh.set(name, 30); lh.set(data, 30 + name.length);
    const ch = new Uint8Array(46 + name.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(28, name.length, true); cv.setUint32(42, offset, true);
    ch.set(name, 46);
    local.push(lh); central.push(ch); offset += lh.length;
  }
  const cdSize = central.reduce((s, c) => s + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, names.length, true); ev.setUint16(10, names.length, true);
  ev.setUint32(12, cdSize, true); ev.setUint32(16, offset, true);
  const all = [...local, ...central, end];
  const out = new Uint8Array(all.reduce((s, a) => s + a.length, 0));
  let p = 0; for (const a of all) { out.set(a, p); p += a.length; }
  return out;
}
