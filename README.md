# NEXUS • Ultimate Fighting Arena
[![Build](https://github.com/Kazesikk/nexus-fighting-arena/actions/workflows/pages.yml/badge.svg)](https://github.com/Kazesikk/nexus-fighting-arena/actions/workflows/pages.yml)

An original 2.5D fighting game for desktop browsers. Forty-eight armored fighters duel in 40 arenas. [Play NEXUS on GitHub Pages](https://kazesikk.github.io/nexus-fighting-arena/). The game supports fourteen local formats. See [development status](DEVELOPMENT_STATUS.md) for scope and known limitations.

![A duel in Neon District](benchmarks/play.jpg)

## Start playing
Use Quick Play for a match against the CPU. Fight Modes lets you select a mode, difficulty, fighters and arena. Choose a fighter portrait, then Lock In for each side. Enter skips the entrance. Escape pauses. Settings includes key remapping and graphics options. Audio starts after the first input. In Fighters, cycle through five outfits and ten colors, or use Motion Library to inspect all 100 clips. Career tracks XP and unlocks profile titles, banner colors and victory poses. Use the arrows by the portraits and stage previews to page through the full collection.

| Action | Player 1 | Player 2 | Standard controller |
|---|---|---|---|
| Move, jump, crouch | WASD | Arrows | D-pad or left stick |
| Light, medium, heavy | J K L | Num 1 2 3 | A X B |
| Guard | I | Num 5 | LB |
| Special, super, ultimate | U O P | Num 4 6 9 | Y RB RT |
| Dash | Left Shift | Num 0 | LT |
| Tag | H | Num 7 | Select |
| Pause | Esc | Esc | Start |

A hit lets you chain light into medium into heavy. Tap guard just before impact to parry, hold guard and special to spend energy on a stronger shield, or use guard and heavy during hit stun to break a combo. Specials change with forward, back, down, light or airborne input. Super costs 40 and ultimate costs 100. Open the move list from pause for command variations. Training offers an opponent selector under pause and R resets positions.

Browsers merge keyboard hardware into one set of codes. Rollover depends on the keyboard. Use Num Lock for player two or rebind. Gamepads use standard mapping in connection order. Press a button to let the browser recognize a pad. No online multiplayer.

## Fight modes
Single Player, Two Player, Training and AI vs AI are the core modes. Arcade climbs five opponents. Story lets you follow Nyx or Atlas and reach one of two endings. Survival carries remaining health between opponents. Boss Rush sends three elite opponents. Tournament seeds four or eight local fighters in a knockout bracket. Assign participants to the displayed fighters and pass the controls between bouts. Rotate seeds changes the pending order. Challenges track a chain, parry, traversal or finishing objective. Time Attack requires a knockout in 30 seconds. Randomizer can change damage and energy gain. Tag Team allows a reserve on each side. Custom Match exposes time, round wins, recovery and damage.

## Run locally
Use Node 24 or 26 and npm. Run `npm ci`, then `npm run dev` and open the loopback link. For a production checkout run `npm run build` then `npm run preview`. Blender is only needed for editing. A WebGPU or WebGL 2 browser is required.

## Graphics
Choose a preset in Settings. Competitive reduces effects and geometry. Potato lowers the render resolution further. Match geometry adjusts to resolution and camera distance. Portraits and the motion viewer use the full mesh. Enable the performance overlay to see frame time and the current detail level from 0 (full) to 2 (lowest).

## Verify and deploy
Run `node scripts/playcheck.mjs` for a full Three.js sampling pass. Run `npm test`, `node scripts/balance.mjs`, `npm run check`, `npm run build`, `node scripts/check.mjs --dist` and `npm run e2e`. Local browser tests use Chrome. CI installs Chromium through Playwright. [Pages workflow](.github/workflows/pages.yml) publishes only after verification on main. To roll back, revert the release commit through a reviewed change and let the same checks run. Build IDs change asset URLs, and new versions are applied from Extras or on reload. Use Extras to back up progress before changing browser or origin.

[Blender workflow](docs/BLENDER.md) · [Asset credits](ASSET_LICENSES.md) · [Changes](CHANGELOG.md) · [QA notes](docs/QA.md)
