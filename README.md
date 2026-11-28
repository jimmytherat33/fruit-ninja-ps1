# Fruit Ninja — PS1 Edition

A warm, welcoming fruit-slicing game with PlayStation 1 / pixel-art style graphics.

## Run

```
cd C:\Users\Home\Desktop\test\fruitNinja
python -m http.server 8790 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8790/` in your browser.

## Controls

- **Drag** the mouse (or your finger) across the screen to slice fruit.
- Avoid **bombs** in Classic mode — you have 3 lives.
- **Classic**: 60 seconds, score as much as you can.
- **Zen**: no timer, no bombs, just relax and slice.

## Tech

- Three.js (vendored) with real textured low-poly GLB models in `models/` (Poly Pizza / Poly by Google, CC-BY), loaded with `GLTFLoader.js`.
- Models found and downloaded through RemoteFox/Firefox; pixel-art look via nearest-neighbor texture filtering and flat shading.
- Sound effects (slash, splat, explosion, zap, score, swoosh) are CC-licensed previews from Freesound.org, downloaded via RemoteFox into `audio/` — no spoken watermarks. No voice lines. The combo ding is intentionally quiet (~20% volume).
- 8-bit chiptune background music synthesized in WebAudio (square/triangle waves, 32-step loop) — no music files.
- OPTIONS screen on the menu (and "O" button during play): toggles for Sound FX and Music, plus FX/MUS volume levels. Settings persist in localStorage.
- Slice effects: juice particle bursts, lightning arcs, expanding rings, floating score text; bomb effect: big explosion, shockwave, multiple lightning bolts and screen shake.
- Street-fighter style "ROUND 1 / YOU vs FRUIT / FIGHT!" intro with announcer banners (Bungee + Black Han Sans fonts).
- Procedurally drawn 8-bit parallax sky (Mario-style): banded sunset, dynamic rising/setting sun with pulsing halo, scrolling pixel clouds, twinkling night stars, flapping birds, purple mountains, hills, grass and little NPCs strolling along the ground. No image strips — all drawn in code at 320x180 and pixel-scaled.
- The entire UI (menu, HUD, street-fighter intro, combo, result screen) is hand-drawn on a 320x180 canvas with a custom 5x7 bitmap font — no CSS fonts, no DOM panels. See `drawing_style.txt` for the style prompt.
- 3D model textures are downscaled to 32x32 with nearest-neighbor sampling so the models match the chunky pixel look.
- PSX rendering: internal 480x270 buffer upscaled with nearest-neighbor, no texture interpolation, vertex jitter/wobble.
- Progressive difficulty: faster throws, multiple fruits, more bombs as the round goes on. Voice lines are cooldown-throttled so they don't repeat too often.
- WebAudio sound effects, procedurally drawn wood backdrop, juice splatter particles and blade trails.

Best score is saved in `localStorage`.
