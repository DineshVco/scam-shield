# Interview notes: Sus or Safe (called Scam Shield until December 2026)

Read this before an interview. It covers what you need to explain the project in 2 minutes and answer follow-up questions.

## 30-second pitch

> "Scams are a huge problem in Malaysia, and older people are hit the hardest. I built Sus or Safe, a website where you paste a suspicious WhatsApp or SMS message and it tells you, in BM or English, if it looks like a scam and *why*. It runs fully in the browser, so the message never leaves the phone. I tested it with my own family and improved it based on what they said."

(Only say the last sentence once you've actually done it. See "Your homework" below.)

## Version 2 in one paragraph

> "I split the scam knowledge from the code. All patterns, rules, official domains and real examples live in one JSON file, and every rule links to the police, MOF, LHDN or news report it comes from. A scheduled job researches new scams daily, adds patterns, and opens a pull request. Tests check that the data file is valid and that no update causes false alarms on normal messages. I also added a link checker (look-alike domains using edit distance, punycode, fake .gov sites) and a file checker that reads magic bytes to catch APKs disguised as PDFs, Office macros and PDF scripts, all in the browser."

Good follow-ups to be ready for:
- **Why a JSON data file?** Updates become data changes, not code changes. They're easy to review, easy to test, and safe to automate.
- **How do you detect "whtasapp"?** Damerau-Levenshtein distance ≤ 2 against a list of brand names, after skipping official domains.
- **How do you know a file is really an APK?** It's a ZIP whose central directory contains `AndroidManifest.xml` and `classes.dex`, whatever its name says.
- **Why not upload files to VirusTotal automatically?** Privacy. Files uploaded there can be seen by security companies. We explain that and let the user choose.

## Key design decisions (and why)

| Decision | Why | Trade-off |
|---|---|---|
| **Rule-based, not an LLM** | Free to run, works offline, same answer every time, and it can explain *exactly* which words triggered it. Explainability builds trust with non-technical users. | Can miss new scam wording. Fix: add rules from user feedback. A future version could add an optional AI check. |
| **Runs in the browser, no backend** | Privacy: people paste private messages. No server means nothing to leak, and free hosting on GitHub Pages. | Can't collect data to improve rules automatically (on purpose). |
| **Weights + combos + critical floor** | Single words like "polis" are normal ("I made a police report"). Danger comes from **combinations** (police + arrest warrant + transfer). Some signs are always bad (asking for OTP), so they force a high score. | Weights are hand-tuned, not learned. |
| **Negation check for OTP** | Real bank SMS say "Do NOT share this TAC". Without this, every real bank SMS would be flagged. | Simple pattern; could miss tricky phrasing. |
| **Deobfuscation** | Scammers write "0TP" or "p@ssword" to dodge filters. | Must be careful not to change normal numbers like "RM300". |
| **Official domain allowlist** | `maybank2u-secure-verify.com` contains "maybank" but isn't Maybank. Check: contains a brand name AND is not on the official list. | The list needs updating if banks change domains. |
| **Same samples used by UI and tests** | The "Try an example" buttons can never break silently: if a sample stops being detected, the tests fail. | n/a |
| **Text in a separate i18n file** | Adding Tamil/Chinese later = one file. A test checks that every rule has text in both languages. | n/a |

## Questions you might get

**"How do you know it works?"**
72 automated tests: scam examples that must be caught, and real messages (bank TAC SMS, Shopee shipping, "laporan polis") that must NOT be flagged. CI runs them on every push, and the site only deploys if the tests pass.

**"What about false positives?"**
I care more about them than most people expect, because if the tool cries wolf, people stop trusting it. That's why single words carry low weight and the score depends on combinations. Example: "Bank in RM50 to my Maybank for futsal" scores "Be careful", which is the right answer: check with your friend first.

**"Why not just use ChatGPT?"**
1) Cost per check. 2) Privacy: sending relatives' private messages to an API. 3) LLM answers change between runs, while this gives the same answer every time and explains itself. An LLM could be a good *second opinion* layer later.

**"How would you scale it?"**
Collect anonymous feedback ("was this a scam?") with consent, review missed cases, add rules. Longer term, train a small classifier on the labelled data, keeping rules for explainability.

**"What was hardest?"**
(Fill this in with your own experience after testing it with real people.)

## Code map (where to point in the code)

- `web/engine.js` → `analyze()` is the main function. The rules are in the `RULES` array, and each one has a `test()` function.
- `web/engine.js` → `COMBOS` holds the dangerous combinations.
- `tests/engine.test.js` → the `SAFE` list holds real messages that must not be flagged.

## Your homework this week (this is what makes it YOURS)

1. Read `engine.js` top to bottom (about 20 min).
2. Send the live link to 3–5 people (family, older relatives).
3. Ask them to try a real scam message they received. Note what it missed or got wrong.
4. Write down 1–2 quotes. Put them in the README under a "What users said" section.
5. Bring the misses back. They become next week's improvements.
