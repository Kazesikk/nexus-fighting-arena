import { settings as S } from "./settings";
const held = new Set<string>(),
  pulse = new Set<string>();
let old: number[] = [];
const globalCodes = [
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Escape",
  "Enter",
  "Space",
  "Tab",
];
const map = [14, 15, 12, 13, 0, 2, 1, 4, 3, 5, 7, 6, 8];
export const short = (code: string) =>
  code
    .replace("Key", "")
    .replace("Arrow", "")
    .replace("Numpad", "N")
    .replace("ShiftLeft", "Shift")
    .replace("Digit", "");
export const clear = () => {
  held.clear();
  pulse.clear();
};
export class Controls {
  bind?: [number, number];
  pads: Gamepad[] = [];
  constructor(
    public menu: (key: string) => void,
    public active: () => boolean,
  ) {
    addEventListener("keydown", (e) => {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.target instanceof HTMLInputElement
      )
        return;
      if (
        globalCodes.includes(e.code) ||
        S.bindings.flat().includes(e.code) ||
        this.bind
      )
        e.preventDefault();
      if (e.repeat) return;
      if (this.bind) {
        const [i, j] = this.bind;
        this.bind = undefined;
        if (!globalCodes.includes(e.code) || e.code.startsWith("Arrow")) {
          const prev = S.bindings[i][j];
          for (const row of S.bindings) {
            const index = row.indexOf(e.code);
            if (index >= 0) row[index] = prev;
          }
          S.bindings[i][j] = e.code;
        }
        this.menu("bound");
        return;
      }
      held.add(e.code);
      pulse.add(e.code);
      this.menu(e.code);
    });
    addEventListener("keyup", (e) => held.delete(e.code));
    addEventListener("blur", () => {
      clear();
      if (this.active()) this.menu("Escape");
    });
    addEventListener("gamepaddisconnected", () => {
      clear();
      if (this.active()) this.menu("Escape");
    });
  }
  poll() {
    this.pads = Array.from(navigator.getGamepads?.() ?? []).filter(
      (g): g is Gamepad => !!g,
    );
    this.pads.forEach((g, i) => {
      const b = g.buttons;
      const keys = [
        "Enter",
        "Escape",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "Escape",
        "",
        "",
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
      ];
      const mask = b.reduce((s, x, j) => s | (x.pressed ? 1 << j : 0), 0);
      keys.forEach((k, j) => {
        if (
          k &&
          mask & (1 << j) &&
          !(old[i] & (1 << j)) &&
          (!this.active() || j === 9)
        )
          this.menu(k);
      });
      old[i] = mask;
    });
  }
  sample() {
    const out = S.bindings.map((row, i) => {
      const pad = this.pads[i];
      let m = row.reduce(
        (acc, k, j) =>
          acc |
          (pulse.has(k) || held.has(k) || pad?.buttons[map[j]]?.pressed
            ? 1 << j
            : 0),
        0,
      );
      if (pad)
        for (const j of [0, 1])
          if (Math.abs(pad.axes[j]) > S.dead / 100)
            m |= 1 << (j * 2 + Number(pad.axes[j] > 0));
      return m;
    });
    pulse.clear();
    return out;
  }
  vibrate(side: number) {
    if (S.vibrate)
      this.pads[side]?.vibrationActuator
        ?.playEffect("dual-rumble", {
          duration: 66,
          strongMagnitude: 0.36,
          weakMagnitude: 0.62,
        })
        .catch(() => {});
  }
}
