# NEXUS • Ultimate Fighting Arena
[![Build](https://github.com/Kazesikk/nexus-fighting-arena/actions/workflows/pages.yml/badge.svg)](https://github.com/Kazesikk/nexus-fighting-arena/actions/workflows/pages.yml)

An original 2.5D fighting game for desktop browsers. Eight armored fighters duel in six arenas. The first release is playable in single player, shared keyboard versus, training and CPU spectator mode. See [development status](DEVELOPMENT_STATUS.md) for scope and known limitations.

![A duel in Neon District](benchmarks/play.jpg)

## Start playing
Use Quick Play for a match against the CPU. Fight Modes lets you select a mode, difficulty, fighters and arena. Choose a fighter portrait, then Lock In for each side. Enter skips the entrance. Escape pauses. Settings includes key remapping and graphics options. Audio starts after the first input.

| Action | Player 1 | Player 2 | Standard controller |
|---|---|---|---|
| Move, jump, crouch | WASD | Arrows | D-pad or left stick |
| Light, medium, heavy | J K L | Num 1 2 3 | A X B |
| Guard | I | Num 5 | LB |
| Special, super, ultimate | U O P | Num 4 6 9 | Y RB RT |
| Dash | Left Shift | Num 0 | LT |
| Pause | Esc | Esc | Start |

A hit lets you chain light into medium into heavy. Tap guard just before impact to parry, hold guard and special to spend energy on a stronger shield, or use guard and heavy during hit stun to break a combo. Specials change with forward, back, down, light or airborne input. Super costs 40 and ultimate costs 100. Open the move list from pause for command variations. Training offers an opponent selector under pause and R resets positions.

Browsers merge keyboard hardware into one set of codes. Rollover depends on the keyboard. Use Num Lock for player two or rebind. Gamepads use standard mapping in connection order. Press a button to let the browser recognize a pad. No online multiplayer.

## Run locally
Use Node 24 or 26 and npm. Run `npm ci`, then `npm run dev` and open the loopback link. For a production checkout run `npm run build` then `npm run preview`. Blender is only needed for editing. A WebGPU or WebGL 2 browser is required.

## Verify and deploy
Run `npm test`, `npm run check`, `npm run build`, `node scripts/check.mjs --dist` and `npm run e2e`. Local browser tests use Chrome. CI installs Chromium through Playwright. [Pages workflow](.github/workflows/pages.yml) publishes only after verification on main. To roll back, revert the release commit through a reviewed change and let the same checks run. Build IDs change asset URLs, and new versions are applied from Extras or on reload. Use Extras to back up progress before changing browser or origin.

[Blender workflow](docs/BLENDER.md) · [Asset credits](ASSET_LICENSES.md) · [Changes](CHANGELOG.md) · [QA notes](docs/QA.md)
