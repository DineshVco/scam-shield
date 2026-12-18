// All text shown to users, in English (en) and Bahasa Melayu (ms).
// Rule ids must match the ids in engine.js.

export const RULE_TEXT = {
  secret_code: {
    en: ['Asks for your OTP / TAC / password', 'No bank, police or company will EVER ask for your OTP, TAC or password. Anyone who asks is trying to take money from your account.'],
    ms: ['Minta OTP / TAC / kata laluan anda', 'Bank, polis atau syarikat TIDAK AKAN minta OTP, TAC atau kata laluan anda. Sesiapa yang minta sedang cuba ambil wang dari akaun anda.'],
  },
  apk_file: {
    en: ['Sends an .apk app file', 'An .apk file installs an app from outside the Play Store. Scammers use these to read your SMS and empty your bank account. Do not open it.'],
    ms: ['Hantar fail aplikasi .apk', 'Fail .apk memasang aplikasi dari luar Play Store. Penipu guna fail ini untuk baca SMS dan kosongkan akaun bank anda. Jangan buka.'],
  },
  safe_account: {
    en: ['Asks you to move money to a "safe account"', 'There is no such thing as a "safe account". Police and Bank Negara never ask you to move your money. This is a classic Macau scam.'],
    ms: ['Suruh pindah wang ke "akaun selamat"', 'Tiada "akaun selamat". Polis dan Bank Negara tidak pernah suruh anda pindahkan wang. Ini taktik biasa Macau scam.'],
  },
  fake_link: {
    en: ['Link pretends to be a bank, courier or government site', 'The link uses a well-known name but it is NOT the official website. Fake sites steal your login details.'],
    ms: ['Pautan menyamar laman bank, kurier atau kerajaan', 'Pautan ini guna nama terkenal tetapi BUKAN laman rasmi. Laman palsu mencuri maklumat log masuk anda.'],
  },
  authority: {
    en: ['Claims to be police, LHDN, Bank Negara or a court', 'Scammers often pretend to be officials to scare you. Real officials do not handle cases over WhatsApp or SMS.'],
    ms: ['Mengaku polis, LHDN, Bank Negara atau mahkamah', 'Penipu selalu menyamar sebagai pegawai untuk menakutkan anda. Pegawai sebenar tidak urus kes melalui WhatsApp atau SMS.'],
  },
  threat: {
    en: ['Threatens arrest, legal action or a frozen account', 'Threats are used to make you panic so you stop thinking. Hang up and check with the agency yourself, using a number from their official website.'],
    ms: ['Ugut tangkap, tindakan undang-undang atau akaun dibekukan', 'Ugutan digunakan supaya anda panik dan tidak berfikir. Letak telefon dan semak sendiri dengan agensi, guna nombor dari laman web rasmi mereka.'],
  },
  urgency: {
    en: ['Rushes you ("now", "within 24 hours")', 'Pressure to act fast is a warning sign. A real problem can wait 10 minutes while you check.'],
    ms: ['Desak anda ("segera", "dalam 24 jam")', 'Desakan supaya bertindak cepat adalah tanda amaran. Masalah sebenar boleh tunggu 10 minit untuk anda semak.'],
  },
  money_to_account: {
    en: ['Asks you to transfer money to a bank account', 'Before sending money to an account you do not know, check the account number on Semak Mule (semakmule.rmp.gov.my).'],
    ms: ['Minta anda pindahkan wang ke akaun bank', 'Sebelum hantar wang ke akaun yang anda tidak kenal, semak nombor akaun di Semak Mule (semakmule.rmp.gov.my).'],
  },
  parcel: {
    en: ['Says your parcel is held or failed delivery', 'Fake courier messages ask for a small "fee" to steal your card details. Check tracking only in the official courier app.'],
    ms: ['Kata bungkusan anda tertahan atau gagal dihantar', 'Mesej kurier palsu minta "caj" kecil untuk curi maklumat kad anda. Semak penjejakan hanya dalam aplikasi rasmi kurier.'],
  },
  prize: {
    en: ['Says you won a prize', 'If you did not join a contest, you did not win. "Prizes" that need a fee or your details are scams.'],
    ms: ['Kata anda menang hadiah', 'Jika anda tidak masuk peraduan, anda tidak menang. "Hadiah" yang perlukan bayaran atau maklumat anda adalah penipuan.'],
  },
  investment: {
    en: ['Promises high or guaranteed returns', 'No real investment can guarantee big profits. Check if the company is licensed on the Securities Commission (SC) website.'],
    ms: ['Janji pulangan tinggi atau dijamin', 'Tiada pelaburan sebenar boleh jamin untung besar. Semak sama ada syarikat itu berlesen di laman web Suruhanjaya Sekuriti (SC).'],
  },
  job: {
    en: ['Easy online job with high pay', '"Like and follow" or "task" jobs start by paying you small amounts, then ask you to deposit money to unlock bigger tasks. You lose the deposit.'],
    ms: ['Kerja online mudah dengan gaji tinggi', 'Kerja "like dan follow" atau "tugasan" mula dengan bayar sedikit, kemudian minta anda deposit wang untuk tugasan lebih besar. Deposit itu akan hilang.'],
  },
  new_number: {
    en: ['"Family member" with a new number', 'Call your family member on their OLD number before sending anything. Scammers pretend to be your child or parent.'],
    ms: ['"Ahli keluarga" dengan nombor baru', 'Telefon ahli keluarga anda di nombor LAMA mereka sebelum hantar apa-apa. Penipu menyamar sebagai anak atau ibu bapa anda.'],
  },
  personal_info: {
    en: ['Asks for your IC, card or banking details', 'Your IC photo and card details can be used to open accounts or take loans in your name.'],
    ms: ['Minta IC, kad atau maklumat perbankan anda', 'Gambar IC dan maklumat kad anda boleh digunakan untuk buka akaun atau ambil pinjaman atas nama anda.'],
  },
  secrecy: {
    en: ['Tells you to keep it secret', 'Scammers say "don\'t tell anyone" so family cannot stop you. Always tell someone you trust.'],
    ms: ['Suruh anda rahsiakan', 'Penipu kata "jangan beritahu sesiapa" supaya keluarga tidak dapat halang anda. Sentiasa beritahu orang yang anda percaya.'],
  },
  move_platform: {
    en: ['Moves the chat to Telegram or another number', 'Moving you to another app is a way to avoid platform safety checks.'],
    ms: ['Pindahkan chat ke Telegram atau nombor lain', 'Memindahkan anda ke aplikasi lain adalah cara untuk elak pemeriksaan keselamatan platform.'],
  },
  short_link: {
    en: ['Uses a short link that hides the real website', 'Short links (like bit.ly) hide where they go. Do not tap them in messages from people you do not know.'],
    ms: ['Guna pautan pendek yang sembunyikan laman sebenar', 'Pautan pendek (seperti bit.ly) sembunyikan destinasinya. Jangan tekan dalam mesej daripada orang yang anda tidak kenal.'],
  },
  odd_link: {
    en: ['Link to an unusual website address', 'The website ending (like .xyz or .top) or a number-only address is often used by throwaway scam sites.'],
    ms: ['Pautan ke alamat laman web yang luar biasa', 'Hujung laman web (seperti .xyz atau .top) atau alamat nombor sahaja sering digunakan oleh laman penipuan sementara.'],
  },
  app_install: {
    en: ['Asks you to download or install an app', 'Only install apps from the official Play Store or App Store, never from a link in a message.'],
    ms: ['Suruh muat turun atau pasang aplikasi', 'Hanya pasang aplikasi dari Play Store atau App Store rasmi, bukan dari pautan dalam mesej.'],
  },
};

export const COMBO_TEXT = {
  macau_scam: { en: 'Matches the "Macau scam" pattern: fake official + threat.', ms: 'Sepadan dengan corak "Macau scam": pegawai palsu + ugutan.' },
  macau_scam_money: { en: 'Fake official asking for money: a known scam pattern.', ms: 'Pegawai palsu minta wang: corak penipuan yang biasa.' },
  pressure_pay: { en: 'Pressure + payment request together.', ms: 'Desakan + permintaan bayaran bersama.' },
  link_pressure: { en: 'Pressure + hidden link together.', ms: 'Desakan + pautan tersembunyi bersama.' },
  parcel_link: { en: 'Parcel problem + hidden link: common courier scam.', ms: 'Masalah bungkusan + pautan tersembunyi: penipuan kurier biasa.' },
  job_telegram: { en: 'Easy job + "chat on Telegram": common task-scam pattern.', ms: 'Kerja mudah + "chat di Telegram": corak penipuan tugasan biasa.' },
  job_deposit: { en: 'Job offer that needs a deposit: common job scam.', ms: 'Tawaran kerja yang perlukan deposit: penipuan kerja biasa.' },
};

export const UI = {
  en: {
    title: 'Scam Shield',
    tagline: 'Is this message a scam?',
    yourMessage: 'Your message, with the warning signs marked',
    hotlineLabel: 'Lost money? National Scam Response Centre, 24 hours',
    source: 'Source code on GitHub',
    placeholder: 'Paste the WhatsApp, SMS or email message here',
    check: 'Check this message',
    clear: 'Clear',
    tryExample: 'Or try an example:',
    examples: ['Police / Macau', 'Parcel', 'Online job', 'New number', 'Normal message'],
    privacy: 'Your message never leaves your phone. Nothing is saved or sent anywhere.',
    level: { high: 'This looks like a scam.', medium: 'Be careful with this one.', low: 'No common scam signs found.' },
    levelHelp: {
      high: 'Do not reply, do not click links, do not send money.',
      medium: 'Some warning signs. Check with the person or company yourself before doing anything.',
      low: 'This does not mean it is 100% safe. Scammers keep changing their tricks. If in doubt, ask someone you trust.',
    },
    score: 'Risk score:',
    why: 'What we found',
    found: 'Found',
    whatToDo: 'What to do now',
    steps: [
      'Do not reply, click links or send money.',
      'Call the person or company using a number you already know, not the number in the message.',
      'Check a phone or bank account number at semakmule.rmp.gov.my.',
      'Already sent money or shared your OTP? Call your bank and the National Scam Response Centre at 997 (24 hours) right away.',
    ],
    copy: 'Copy result for WhatsApp',
    copied: 'Copied! Paste it in WhatsApp.',
    empty: 'Paste a message first.',
    shareIntro: 'I checked this message with Scam Shield:',
    footer: 'Free, open-source project. Rule-based checker: it can miss new scams. Not legal or financial advice.',
    lang: 'BM',
  },
  ms: {
    title: 'Scam Shield',
    tagline: 'Mesej ini penipuan ke?',
    yourMessage: 'Mesej anda, dengan tanda amaran ditandakan',
    hotlineLabel: 'Hilang wang? Pusat Respons Scam Kebangsaan, 24 jam',
    source: 'Kod sumber di GitHub',
    placeholder: 'Tampal mesej WhatsApp, SMS atau e-mel di sini',
    check: 'Semak mesej ini',
    clear: 'Padam',
    tryExample: 'Atau cuba contoh:',
    examples: ['Polis / Macau', 'Bungkusan', 'Kerja online', 'Nombor baru', 'Mesej biasa'],
    privacy: 'Mesej anda tidak keluar dari telefon anda. Tiada apa-apa disimpan atau dihantar.',
    level: { high: 'Ini nampak seperti penipuan.', medium: 'Berhati-hati dengan mesej ini.', low: 'Tiada tanda penipuan biasa dijumpai.' },
    levelHelp: {
      high: 'Jangan balas, jangan tekan pautan, jangan hantar wang.',
      medium: 'Ada beberapa tanda amaran. Semak sendiri dengan orang atau syarikat itu sebelum buat apa-apa.',
      low: 'Ini tidak bermakna 100% selamat. Penipu sentiasa tukar taktik. Jika ragu, tanya orang yang anda percaya.',
    },
    score: 'Skor risiko:',
    why: 'Apa yang dijumpai',
    found: 'Dijumpai',
    whatToDo: 'Apa perlu buat sekarang',
    steps: [
      'Jangan balas, tekan pautan atau hantar wang.',
      'Telefon orang atau syarikat itu guna nombor yang anda sudah tahu, bukan nombor dalam mesej.',
      'Semak nombor telefon atau akaun bank di semakmule.rmp.gov.my.',
      'Sudah hantar wang atau beri OTP? Telefon bank anda dan Pusat Respons Scam Kebangsaan (NSRC) di 997 (24 jam) segera.',
    ],
    copy: 'Salin keputusan untuk WhatsApp',
    copied: 'Disalin! Tampal dalam WhatsApp.',
    empty: 'Tampal mesej dahulu.',
    shareIntro: 'Saya semak mesej ini dengan Scam Shield:',
    footer: 'Projek percuma dan sumber terbuka. Penyemak berasaskan peraturan: ia mungkin terlepas penipuan baru. Bukan nasihat undang-undang atau kewangan.',
    lang: 'EN',
  },
};
