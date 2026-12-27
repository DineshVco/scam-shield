# Weekly update playbook

This is the checklist the weekly scheduled update (Sundays) follows. A person can follow it too.

The goal: keep `web/data/knowledge.json` up to date with **new scam tricks reported in Malaysia**, without breaking anything and without adding false alarms.

## 1. Look for new reports (last 7 days)

Search for new scam warnings from these places, in this order:

1. **Official:** PDRM / Bukit Aman CCID (JSJK) statements, Bank Negara Malaysia, MCMC, NSRC, MOF, LHDN (hasil.gov.my scam alert page), KKM, JPJ, Pos Malaysia, banks and eWallets (Maybank, CIMB, Touch 'n Go…).
2. **Fact-checks:** The Star QuickCheck, MyCheck Malaysia, JomCheck, Sebenarnya.my.
3. **News:** Bernama, The Star, Malay Mail, NST, The Sun, The Vibes, SAYS, Lowyat.NET, SoyaCincau.

Good search phrases: `scam Malaysia`, `penipuan terbaru`, `PDRM amaran penipuan`, `CCID modus operandi`, `fake SMS Malaysia`, `pautan palsu`, `APK scam Malaysia`, plus any new government aid or event (scammers copy the news).

`watchSources` in knowledge.json lists the main pages.

## 2. Decide if it is new

Paste the reported message (or a faithful rebuild of it) into the engine:

```bash
node scripts/check.mjs "the message text"
```

- **Already HIGH, with sensible reasons:** nothing to add. Optionally add it as a sample if it is a good example.
- **LOW or MEDIUM, but it is clearly a scam:** this is a gap, so fix it (step 3).

## 3. Fix the gap (smallest change first)

In order of preference:

1. **Widen an existing pattern** (add words to e.g. `aidWord` for a new aid programme, or a new brand to `brandSender`).
2. **Add an official domain** to `domains.official` (only real, verified official domains) or a new lure word to `domains.brandTokens`.
3. **Add a new rule** with:
   - `id` (snake_case, unique), `weight` (10–45; critical only for "always dangerous" signs)
   - `when`: `all` / `any` / `none` pattern names, and/or `link` (`fake_brand`, `shortener`, `odd`, `unofficial`)
   - `text.en` and `text.ms`: `[title, explanation]` in **simple words**
   - `sources`: the https links you used
   - `added`: today's date (YYYY-MM-DD)
4. **Add a sample** to `samples` (with `expect`, `label.en/ms`, `basedOn` links). Write it in the scammers' style, but use **made-up** names, numbers and links. Never include a real person's phone number or bank account.

Always add at least one **safe message** to `safeExamples` that is close to the new pattern but harmless (e.g. a friend talking about the topic), so the rule doesn't cause false alarms.

## 4. Record it

- Set `updated` to today.
- Add an entry at the top of `updates` with `date`, `en`, `ms` and `sources`.

If nothing new was found, change nothing and don't open a pull request.

## 5. Test

```bash
npm test
```

All tests must pass. The knowledge tests check that patterns compile, rules point to real patterns, both languages exist and sources are https.

## 6. Ship

Create a branch `update/YYYY-MM-DD`, commit `Knowledge update YYYY-MM-DD: <short summary>`, push, and open a pull request listing:
- what was added and why
- the source links
- before/after result for each new example

## Rules for the updater

- Only use what the sources actually say. Don't invent scam types.
- Prefer official sources. Use news only when it reports a real case or an official warning.
- Never add text that tells people to contact a phone number or website other than official ones (997, semakmule.rmp.gov.my, .gov.my sites, a company's own app).
- Don't weaken or remove existing rules unless a test proves a false alarm.

## Accuracy tracking

- `bench/dev.json` is the practice set. Add every real scam you find (and harmless look-alikes) here. Tests require 100% on it, so nothing can get worse.
- `bench/holdout.json` is the sealed set. **Never tune rules while looking at its misses.** Run `node scripts/benchmark.mjs` (without `--show`) and report the number in the pull request. Once a month, move it into dev.json and write a new sealed set from fresh real messages.

## Other countries

The steps above are for Malaysia and change only `web/data/knowledge.json`. The other countries use different files:

- `web/data/world.json`: tricks that are the same everywhere (English). The mark `{+}` in a pattern is where a country adds its own words.
- `web/data/countries/<code>.json`: that country's words, official websites, hotline, examples and local advice (`ruleText`).
- `bench/world.json`: practice messages per country. Tests require 100%.
- `bench/world-holdout.json`: sealed messages. Never tune while looking at its misses.

Check a message with `node scripts/check.mjs --country sg "text"`.

To add a country:

1. Write `web/data/countries/<code>.json`. Copy a small one, like `sg.json`. Add an official website only after you have seen it on the organisation's own page. A wrong one tells people a fake site is safe.
2. Take the hotline from the official page and keep that link in `help.source`.
3. Add one line to `COUNTRIES` in `web/country.js` (code, name, time zones).
4. Add at least 5 scam and 5 normal messages to `bench/world.json`, then run `npm test`.
