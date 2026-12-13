import fs from "node:fs";
import { createHash } from "node:crypto";
import { strict as assert } from "node:assert";
const dir = process.argv.includes("--dist") ? "dist/assets/" : "public/assets/";
const keys = fs
  .readdirSync(dir)
  .filter((p) => /^[fa]\d+\.glb$/.test(p))
  .sort();
const clips = [
  "idle",
  "select",
  "enter",
  "walk",
  "dash",
  "back",
  "jump",
  "duck",
  "block",
  "shield",
  "low",
  "hit",
  "win",
  "down",
  "evade",
  "jab",
  "cross",
  "kick",
  ...Array.from({ length: 11 }, (_, i) => "art" + i),
];
clips.push(
  ..."breathe focus taunt bow signal inspect restless ready reverse sprint land leap double glide airBack pivot rise stop parry shove breakout crumple stumble guardHit recoil sidestep slip kneel counter recover airjab aircross airkick crouchjab crouchcross crouchkick stepjab stepcross stepkick turnjab turncross turnkick chain0 chain1 chain2 chain3 chain4 chain5 chain6 chain7 chain8 chain9 chain10 combo0 combo1 combo2 combo3 combo4 combo5 combo6 combo7 victory salute defiant triumph loss exhausted intro tagIn rival challenge".split(
    " ",
  ),
);
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
await MeshoptDecoder.ready;
const release = JSON.parse(fs.readFileSync("src/release.json"));
const manifest = {},
  signature = new Set();
for (const key of keys) {
  const b = fs.readFileSync(dir + key);
  assert.equal(b.toString("ascii", 0, 4), "glTF");
  assert.equal(b.readUInt32LE(4), 2);
  assert.equal(b.readUInt32LE(8), b.length);
  const j = JSON.parse(b.toString("utf8", 20, 20 + b.readUInt32LE(12)));
  assert(j.extensionsRequired.includes("EXT_meshopt_compression"));
  assert(j.meshes.length && j.materials.length >= 5);
  assert(b.length < 3000000, "asset budget exceeded");
  const preview = fs.readFileSync(dir + key.replace("glb", "png"));
  assert.equal(preview.toString("ascii", 1, 4), "PNG");
  assert(preview.readUInt32BE(16) <= 1024);
  assert(fs.statSync("blender/" + key.replace("glb", "blend")).size > 10000);
  for (const mesh of j.meshes)
    for (const p of mesh.primitives) {
      assert(j.materials[p.material]);
      const pos = j.accessors[p.attributes.POSITION];
      assert(pos.count > 0 && [...pos.max, ...pos.min].every(Number.isFinite));
      if (key.startsWith("f")) {
        assert(p.attributes.WEIGHTS_0 !== undefined);
        assert(pos.max.every((n) => n < 3));
      }
    }
  if (key.startsWith("f")) {
    assert.equal(j.skins[0].joints.length, 14);
    assert(j.images.every((x) => typeof x.bufferView === "number"));
    assert.deepEqual(j.animations.map((a) => a.name).sort(), [...clips].sort());
    for (let i = 1; i < 5; i++)
      assert(j.nodes.some((n) => n.name === "Kit" + i));
    const bin = b.subarray(28 + b.readUInt32LE(12));
    const views = new Map();
    function decode(id) {
      if (views.has(id)) return views.get(id);
      const view = j.bufferViews[id],
        opt = view.extensions?.EXT_meshopt_compression;
      if (!opt)
        return bin.subarray(view.byteOffset, view.byteOffset + view.byteLength);
      const buf = new Uint8Array(opt.count * opt.byteStride);
      MeshoptDecoder.decodeGltfBuffer(
        buf,
        opt.count,
        opt.byteStride,
        bin.subarray(opt.byteOffset, opt.byteOffset + opt.byteLength),
        opt.mode,
        opt.filter,
      );
      views.set(id, buf);
      return buf;
    }
    for (const a of j.animations) {
      const h = createHash("sha256");
      for (const s of a.samplers) {
        const t = j.accessors[s.input],
          p = j.accessors[s.output];
        assert(t.count > 0 && p.count === t.count);
        const times = decode(t.bufferView),
          values = decode(p.bufferView);
        const read = new DataView(times.buffer, times.byteOffset);
        for (let i = 1; i < t.count; i++)
          assert(
            read.getFloat32((t.byteOffset || 0) + 4 * i, true) >
              read.getFloat32((t.byteOffset || 0) + 4 * i - 4, true),
          );
        h.update(times).update(values);
      }
      const hash = h.digest("hex");
      assert(
        !signature.has(hash),
        key + " duplicate sampled motion in " + a.name,
      );
      signature.add(hash);
    }
  }
  manifest[key] = {
    bytes: b.length,
    hash: createHash("sha256").update(b).digest("hex"),
    clips: j.animations?.map((a) => a.name) ?? [],
  };
}
assert.equal(keys.filter((p) => p.startsWith("f")).length, release.fighters);
assert.equal(keys.filter((p) => p.startsWith("a")).length, release.arenas);
if (process.argv.includes("--write"))
  fs.writeFileSync("public/manifest.json", JSON.stringify(manifest, null, 2));
else
  assert.deepEqual(
    manifest,
    JSON.parse(fs.readFileSync(dir + "../manifest.json")),
  );
if (process.argv.includes("--dist")) {
  assert(fs.existsSync("dist/version.json"));
  assert(fs.readFileSync("dist/index.html", "utf-8").includes("./assets/"));
}
console.log(
  keys.length +
    " Meshopt GLBs and previews verified • " +
    Object.values(manifest).reduce((a, b) => a + b.clips.length, 0) +
    " action entries",
);
