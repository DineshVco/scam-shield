// Scam Shield. Copyright (c) 2026 Dinesh Kumar (Nash), https://github.com/DineshVco/scam-shield
// Released under the PolyForm Noncommercial License 1.0.0 (see LICENSE). No commercial use. If you copy or reuse this code, keep this notice.

// Countries.
//
// Malaysia uses data/knowledge.json on its own, exactly as before.
// Every other country = data/world.json (scam tricks that are the same everywhere)
//                     + data/countries/<code>.json (local banks, agencies, websites, hotline, examples).
//
// To add a country: write its data file, add one line to COUNTRIES, add messages to bench/world.json.

export const HOME = 'my';

export const COUNTRIES = [
  { code: 'my', region: 'MY', zones: ['Asia/Kuala_Lumpur', 'Asia/Kuching'], name: { en: 'Malaysia', ms: 'Malaysia' } },
  { code: 'sg', region: 'SG', zones: ['Asia/Singapore', 'Singapore'], name: { en: 'Singapore', ms: 'Singapura' } },
  { code: 'gb', region: 'GB', zones: ['Europe/London', 'Europe/Belfast', 'GB'], name: { en: 'United Kingdom', ms: 'United Kingdom' } },
  { code: 'au', region: 'AU', zones: ['Australia/'], name: { en: 'Australia', ms: 'Australia' } },
  {
    code: 'us', region: 'US', name: { en: 'United States', ms: 'Amerika Syarikat' },
    zones: ['US/', 'America/New_York', 'America/Detroit', 'America/Chicago', 'America/Denver', 'America/Boise', 'America/Phoenix', 'America/Los_Angeles',
      'America/Anchorage', 'America/Juneau', 'America/Sitka', 'America/Metlakatla', 'America/Yakutat', 'America/Nome', 'America/Adak', 'Pacific/Honolulu',
      'America/Indiana/', 'America/Indianapolis', 'America/Kentucky/', 'America/Louisville', 'America/Menominee', 'America/North_Dakota/'],
  },
  { code: 'int', region: null, zones: [], name: { en: 'Another country', ms: 'Negara lain' } },
];

export const isCountry = (code) => COUNTRIES.some((c) => c.code === code);

// Which country to start with. Uses only what the browser already knows (time zone and language).
// No location request and no lookup on any server. The visitor can always change it.
export function pickCountry({ saved, zone, languages = [] } = {}) {
  if (isCountry(saved)) return saved;
  if (zone && !/^(UTC|GMT|Etc\/)/.test(zone)) {
    const hit = COUNTRIES.find((c) => c.zones.some((z) => (z.endsWith('/') ? zone.startsWith(z) : zone === z)));
    return hit ? hit.code : 'int';
  }
  for (const l of languages) {
    const region = String(l).split('-')[1];
    const hit = region && COUNTRIES.find((c) => c.region === region.toUpperCase());
    if (hit) return hit.code;
  }
  return HOME;
}

// Join the shared rules with one country's own words, websites and rules.
// In world.json a pattern can hold the mark {+}. The country's words for that pattern go there.
export function buildKnowledge(world, pack) {
  const patterns = {};
  for (const [name, src] of Object.entries(world.patterns)) {
    const extra = (pack.words || {})[name];
    patterns[name] = src.replace('{+}', extra && extra.length ? `|${extra.join('|')}` : '');
  }
  Object.assign(patterns, pack.patterns || {});

  const rules = [...world.rules, ...(pack.rules || [])].map((r) => {
    const local = (pack.ruleText || {})[r.id];
    return local ? { ...r, ...local } : r;
  });

  const domains = { ...world.domains };
  for (const [key, list] of Object.entries(pack.domains || {})) {
    domains[key] = Array.isArray(list) ? [...(world.domains[key] || []), ...list] : list;
  }

  return {
    version: world.version,
    updated: pack.updated > world.updated ? pack.updated : world.updated,
    country: pack.code,
    phone: pack.phone,
    help: pack.help,
    notice: pack.notice,
    linkExamples: pack.linkExamples,
    patterns,
    rules,
    combos: [...world.combos, ...(pack.combos || [])],
    domains,
    samples: [...pack.samples, ...world.samples],
    safeExamples: [...world.safeExamples, ...(pack.safeExamples || [])],
    updates: pack.updates || [],
  };
}
