# 🛡️ Sus or Safe

*Formerly called Scam Shield. The new name avoids a mix-up with the Singapore Government's ScamShield app and T-Mobile's Scam Shield app.*

**Check a message, a link or a file before you trust it. Free, private, in BM and English. Built in Malaysia, now for more countries.**

👉 **Try it:** https://susorsafe.netlify.app/ (also on [GitHub Pages](https://dineshvco.github.io/scam-shield/))

Sus or Safe shows *why* something looks like a scam, in plain words. It highlights the exact phrases in your message, and links every warning to the police, government or news report it comes from.

## Countries

| Country | Data | Help shown |
|---|---|---|
| **Malaysia** | `knowledge.json`, BM + English messages | 997 (NSRC) |
| **Singapore** | shared world list + `countries/sg.json` | 1799 (ScamShield Helpline) |
| **United Kingdom** | shared world list + `countries/gb.json` | 159, Report Fraud |
| **Australia** | shared world list + `countries/au.json` | IDCARE, Scamwatch |
| **United States** | shared world list + `countries/us.json` | ReportFraud.ftc.gov |
| **Another country** | shared world list only | your bank and local police |

The page starts with the country that matches your device's time zone. Nothing is sent anywhere to work this out, and you can change it. Outside Malaysia, the checker reads **English messages only** for now.

Accuracy on sealed messages that were not used to write the rules (27 Dec 2026, 48 scams and 40 normal messages for the four new countries): 32 of 48 scams rated red, 34 of 48 rated red or orange, 2 of 40 normal messages wrongly flagged. Most of those messages were rebuilt from official warnings, not copied word for word. Run `node scripts/benchmark.mjs` for the current numbers.

## What it checks

| Mode | What it looks for |
|---|---|
| **Message** | Scam patterns from real cases. In Malaysia: Macau scam (fake police/LHDN/court), unpaid toll & summons SMS, fake STR/SARA aid, WhatsApp "account will be banned", reward points expiring, parcel fees & COD riders, "like & follow" job tasks, fast-profit investment, "Mum, new number", fake money-recovery agents, OTP/TAC requests, .apk files and more. |
| **Link** | Look-alike spellings (`whtasapp-a.com`), brand names on fake domains (`maybank2u-secure-verify.com`), fake government sites (not `.gov.my`), short links, odd endings (.xyz, .top), number-only addresses, look-alike letters from other alphabets, the `@` trick, app downloads. The link is **never opened**. |
| **File** | What the file *really* is (from its first bytes), Android apps (APK) like the fake wedding invitations, programs disguised as PDFs or photos, double extensions (`resit.pdf.exe`), Office macros, PDFs with scripts or auto-actions, zips hiding apps, and damaged/cut-off files. The file is **never uploaded**. |

It is **not an antivirus** and it can miss brand-new tricks. It gives a clear, explainable second opinion.

## Updated every week

All scam knowledge lives in one data file: [`web/data/knowledge.json`](web/data/knowledge.json) (patterns, rules, official websites, real examples, sources).

A scheduled job runs every Sunday morning. It follows [`docs/UPDATE_PLAYBOOK.md`](docs/UPDATE_PLAYBOOK.md):
1. Search police (PDRM/CCID), Bank Negara, MCMC, MOF, LHDN, fact-checkers and news for scams reported that week.
2. Test each new example against the engine.
3. If one slips through, add or widen a pattern, with sources, and add a harmless look-alike message so the change can't cause false alarms.
4. Run all tests, then open a pull request.

The website shows the latest additions and when it was last updated. If nothing new was found, nothing is deployed.

## How it decides

```
input → clean (lowercase, remove hidden characters, undo "0TP" tricks)
      → pull out links, compare with official domains
      → run every rule in knowledge.json (each adds a weight)
      → bonus for dangerous combinations (fake police + arrest warrant)
      → critical signs (OTP request, .apk, "safe account") force HIGH
      → score 0–100 → Low / Be careful / Scam
```

Rule-based, not AI: free to run, works offline, gives the same answer every time, and can explain exactly which words triggered it.

## Privacy

Everything runs in the browser. No server, no accounts, no analytics. A strict Content-Security-Policy blocks requests to other websites. The only things saved on your device are your language and country choice.

## Run it

Node.js 20+:

```bash
npm test
npm start                                 # site at http://localhost:3000
node scripts/check.mjs "message text"     # check from the terminal
node scripts/check.mjs --link "bit.ly/x"
node scripts/check.mjs --file some.apk
node scripts/check.mjs --country sg "message text"   # sg, gb, au, us, int
```

## Project structure

```
web/
  index.html, style.css, app.js   the page
  engine.js        message checker (reads knowledge.json)
  link.js          link checker
  file.js          file checker (magic bytes, zip contents, PDF scripts)
  marks.js         finds the scam phrases to highlight
  i18n.js          interface text, English + Bahasa Melayu
  country.js       country list, starting country, joins world + country data
  data/knowledge.json   Malaysia: all scam knowledge, updated every week
  data/world.json       scam tricks that are the same in every other country
  data/countries/       one small file per country: banks, agencies, hotline, examples
  fonts/           Atkinson Hyperlegible Next (for low-vision readers)
tests/             messages, links, files, knowledge-file checks
scripts/check.mjs  command-line checker
docs/              interview notes, update playbook
```

## If you've been scammed

Call your bank straight away. Then, in Malaysia, call the **National Scam Response Centre at 997** (24 hours) and check phone and account numbers at [Semak Mule](https://semakmule.rmp.gov.my). For other countries, choose your country on the site to see who to call.

---

## Copyright and license

Copyright (c) 2026 Dinesh Kumar ([Nash, @DineshVco](https://github.com/DineshVco)). Sus or Safe was designed and built by Nash, with help from Claude.

The code is public, but it is **not** free for commercial use. It is released under the [PolyForm Noncommercial License 1.0.0](LICENSE).

- **Allowed:** reading, learning from, using, copying and changing the code for personal, study, research, hobby or other noncommercial purposes. Noncommercial groups such as charities, schools, public research groups and government bodies may also use it.
- **Not allowed:** using it to make money, for example selling it or putting it in a paid product or service, without Nash's written permission.
- **Always:** keep the copyright notice and the license text (or its link) in every copy, so Nash stays credited as the author.

For commercial use, contact Nash through [GitHub](https://github.com/DineshVco).

Versions of the code published before this change were released under the MIT License, and copies taken under those terms keep them.

The font, Atkinson Hyperlegible Next, has its own license: the SIL Open Font License ([`web/fonts/OFL-LICENSE.txt`](web/fonts/OFL-LICENSE.txt)).
