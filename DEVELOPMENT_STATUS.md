# NEXUS • Development status
## Release 0.5.0 • 13 December 2026
The full roster milestone is playable. See [CI and deployment history](https://github.com/Kazesikk/nexus-fighting-arena/actions/workflows/pages.yml) for live results.

| Area | Verified locally |
|---|---|
| Blender MCP | Blender 5.3.1 connected, reconnected after session interruption, inspected and used through bpy. Editable sources and GLBs use separate folders. |
| Characters | 48 playable fighters in six factions. Each has a 14-bone armored rig, a portrait, a standard outfit and four optional skinned armor sets, plus ten palette choices. |
| Animation | 100 named NLA actions per fighter. 4,800 sampled clip hashes passed the uniqueness check. Motion Library exposes the full set. Three.js decoded every GLB and sampled 14,400 poses. |
| Arenas | 40 playable Blender stages with rendered previews, fog, procedural skies, effects and a common competition platform. Some stages include moving scenery. |
| Gameplay | Quick Play and 14 local match formats, seven AI levels, buffered combos, guard, parries, supers, ultimates and tags. Web Audio, speech synthesis, standard gamepad handling, rebinding, settings, IndexedDB and profile rewards are included. |
| QA | 80 Vitest cases passed. Three production Playwright tests passed, including a virtual controller attack, disconnect pause, simulated update during training and saved settings after reload. The 14-mode Chrome walkthrough entered each match and exited to the menu without page errors. This does not cover every ending or hardware configuration. |
| Balance | All 15,792 simulated rounds finished without timing out. Each reversed matchup produced the same winner or draw. Fighter win rates ranged from 38.6% to 62.3% in this single-seed sample. |
| Geometry | All 88 assets passed the three detail levels in Chrome, including index validation. The lowest level uses 179,856 triangles across all fighters and outfits, down from 459,998. Arena totals fell from 835,076 to 324,202. |
| Performance | In paired software trials, the Potato preset at 640 × 360 went from 8.31 to 10.79 FPS. Competitive at 1088 × 612 went from 3.76 to 3.99 FPS. [See the measurements](docs/QA.md). A 0.4.0 Chrome desktop benchmark requested hardware acceleration but received WebGL 2 via SwiftShader. Mean 2.99 FPS at 1280 × 720, median frame 331.5 ms. Earlier software measurements were 5.53 FPS at 854 × 480 and 2.91 at 1280 × 720. No native GPU or 240 FPS result. |
| Publishing | The authorized public repository uses the main branch and GitHub Pages via Actions. Releases 0.2.0, 0.3.0 and 0.4.0 were verified on the public URL with Quick Play and actual health changes. Check the workflow result for the latest commit. |

## Known limits
- Characters share an armored frame, motion vocabulary, ability families and several passive mechanics. The rig samples and distinct hashes reflect parameterized choreography, including variations in posture and timing. They do not measure artistic uniqueness. The viewer includes actions that are not triggered during a match.
- Armor uses rigid joint weights and enclosed faceplates. Dedicated facial rigs, hand-finished deformation, authored per-character cinematics and fully unique move sets remain open. Some costumes intersect during extreme poses.
- Story is a short branching local campaign. Bosses use existing roster fighters. Brackets identify participants by their selected fighters. Speech uses the device voice and is muted by default. Procedural music varies a shared score. Characters and costumes are available immediately. Levels unlock profile styles and celebrations.
- Physical controller hot-swap, analog tuning, browser coverage, competitive balance and the native WebGPU path need further validation. The FPS caps are upper bounds. The measured software renderer is slow.
- No network matches. The save is origin-specific. Import or export through Extras.

## Next production milestone
1. Profile real GPU frame times at 720p and 1080p. Check shader compilation, draw cost, memory and active-match responsiveness on at least two adapters.
2. Inspect reduced geometry in motion, improve cloth and joint deformation and add authored surface and occlusion maps. Audit silhouette and motion overlap in each faction.
3. Differentiate move timing, AI decision making and passive mechanics by fighter. Test every storyline and circuit on physical controllers and run a larger balance sweep.
4. Expand the narrative, voice work, environment animation, character mastery and accessibility passes. Test rollback and old saves across real deployments.

[Side reversal test](benchmarks/balance.json) · [Raw validation](benchmarks/animation.json) · [Browser walkthrough](benchmarks/tour.json) · [Performance data](benchmarks/hardware.json) · [Test instructions](docs/QA.md)
