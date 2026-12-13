import { prepareLevels, selectLevel } from "../src/rendering/lod";
import {
  Mesh,
  AnimationMixer,
  SkinnedMesh,
  Vector3,
  LoopOnce,
} from "three/webgpu";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
async function check() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const manifest = await (await fetch("/manifest.json")).json();
  let fighters = 0,
    stages = 0,
    clips = 0,
    samples = 0,
    garments = 0;
  const triangles = { fighters: [0, 0, 0], stages: [0, 0, 0] };
  const v = new Vector3();
  for (const key of Object.keys(manifest)) {
    const g = await loader.loadAsync("/assets/" + key);
    await prepareLevels(g.scene);
    const totals = key.startsWith("f") ? triangles.fighters : triangles.stages;
    const counts = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      selectLevel(g.scene, i);
      g.scene.traverse((n) => {
        if (!(n instanceof Mesh)) return;
        const geom = n.geometry;
        const a = geom.index;
        const num = geom.getAttribute("position").count;
        if (!a || !a.count || a.count % 3)
          throw Error("Missing triangles " + key);
        for (const v of a.array)
          if (v >= num) throw Error("Invalid index " + key);
        counts[i] += a.count / 3;
      });
      totals[i] += counts[i];
    }
    if (counts[0] <= counts[1] || counts[1] <= counts[2])
      throw Error("LOD reduction failed " + key + " " + counts);
    selectLevel(g.scene, 0);
    const meshes: SkinnedMesh[] = [];
    g.scene.traverse((n) => {
      if (n instanceof SkinnedMesh) meshes.push(n);
    });
    if (key.startsWith("f")) {
      fighters++;
      if (!meshes.length) throw Error("No skin " + key);
      for (let i = 1; i <= 4; i++) {
        const ob = g.scene.getObjectByName("Kit" + i);
        if (!ob) throw Error("Missing garment " + key);
        garments++;
      }
      const mixer = new AnimationMixer(g.scene);
      for (const action of g.animations) {
        if (!action.validate() || action.duration <= 0)
          throw Error(key + " " + action.name);
        const a = mixer.clipAction(action);
        a.reset().setLoop(LoopOnce, 1).play();
        a.clampWhenFinished = true;
        for (const f of [0.04, 0.43, 0.96]) {
          a.time = action.duration * f;
          mixer.update(0);
          g.scene.updateMatrixWorld(true);
          for (const m of meshes) {
            const count = m.geometry.getAttribute("position").count;
            m.getVertexPosition(Math.floor(count * f), v);
            if (!Number.isFinite(v.length()) || v.length() > 6)
              throw Error("Invalid pose " + key + " " + action.name);
          }
          samples++;
        }
        a.stop();
        clips++;
      }
      mixer.uncacheRoot(g.scene);
    } else {
      stages++;
      if (!g.scene.children.length) throw Error(key);
    }
  }
  for (const [category, totals] of Object.entries(triangles)) {
    if (totals[1] > totals[0] * 0.8 || totals[2] > totals[0] * 0.55)
      throw Error("Detail budget exceeded " + category);
  }
  return {
    ok: true,
    fighters,
    stages,
    clips,
    garments,
    triangles,
    samples,
    method:
      "GLTFLoader and MeshoptDecoder, three keyed times per clip with animated skin samples",
  };
}
Object.assign(window, { verify: check() });
