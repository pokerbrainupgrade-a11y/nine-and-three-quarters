# Phase 0 — Orient (2026-11-29)

Status: Phase 0 complete, no app files edited. Waiting on Q for Phase 1 (direction pick + function picks).
Baseline: `design/baseline/{iphone,desktop}/*.png` (94 shots), `design/baseline/baseline-report.json`.
Test harness for this run lived in the session scratchpad (Playwright 1.65 + cached chromium-1243,
Node static server started inside the test script). Phase 2 moves it into `tests/`.

## What exists
- Stack: vanilla HTML/CSS/JS, no build. `index.html` (shell + keyframes), `app.js` (1,155 lines: all
  data, all screens as inline-styled HTML strings, nav engine), `sw.js` (cache-first, 37 assets),
  `manifest.webmanifest`, self-hosted fonts (Bodoni Moda, Cinzel, Cormorant Garamond, EB Garamond, Caveat).
- Hosting: GitHub Pages, public repo `pokerbrainupgrade-a11y/nine-and-three-quarters`, `main` branch root,
  status built, live at https://pokerbrainupgrade-a11y.github.io/nine-and-three-quarters/. Last push 2026-07-28.
- Screens: Splash → Castle hub (countdown, two house doors) → Quincy's Wing (Slytherin, long-form
  editorial) → Staci's Wing (Hufflepuff, long-form editorial + love letter + scene modals) → Agenda
  (5 day tabs × Morning/Afternoon/Evening accordions) → Trackers (countdown, Butterbeer passport,
  3 worlds, 6 spells, 6 easter eggs).
- Itinerary data: `AG` array in `app.js` lines 158–198. Other content arrays: `SC`, `RIDES`, `EGGS`,
  `QRIDES`, `SPELLS`, `*_DEFS`.
- Device storage: one localStorage key `hogwarts-companion-trackers` =
  `{bb:[4], worlds:[3], spells:[6], eggs:[6]}` (0/1 flags). Must be migrated, not dropped.

## Trip facts the app holds
- Resort: Universal Orlando (Islands of Adventure, Universal Studios Florida, Epic Universe).
- Dates: Fri 2027-05-14 → Tue 2027-05-18 (weekdays check out).
- Travelers: Quincy and Staci.
- Hotel: Loews Portofino Bay, Club Level (Express Unlimited at check-in).
- Day plan: D1 arrive PHX→MCO + Portofino; D2 IOA/Hogsmeade (EPA rope-drop Hagrid's); D3 USF/Diagon;
  D4 Epic/Ministry (separate Epic Express); D5 spa, checkout, re-rides, fly home.

## Defects found
1. No "today" logic. Agenda always opens on Day 1, on every trip day and at every test time
   (Phoenix 20:00 / 23:59 / 00:01). At 23:59 Phoenix on May 15 Orlando is already May 16 (Day 3).
2. Countdown is computed to Phoenix midnight May 14 (03:00 in Orlando), not to departure.
   Castle and Trackers disagree: Castle uses round-up (166 days), Trackers round-down (165d 9h).
   During and after the trip both screens show "0 days until the magic"; there's no trip mode.
3. Service worker is cache-first with a fixed cache name: any future `app.js` update will not reach
   installed phones unless the cache version is bumped. Must be fixed before the next ship.
4. Agenda day and section choice don't survive a reload (always back to Day 1 Morning).
5. Text sizes down to 6.5px (tags, labels, countdown units); nav labels 8.5px. Fails readability.
6. Back pill ("← CASTLE") is 103×38 and the wing footer link is 242×42, both under 44px. The back
   pill floats over body text while scrolling the wings.
7. `user-scalable=no, maximum-scale=1` blocks pinch-zoom (Lighthouse accessibility fails this).
8. Itinerary contradiction: Day 5 header says "fly 8pm+", the evening item says "5:30 PM MCO → PHX".

Clean: 0 console errors, 0 failed requests, 0 broken images on every screen at both sizes; tracker
ticks survive reload; offline works after one visit (all 5 screens render, images load); reduced motion
leaves 0 running animations (73 run on splash otherwise).

## Dated or wrong content (Phase 3 verifies against Universal's official site)
- "Le Cirque Arcanus — the Fantastic Beasts dining hall": it's a live show, not a restaurant.
- "Mine-Cart Madness — trackless coaster": it runs on a track.
- Bice Ristorante, opera on the piazza Thu–Sun, castle nighttime show name, hot Butterbeer
  seasonality, Moaning Myrtle in Diagon restrooms, EPA times, Express rules: all unverified.
- Photos have no credits: `castle-a.jpg` (park photo, stranger's head in frame), `castle-b.jpg`,
  `harbor.jpg` (Cinque Terre, not Portofino), `london.jpg`, `paris.jpg` (city stock).

## Function shortlist (ranked)
1. Today view — opens on the current Orlando-time day, shows Now / Next with "in 25 min", pre-trip it's
   the countdown, post-trip a memories view.
2. Per-stop check-offs on the agenda that survive reload (new versioned key; old tracker key migrated).
3. Offline-first hardening — versioned cache, code updates reach phones, all images precached as WebP.
4. One correct countdown — to the departure flight, same number on every screen.
5. Quick link out to the official Universal Orlando app (link only) plus a "check before trip" card.

## Q's answers (2026-11-29)
1. Dates will move (Staci's pregnancy). Make the app non-dated: Day I–V; dates are set on the phone later.
2. Nothing is booked. Hotel, dining, spa, Express, tickets are suggestions, not reservations.
3. Travelers: Quincy, Staci and their baby. Plan for Rider Switch, naps, stroller, baby care.
4. The five photos are not Q's. Replace them all.
5. Crests unbanned: make it look as authentic as possible. Decision: original heraldic crests drawn
   for this app in house colours and beasts (site is public, so no copied studio artwork).
6. Public names + Staci's letter staying public is fine.
7. Design screenshots in the repo / on Pages are fine.

## Phase 1 status
Three directions built: `design/directions/{a-great-hall,b-night-express,c-spellbook}.html`
(open `design/directions/index.html`), screenshots `design/directions/*.png`, board
`design/directions/directions-side-by-side.png`. Waiting on Q: direction + function upgrades.
