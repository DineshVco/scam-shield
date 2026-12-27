// Sus or Safe (formerly Scam Shield). Copyright (c) 2026 Dinesh Kumar (Nash), https://github.com/DineshVco/scam-shield
// Released under the PolyForm Noncommercial License 1.0.0 (see LICENSE). No commercial use. If you copy or reuse this code, keep this notice.

// Interface text in English (en) and Bahasa Melayu (ms).
// Scam rule text lives in data/knowledge.json, next to each rule.

export const LINK_TEXT = {
  l_apk: {
    en: ['Downloads an Android app (.apk)', 'Opening this installs an app from outside the Play Store. In Malaysia these are used to read your SMS and take over WhatsApp and banking. Do not open it.'],
    ms: ['Memuat turun aplikasi Android (.apk)', 'Membuka pautan ini memasang aplikasi dari luar Play Store. Di Malaysia ia digunakan untuk membaca SMS dan mengambil alih WhatsApp serta perbankan. Jangan buka.'],
  },
  l_fake_brand: {
    en: ['Uses a well-known name, but is not the official website', 'The address contains a bank, eWallet or agency name, but it is not their real website. Fake pages like this steal login details.'],
    ms: ['Guna nama terkenal, tetapi bukan laman rasmi', 'Alamat ini mengandungi nama bank, eWallet atau agensi, tetapi bukan laman sebenar mereka. Laman palsu seperti ini mencuri maklumat log masuk.'],
  },
  l_typo: {
    en: ['Spelled almost like a real website', 'One or two letters are changed or swapped (like "whtasapp" instead of "whatsapp"). This is done on purpose to fool you.'],
    ms: ['Ejaan hampir sama dengan laman sebenar', 'Satu atau dua huruf ditukar (seperti "whtasapp" dan bukan "whatsapp"). Ini sengaja dibuat untuk menipu anda.'],
  },
  l_gov: {
    en: ['Pretends to be a government site', 'Real Malaysian government websites always end in .gov.my. This one does not.'],
    ms: ['Menyamar sebagai laman kerajaan', 'Laman web kerajaan Malaysia yang sebenar sentiasa berakhir dengan .gov.my. Laman ini tidak.'],
  },
  l_userinfo: {
    en: ['Hides the real address with an "@" trick', 'Everything before the "@" is ignored by the browser. The real website is the part after it.'],
    ms: ['Sembunyikan alamat sebenar dengan helah "@"', 'Semua sebelum "@" diabaikan oleh pelayar. Laman sebenar ialah bahagian selepasnya.'],
  },
  l_punycode: {
    en: ['Uses look-alike letters from other alphabets', 'Some letters look English but are not (for example a Russian "а"). The address can look exactly like a real one.'],
    ms: ['Guna huruf yang kelihatan sama dari abjad lain', 'Sesetengah huruf kelihatan seperti huruf biasa tetapi bukan (contohnya "а" Rusia). Alamat boleh kelihatan sama seperti yang sebenar.'],
  },
  l_ip: {
    en: ['Address is just numbers', 'Real companies use a name, not a number like 192.168.1.20.'],
    ms: ['Alamat hanya nombor', 'Syarikat sebenar guna nama, bukan nombor seperti 192.168.1.20.'],
  },
  l_shortener: {
    en: ['Short link that hides where it goes', 'We cannot see the real website behind a short link. Do not open it if it came from someone you do not know.'],
    ms: ['Pautan pendek yang sembunyikan destinasi', 'Kami tidak dapat lihat laman sebenar di sebalik pautan pendek. Jangan buka jika ia datang daripada orang yang anda tidak kenal.'],
  },
  l_tld: {
    en: ['Unusual website ending', 'Endings like .xyz, .top or .vip are cheap and often used by throwaway scam sites.'],
    ms: ['Hujung laman web yang luar biasa', 'Hujung seperti .xyz, .top atau .vip murah dan sering digunakan oleh laman penipuan sementara.'],
  },
  l_bait: {
    en: ['Asks you to log in, verify, pay or claim', 'Words like "login", "verify" or "claim" on an unknown website are a common phishing sign.'],
    ms: ['Suruh log masuk, sahkan, bayar atau tuntut', 'Perkataan seperti "login", "sahkan" atau "tuntut" pada laman yang tidak dikenali adalah tanda pancingan data biasa.'],
  },
  l_messy: {
    en: ['Very long or messy address', 'Many dashes or many dots in an address are often used to hide the real website name.'],
    ms: ['Alamat sangat panjang atau bersepah', 'Banyak sengkang atau titik dalam alamat sering digunakan untuk sembunyikan nama laman sebenar.'],
  },
  l_http: {
    en: ['Not secure (no https)', 'The connection is not encrypted. Never type passwords or card details on a page like this.'],
    ms: ['Tidak selamat (tiada https)', 'Sambungan tidak disulitkan. Jangan sesekali taip kata laluan atau maklumat kad di laman seperti ini.'],
  },
};

export const FILE_TEXT = {
  f_apk: {
    en: ['This is an Android app (APK)', 'APK files sent over WhatsApp or Telegram are the most common phone malware in Malaysia, often disguised as wedding cards or parcel notices. Do not install it.'],
    ms: ['Ini aplikasi Android (APK)', 'Fail APK yang dihantar melalui WhatsApp atau Telegram ialah perisian hasad telefon paling biasa di Malaysia, selalunya menyamar sebagai kad kahwin atau notis bungkusan. Jangan pasang.'],
  },
  f_runnable: {
    en: ['This file is a program that can run', 'Programs and scripts can install anything on your device. Only run programs you downloaded yourself from a site you trust.'],
    ms: ['Fail ini ialah program yang boleh dijalankan', 'Program dan skrip boleh memasang apa sahaja pada peranti anda. Hanya jalankan program yang anda muat turun sendiri dari laman yang dipercayai.'],
  },
  f_disguised: {
    en: ['Disguised: the name lies about what it is', 'The file name says one type, but the inside is a program or app. This is a deliberate trick.'],
    ms: ['Menyamar: nama fail berbohong tentang jenisnya', 'Nama fail menunjukkan satu jenis, tetapi isinya ialah program atau aplikasi. Ini helah yang disengajakan.'],
  },
  f_mismatch: {
    en: ['The name does not match what is inside', 'The extension says one type of file but the contents are another. It may be harmless, but be careful.'],
    ms: ['Nama tidak sepadan dengan isi', 'Sambungan menunjukkan satu jenis fail tetapi isinya jenis lain. Mungkin tidak berbahaya, tetapi berhati-hati.'],
  },
  f_corrupt_type: {
    en: ['Looks damaged or not a real file of this type', 'The start of the file does not match its type. It may be corrupted, incomplete or disguised.'],
    ms: ['Nampak rosak atau bukan fail jenis ini', 'Bahagian awal fail tidak sepadan dengan jenisnya. Ia mungkin rosak, tidak lengkap atau menyamar.'],
  },
  f_double_ext: {
    en: ['Double extension trick', 'A name like "invoice.pdf.exe" makes you think it is a PDF, but it is really the last part that counts.'],
    ms: ['Helah sambungan berganda', 'Nama seperti "invois.pdf.exe" buat anda fikir ia PDF, tetapi bahagian terakhir yang sebenar.'],
  },
  f_macro: {
    en: ['Office file with macros', 'Macros are small programs inside Word or Excel files. Scammers use them to install malware. Do not click "Enable content".'],
    ms: ['Fail Office dengan makro', 'Makro ialah program kecil dalam fail Word atau Excel. Penipu menggunakannya untuk memasang perisian hasad. Jangan tekan "Enable content".'],
  },
  f_archive_runnable: {
    en: ['Archive hides an app or program inside', 'The zip file contains an app or program. Opening what is inside could infect your device.'],
    ms: ['Arkib menyembunyikan aplikasi atau program', 'Fail zip ini mengandungi aplikasi atau program. Membuka isinya boleh menjangkiti peranti anda.'],
  },
  f_archive_closed: {
    en: ['Packed archive we cannot look inside', 'RAR and 7z files can hide programs. Only open them if you were expecting them.'],
    ms: ['Arkib yang kami tidak dapat lihat isinya', 'Fail RAR dan 7z boleh menyembunyikan program. Hanya buka jika anda memang menjangkakannya.'],
  },
  f_pdf_js: {
    en: ['PDF contains scripts', 'Normal PDFs like bills and letters do not need JavaScript. Scripts in a PDF can be used to attack your device.'],
    ms: ['PDF mengandungi skrip', 'PDF biasa seperti bil dan surat tidak memerlukan JavaScript. Skrip dalam PDF boleh digunakan untuk menyerang peranti anda.'],
  },
  f_pdf_launch: {
    en: ['PDF tries to launch a program', 'This PDF contains an instruction to start another program when opened. Do not open it.'],
    ms: ['PDF cuba melancarkan program', 'PDF ini mengandungi arahan untuk memulakan program lain apabila dibuka. Jangan buka.'],
  },
  f_pdf_auto: {
    en: ['PDF runs actions automatically when opened', 'It is set up to do something (open a link or run a script) as soon as you open it.'],
    ms: ['PDF menjalankan tindakan secara automatik', 'Ia ditetapkan untuk buat sesuatu (buka pautan atau jalankan skrip) sebaik sahaja dibuka.'],
  },
  f_pdf_embedded: {
    en: ['PDF has other files hidden inside', 'Attachments inside a PDF can be anything, including programs.'],
    ms: ['PDF menyembunyikan fail lain di dalamnya', 'Lampiran dalam PDF boleh jadi apa sahaja, termasuk program.'],
  },
  f_truncated: {
    en: ['File looks cut off or corrupted', 'The end of the file is missing. It may have failed to download fully, or been damaged.'],
    ms: ['Fail nampak terpotong atau rosak', 'Bahagian akhir fail hilang. Ia mungkin gagal dimuat turun sepenuhnya, atau telah rosak.'],
  },
  f_empty: {
    en: ['The file is empty', 'There is nothing inside this file.'],
    ms: ['Fail ini kosong', 'Tiada apa-apa dalam fail ini.'],
  },
  f_bait_name: {
    en: ['Name is a known scam lure', 'Names like "wedding invitation", "receipt" or "summons" are used to make dangerous files look normal.'],
    ms: ['Nama ialah umpan penipuan biasa', 'Nama seperti "kad jemputan", "resit" atau "saman" digunakan supaya fail berbahaya nampak biasa.'],
  },
};

export const UI = {
  en: {
    lang: 'BM',
    countryLabel: 'Checking for',
    tagline: 'Free scam checker',
    navCheck: 'Check',
    navHow: 'How it works',
    navLatest: 'Latest scams',
    heroTitle: 'Check it before you click, pay or reply.',
    heroText: 'Is it sus (suspicious) or safe? Paste a message, a link or drop a file. Sus or Safe shows the warning signs in plain words, using patterns from Malaysian police, Bank Negara, LHDN, MOF and news reports.',
    trust: [
      ['Private', 'Everything is checked on your phone. Nothing is uploaded.'],
      ['Updated weekly', 'New scam patterns from police and news reports are added every week.'],
      ['Free, BM + English', 'No sign-up, no ads, open source.'],
    ],
    tabs: { message: 'Message', link: 'Link', file: 'File' },
    msgPlaceholder: 'Paste the WhatsApp, SMS or email message here',
    linkPlaceholder: 'Paste a link, for example bit.ly/abc or maybank2u-login.com',
    linkHint: 'We only read the address. The link is never opened.',
    fileDrop: 'Choose a file or drop it here',
    fileHint: 'APK, PDF, Word, Excel, ZIP, photos. Read on your device only, never uploaded.',
    check: { message: 'Check message', link: 'Check link', file: 'Check file' },
    clear: 'Clear',
    tryExample: 'Try a real example:',
    empty: { message: 'Paste a message first.', link: 'Paste a link first.', file: 'Choose a file first.' },
    badLink: 'That does not look like a web address. Try something like example.com/page.',
    reading: 'Reading the file…',
    loading: 'Still loading the scam list, try again in a second.',
    loadFailed: 'Could not load the scam list. Check your internet connection and tap Check again.',
    level: { high: 'This looks like a scam.', medium: 'Be careful with this one.', low: 'No common scam signs found.' },
    linkLevel: { high: 'Do not open this link.', medium: 'Be careful with this link.', low: 'No warning signs in this address.' },
    fileLevel: { high: 'Do not open this file.', medium: 'Be careful with this file.', low: 'No warning signs found in this file.' },
    levelHelp: {
      high: 'Do not reply, do not click links, do not send money.',
      medium: 'Some warning signs. Check with the person or company yourself before doing anything.',
      low: 'This does not mean it is 100% safe. Scammers keep changing their tricks. If in doubt, ask someone you trust.',
    },
    officialSite: (d) => `This is the official address for ${d}. Still check the spelling carefully before you log in.`,
    fileFacts: (real, size, n) => `Really a: ${real}. Size: ${size}.` + (n != null ? ` Contains ${n} files.` : ''),
    fileNotAv: 'This checks for the tricks scammers use. It is not an antivirus. For a deeper scan you can upload the file yourself to VirusTotal.com (files uploaded there can be seen by security companies).',
    yourMessage: 'Your message, with the warning signs marked',
    found: 'What we found',
    whatToDo: 'What to do now',
    steps: [
      'Do not reply, click links or send money.',
      'Call the person or company using a number you already know, not the number in the message.',
      'Check a phone or bank account number at semakmule.rmp.gov.my.',
    ],
    hotline: 'Already sent money or shared your OTP? Call your bank, then the National Scam Response Centre. Open 24 hours.',
    copy: 'Copy result for WhatsApp',
    fbQuestion: 'Did we get this wrong?',
    fbMissed: 'It is a scam, you missed it',
    fbFalse: 'It is safe, not a scam',
    fbTextLabel: 'What should we look at?',
    fbPrivacy: 'This is the only time anything leaves your device: what you send here goes to the Sus or Safe team to improve the checks. Remove names, phone numbers, IC and account numbers first.',
    fbNoteLabel: 'Anything else? (optional, e.g. "my aunt got this on WhatsApp")',
    fbSend: 'Send report',
    fbCancel: 'Cancel',
    fbThanks: 'Thank you. Your report helps protect other people.',
    fbFailed: 'Could not send. Check your internet connection and try again.',
    fbFileNote: '(file name and what we found only, the file itself is not sent)',
    copied: 'Copied. Paste it in WhatsApp.',
    score: 'Risk score',
    learnMore: 'Source',
    shareIntro: 'I checked this with Sus or Safe:',
    howTitle: 'How Sus or Safe decides',
    howIntro: 'There is no AI guessing here. Every result can be traced back to a rule, and every rule to a real report.',
    how: [
      ['Read', 'Your text is cleaned up: hidden characters removed, tricks like "0TP" or "p@ssword" undone. Links are pulled out and their addresses checked against official websites.'],
      ['Match', 'The message is compared with patterns from real scams in Malaysia: fake police calls, toll and summons notices, STR/SARA aid, parcel fees, job tasks, APK files and more. Each match adds to a risk score.'],
      ['Weigh', 'Some signs are always dangerous, like asking for your OTP or sending an .apk file. Others only matter together, like "police" plus "arrest warrant" plus "transfer". The score decides the colour you see.'],
      ['Explain', 'You see the exact words that triggered each warning, what the trick is, and what to do next.'],
    ],
    linkHow: 'For links, we look at the address only: look-alike spellings, fake government sites, short links, odd endings, number-only addresses and app downloads.',
    fileHow: 'For files, we read the first bytes to see what the file really is, then look for Android apps, programs, macros, PDF scripts and signs of damage.',
    statsRules: 'scam patterns',
    statsSources: 'official and news sources',
    statsUpdated: 'Last updated',
    latestTitle: 'Latest scam patterns we added',
    latestIntro: 'Sus or Safe checks Malaysian police, government and news reports every week. When a new trick appears, a pattern is added here.',
    sourcesTitle: 'Where the patterns come from',
    sourcesIntro: 'Each warning in Sus or Safe links to the report it is based on.',
    privacy: 'Your message, link or file never leaves your device, unless you choose to report a mistake. No accounts, no tracking.',
    footer: 'Free, open-source project. Rule-based: it can miss new scams. Not legal or financial advice.',
    source: 'Source code on GitHub',
  },
  ms: {
    lang: 'EN',
    countryLabel: 'Semak untuk',
    tagline: 'Penyemak penipuan percuma',
    navCheck: 'Semak',
    navHow: 'Cara ia berfungsi',
    navLatest: 'Penipuan terkini',
    heroTitle: 'Semak dulu sebelum tekan, bayar atau balas.',
    heroText: 'Sus (mencurigakan) atau selamat? Tampal mesej, pautan atau letak fail. Sus or Safe tunjukkan tanda amaran dalam bahasa mudah, berdasarkan corak daripada polis, Bank Negara, LHDN, MOF dan laporan berita Malaysia.',
    trust: [
      ['Peribadi', 'Semua disemak dalam telefon anda. Tiada apa dimuat naik.'],
      ['Dikemas kini setiap minggu', 'Corak penipuan baru daripada laporan polis dan berita ditambah setiap minggu.'],
      ['Percuma, BM + English', 'Tiada daftar, tiada iklan, sumber terbuka.'],
    ],
    tabs: { message: 'Mesej', link: 'Pautan', file: 'Fail' },
    msgPlaceholder: 'Tampal mesej WhatsApp, SMS atau e-mel di sini',
    linkPlaceholder: 'Tampal pautan, contohnya bit.ly/abc atau maybank2u-login.com',
    linkHint: 'Kami hanya baca alamat. Pautan tidak pernah dibuka.',
    fileDrop: 'Pilih fail atau letak di sini',
    fileHint: 'APK, PDF, Word, Excel, ZIP, gambar. Dibaca dalam peranti anda sahaja, tidak dimuat naik.',
    check: { message: 'Semak mesej', link: 'Semak pautan', file: 'Semak fail' },
    clear: 'Padam',
    tryExample: 'Cuba contoh sebenar:',
    empty: { message: 'Tampal mesej dahulu.', link: 'Tampal pautan dahulu.', file: 'Pilih fail dahulu.' },
    badLink: 'Itu tidak kelihatan seperti alamat web. Cuba sesuatu seperti contoh.com/halaman.',
    reading: 'Membaca fail…',
    loading: 'Senarai penipuan masih dimuatkan, cuba lagi sebentar.',
    loadFailed: 'Tidak dapat memuatkan senarai penipuan. Semak sambungan internet anda dan tekan Semak sekali lagi.',
    level: { high: 'Ini nampak seperti penipuan.', medium: 'Berhati-hati dengan mesej ini.', low: 'Tiada tanda penipuan biasa dijumpai.' },
    linkLevel: { high: 'Jangan buka pautan ini.', medium: 'Berhati-hati dengan pautan ini.', low: 'Tiada tanda amaran pada alamat ini.' },
    fileLevel: { high: 'Jangan buka fail ini.', medium: 'Berhati-hati dengan fail ini.', low: 'Tiada tanda amaran dalam fail ini.' },
    levelHelp: {
      high: 'Jangan balas, jangan tekan pautan, jangan hantar wang.',
      medium: 'Ada beberapa tanda amaran. Semak sendiri dengan orang atau syarikat itu sebelum buat apa-apa.',
      low: 'Ini tidak bermakna 100% selamat. Penipu sentiasa tukar taktik. Jika ragu, tanya orang yang anda percaya.',
    },
    officialSite: (d) => `Ini alamat rasmi ${d}. Tetap semak ejaan dengan teliti sebelum log masuk.`,
    fileFacts: (real, size, n) => `Sebenarnya: ${real}. Saiz: ${size}.` + (n != null ? ` Mengandungi ${n} fail.` : ''),
    fileNotAv: 'Ini menyemak helah yang digunakan penipu. Ia bukan antivirus. Untuk imbasan lebih mendalam, anda boleh muat naik fail sendiri ke VirusTotal.com (fail yang dimuat naik di sana boleh dilihat oleh syarikat keselamatan).',
    yourMessage: 'Mesej anda, dengan tanda amaran ditandakan',
    found: 'Apa yang dijumpai',
    whatToDo: 'Apa perlu buat sekarang',
    steps: [
      'Jangan balas, tekan pautan atau hantar wang.',
      'Telefon orang atau syarikat itu guna nombor yang anda sudah tahu, bukan nombor dalam mesej.',
      'Semak nombor telefon atau akaun bank di semakmule.rmp.gov.my.',
    ],
    hotline: 'Sudah hantar wang atau beri OTP? Telefon bank anda, kemudian Pusat Respons Scam Kebangsaan. Dibuka 24 jam.',
    copy: 'Salin keputusan untuk WhatsApp',
    fbQuestion: 'Adakah keputusan kami salah?',
    fbMissed: 'Ini penipuan, anda terlepas',
    fbFalse: 'Ini selamat, bukan penipuan',
    fbTextLabel: 'Apa yang perlu kami semak?',
    fbPrivacy: 'Hanya kali ini sahaja sesuatu keluar dari peranti anda: apa yang anda hantar di sini pergi kepada pasukan Sus or Safe untuk menambah baik semakan. Buang nama, nombor telefon, IC dan nombor akaun dahulu.',
    fbNoteLabel: 'Apa-apa lagi? (pilihan, cth. "makcik saya dapat ini di WhatsApp")',
    fbSend: 'Hantar laporan',
    fbCancel: 'Batal',
    fbThanks: 'Terima kasih. Laporan anda membantu melindungi orang lain.',
    fbFailed: 'Tidak dapat dihantar. Semak sambungan internet dan cuba lagi.',
    fbFileNote: '(nama fail dan apa yang dijumpai sahaja, fail itu sendiri tidak dihantar)',
    copied: 'Disalin. Tampal dalam WhatsApp.',
    score: 'Skor risiko',
    learnMore: 'Sumber',
    shareIntro: 'Saya semak ini dengan Sus or Safe:',
    howTitle: 'Bagaimana Sus or Safe membuat keputusan',
    howIntro: 'Tiada AI yang meneka di sini. Setiap keputusan boleh dijejak kepada satu peraturan, dan setiap peraturan kepada laporan sebenar.',
    how: [
      ['Baca', 'Teks anda dibersihkan: aksara tersembunyi dibuang, helah seperti "0TP" atau "p@ssword" dibetulkan. Pautan dikeluarkan dan alamatnya disemak dengan laman rasmi.'],
      ['Padankan', 'Mesej dibandingkan dengan corak penipuan sebenar di Malaysia: panggilan polis palsu, notis tol dan saman, bantuan STR/SARA, caj bungkusan, kerja tugasan, fail APK dan lain-lain. Setiap padanan menambah skor risiko.'],
      ['Timbang', 'Sesetengah tanda sentiasa berbahaya, seperti minta OTP atau hantar fail .apk. Yang lain hanya penting jika bersama, seperti "polis" + "waran tangkap" + "pindahkan". Skor menentukan warna yang anda lihat.'],
      ['Terangkan', 'Anda nampak perkataan tepat yang mencetuskan setiap amaran, apa helahnya, dan apa perlu buat seterusnya.'],
    ],
    linkHow: 'Untuk pautan, kami hanya lihat alamat: ejaan tiruan, laman kerajaan palsu, pautan pendek, hujung luar biasa, alamat nombor sahaja dan muat turun aplikasi.',
    fileHow: 'Untuk fail, kami baca bait pertama untuk tahu jenis sebenar fail, kemudian cari aplikasi Android, program, makro, skrip PDF dan tanda kerosakan.',
    statsRules: 'corak penipuan',
    statsSources: 'sumber rasmi dan berita',
    statsUpdated: 'Kemas kini terakhir',
    latestTitle: 'Corak penipuan terkini yang kami tambah',
    latestIntro: 'Sus or Safe menyemak laporan polis, kerajaan dan berita Malaysia setiap minggu. Apabila helah baru muncul, corak ditambah di sini.',
    sourcesTitle: 'Dari mana corak ini datang',
    sourcesIntro: 'Setiap amaran dalam Sus or Safe dipautkan kepada laporan asalnya.',
    privacy: 'Mesej, pautan atau fail anda tidak keluar dari peranti anda, kecuali jika anda memilih untuk melaporkan kesilapan. Tiada akaun, tiada penjejakan.',
    footer: 'Projek percuma dan sumber terbuka. Berasaskan peraturan: ia mungkin terlepas penipuan baru. Bukan nasihat undang-undang atau kewangan.',
    source: 'Kod sumber di GitHub',
  },
};

// ---------------------------------------------------------------- other countries
// Malaysia keeps the text above exactly as it is. For every other country these lines replace
// the ones that only make sense in Malaysia. K is the knowledge built by country.js.

const WORLD_UI = {
  en: (c, K) => ({
    heroText: `Is it sus (suspicious) or safe? Paste a message, a link or drop a file. Sus or Safe shows the warning signs in plain words, using warnings from police, government and consumer agencies.${c ? ` Now checking for: ${c}.` : ''}`,
    trust: [
      UI.en.trust[0],
      ['Real warnings', 'Every scam pattern links to the official warning it is based on.'],
      ['Free', 'English and Bahasa Melayu. No sign-up, no ads.'],
    ],
    msgPlaceholder: 'Paste the text, WhatsApp or email message here',
    linkPlaceholder: `Paste a link, for example ${K.linkExamples[0][0].replace(/^https:\/\//, '')}`,
    steps: [UI.en.steps[0], UI.en.steps[1], K.help.step.en].filter(Boolean),
    hotline: K.help.hotline.en,
    fbPrivacy: UI.en.fbPrivacy.replace('IC and account numbers', 'ID and account numbers'),
    how: [UI.en.how[0],
      ['Match', 'The message is compared with patterns from real scams: fake police and bank calls, toll and fine notices, tax refunds, parcel fees, easy online jobs, investment groups, gift cards and more. Each match adds to a risk score.'],
      ...UI.en.how.slice(2)],
    latestIntro: 'These patterns come from police, government and consumer agency warnings. They are checked in English messages only for now.',
  }),
  ms: (c, K) => ({
    heroText: `Sus (mencurigakan) atau selamat? Tampal mesej, pautan atau letak fail. Sus or Safe tunjukkan tanda amaran dalam bahasa mudah, berdasarkan amaran polis, kerajaan dan agensi pengguna.${c ? ` Sedang menyemak untuk: ${c}.` : ''}`,
    trust: [
      UI.ms.trust[0],
      ['Amaran sebenar', 'Setiap corak penipuan dipautkan kepada amaran rasmi asalnya.'],
      ['Percuma', 'English dan Bahasa Melayu. Tiada daftar, tiada iklan.'],
    ],
    msgPlaceholder: 'Tampal mesej teks, WhatsApp atau e-mel di sini',
    linkPlaceholder: `Tampal pautan, contohnya ${K.linkExamples[0][0].replace(/^https:\/\//, '')}`,
    steps: [UI.ms.steps[0], UI.ms.steps[1], K.help.step.ms].filter(Boolean),
    hotline: K.help.hotline.ms,
    fbPrivacy: UI.ms.fbPrivacy.replace('IC dan nombor akaun', 'ID dan nombor akaun'),
    how: [UI.ms.how[0],
      ['Padankan', 'Mesej dibandingkan dengan corak penipuan sebenar: panggilan polis dan bank palsu, notis tol dan saman, bayaran balik cukai, caj bungkusan, kerja online mudah, kumpulan pelaburan, kad hadiah dan lain-lain. Setiap padanan menambah skor risiko.'],
      ...UI.ms.how.slice(2)],
    latestIntro: 'Corak ini datang daripada amaran polis, kerajaan dan agensi pengguna. Buat masa ini ia hanya menyemak mesej dalam bahasa Inggeris.',
  }),
};

const WORLD_LINK_TEXT = {
  l_apk: {
    en: ['Downloads an Android app (.apk)', 'Opening this installs an app from outside the Play Store. Apps like this can read your messages and take over your phone. Do not open it.'],
    ms: ['Memuat turun aplikasi Android (.apk)', 'Membuka pautan ini memasang aplikasi dari luar Play Store. Aplikasi seperti ini boleh membaca mesej dan mengambil alih telefon anda. Jangan buka.'],
  },
  l_gov: {
    en: ['Pretends to be a government site', 'The address uses "gov" but it does not have a real government ending, like .gov, .gov.uk, .gov.au or .gov.sg.'],
    ms: ['Menyamar sebagai laman kerajaan', 'Alamat ini guna "gov" tetapi tiada hujung kerajaan sebenar, seperti .gov, .gov.uk, .gov.au atau .gov.sg.'],
  },
};

const WORLD_FILE_TEXT = {
  f_apk: {
    en: ['This is an Android app (APK)', 'APK files sent in a chat are a common way to infect a phone. They are often disguised as invitations, receipts or parcel notices. Do not install it.'],
    ms: ['Ini aplikasi Android (APK)', 'Fail APK yang dihantar dalam sembang ialah cara biasa untuk menjangkiti telefon. Ia sering menyamar sebagai jemputan, resit atau notis bungkusan. Jangan pasang.'],
  },
};

// Used for the moment before a country file has loaded.
const LOADING = { linkExamples: [['example.com/page']], help: { step: { en: '', ms: '' }, hotline: { en: '', ms: '' } } };

// All page text for one language and country.
export function pageText(lang, country, countryName, K) {
  if (country === 'my') return UI[lang];
  return { ...UI[lang], ...WORLD_UI[lang](countryName, K || LOADING) };
}
export const linkText = (id, lang, country) => ((country !== 'my' && WORLD_LINK_TEXT[id]) || LINK_TEXT[id])[lang];
export const fileText = (id, lang, country) => ((country !== 'my' && WORLD_FILE_TEXT[id]) || FILE_TEXT[id])[lang];
