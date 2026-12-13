import { sound } from "../audio";
import { clear } from "../input";
export let actions: (() => void)[] = [];
export const screen = document.querySelector<HTMLElement>("#screen")!;
export const fx = document.querySelector<HTMLElement>("#fx")!;
let focus = 0;
export const esc = (s: string) =>
  String(s).replace(
    /[&<>"]/g,
    (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]!,
  );
export function btn(
  label: string,
  fn: () => void,
  cls = "secondary",
  title = "",
) {
  const index = actions.push(fn) - 1;
  return `<button data-index="${index}" class="${cls}" title="${esc(title)}">${label}</button>`;
}
export const major = (label: string, fn: () => void) =>
  btn(label + " &nbsp; »", fn, "major");
export function foot(label: string, home = false) {
  return `<footer><span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>Enter</kbd> Select</span>${home ? "" : "<span><kbd>Esc</kbd> Back</span>"}<small>${label}</small></footer>`;
}
export const heading = (k: string, h: string) =>
  `<div class="eyebrow">${k}</div><h1>${h}</h1>`;
let back: (() => void) | undefined;
export function open(
  cls: string,
  html: () => string,
  exit?: () => void,
  index = 0,
) {
  clear();
  actions = [];
  fx.innerHTML = "";
  back = exit;
  screen.className = cls;
  screen.innerHTML = "<main>" + html() + "</main>";
  select(index);
}
export function select(i: number) {
  const rows = screen.querySelectorAll("button");
  if (!rows.length) return;
  rows.forEach((b) => b.classList.remove("active"));
  focus = (i + rows.length) % rows.length;
  const row = rows[focus];
  row.classList.add("active");
  row.scrollIntoView({ block: "nearest", inline: "nearest" });
}
export function navigate(key: string) {
  const rows = screen.querySelectorAll("button");
  if (key === "Escape") {
    sound();
    back?.();
    return;
  }
  if (!rows.length) return;
  if (key === "Enter" || key === "Space") {
    sound("go");
    rows[focus].click();
    return;
  }
  if (key === "Tab") {
    select(focus + 1);
    return;
  }
  const dir = ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].indexOf(key);
  if (dir < 0) return;
  const loc = (b: Element) => {
    const r = b.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  };
  const [x, y] = loc(rows[focus]);
  let best = Infinity,
    index = focus + (dir >= 2 ? 1 : -1);
  rows.forEach((b, j) => {
    const [u, v] = loc(b),
      du = u - x,
      dv = v - y;
    const along = (dir % 2 ? dv : du) * (dir >= 2 ? 1 : -1),
      cross = Math.abs(dir % 2 ? du : dv);
    if (along > 3 && along + cross * 3 < best) {
      best = along + cross * 3;
      index = j;
    }
  });
  sound();
  select(index);
}
screen.addEventListener("pointermove", (e) => {
  const b = (e.target as Element).closest("button");
  if (b && Number(b.dataset.index) !== focus) {
    select(Number(b.dataset.index));
    sound();
  }
});
screen.addEventListener("click", (e) => {
  const b = (e.target as Element).closest("button");
  if (b) {
    sound();
    actions[Number(b.dataset.index)]?.();
  }
});
