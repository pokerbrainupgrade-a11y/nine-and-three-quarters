# Magic upgrade — report (2026-11-29)

Status: built and committed locally, verified by tests on this Mac. **Not pushed / not deployed** (waiting for Q's
"ship"). Not yet checked on a real iPhone.

## What changed
- **Look:** rebuilt every screen in the chosen Spellbook direction (vellum, iron-gall ink, wax seals, margin notes;
  Almendra + Crimson Pro + Homemade Apple, self-hosted). Original heraldic crests for Quincy (Slytherin), Staci
  (Hufflepuff) and the baby (unsorted, four-house field). New 9¾ wax-seal icon.
- **Trip model:** no fixed dates. Five chapters (Day I–V); the start date is set on the phone in Settings.
- **Function:** Today view (countdown before; live "now / next" in Orlando time during; done after), per-stop
  check-offs, one countdown shared by Today and Trackers, Universal app link, Settings with date entry, a
  "preview a trip day" mode for trying it out, optional sound (off by default).
- **Baby:** third wing (Child Swap, nursing facilities, strollers, heat/naps, what a baby can do, packing),
  baby notes woven into each day, and a "First-Year's Firsts" tracker.
- **Magic layer:** through-the-barrier brick wall on first open (once per session, tap to skip), ink-written
  headings as you scroll, wax-seal letters you break open, quill-stroke check marks, gilt dust on the cover
  (18 particles max, paused when hidden). All of it off under Reduce Motion.
- **Content:** park facts verified against universalorlando.com (sources in `facts-verified.md`); eight original
  illustration plates from Gemini (`image-prompts.md`, `CREDITS.md`). The five uncredited photos are gone.
- **Under the hood:** content in `assets/data.js`, engine in `assets/app.js`, styles in `assets/app.css`.
  Storage key `n34` (v1 tracker ticks migrate automatically; the old key is left in place). Versioned offline cache.

## Done criteria
1. Every screen rebuilt; final screenshots in `design/final/` (16 screens × iPhone + desktop). ✔
2. Playwright (`cd tests && npm test`): 13/13 — console clean at both sizes, data survives reload, v1 data
   migrates, Today correct at 20:00 / 23:59 / 00:01 Phoenix, countdown consistent, reduced motion = no animation,
   arrival once per session and skippable, tap targets ≥ 44 px, offline after first visit, v1 → v2 upgrade on a
   phone that already has the old app. Every check was shown to fail against a deliberately broken build. ✔
3. Lighthouse mobile (`npm run lighthouse`): performance 86–94, accessibility 100 on Today, Day II, Staci's
   wing, Trackers, Settings. ✔
4. `design/compare.html` — v1 vs rebuild for every screen, iPhone/desktop toggle. ✔
5. This report. ✔ — iPhone check is Q's step (below and in chat).

## Still unverified ("Check before trip" in the app)
Early Park Admission for your dates · bags held after check-out · hot Butterbeer in your month · infants on the
Hogwarts Express (lap) · Ollivanders with a baby · the small-wonders shops list · unmarked spell spots (fan lore).
Nothing is booked: hotel, dinners and spa are tagged "Suggested" / "To book".

## Edits to personal writing (please read)
- Staci's letter: "on Friday night" → "on the first night"; "This is a Tuesday. In May." → "This is an ordinary
  evening." (dates removed). Everything else in the letter is as you wrote it.
- Sorting Hat letter: "drag the woman you adore across the country" → "bring the people you adore along".
- Day-specific lines ("this May", "MMXXVII") removed throughout.

## Out-of-scope items noticed (not changed)
- `CLAUDE.md` in the repo is untracked and still describes the 2027-05-14 dates and the old structure.
- The 36 MB of Gemini originals in `assets/img/src/` will be publicly downloadable once pushed (Pages serves
  the whole repo). Fine per Q; noting it.
- The live site still serves v1 until "ship".
