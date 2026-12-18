// Scam Shield rule engine.
// Runs fully offline (in the browser or in Node). No network calls, nothing stored.
//
// How it works:
//   1. Clean the message (lowercase, remove hidden characters, undo simple tricks like "0TP").
//   2. Pull out every link and check its domain.
//   3. Run each rule. A rule that fires adds its weight to the score.
//   4. Some combinations (e.g. "police" + "your account will be frozen") add a bonus.
//   5. "Critical" rules (asking for your OTP, sending an .apk file) force a high score.

export const LEVELS = { LOW: 'low', MEDIUM: 'medium', HIGH: 'high' };
export const MEDIUM_AT = 25;
export const HIGH_AT = 55;
const CRITICAL_FLOOR = 70;

// Official domains. A link that uses one of these brand names but is NOT on this list is suspicious.
export const OFFICIAL_DOMAINS = [
  'maybank2u.com.my', 'maybank.com', 'maybank.com.my',
  'cimb.com.my', 'cimbclicks.com.my',
  'pbebank.com', 'publicbank.com.my',
  'rhbgroup.com', 'hlb.com.my', 'bankislam.com', 'mybsn.com.my', 'ambank.com.my',
  'gxbank.my',
  'pos.com.my',
  'touchngo.com.my', 'tngdigital.com.my',
  'shopee.com.my', 'lazada.com.my',
  'gov.my',
];

const BRAND_TOKENS = [
  'maybank', 'cimb', 'publicbank', 'pbebank', 'rhb', 'hongleong', 'bankislam', 'bsn', 'ambank', 'gxbank',
  'poslaju', 'pos-', 'posmalaysia', 'lhdn', 'hasil', 'jpj', 'pdrm', 'rmp', 'bnm', 'banknegara',
  'mysejahtera', 'touchngo', 'tngdigital', 'tng-', 'shopee', 'lazada', 'mykad', 'kwsp', 'epf', 'perkeso',
];

const SHORTENERS = [
  'bit.ly', 'tinyurl.com', 'cutt.ly', 's.id', 't.ly', 'rb.gy', 'shorturl.at', 'is.gd',
  'ow.ly', 'tiny.cc', 'shorturl.asia', 'urlz.fr', 'goo.su',
];

const RISKY_TLDS = ['xyz', 'top', 'click', 'icu', 'vip', 'cyou', 'buzz', 'rest', 'monster', 'sbs', 'cfd', 'live', 'online', 'site'];

// ---------------------------------------------------------------------------
// Text helpers
// ---------------------------------------------------------------------------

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
    .replace(/(?<=[a-z])[0](?=[a-z])|\b0(?=[a-z]{2})/g, 'o')
    .replace(/(?<=[a-z])1(?=[a-z])/g, 'i')
    .replace(/(?<=[a-z])3(?=[a-z])/g, 'e')
    .replace(/(?<=[a-z])@(?=[a-z])/g, 'a')
    .replace(/(?<=[a-z])\$(?=[a-z])/g, 's');
}

const URL_RE = /\b((?:https?:\/\/|www\.)[^\s<>"']+|(?:[a-z0-9-]+\.)+(?:com|my|net|org|info|xyz|top|click|icu|vip|cyou|buzz|rest|monster|sbs|cfd|live|online|site|ly|gd|cc|id|at|asia|fr|su|link|app|shop|io|co)(?:\.[a-z]{2})?(?:\/[^\s<>"']*)?)/gi;

export function extractLinks(text) {
  const found = [];
  for (const m of String(text ?? '').matchAll(URL_RE)) {
    let raw = m[0].replace(/[.,!?)\]]+$/, '');
    const withScheme = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
    try {
      const url = new URL(withScheme);
      found.push({ raw, host: url.hostname.toLowerCase().replace(/^www\./, ''), path: url.pathname.toLowerCase(), https: url.protocol === 'https:' });
    } catch {
      // not a real link, ignore
    }
  }
  return found;
}

function isOfficial(host) {
  return OFFICIAL_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
}

// Find every match of a regex and return the matched words (deduplicated, max 4).
function hits(re, text) {
  const out = new Set();
  const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
  for (const m of text.matchAll(g)) out.add(m[0].trim());
  return [...out].slice(0, 4);
}

// ---------------------------------------------------------------------------
// Word lists (Bahasa Melayu + English)
// ---------------------------------------------------------------------------

const W = {
  secretCode: /\b(otp|tac|pin (number|nombor|kad|card|bank)|nombor pin|kata laluan|password|kod pengesahan|kod keselamatan|verification code|security code|kod 6 digit|6[- ]digit code)\b/,
  askVerb: /\b(beri|berikan|bagi|hantar|hantarkan|send|share|kongsi|kongsikan|forward|reply|balas|sebut|sebutkan|tell me|provide|key in|masukkan|isi|type|bacakan|read out)\b/,
  dontShare: /\b(jangan|tidak boleh|do not|don't|never|jgn)\s+(\w+\s+){0,2}(kongsi|kongsikan|beri|berikan|dedahkan|share|disclose|reveal|bagi|beritahu|give)\b/,
  authority: /\b(polis|pdrm|bukit aman|balai polis|inspektor|inspector|sarjan|lhdn|lembaga hasil|bank negara|bnm|sprm|macc|mahkamah|court|kastam|customs|imigresen|immigration|jpj|kkm|pegawai penyiasat|investigating officer|pejabat peguam|majistret|magistrate)\b/,
  threat: /\b(waran tangkap|arrest warrant|warrant|ditangkap|ditahan|akan ditahan|tindakan undang[- ]undang|legal action|saman|pengubahan wang haram|money laundering|akaun (anda )?(akan )?(dibekukan|disekat|digantung|ditutup)|account (will be |has been |is )?(frozen|blocked|suspended|closed|deactivated)|dibekukan|disekat|blacklist|senarai hitam|kes jenayah|criminal case|terlibat dalam kes)\b/,
  urgency: /\b(segera|dengan segera|secepat mungkin|urgent|urgently|immediately|right now|sekarang juga|dalam (masa )?\d+ (jam|minit|hari)|within \d+ (hours?|minutes?|days?)|hari ini sahaja|today only|peluang terakhir|last chance|final notice|notis terakhir|amaran terakhir|before it expires|sebelum tamat|expires? (today|tonight|soon))\b/,
  moneyVerb: /\b(transfer|pindahkan|pindah wang|bayar|bayaran|pay|payment|deposit|masukkan (wang|duit)|bank in|bank-in|yuran|fee|caj|charges?|topup|top up|tambah nilai)\b/,
  safeAccount: /\b(akaun selamat|safe account|akaun sementara|temporary account|akaun pihak ketiga|third[- ]party account|akaun peribadi pegawai|akaun amanah|trust account|akaun yang (kami|saya) berikan)\b/,
  bankName: /\b(maybank|cimb|public bank|rhb|hong leong|bank islam|bsn|ambank|affin|alliance bank|bank rakyat|agrobank|uob|ocbc|hsbc|gxbank|tng|touch ?n ?go|boost|grabpay)\b/,
  accountNumber: /\b\d{10,16}\b|\b\d{4}[- ]\d{4}[- ]\d{2,8}\b/,
  parcelWord: /\b(bungkusan|parcel|package|penghantaran|delivery|pos laju|poslaju|kurier|courier|j&t|ninja ?van|dhl|fedex|kastam)\b/,
  parcelProblem: /\b(tertahan|ditahan|gagal|failed|held|on hold|alamat tidak lengkap|incomplete address|redelivery|hantar semula|tidak dapat dihantar|could not be delivered|unable to deliver|caj tambahan|additional (fee|charge)|duti|duty)\b/,
  prizeLead: /\b(tahniah|congratulations|congrats|anda (telah )?(menang|terpilih)|you (have )?(won|been selected)|pemenang|winner)\b/,
  prizeThing: /\b(hadiah|prize|cabutan bertuah|lucky draw|ganjaran|reward|baucar|voucher|wang tunai|cash prize|iphone|percuma|free gift|claim|tuntut)\b/,
  returnWord: /\b(pulangan|return|returns|untung|profit|keuntungan|dividen|dividend|komisen|commission)\b/,
  returnPromise: /\b(\d{1,3}\s?%|dijamin|guaranteed|tanpa risiko|no risk|risk[- ]free|pendapatan pasif|passive income|double your|gandakan)\b/,
  investThing: /\b(pelaburan|invest|investment|crypto|kripto|bitcoin|usdt|forex|emas digital|digital gold|saham|trading)\b/,
  jobLead: /\b(kerja dari rumah|work from home|wfh|part[- ]?time|sambilan|kerja kosong|job offer|tawaran kerja|freelance|online job|kerja online)\b/,
  jobBait: /\b(rm ?\d+ ?(sehari|per day|a day|daily|sejam|per hour|an hour|seminggu|per week)|like (and|&) follow|like video|follow (akaun|account)|tugasan|task|tasks|review produk|product review|rating|komisen|commission|tiada pengalaman|no experience)\b/,
  familyWho: /\b(mak|ibu|ayah|abah|bapa|anak|abang|kakak|adik|mum|mom|mummy|dad|daddy|son|daughter|amma|appa)\b/,
  newNumber: /\b(nombor baru|no baru|new number|tukar nombor|changed my number|telefon rosak|phone rosak|phone (is )?broken|lost my phone|hilang telefon|phone hilang|guna phone kawan|this is my new)\b/,
  movePlatform: /\b(telegram|t\.me|hubungi (saya|kami) di|whatsapp (saya|kami|nombor ini)|add me on|wa\.me|klik (link|pautan) (ini|di bawah) untuk (chat|whatsapp))\b/,
  personalInfo: /\b(no(mbor)? ?ic|ic number|mykad|kad pengenalan|ic depan belakang|front and back of (your )?ic|gambar ic|photo of (your )?ic|selfie (dengan|with) ic|username (and|dan) password|maklumat perbankan|banking details|card number|nombor kad|cvv|tarikh luput kad)\b/,
  secrecy: /\b(jangan beritahu|jangan bagitahu|jgn bagitau|don'?t tell|do not tell|rahsia|sulit|confidential|keep (this|it) (a )?secret|jangan maklumkan)\b/,
  apkInstall: /\b(muat turun aplikasi|download (the |this |our )?app|install (the |this |our )?app|pasang aplikasi|install aplikasi)\b/,
};

// ---------------------------------------------------------------------------
// Rules. Each rule returns null (did not fire) or a list of matched words.
// Titles and explanations live in i18n.js, keyed by rule id.
// ---------------------------------------------------------------------------

export const RULES = [
  {
    id: 'secret_code',
    weight: 45,
    critical: true,
    test: ({ t }) => {
      if (!W.secretCode.test(t) || !W.askVerb.test(t)) return null;
      // A real bank SMS says "do not share this TAC". That is a warning, not a request.
      if (W.dontShare.test(t)) return null;
      return hits(W.secretCode, t);
    },
  },
  {
    id: 'apk_file',
    weight: 45,
    critical: true,
    test: ({ t, links }) => {
      const apkLink = links.filter((l) => l.path.endsWith('.apk')).map((l) => l.raw);
      const apkWord = hits(/\b[\w-]+\.apk\b|\bapk\b/, t);
      const both = [...apkLink, ...apkWord];
      if (both.length) return both.slice(0, 3);
      return null;
    },
  },
  {
    id: 'safe_account',
    weight: 35,
    critical: true,
    test: ({ t }) => (W.safeAccount.test(t) ? hits(W.safeAccount, t) : null),
  },
  {
    id: 'fake_link',
    weight: 35,
    test: ({ links }) => {
      const bad = links.filter((l) => !isOfficial(l.host) && BRAND_TOKENS.some((b) => l.host.replace(/\./g, '').includes(b.replace(/-$/, ''))));
      return bad.length ? bad.map((l) => l.host) : null;
    },
  },
  {
    id: 'authority',
    weight: 15,
    test: ({ t }) => (W.authority.test(t) ? hits(W.authority, t) : null),
  },
  {
    id: 'threat',
    weight: 20,
    test: ({ t }) => (W.threat.test(t) ? hits(W.threat, t) : null),
  },
  {
    id: 'urgency',
    weight: 12,
    test: ({ t }) => (W.urgency.test(t) ? hits(W.urgency, t) : null),
  },
  {
    id: 'money_to_account',
    weight: 25,
    test: ({ t }) => {
      if (!W.moneyVerb.test(t)) return null;
      if (!(W.accountNumber.test(t) && W.bankName.test(t))) return null;
      return [...hits(W.moneyVerb, t), ...hits(W.bankName, t)].slice(0, 4);
    },
  },
  {
    id: 'parcel',
    weight: 22,
    test: ({ t }) => (W.parcelWord.test(t) && W.parcelProblem.test(t) ? [...hits(W.parcelWord, t), ...hits(W.parcelProblem, t)].slice(0, 4) : null),
  },
  {
    id: 'prize',
    weight: 25,
    test: ({ t }) => (W.prizeLead.test(t) && W.prizeThing.test(t) ? [...hits(W.prizeLead, t), ...hits(W.prizeThing, t)].slice(0, 4) : null),
  },
  {
    id: 'investment',
    weight: 28,
    test: ({ t }) => {
      const promise = W.returnWord.test(t) && W.returnPromise.test(t);
      const thing = W.investThing.test(t);
      if (promise && (thing || /\b(guaranteed|dijamin)\b/.test(t))) return [...hits(W.returnWord, t), ...hits(W.returnPromise, t)].slice(0, 4);
      return null;
    },
  },
  {
    id: 'job',
    weight: 35,
    test: ({ t }) => (W.jobLead.test(t) && W.jobBait.test(t) ? [...hits(W.jobLead, t), ...hits(W.jobBait, t)].slice(0, 4) : null),
  },
  {
    id: 'new_number',
    weight: 28,
    test: ({ t }) => (W.familyWho.test(t) && W.newNumber.test(t) ? [...hits(W.familyWho, t), ...hits(W.newNumber, t)].slice(0, 4) : null),
  },
  {
    id: 'personal_info',
    weight: 22,
    test: ({ t }) => (W.personalInfo.test(t) ? hits(W.personalInfo, t) : null),
  },
  {
    id: 'secrecy',
    weight: 15,
    test: ({ t }) => (W.secrecy.test(t) ? hits(W.secrecy, t) : null),
  },
  {
    id: 'move_platform',
    weight: 8,
    test: ({ t }) => (W.movePlatform.test(t) ? hits(W.movePlatform, t) : null),
  },
  {
    id: 'short_link',
    weight: 15,
    test: ({ links }) => {
      const s = links.filter((l) => SHORTENERS.includes(l.host));
      return s.length ? s.map((l) => l.host) : null;
    },
  },
  {
    id: 'odd_link',
    weight: 12,
    test: ({ links }) => {
      const odd = links.filter((l) => {
        if (isOfficial(l.host) || SHORTENERS.includes(l.host)) return false;
        const tld = l.host.split('.').pop();
        return /^\d{1,3}(\.\d{1,3}){3}$/.test(l.host) || RISKY_TLDS.includes(tld);
      });
      return odd.length ? odd.map((l) => l.host) : null;
    },
  },
  {
    id: 'app_install',
    weight: 15,
    test: ({ t }) => (W.apkInstall.test(t) ? hits(W.apkInstall, t) : null),
  },
];

// Patterns that are much more dangerous together than alone.
export const COMBOS = [
  { id: 'macau_scam', needs: ['authority', 'threat'], bonus: 25 },
  { id: 'macau_scam_money', needs: ['authority', 'money_to_account'], bonus: 20 },
  { id: 'pressure_pay', needs: ['urgency', 'money_to_account'], bonus: 10 },
  { id: 'link_pressure', needs: ['urgency', 'short_link'], bonus: 10 },
  { id: 'parcel_link', needs: ['parcel', 'short_link'], bonus: 10 },
  { id: 'job_deposit', needs: ['job', 'money_to_account'], bonus: 15 },
  { id: 'job_telegram', needs: ['job', 'move_platform'], bonus: 15 },
];

// ---------------------------------------------------------------------------
// Main function
// ---------------------------------------------------------------------------

export function analyze(message) {
  const t0 = normalize(message);
  const t = deobfuscate(t0);
  const links = extractLinks(t0);
  const ctx = { t, links };

  const findings = [];
  for (const rule of RULES) {
    const matched = rule.test(ctx);
    if (matched && matched.length) {
      findings.push({ id: rule.id, weight: rule.weight, critical: !!rule.critical, matched });
    }
  }

  const fired = new Set(findings.map((f) => f.id));
  const combos = COMBOS.filter((c) => c.needs.every((n) => fired.has(n)));

  let score = findings.reduce((s, f) => s + f.weight, 0) + combos.reduce((s, c) => s + c.bonus, 0);
  if (findings.some((f) => f.critical)) score = Math.max(score, CRITICAL_FLOOR);
  score = Math.min(100, score);

  const level = score >= HIGH_AT ? LEVELS.HIGH : score >= MEDIUM_AT ? LEVELS.MEDIUM : LEVELS.LOW;

  // Strongest reasons first.
  findings.sort((a, b) => Number(b.critical) - Number(a.critical) || b.weight - a.weight);

  return { score, level, findings, combos: combos.map((c) => c.id), links, empty: t0.length === 0 };
}
