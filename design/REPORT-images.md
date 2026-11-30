# Gallery + activity photos — report (2026-11-29)

Status: built, tested, committed locally. **Not pushed.** Realistic-photo regeneration of the AI art is queued
(Pass 3 in `image-prompts.md`), not started.

## Why the images vanished
Commit `7c198ef` deleted the five v1 photos (not Q's, uncredited), and the rebuild's data file kept only one
picture slot per day and per wing, so ~60 cards had none. All five originals are still in history (`a8cc42d`);
only `paris.jpg` was traced to a free license (Unsplash, Léonard Cotte), so none were restored.

## What was added
- Image slots on every stop, activity/ride/meal/show card, land and chapter, plus the Today card. Linked by slot
  id in `assets/data.js`; files, captions and credits in `assets/img/credits.json`. Themed fallback tile if a
  picture is missing or fails to load.
- Gallery tab: chips (All · By day · By land · Photos · Art), full-screen viewer, swipe, caption + credit line,
  Art badge on AI images. Thumbnails and in-page copies are stored for offline use on first visit.

## Counts
- Slots: 51. Showing a picture: 51. Fallback tiles: 0. Broken images: 0.
- Stock photos: 48 (Wikimedia Commons 45, Unsplash 3; every Commons license re-checked via the Commons API).
- AI art: 42 (Gemini 28, ChatGPT 14). No art yet: 9 slots (listed in `image-prompts.md`).
- Q's picks: art on chapter, land and wing pictures; real photos on activity cards.
- Web image weight: 13.29 MB (cap 15 MB). Three sizes each: ≤1000 px viewer copy (≤100 KB target), 640 px
  in-page copy, 400 px thumbnail. In-page copies are 640 px, not 1600 px, because full-size pictures inside
  pages dropped Lighthouse to 77.
- Originals in `assets/img/src/`: ~130 MB, public once pushed.

## Checks (run on the final build)
- Playwright: 14/14 + upgrade test. New: Gallery (filters, viewer, swipe, credits) and picture integrity (no
  broken image, every slot known and credited, every file present); both shown to fail on purpose first.
  Gallery thumbnails load offline after the first visit (offline check covers `#/gallery`).
- Lighthouse mobile: performance 83–93 (Today 88, Day II 88, Staci 83, Gallery 88, Trackers 90, Settings 93),
  accessibility 100 on all.

## Deviations from the brief
- Gemini hit its usage limit after 28 slots; Chrome also blocked Gemini downloads, so 20 Gemini pieces are
  ~1040 px screen captures (full-size versions remain in the Gemini chat "Castle on a Crag").
- No stock photo was uploaded to an AI tool as a reference; prompts were written from scene descriptions.
- The 14 ChatGPT pieces are more painterly than the Gemini engravings (Gallery only; cards show photos).
- Loose stock matches: madam-malkins (Dervish and Banges window), spell-spot (generic wand hand), shopfronts
  (Wiseacre's interior), owl-post (parcel window), celestial-park (daytime), stroller and quiet-hour (generic).

## Still Q's to decide
- Realistic-photo pass for all AI pictures (requested; queued).
- Whether `assets/img/src/` originals should stay out of the public site.

## Out of scope, noticed, not changed
- Repo `CLAUDE.md` still describes the 2027 dates and old layout.
- `design/compare.html` and `design/REPORT.md` describe the pre-image build.
