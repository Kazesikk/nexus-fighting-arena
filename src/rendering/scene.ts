import * as T from "three/webgpu";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { paint, file, roster, stages } from "../content";
import { settings as S, save } from "../settings";
import { attacks, clamp, type Match } from "../combat/match";
import { backdrop } from "./sky";
import { prepareLevels, selectLevel, disposeLevels } from "./lod";

if (typeof Worker !== "undefined" && navigator.hardwareConcurrency >= 4)
  MeshoptDecoder.useWorkers(2);
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const assets = new Map<string, Promise<GLTF>>();
// Evict only resources outside the last two complete lineups. Clones share geometry.
function trimCache(active: string[]) {
  for (const key of active) {
    const entry = assets.get(key);
    if (entry) {
      assets.delete(key);
      assets.set(key, entry);
    }
  }
  while (assets.size > 10) {
    const key = assets.keys().next().value!;
    const old = assets.get(key)!;
    assets.delete(key);
    void old
      .then((g) =>
        g.scene.traverse((obj) => {
          if (obj instanceof T.Mesh) {
            disposeLevels(obj.geometry);
            const m = obj.material as T.MeshStandardMaterial;
            m.map?.dispose();
            m.dispose();
          }
        }),
      )
      .catch(() => {});
  }
}
function shadow() {
  const img = document.createElement("canvas");
  img.width = img.height = 128;
  const ctx = img.getContext("2d")!,
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "#00000aef");
  grad.addColorStop(0.52, "#00000b99");
  grad.addColorStop(1, "#00000b00");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const m = new T.Mesh(
    new T.PlaneGeometry(1.86, 0.75),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(img),
      transparent: true,
      depthWrite: false,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}
function asset(key: string) {
  if (!assets.has(key))
    assets.set(
      key,
      loader.loadAsync(file(key + ".glb")).catch((e) => {
        assets.delete(key);
        throw e;
      }),
    );
  return assets.get(key)!;
}
class Actor {
  root = new T.Group();
  mixer: T.AnimationMixer;
  actions = new Map<string, T.AnimationAction>();
  last = "";
  current?: T.AnimationAction;
  owned: T.Material[] = [];
  constructor(
    public id: number,
    g: GLTF,
    alt = false,
  ) {
    const skin = clone(g.scene);
    this.root.add(skin);
    skin.traverse((obj) => {
      if (/^Kit[1-4]$/.test(obj.name))
        obj.visible = Number(obj.name[3]) === save.kit[id];
      if (obj instanceof T.Mesh) {
        obj.frustumCulled = false;
        const m = (obj.material =
          obj.material.clone() as T.MeshStandardMaterial);
        this.owned.push(m);
        const kit = save.kit[id];
        if (m.name.startsWith("Ceramic")) {
          if (save.paint[id] || alt)
            m.color.set(
              paint[alt ? (save.paint[id] + 4) % 10 || 1 : save.paint[id]],
            );
          if (kit === 1) m.color.multiplyScalar(0.23);
          if (kit === 2) {
            m.metalness = 0.78;
            m.roughness = 0.21;
          }
          if (kit === 3) m.color.set("#feb641");
          if (kit === 4) m.emissive.copy(m.color).multiplyScalar(0.4);
        }
        if (kit && m.name.startsWith("Signal"))
          m.color.set(["", "#233455", "#a3acb0", "#831520", "#38f1ed"][kit]);
      }
    });
    this.mixer = new T.AnimationMixer(skin);
    for (const clip of g.animations)
      this.actions.set(clip.name, this.mixer.clipAction(clip));
  }
  pose(name: string, dt: number, age?: number, duration?: number) {
    const action = this.actions.get(name)!;
    if (this.last !== name) {
      const repeat = [
        "idle",
        "walk",
        "select",
        "reverse",
        "sprint",
        "breathe",
        "restless",
      ].includes(name);
      action.reset().setLoop(repeat ? T.LoopRepeat : T.LoopOnce, Infinity);
      action.clampWhenFinished = true;
      action.play();
      if (this.current && this.current !== action)
        action.crossFadeFrom(
          this.current,
          name === "hit" ? 0.028 : 0.073,
          false,
        );
      this.last = name;
      this.current = action;
    }
    if (age !== undefined && duration) {
      action.paused = true;
      action.time = Math.min(1, age / duration) * action.getClip().duration;
    }
    this.mixer.update(dt);
  }
  dispose() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.mixer.getRoot());
    this.owned.forEach((m) => m.dispose());
    this.root.removeFromParent();
  }
}
const v = new T.Object3D(),
  particleColor = new T.Color();
export class Stage {
  scene = new T.Scene();
  cam = new T.PerspectiveCamera(33, 1, 0.05, 95);
  renderer = new T.WebGPURenderer({
    canvas: document.querySelector("canvas")!,
    antialias: true,
    forceWebGL: location.search.includes("webgl"),
  });
  sky?: T.Texture;
  arena?: T.Group;
  orbit?: T.Object3D;
  idx = 0;
  mode = "menu";
  actors: Actor[] = [];
  loading = 0;
  time = 0;
  shake = 0;
  adaptive = 1;
  token = 0;
  key = "";
  target = 0;
  flash = new T.PointLight(0xff8833, 0, 4);
  sparks = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    520,
  );
  parts = Array.from({ length: 110 }, () => ({
    x: 0,
    y: 0,
    dx: 0,
    dy: 0,
    l: 0,
    c: "#ffffff",
  }));
  cursor = 0;
  shadows = [shadow(), shadow()];
  constructor() {
    this.scene.add(...this.shadows);
    const light = (
      color: number,
      intensity: number,
      x: number,
      y: number,
      z: number,
    ) => {
      const a = new T.DirectionalLight(color, intensity);
      a.position.set(x, y, z);
      this.scene.add(a);
    };
    this.scene.add(new T.HemisphereLight(0xfffaff, 0x8497ee, 1.39), this.flash);
    light(0xfff1e4, 2.38, -3, 6, 3);
    light(0xff5929, 5, 3, 2, -3);
    light(0x5caeff, 3.8, -4, 2, -2);
    this.sparks.frustumCulled = false;
    this.scene.add(this.sparks);
  }
  library: string[] = [];
  showcase = "";
  turn = 0;
  async init() {
    await this.renderer.init();
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }
  resize() {
    const scale = (S.res / 100) * this.adaptive;
    this.resolution = scale;
    this.cam.aspect = innerWidth / innerHeight;
    this.cam.updateProjectionMatrix();
  }
  skyKey = "";
  resolution = 1;
  private readonly fullMesh = new URLSearchParams(location.search).has(
    "fullmesh",
  );
  detail = 0;
  private detailRequest = -1;
  private detailToken = 0;
  private updateDetail(distance: number) {
    // Keep portrait and motion previews at full resolution. Use a little hysteresis
    // around zoom thresholds to avoid switching geometry during small camera motions.
    const distant = distance > (this.detail === 0 ? 10 : 9.1);
    const small = distance > (this.detail === 2 ? 14 : 15);
    const target =
      this.mode !== "fight" || this.fullMesh
        ? 0
        : S.quality === 0 || this.resolution <= 0.65 || small
          ? 2
          : S.quality === 6 || this.resolution < 0.92 || distant
            ? 1
            : 0;
    if (this.detailRequest === target) return;
    this.detailRequest = target;
    const id = ++this.detailToken;
    const roots = this.actors.map((a) => a.root);
    if (this.arena) roots.push(this.arena);
    const apply = () => {
      if (id !== this.detailToken) return;
      for (const root of roots) selectLevel(root, target);
      this.detail = target;
    };
    if (!target) apply();
    else
      void Promise.all(roots.map(prepareLevels))
        .then(apply)
        .catch(() => {
          // Fall back to the full mesh on browsers that block workers or WebAssembly.
          if (id !== this.detailToken) return;
          this.detail = 0;
          for (const root of roots) selectLevel(root, 0);
        });
  }
  async set(mode: string, idx: number, ids: number[]) {
    const n = ++this.token;
    const menu = mode === "menu";
    const [arena, ...players] = await Promise.all([
      menu ? null : asset("a" + idx),
      ...ids.map((id) => asset("f" + id)),
    ]);
    if (n !== this.token) return;
    this.detailRequest = -1;
    this.detail = 0;
    this.mode = mode;
    this.idx = idx;
    this.target = 0;
    this.showcase = "";
    this.turn = 0;
    this.arena?.removeFromParent();
    this.arena = arena?.scene;
    this.orbit =
      this.arena?.getObjectByName("Orbit") ??
      this.arena?.getObjectByName("Transit") ??
      this.arena?.getObjectByName("Dial");
    if (this.arena) this.scene.add(this.arena);
    this.actors.forEach((a) => a.dispose());
    this.actors = players.map(
      (g, i) => new Actor(ids[i], g!, !!i && ids[0] === ids[1]),
    );
    this.actors.forEach((a) => this.scene.add(a.root));
    this.library = this.actors.length ? [...this.actors[0].actions.keys()] : [];
    trimCache([...ids.map((i) => "f" + i), "a" + idx]);
    this.scene.fog = menu ? null : new T.FogExp2(stages[idx][3], 0.057);
    this.parts.forEach((p) => (p.l = 0));
    this.draw(0.001);
  }
  burst(x: number, y: number, c: string, power: number) {
    this.shake = 0.045 * power;
    if (!S.flash) {
      this.flash.intensity = 3 * power;
      this.flash.color.set(c);
      this.flash.position.set(x, y, 0.61);
    }
    for (let i = 0; i < (22 * power * S.fx) / 100; i++) {
      const a = Math.random() * 6.28,
        s = 0.8 + Math.random() * 5;
      Object.assign(this.parts[this.cursor++ % 110], {
        x,
        y,
        dx: Math.cos(a) * s,
        dy: Math.sin(a) * s,
        l: 0.13 + Math.random() * 0.23,
        c: i % 3 === 0 ? "#fff5cd" : c,
      });
    }
  }
  particles(dt: number, menu: boolean, match?: Match) {
    let ix = 0;
    const col = particleColor;
    const put = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      angle: number,
      c: string,
    ) => {
      v.position.set(x, y, z);
      v.scale.set(w, h, 1);
      v.rotation.set(0, 0, angle);
      v.updateMatrix();
      this.sparks.setMatrixAt(ix, v.matrix);
      this.sparks.setColorAt(ix++, col.set(c));
    };
    const time = this.time;
    for (let i = 0; i < ((menu ? 185 : 98) * S.fx) / 100; i++) {
      const m = menu ? 1 : 3.3,
        dy = (i * 0.137 + time * (0.05 + (i % 7) * 0.011)) % 1;
      put(
        m * (((i * 1.3721 + dy * 0.61) % 4) - 2),
        menu ? 0.73 + dy * 1.8 : dy * 4,
        (i % 7) * 0.15 - (i % 3 === 0 ? 0 : 1.04),
        (0.003 + (i % 5) * 0.0025) * m,
        0.00145 * m,
        0.64,
        i % 4 === 0 ? "#ffe9b0" : stages[this.idx][2],
      );
    }
    for (const p of this.parts)
      if (p.l > 0) {
        p.l -= dt;
        p.x += p.dx * dt;
        p.y += p.dy * dt;
        p.dy -= dt * 7;
        put(p.x, p.y, 0.48, p.l * 0.67, 0.016, Math.atan2(p.dy, p.dx), p.c);
      }
    if (match)
      for (const p of match.p) {
        const color = roster[p.id][3];
        const x = p.x,
          y = p.y + 1.31;
        const act = attacks[p.id][p.attack];
        if (p.clip === "shield" || p.invuln > 0) {
          for (let i = 0; i < 20; i++) {
            const a = -1.35 + i * 0.14;
            put(
              x + p.dir * 0.68 * Math.cos(a),
              y - 0.21 + Math.sin(a),
              0.28,
              0.162,
              0.024,
              p.dir * (Math.PI / 2 + a),
              color,
            );
          }
        }
        if (!act || p.attack < 3) continue;
        const phase = p.age / act.start;
        const amp = p.attack >= 12 ? 0.28 : p.attack >= 9 ? 0.18 : 0.089;
        const z = p.low ? 0.49 : y;
        const size = Math.min(1, phase);
        if (phase <= 1) {
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8 + time * 4;
            put(
              x + p.dir * 0.51 + Math.cos(a) * amp * size * 1.6,
              z + Math.sin(a) * amp * size * 1.6,
              0.37,
              amp * 0.7,
              0.024,
              a + 1.6,
              color,
            );
          }
        }
        if (phase < 0.67 || p.age > act.start + act.active + 5) continue;
        const length = act.range * Math.min(1, (phase - 0.67) * 3);
        const steps = S.fx > 30 ? 24 : 12;
        const strength = 1 - Math.max(0, (p.age - act.start - act.active) / 6);
        for (let j = 0; j < steps; j++) {
          const f = j / steps;
          const lift = act.launch > 3 ? 0.54 * f : 0;
          const v = Math.sin(f * 3.14);
          const amp2 = (p.id % 2 ? 0.5 : 1.04) * amp;
          const wobble = Math.sin(j * 1.32 + Math.floor(time * 24)) * amp2 * v;
          put(
            x + p.dir * (0.32 + f * (length - 0.32)),
            z + lift + wobble,
            0.27,
            Math.max(0.06, (length / steps) * 1.5),
            amp * strength,
            0,
            color,
          );
          if (S.fx > 35)
            put(
              x + p.dir * (0.31 + f * (length - 0.32)),
              z + lift - 0.52 * wobble,
              0.28,
              Math.max(0.06, (length / steps) * 1.4),
              amp * 0.43 * strength,
              0,
              "#fff8dd",
            );
        }
      }
    this.sparks.count = ix;
    this.sparks.instanceMatrix.needsUpdate = true;
    if (this.sparks.instanceColor) this.sparks.instanceColor.needsUpdate = true;
  }
  draw(dt: number, match?: Match, alpha = 1, intro = 0) {
    const menu = this.mode === "menu",
      cam = this.cam,
      a = cam.aspect,
      tm = (this.time += S.reduce ? 0 : dt);
    const skyKey = String(menu) + this.idx + a;
    if (skyKey !== this.skyKey) {
      this.sky?.dispose();
      this.scene.background = this.sky = backdrop(this.idx, menu, a);
      this.skyKey = skyKey;
    }
    if (this.orbit) {
      if (this.orbit.name === "Transit")
        this.orbit.position.x = ((tm * 4) % 42) - 26;
      else if (!this.idx) this.orbit.position.x = ((tm * 1.9) % 26) - 13;
      else this.orbit.rotation.z = tm * (this.idx === 36 ? -0.28 : 0.15);
    }
    this.shake *= Math.exp(-dt * 17);
    this.flash.intensity *= Math.exp(-dt * 18);
    const movement = S.reduce
      ? 0
      : (S.shake / 100) * this.shake * (Math.random() - 0.5);
    this.particles(dt, menu, match);
    this.shadows.forEach(
      (s, i) => (s.visible = !menu && i < this.actors.length),
    );
    const film =
      !S.reduce && match?.cinema ? Math.sin((match.cinema * Math.PI) / 42) : 0;
    const [one, two] = match?.p ?? [];
    const span = one ? Math.abs(one.x - two.x) : 3;
    const d = menu
      ? 2.36
      : Math.max(
          this.mode === "preview" ? 6.68 : 5.72,
          (span + 2.55) / (0.58 * a),
        ) *
        (1 - film * 0.11);
    this.updateDetail(d);
    const target = one ? (one.x + two.x) / 2 : 0;
    this.target += (target - this.target) * (1 - Math.exp(-dt * 13));
    cam.position.set(
      this.target + movement,
      menu ? 1.54 : 1.57 + film * 0.44,
      d + (menu ? Math.sin(tm * 0.31) * 0.045 : Math.max(0, intro - 0.5) * 0.8),
    );
    cam.lookAt(
      this.target,
      menu ? 1.54 : 1.22 + movement + (one ? Math.max(one.y, two.y) * 0.25 : 0),
      0,
    );
    for (let i = 0; i < this.actors.length; i++) {
      const actor = this.actors[i],
        p = match?.p[i];
      if (p && p.id !== actor.id) continue;
      const root = actor.root;
      if (menu) {
        root.position.set(a * 0.267 + (a < 1 ? 0.22 : 0), 0, 0);
        root.rotation.y = 0.83 + Math.sin(tm * 0.46) * 0.08;
        root.scale.x = -1;
        actor.pose(this.mode === "menu" ? "select" : "idle", dt);
      } else {
        if (this.showcase) {
          root.position.set(1.34, 0, 0);
          root.rotation.y = this.turn - 0.9;
          root.scale.x = 1;
          actor.pose(this.showcase, dt);
          if (
            (actor.current?.time ?? 0) >=
            (actor.current?.getClip().duration ?? 1)
          )
            actor.last = "";
          this.shadows[i].position.set(root.position.x, 0.013, 0);
          continue;
        }
        root.position.set(
          p ? p.px + (p.x - p.px) * alpha : i ? 1.46 : -1.46,
          p ? p.py + (p.y - p.py) * alpha : 0,
          0,
        );
        root.rotation.y = -(p?.dir ?? (i ? -1 : 1)) * 0.24;
        root.scale.x = p?.dir ?? (i ? -1 : 1);
        this.shadows[i].position.set(root.position.x, 0.013, 0);
        this.shadows[i].material.opacity = 1 - root.position.y * 0.36;
        const move = p && attacks[p.id][p.attack];
        const phase =
          p && move
            ? p.age <= move.start
              ? (0.42 * p.age) / move.start
              : 0.42 + (0.58 * (p.age - move.start)) / (move.active + move.end)
            : undefined;
        actor.pose(
          intro > 0 ? "enter" : (p?.clip ?? "idle"),
          dt,
          phase,
          move ? 1 : undefined,
        );
      }
    }
    const canvas = this.renderer.domElement;
    const w = Math.round(innerWidth * this.resolution),
      h = Math.round(innerHeight * this.resolution);
    if (canvas.width !== w || canvas.height !== h)
      this.renderer.setSize(w, h, false);
    this.renderer.render(this.scene, this.cam);
  }
}
