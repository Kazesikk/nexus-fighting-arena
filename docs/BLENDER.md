# Editing the assets
Use Blender 5.3 with the glTF exporter and MeshOptimizer enabled. The Blender MCP add-on was checked with get_addon_status and get_scene_info. The build used execute_blender_code to run bpy in a private scene. Each call restored the artist's original scene. Asset generators and external libraries were off.

Open a .blend file in blender/ to edit the source. The letters f and a denote fighters and arenas. Numeric IDs follow the tables in src/content.ts. The camera and studio lighting remain editable. Fighter actions live on named NLA tracks. Enable a single track at a time to inspect it. Armor plates are rigidly weighted to a common 14-joint layout.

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

The mesh builder creates closed lofts and armor panels, assigns materials, packs the suit weave and exports glTF with EXT_meshopt_compression. Previews render with Cycles. Each source file is below 1 MB in this release, so standard Git holds them directly. Keep larger future high-resolution sculpts in LFS and keep them out of dist. The deployed player reads only the GLBs and previews.
