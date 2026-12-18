# 🛡️ Scam Shield

**A free, private scam message checker for Malaysians, in BM and English.**

Paste a suspicious WhatsApp, SMS or email message. Scam Shield shows the warning signs in plain language and tells you what to do next.

👉 **Try it:** https://dineshvco.github.io/scam-shield/

---

## The problem

Scams are an everyday problem in Malaysia: fake police calls ("Macau scams"), fake parcel fees, "like and follow" job offers, and "Mum, this is my new number" messages. The people most at risk, like our parents and grandparents, often:

- don't know the common tricks,
- feel pressured to act fast, and
- don't want to "bother" their kids to check every message.

## The solution

A one-page website you can send to your family on WhatsApp. They paste the message and get an answer in seconds:

- 🔴 **Very likely a scam** / 🟡 **Be careful** / 🟢 **No common scam signs found**
- **Your message, marked up**: the scam phrases are highlighted and numbered
- **Why**: each warning sign explained in simple words
- **What to do**: including Semak Mule and the NSRC 997 hotline
- **Copy result**: share the explanation back into the family group chat

## What it checks

| Warning sign | Example |
|---|---|
| Asks for OTP / TAC / password | "Please reply with the 6-digit code" |
| Sends an `.apk` file | "jemputan_kahwin.apk" |
| "Safe account" transfer | "pindahkan wang ke akaun selamat" |
| Fake bank / courier / government link | `maybank2u-secure-verify.com` |
| Fake police, LHDN, Bank Negara, court | "Inspektor dari Bukit Aman" |
| Threats | "waran tangkap", "akaun akan dibekukan" |
| Pressure to act fast | "dalam 24 jam", "immediately" |
| Money transfer to a bank account | "transfer to CIMB 70123…" |
| Parcel held / unpaid fee | "Bungkusan anda tertahan" |
| Fake prizes | "Tahniah! Anda menang iPhone" |
| Guaranteed investment returns | "pulangan dijamin 30%" |
| Easy online jobs | "like & follow, RM300 per day" |
| "Family member" with a new number | "Mum this is my new number" |
| Requests for IC / card details | "hantar IC depan belakang" |
| Secrecy | "jangan beritahu sesiapa" |
| Short or odd links, app installs, moving to Telegram | `bit.ly/…`, `.xyz` |

It also spots **dangerous combinations**, for example *fake official + threat* (the classic Macau scam).

It is careful **not** to flag real messages. A real bank SMS saying *"Do NOT share this TAC"* is a warning, not a request, so it is rated safe.

## Privacy

- Everything runs **inside your browser**. Your message is never sent to a server.
- No accounts, no analytics, no trackers. A strict Content-Security-Policy blocks all network requests from the page.
- The only thing saved is your language choice (BM/EN) on your own device.

## How it works

```
message → clean text (lowercase, remove hidden characters, fix "0TP" tricks)
        → find links and check their domains against official ones
        → run ~19 rules (BM + English word patterns)
        → add bonus points for dangerous combinations
        → "critical" signs (OTP request, .apk, safe account) force a HIGH result
        → score 0–100 → Low / Medium / High
```

It is **rule-based, not AI**. That means it's free to run, works offline, gives the same answer every time, and can explain exactly *why* it flagged something.

## Run it yourself

No install needed. Only Node.js 20+ for the tests.

```bash
git clone https://github.com/DineshVco/scam-shield
cd scam-shield
npm test          # runs the test suite
npm start         # serves the site at http://localhost:3000
```

## Project structure

```
web/
  index.html    page
  style.css     mobile-first styles (large text for older users)
  app.js        UI logic
  marks.js      finds the scam phrases in your message so the page can highlight them
  fonts/        Atkinson Hyperlegible Next (made for low-vision readers), self-hosted
  engine.js     the scam-detection rules (no UI code, easy to test)
  i18n.js       all text in English + Bahasa Melayu
  samples.js    example messages (used by the page AND the tests)
tests/
  engine.test.js  scams that must be caught + real messages that must NOT be flagged
.github/workflows/
  ci.yml        runs tests on every push and pull request
  pages.yml     tests, then deploys web/ to GitHub Pages
```

## Limits (please read)

- It can miss **new** scam tricks. A green result does not mean a message is 100% safe.
- It does not check phone numbers or bank accounts against police records. Use [Semak Mule](https://semakmule.rmp.gov.my) for that.
- Not legal or financial advice.

**Already sent money or shared your OTP?** Call your bank and the **National Scam Response Centre at 997** (24 hours) right away.

## Roadmap

- [ ] Tamil and Chinese language support
- [ ] Feedback button: "this was a scam / this was safe" to improve the rules
- [ ] Job & internship scam mode (week 2)
- [ ] Screenshot reading (OCR) for people who can't copy text

## Feedback

Got a scam message it missed? [Open an issue](https://github.com/DineshVco/scam-shield/issues) with the text (remove any personal details first).

---

Built by [Nash (Dinesh Kumar)](https://github.com/DineshVco) with Claude as part of a weekly "build something useful" challenge. MIT licensed.
