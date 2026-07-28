# Nine & Three-Quarters

A Hogwarts-themed companion Progressive Web App for Quincy & Staci's Wizarding World weekend at Universal Orlando — **May 14–18, 2027**.

Splash → Entrance Hall hub → Quincy's Wing (Slytherin) & Staci's Wing (Hufflepuff) → 5-day Agenda → shared Trip Trackers. Installs to the iPhone home screen and works fully offline.

## Tech
- Vanilla HTML/CSS/JS — no build step, no framework, no backend.
- Self-hosted fonts (woff2) and locally bundled photos/icons — nothing loads from the network at runtime.
- `localStorage` for tracker persistence (per-device only).
- Web App Manifest + service worker (cache-first) for offline + Add to Home Screen.

## Run locally
Serve the folder over any static server, e.g.:
```
python3 -m http.server 8099
```
then open `http://localhost:8099/`.

## Deploy
Hosted on GitHub Pages from this public repo (`main` branch, root).
