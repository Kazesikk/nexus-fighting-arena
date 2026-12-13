import {
  BufferGeometry,
  BufferAttribute,
  Mesh,
  type Object3D,
} from "three/webgpu";

type Levels = [BufferGeometry, BufferGeometry, BufferGeometry];
type Answer = { id: number; mid?: Uint32Array; far?: Uint32Array };
let worker: Worker | undefined;
let counter = 0;
let disabled = false;
const waiting = new Map<number, (answer: Answer) => void>();
const active = new WeakMap<BufferGeometry, Promise<Levels>>();
const prepared = new WeakMap<BufferGeometry, Levels>();

function simplify(g: BufferGeometry): Promise<Levels> {
  const job = active.get(g);
  if (job) return job;
  const levels: Levels = [g, g, g];
  const pos = g.getAttribute("position");
  if (
    disabled ||
    !g.index ||
    g.index.count < 240 ||
    !pos ||
    typeof Worker === "undefined"
  )
    return Promise.resolve(levels);
  const indices = new Uint32Array(g.index.array);
  const positions = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    positions[i * 3] = pos.getX(i);
    positions[i * 3 + 1] = pos.getY(i);
    positions[i * 3 + 2] = pos.getZ(i);
  }
  const request = new Promise<Levels>((resolve) => {
    const id = ++counter;
    if (!worker) {
      worker = new Worker(new URL("./lod.worker.ts", import.meta.url), {
        type: "module",
      });
      worker.onmessage = ({ data }: MessageEvent<Answer>) => {
        waiting.get(data.id)?.(data);
        waiting.delete(data.id);
      };
      worker.onerror = () => {
        disabled = true;
        for (const [id, finish] of waiting) finish({ id });
        waiting.clear();
        worker?.terminate();
        worker = undefined;
      };
    }
    function variant(index: Uint32Array) {
      if (!index.length || index.length >= indicesLength) return g;
      const copy = new BufferGeometry();
      for (const [key, value] of Object.entries(g.attributes))
        copy.setAttribute(key, value);
      copy.boundingBox = g.boundingBox;
      copy.boundingSphere = g.boundingSphere;
      copy.setIndex(
        new BufferAttribute(
          pos.count < 65535 ? new Uint16Array(index) : index,
          1,
        ),
      );
      return copy;
    }
    const indicesLength = indices.length;
    waiting.set(id, ({ mid, far }) => {
      if (mid && far) {
        levels[1] = variant(mid);
        levels[2] = variant(far);
      }
      for (const level of levels) prepared.set(level, levels);
      resolve(levels);
    });
    worker.postMessage(
      { id, indices, positions, skin: !!g.getAttribute("skinIndex") },
      [indices.buffer, positions.buffer],
    );
  });
  active.set(g, request);
  return request;
}

export function prepareLevels(root: Object3D) {
  const jobs: Promise<Levels>[] = [];
  root.traverse((n) => {
    if (n instanceof Mesh && !prepared.has(n.geometry))
      jobs.push(simplify(n.geometry));
  });
  return Promise.all(jobs);
}

export function selectLevel(root: Object3D, level: number) {
  root.traverse((n) => {
    if (n instanceof Mesh) {
      const options = prepared.get(n.geometry);
      if (options) n.geometry = options[level];
    }
  });
}

export function disposeLevels(g: BufferGeometry) {
  const levels = prepared.get(g);
  if (levels) for (const l of new Set(levels)) l.dispose();
  else g.dispose();
}
