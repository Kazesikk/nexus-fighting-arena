# NEXUS development status
## Verified local milestones • 13 December 2026
Blender MCP is connected. Eight character sources, six stage sources, 14 Meshopt GLBs and 14 rendered previews are present. Each fighter has 14 bones and 29 NLA actions. The 232 exported actions share a parametric pose library. Some motion is shared verbatim. This is a stylized first roster built around a common exoskeleton. Five finish presets and ten color selections are material variations.

Quick Play, CPU, local two-player, training and AI spectator flow are implemented. The engine includes seven difficulty levels, keyboard and standard gamepad mapping, Web Audio, IndexedDB, remapping, character preview and match results. Nineteen Vitest tests passed locally. The GLB and dist checks passed. Browser inspection caught and fixed menu anchoring and a blank frame on resolution changes.

The local Chrome benchmark used SwiftShader and measured 5.53 FPS at 854 × 480 and 2.91 FPS at 1280 × 720. See benchmarks/ for raw reports. The WebGPU path, real hardware performance, physical gamepads, cross-browser balance and a full accessibility pass still need verification.

## Release gate
The target public repository is Kazesikk/nexus-fighting-arena. Pages is configured for a workflow. Check the Actions badge before assuming the site is live.

## Next milestone
Validate the complete initial production path, add the remaining modes and improve visual effects and audio. Remaining production work includes the full 48-character and 40-arena target, distinct authored animation sets, costumes, advanced skinning and texture maps, LODs, more cinematics, progression unlocks and extensive QA. The final specification remains open.
