import * as T from "three/webgpu";
import { stages } from "../content";
export function backdrop(id: number, menu: boolean, aspect: number) {
  const [, , warm, mid, top] = stages[id];
  const canvas = document.createElement("canvas"),
    g = canvas.getContext("2d")!;
  const w = (canvas.width = 1920),
    h = (canvas.height = Math.round(w / Math.max(1, aspect)));
  const x = w * (menu ? 0.699 : 0.5),
    y = h * (menu ? 0.446 : 0.36),
    r = h * (menu ? 0.4 : 0.158);
  const gradient = g.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, top);
  gradient.addColorStop(0.31, mid);
  gradient.addColorStop(0.61, warm);
  gradient.addColorStop(1, top);
  g.fillStyle = gradient;
  g.fillRect(0, 0, w, h);
  let seed = 315;
  function rnd() {
    return (seed = (seed * 16807) % 2147483647) / 2147483647;
  }
  for (let i = 0; i < 1000; i++) {
    g.fillStyle = "rgba(236,245,255," + rnd() * 0.8 + ")";
    g.fillRect(w * rnd(), h * 0.6 * rnd(), 1.5, 1.5);
  }
  const glow = g.createRadialGradient(x, y, 0, x, y, r * 2.7);
  glow.addColorStop(0.28, warm);
  glow.addColorStop(0.55, warm + "5c");
  glow.addColorStop(1, warm + "00");
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, 2 * Math.PI);
  g.clip();
  const sun = g.createLinearGradient(0, y - r, 0, y + r);
  sun.addColorStop(0, menu ? "#ffcd79" : "#fffdda");
  sun.addColorStop(0.67, menu ? "#ff4821" : warm);
  sun.addColorStop(1, warm);
  g.fillStyle = sun;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
  if (id === 4) {
    g.fillStyle = top;
    g.beginPath();
    g.arc(x, y, 0.94 * r, 0, 2 * Math.PI);
    g.fill();
  }
  if (id === 0)
    for (let j = 0; j < 14; j++) {
      g.fillStyle = mid + "85";
      g.fillRect(x - r, y + r * (j * 0.09 - 0.2), 2 * r, 1 + j * r * 0.0035);
    }
  g.restore();
  for (let j = 0; j < 120; j++) {
    const u = rnd() * w,
      v = (0.09 + rnd() * 0.54) * h;
    g.fillStyle = j % 3 ? mid + "23" : "#ffd9b922";
    g.beginPath();
    g.moveTo(u, v);
    g.lineTo(u + 50 + rnd() * 460, v - 12 * rnd());
    g.lineTo(u - rnd() * 360, v + rnd() * 7);
    g.fill();
  }
  if (menu)
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < w; i += 19 + j * 9) {
        const height = h * (0.24 + j * 0.086 + rnd() * 0.33),
          b = 20 + rnd() * 35;
        g.fillStyle = ["#31173285", "#17142ccc", "#0b101e"][j];
        g.fillRect(i, height, b, h);
        g.fillRect(i + 5, height - 17, b * 0.64, 23);
        g.fillRect(i + 7, height - 42, 2, 47);
        for (let k = 0; k < 14; k++) {
          g.fillStyle = rnd() > 0.5 ? "#ff623066" : "#87c6ff55";
          if (rnd() > 0.5)
            g.fillRect(i + 2, height + 5 + k * 10, b * rnd() * 0.87, 2);
        }
      }
    }
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
