# Editing the assets
Use Blender 5.3 with the glTF exporter and MeshOptimizer enabled. The Blender MCP add-on was checked with get_addon_status and get_scene_info. The build used execute_blender_code to run bpy in a private scene. The generation routine restores the original scene in a finally block. The pipeline was reconnected after a session restart. Asset generators and external libraries were off.

Open a .blend file in blender/ to edit the source. The letters f and a denote fighters and arenas. Numeric IDs follow the tables in src/content.ts. The camera and studio lighting remain editable. Fighter actions live on named NLA tracks. Enable a single track at a time to inspect it. Armor plates are rigidly weighted to a common 14-joint layout.

The first eight profiles are defined in fighters.py. Additional profiles use src/champions.json and the matching crown sequence in regalia.py. stages.py defines the primary six locations. sets.py and src/venues.json define the other locations. Keep these lists synchronized with src/content.ts. The Blender poses live in motion.py and choreography.py. Alternate outfits use the hidden Kit1 through Kit4 objects. Only one kit should be visible at a time.

## Regeneration
Run from the root of a clean checkout. Generated files with the same IDs will be replaced. Preserve custom edits first.

```sh
blender -b --factory-startup --python scripts/blender/build.py -- f0 a0
node scripts/check.mjs --write
npm run check
```

For MCP, use the same generator in the connected Blender console through execute_blender_code. Supply the absolute checkout location to run_path before calling the functions.

```python
from runpy import run_path
from pathlib import Path
build = run_path(str(Path(checkout) / 'scripts/blender/build.py'))['build']
build(0, character=True, render=True)
build(0, character=False, render=True)
```

The mesh builder creates closed lofts and armor panels, assigns materials, packs the suit weave and exports glTF with EXT_meshopt_compression. Previews render with Cycles. These compressed sources are individually small enough to track directly in Git. Keep larger future high-resolution sculpts in LFS and keep them out of dist. The deployed player reads only the GLBs and previews.

## Levels of detail
The Blender export is the full-detail source. At runtime, src/rendering/lod.worker.ts uses Meshoptimizer to build two lighter triangle index buffers per complex primitive. They reuse the original positions, joint bindings, UVs and normals. Small details with fewer than 80 triangles keep their original indices. The worker targets 68% and 38% of the original triangles, with different error tolerances for skins and scenery. The cache keeps these levels with the original geometry. No lower-detail meshes need to be edited by hand or downloaded separately.

Run `node scripts/playcheck.mjs` after regenerating a model. It checks index bounds, reductions on every asset and totals for both categories. Inspect silhouettes and possible seams at each preset. Keep `?fullmesh` on a preview URL for an original-geometry comparison.
