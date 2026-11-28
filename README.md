# Fruit Ninja — PS1 Edition

**A warm, welcoming fruit-slicing arcade game with hand-drawn 8-bit pixel art, real textured 3D low-poly fruit, chiptune music, and a street-fighter style intro.**

![Menu](screenshots/menu.png)

## Play it

**https://jimmytherat33.github.io/fruit-ninja-ps1/**

Drag your mouse (or finger) to slice fruit. Avoid bombs in Classic mode — you have 3 lives. Zen mode has no timer and no bombs, just relax and slice.

## Screenshots

<table>
  <tr>
    <td><img src="screenshots/intro.png" width="480"></td>
    <td><img src="screenshots/gameplay.png" width="480"></td>
  </tr>
  <tr>
    <td align="center"><b>Street-fighter style intro</b></td>
    <td align="center"><b>Gameplay — textured 3D fruit on a hand-drawn sky</b></td>
  </tr>
</table>

## Features

- **Hand-drawn everything** — sky, HUD, menu, intro, NPCs and the 5×7 bitmap font are all drawn in code on a 320×180 canvas.
- **Dynamic 8-bit parallax** — banded sunset sky, a sun that rises and sets, twinkling stars, scrolling blocky clouds, flapping birds, two mountain layers, and cute little NPCs strolling along the ground.
- **Real 3D fruit** — textured low-poly GLB models with 32×32 nearest-neighbor textures so they match the chunky pixel look.
- **PSX rendering** — internal 480×270 buffer, nearest-neighbor upscale, no texture interpolation, vertex wobble.
- **Juicy effects** — lightning arcs, juice particles, expanding shockwaves, floating scores, bomb fire trails, a pulsing red glow, hit-stop, triple shockwaves and heavy screen shake on explosions.
- **Audio** — 8-bit chiptune background music synthesized in WebAudio, sound effects, an OPTIONS screen for Sound FX / Music / volumes, and settings saved to localStorage.
- **Tetris-style difficulty ramp** — faster throws, double spawns and more bombs as the round goes on.
- **Progressive combo scoring** with a hand-drawn `N COMBO!` banner.

## Run locally

```bat
cd fruit-ninja-ps1
python -m http.server 8790 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8790/`.

## Credits

- 3D fruit models from [Poly Pizza](https://poly.pizza) — CC-BY.
- Sound effects from [Freesound.org](https://freesound.org) — CC licensed.
- Three.js (MIT). Art and UI code hand-drawn for this project.

---

<div align="center">

[![Play Now](https://img.shields.io/badge/PLAY-NOW-orange?style=for-the-badge&logo=github)](https://jimmytherat33.github.io/fruit-ninja-ps1/)
[![GitHub repo](https://img.shields.io/badge/GitHub-fruit--ninja--ps1-blue?style=for-the-badge&logo=github)](https://github.com/jimmytherat33/fruit-ninja-ps1)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![GitHub pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen?style=for-the-badge&logo=githubactions)](https://jimmytherat33.github.io/fruit-ninja-ps1/)
[![Built with Three.js](https://img.shields.io/badge/Built%20with-Three.js-white?style=for-the-badge&logo=three.js)](https://threejs.org)

**game · pixel-art · ps1 · retro · javascript · threejs · fruit-ninja · chiptune · arcade · low-poly · hand-drawn · github-pages**

</div>
