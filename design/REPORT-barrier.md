# Brick doorway arrival — report (2026-11-29)

Status: built, tested, committed locally on `main` (version 2.2.0). **Not pushed.** Not yet seen on a real iPhone.

## Voice
Parked, not deleted: branch `voice-parked` (3 commits: takes + CC0 sound bed + mixer, Tap-to-board with voice and
mute, tests). No audio is in this build.

## What changed
- Arrival is a brick wall that waits for a tap ("Tap the wall"; the hint brightens after 6 s; it never opens by
  itself). Bricks nearest the tap shudder, sink, turn on their own edge and tuck behind the wall; the wave spreads
  until a stepped archway shows the home screen with warm light spilling through; the camera then walks through.
  About 3.5 s (the pace Q approved). A second tap skips. Once per session and once per day. Reduced motion: soft fade.
- The wall is a real 3D scene (`assets/barrier3d.js`, three.js r160): 154 solid bricks on a phone, each cut from a
  photographed brick texture (Poly Haven "Factory Brick", CC0) with relief and roughness maps, recessed mortar,
  per-brick tint/size/proudness, a cool light from above, a warm light behind, shadows, up to 40 dust motes.
  Seeded, so it plays the same every time.
- Flat wall (bricks drawn in code) kept only as the automatic fallback when 3D can't start.
- `openBarrier(x, y)` in `assets/app.js` is the single tap handler (where a sound would attach later).
- Gallery grid now uses 240 px tiles (kept the Gallery above Lighthouse 80).

## Numbers
- Added download for the 3D wall: **253 KB over the network** (three.js 166 KB gzipped, scene code 6 KB, three
  textures 86 KB). Uncompressed on disk it is 754 KB, which is over the 600 KB figure if counted that way.
- Loaded only on the arrival screen, and only after the home screen's main picture has drawn. Stored for offline.
- Lighthouse mobile performance: Today 88, Day II 86, Staci 82, Gallery 81, Trackers 90, Settings 90;
  accessibility 100. First open with the 3D wall showing: 89–98 over three runs.
- Playwright: 15/15 + three upgrade tests. Doorway checks: waits for the tap, opens on tap, second tap skips,
  not shown again in the session, reduced motion moves no brick, flat fallback with WebGL disabled, 3D files
  stored offline, 0 console errors. Each was shown to fail against a deliberately broken build.

## Deviations
- Four capture rounds, not three: round 3 over-darkened the wall and had to be corrected.
- Chipped corners are not modelled; worn edges come from the relief map only.
- Shadows come from the cool light only; the warm light does not cast shadows (cost on a phone).
- Frames were captured in desktop Chrome's engine; smoothness on a real iPhone is not yet measured.
- The quick (2.2 s) take was removed after the 3D version was approved at the slower pace; it was never
  explicitly compared in 3D.

## Out of scope, noticed, not changed
- Repo `CLAUDE.md` still describes the 2027 dates and old layout.
- Realistic-photo pass for the AI pictures is still queued (`design/image-prompts.md`, Pass 3).
- `design/barrier/compare.html` needs the project served locally to play.

Final frames: `design/final/barrier/`. Rounds: `design/iterations/barrier-3d/` (3D), `design/iterations/barrier/` (flat).
