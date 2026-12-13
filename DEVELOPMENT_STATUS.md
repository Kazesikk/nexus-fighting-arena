# NEXUS development status
## Verified local milestones • 13 December 2026
Blender MCP is connected. Eight character sources, six stage sources, 14 Meshopt GLBs and 14 rendered previews are present. Each fighter has 14 bones and 29 NLA actions. The 232 exported actions share a parametric pose library. Some motion is shared verbatim. This is a stylized first roster built around a common exoskeleton. Five finish presets and ten color selections are material variations.

Quick Play and fourteen modes are implemented. The campaign uses short branching text scenes. Bosses use the existing roster. Tournament participants are represented by their fighters. The engine includes seven difficulty levels, keyboard and standard gamepad mapping, Web Audio, IndexedDB, remapping, character preview and match results. Thirty-eight Vitest tests passed locally, including save import validation, all mode result paths and bracket progression. A local Chrome tour entered all fourteen mode HUDs and paused out without browser errors. It did not play each campaign to completion. The GLB and dist checks passed. Browser inspection caught and fixed menu anchoring and a blank frame on resolution changes.

The local Chrome benchmark used SwiftShader and measured 5.53 FPS at 854 × 480 and 2.91 FPS at 1280 × 720. See benchmarks/ for raw reports. The WebGPU path, real hardware performance, physical gamepads, cross-browser balance and a full accessibility pass still need verification.

## Release gate
Version 0.2.0 was deployed via workflow 49115761663 and verified in Chrome on GitHub Pages. Quick Play loaded, the timer ran and damage registered with no page errors. Each update requires a fresh green run.

## Next milestone
Expand the roster and stages in verified batches, tune the visual effects, test with physical controllers and measure frame times on a hardware renderer. Remaining production work includes the full 48-character and 40-arena target, distinct authored animation sets, costumes, advanced skinning and texture maps, LODs, more cinematics, progression unlocks and extensive QA. The final specification remains open.
