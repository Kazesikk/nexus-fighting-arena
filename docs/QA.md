# Test guide
Run the automated commands listed in README. Local benchmark runs target a Vite server on port 5187 or APP_URL. Run `node scripts/benchmark.mjs` to collect frame intervals and the reported graphics backend in a Quick Play match. Chrome software rendering and display synchronization affect these results. The 240 FPS goal requires a hardware test.

Run `npm run preview -- --port 5187` after building. `node scripts/tour.mjs` enters each mode and pauses out. `node scripts/live.mjs` checks the production site after deployment. `node scripts/benchmark.mjs --hardware` requests a temporary desktop Chrome window. Check the renderer field before interpreting measurements. The 0.4.0 desktop benchmark still used SwiftShader. The animation report comes from scripts/playcheck.mjs. It evaluates 3 time samples per action with Three.js AnimationMixer and transformed vertex sampling on every skinned primitive. This cannot establish natural motion quality or absence of all clipping.

Run `node scripts/balance.mjs` to simulate each pair of different fighters in both orders at every difficulty. The test rejects non-finite states, unresolved rounds and changed winners on reversal. On Easy, the [0.4.0 run](../benchmarks/balance-0.4.0.json) gave the left fighter 1,785 wins and the right fighter 471. The [0.4.1 run](../benchmarks/balance.json) produced 1,124 wins per side and eight draws. This checks ordering bias for a fixed seed. A wider range of seeds and human play tests are needed for competitive balance.

## Graphics comparisons
Run `node scripts/benchmark.mjs --potato` and repeat with `--potato --fullmesh`. Use `--competitive` in place of `--potato` for the middle level. Each run uses a fresh browser, selects a preset in Settings, switches off adaptive resolution and checks the overlay before measuring. Measurements include a short live Quick Play session with a stationary human side and an active CPU. Gameplay events can differ between trials. These results are single samples.

| Chrome 151 on SwiftShader | Full mesh mean | Reduced mesh mean | Full mesh 95th percentile | Reduced 95th percentile |
|---|---:|---:|---:|---:|
| Potato at 640 × 360 | [8.31 FPS](../benchmarks/potato-fullmesh.json) | [10.79 FPS](../benchmarks/potato.json) | 129 ms | 102.4 ms |
| Competitive at 1088 × 612 | [3.76 FPS](../benchmarks/competitive-fullmesh.json) | [3.99 FPS](../benchmarks/competitive.json) | 355.3 ms | 287.5 ms |

The browser controller test supplies a simulated standard gamepad, a disconnect event and an intercepted version file. It checks an uninterrupted training session, a manual update from Extras and persistence of high contrast after reload.

## Manual checks
For manual QA, select each fighter on both sides, change colors, swap sides by jumping, interrupt attacks, parry and test both boundaries. Disconnect each controller and verify pause. Compare guard depletion, regenerative training and timer wins. Check profile persistence after browser restart. Verify a new release on a separate origin before applying an update with a backed-up save. Keep an existing session open to check mid-match behavior. Record the browser, hardware, resolution, refresh rate and backend with performance reports.
