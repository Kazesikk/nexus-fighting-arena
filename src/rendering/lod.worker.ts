import { MeshoptSimplifier } from "meshoptimizer/simplifier";

// Generate only new triangle indices. Skin binding, normals and UVs stay on the original vertices.
self.onmessage = async (
  event: MessageEvent<{
    id: number;
    indices: Uint32Array;
    positions: Float32Array;
    skin: boolean;
  }>,
) => {
  const { id, indices, positions, skin } = event.data;
  try {
    await MeshoptSimplifier.ready;
    if (!MeshoptSimplifier.supported) throw Error("Simplification unavailable");
    const simplify = (input: Uint32Array, ratio: number, error: number) =>
      MeshoptSimplifier.simplify(
        input,
        positions,
        3,
        Math.max(3, 3 * Math.floor((indices.length / 3) * ratio)),
        error,
        ["Permissive"],
      )[0];
    const mid = simplify(indices, 0.68, skin ? 0.008 : 0.003);
    const far = simplify(mid, 0.38, skin ? 0.019 : 0.006);
    self.postMessage({ id, mid, far }, { transfer: [mid.buffer, far.buffer] });
  } catch {
    self.postMessage({ id });
  }
};
