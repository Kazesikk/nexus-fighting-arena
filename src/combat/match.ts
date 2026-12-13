import { roster } from "../content";
export const enum K {
  Left = 1,
  Right = 2,
  Jump = 4,
  Down = 8,
  Light = 16,
  Medium = 32,
  Heavy = 64,
  Guard = 128,
  Art = 256,
  Super = 512,
  Ult = 1024,
  Dash = 2048,
  Tag = 4096,
}
export type Rules = {
  mode: string;
  level: number;
  time: number;
  wins: number;
  regen: number;
  power: number;
  bot: number;
};
export type Event = {
  type: string;
  side: number;
  x: number;
  y: number;
  n: number;
};
export const rules: Rules = {
  mode: "Single Player",
  level: 2,
  time: 90,
  wins: 2,
  regen: 1,
  power: 1,
  bot: 0,
};
const profiles = [
  // startup, active, recovery, damage, reach, push, cost, cooldown, launch
  [5, 4, 10, 5, 1.17, 0.09, 0, 0, 0],
  [9, 4, 14, 8, 1.32, 0.19, 0, 0, 0],
  [14, 6, 20, 13, 1.55, 0.42, 0, 0, 3],
  [12, 7, 18, 11, 3.8, 0.47, 0, 110, 0],
  [10, 6, 19, 12, 1.5, 0.18, 0, 95, 5],
  [8, 9, 16, 10, 1.61, 0.3, 0, 85, 0],
  [8, 6, 17, 9, 1.58, 0.29, 0, 70, 2],
  [16, 8, 21, 15, 2.44, 0.32, 0, 155, 4],
  [10, 5, 15, 10, 1.42, 0.51, 0, 88, 0],
  [16, 8, 24, 20, 4.7, 0.67, 40, 120, 1],
  [14, 8, 18, 19, 1.9, 0.26, 40, 90, 6],
  [20, 6, 19, 22, 2.68, 0.64, 40, 140, 4],
  [26, 10, 22, 34, 4.3, 0.73, 100, 150, 5],
  [24, 9, 19, 39, 2.32, 0.89, 100, 150, 7],
];
export const attacks = roster.map((r, i) =>
  profiles.map(
    ([start, active, end, damage, range, push, cost, cd, launch], j) => ({
      clip: ["jab", "cross", "kick"][j] ?? "art" + (j - 3),
      start: Math.max(4, Math.round(start * (1.0 - (r[6] - 1) * 0.52))),
      active,
      end: Math.max(6, Math.round(end * (1.0 - (r[6] - 1) * 0.5))),
      damage: damage * (1 + (r[7] - 1) * 0.55),
      range: range * (j <= 2 ? 1 : 0.92 + ((i * 3 + j) % 5) * 0.043),
      push,
      cost,
      cd: Math.floor(cd / r[6]),
      launch,
      low: j === 6 || j === 11,
      advance: j === 5 || j === 10 || j === 12 ? 0.097 : 0,
    }),
  ),
);
export const clamp = (n: number, a = 0, b = 100) => Math.min(b, Math.max(a, n));
export class Body {
  x: number;
  y = 0;
  vy = 0;
  px: number;
  py = 0;
  dir: number;
  hp = 100;
  stamina = 100;
  guard = 100;
  energy = 25;
  combo = 0;
  chain = 0;
  best = 0;
  damage = 0;
  hits = 0;
  blocks = 0;
  perfect = 0;
  clip = "idle";
  frame = 0;
  attack = -1;
  age = 0;
  landed = false;
  stun = 0;
  dash = 0;
  invuln = 0;
  double = false;
  airdash = false;
  hold = 0;
  last = 0;
  buffer = 0;
  ttl = 0;
  cd = Array(14).fill(0) as number[];
  brain = 0;
  wait = 0;
  history: string[] = [];
  tagCD = 0;
  reserve = 100;
  reserveId: number;
  assist = 0;
  taps = [-100, -100];
  moves = 0;
  lastHit = -1;
  low = false;
  constructor(
    public id: number,
    public side: number,
    partner?: number,
  ) {
    this.x = this.px = side ? 1.44 : -1.44;
    this.dir = side ? -1 : 1;
    this.reserveId = partner ?? id;
  }
  pose(name: string, reset = false) {
    if (this.clip !== name || reset) this.frame = 0;
    this.clip = name;
  }
}
export class Match {
  p: Body[];
  t = 0;
  remaining: number;
  freeze = 0;
  cinema = 0;
  events: Event[] = [];
  winner = -1;
  private streams = [0, 0];
  private masks = [0, 0];
  private controlled(side: number) {
    return (
      this.opt.mode === "AI vs AI" ||
      (side === 1 &&
        this.opt.mode !== "Two Player" &&
        this.opt.mode !== "Tournament")
    );
  }
  constructor(
    ids: number[],
    public opt: Rules,
    public seed = 104729,
  ) {
    this.p = [new Body(ids[0], 0, ids[2]), new Body(ids[1], 1, ids[3])];
    this.remaining = opt.time * 60;
    // Give each fighter a reproducible stream independent of left/right order.
    for (const p of this.p) {
      const other = this.p[1 - p.side];
      this.streams[p.side] =
        Math.imul(seed + 31 * opt.level + 1, 0x9e3779b1) ^
        Math.imul(1 + p.id, 0x85ebca6b) ^
        Math.imul(1 + other.id, 0xc2b2ae35) ^
        (p.id === other.id ? p.side : 0);
    }
  }
  rand(side: number) {
    this.streams[side] =
      (Math.imul(this.streams[side], 1664525) + 1013904223) >>> 0;
    return this.streams[side] / 4294967296;
  }
  emit(type: string, b: Body, n = 0) {
    this.events.push({ type, side: b.side, x: b.x, y: b.y + 1.26, n });
  }
  cpu(b: Body, o: Body) {
    const level = this.opt.level;
    if (--b.wait > 0) return b.brain;
    b.wait = 9 + (6 - level) * 4 + Math.floor(this.rand(b.side) * 7);
    const d = Math.abs(b.x - o.x),
      f = b.dir > 0 ? K.Right : K.Left,
      away = f === K.Left ? K.Right : K.Left;
    const r = this.rand(b.side),
      style = b.id % 7;
    if (r < 0.055 * (6 - level)) return (b.brain = 0);
    if (b.hp < 32 && b.reserve > 52 && !b.tagCD && this.opt.mode === "Tag Team")
      return (b.brain = K.Tag);
    if (
      d < 2.1 &&
      o.attack >= 0 &&
      b.guard > 18 &&
      this.rand(b.side) < 0.23 + level * 0.079 + (style === 2 ? 0.12 : 0)
    )
      return (b.brain = K.Guard | (o.low ? K.Down : 0));
    if (d < 3.6 && b.energy >= 100 && r > 0.34) return (b.brain = K.Ult);
    if (b.energy >= 40 && r > 0.69 && d < 4) return (b.brain = K.Super);
    if (!b.cd[3] && d > 1.3 && d < 3.77 && r < (style === 1 ? 0.79 : 0.47))
      return (b.brain = K.Art);
    if (d > 1.15)
      return (b.brain =
        f | (d > 2.2 && r > 0.53 ? K.Dash : r < 0.19 ? K.Jump : 0));
    if (r < 0.16) return (b.brain = away | (style === 3 ? K.Dash : K.Guard));
    if (b.combo && level > 2)
      return (b.brain = b.combo === 1 ? K.Medium : K.Heavy);
    return (b.brain = [
      K.Light,
      K.Medium,
      K.Heavy,
      K.Art | f,
      K.Art | K.Down,
      K.Light,
      K.Heavy,
    ][Math.floor(this.rand(b.side) * 7)]);
  }
  step(input: number[]) {
    this.events.length = 0;
    if (this.winner >= 0) return;
    if (this.freeze > 0) {
      this.freeze--;
      for (const b of this.p) {
        if (this.controlled(b.side)) continue;
        b.buffer |= input[b.side] & ~b.last;
        b.ttl = 8;
      }
      return;
    }
    this.t++;
    if (this.cinema) this.cinema--;
    const training = this.opt.mode === "Training";
    const [a, b] = this.p;
    for (const p of this.p) {
      const o = this.p[1 - p.side];
      let mask = input[p.side];
      if (this.controlled(p.side)) {
        mask =
          training && this.opt.bot < 3
            ? [0, K.Guard, K.Jump | K.Light][this.opt.bot]
            : this.cpu(p, o);
      }
      this.masks[p.side] = mask;
    }
    // Read a common pre-step snapshot for facing, input decisions and simultaneous contact.
    const ax = a.x,
      bx = b.x;
    this.update(a, b, this.masks[0], bx);
    this.update(b, a, this.masks[1], ax);
    if (Math.abs(a.x - b.x) < 0.8 && Math.abs(a.y - b.y) < 0.94) {
      const mid = clamp((a.x + b.x) * 0.5, -5.15, 5.15),
        side = a.x === b.x ? (ax > bx ? 1 : -1) : a.x > b.x ? 1 : -1;
      a.x = mid + side * 0.4;
      b.x = mid - side * 0.4;
    }
    const left = this.connects(a, b),
      right = this.connects(b, a);
    const j = b.attack,
      healthB = b.hp;
    if (left) this.strike(a, b, a.attack, a.hp);
    if (right) this.strike(b, a, j, healthB);
    if (training) {
      for (const p of this.p) {
        p.energy = p.guard = p.stamina = 100;
        p.cd.fill(0);
        if (p.hp <= 0 || (!p.stun && !this.p[1 - p.side].chain)) p.hp = 100;
      }
      return;
    }
    if (this.opt.mode === "Tag Team")
      for (const p of this.p) if (p.hp <= 0 && p.reserve > 0) this.switch(p);
    if (--this.remaining <= 0 || !a.hp || !b.hp) {
      const val = (p: Body) =>
        p.hp + (this.opt.mode === "Tag Team" ? p.reserve : 0);
      this.winner = val(a) === val(b) ? 2 : val(a) > val(b) ? 0 : 1;
      for (const p of this.p) {
        p.y = 0;
        p.pose(this.winner === p.side ? "win" : "down");
        p.attack = -1;
      }
      this.emit("end", a);
    }
  }
  switch(p: Body) {
    [p.id, p.reserveId] = [p.reserveId, p.id];
    [p.hp, p.reserve] = [p.reserve, p.hp];
    p.stun = 0;
    p.invuln = 26;
    p.tagCD = 240;
    p.cd.fill(0);
    p.attack = -1;
    p.pose("enter");
    this.emit("tag", p);
  }
  update(p: Body, o: Body, m: number, opponentX = o.x) {
    const style = roster[p.id],
      f = p.dir > 0 ? K.Right : K.Left,
      back = f === K.Left ? K.Right : K.Left;
    const dx = Number(!!(m & K.Right)) - Number(!!(m & K.Left));
    let edge = m & ~p.last;
    p.last = m;
    for (let i = 0; i < 2; i++)
      if (edge & (1 << i)) {
        if (this.t - p.taps[i] < 14) edge |= K.Dash;
        p.taps[i] = this.t;
      }
    if (edge) {
      p.history.unshift(edge.toString());
      p.history.length = Math.min(7, p.history.length);
    }
    if (
      edge &
      (K.Light |
        K.Medium |
        K.Heavy |
        K.Art |
        K.Super |
        K.Ult |
        K.Dash |
        K.Jump |
        K.Tag)
    ) {
      p.buffer = m | edge;
      p.ttl = 8;
    }
    if (--p.ttl < 0) p.buffer = 0;
    p.px = p.x;
    p.py = p.y;
    p.frame++;
    if (p.chain && !--p.chain) p.combo = 0;
    if (p.tagCD) p.tagCD--;
    if (p.invuln) p.invuln--;
    p.cd.forEach((v, j) => {
      if (v) p.cd[j]--;
    });
    p.stamina = clamp(
      p.stamina + (p.id % 8 === 6 ? 0.64 : 0.32) * this.opt.regen,
    );
    p.energy = clamp(p.energy + 0.047 * this.opt.regen);
    if (!p.hold) p.guard = clamp(p.guard + 0.23 * this.opt.regen);
    p.vy -= 0.36;
    p.y = Math.max(0, p.y + p.vy / 60);
    if (p.y === 0) {
      p.vy = 0;
      p.double = false;
      p.airdash = false;
    }
    if (p.stun) {
      p.stun--;
      if (m & K.Guard && edge & K.Heavy && p.energy >= 40) {
        p.stun = 0;
        p.energy -= 40;
        p.invuln = 24;
        o.stun = 19;
        o.attack = -1;
        o.pose("hit");
        o.combo = 0;
        p.buffer = 0;
        this.emit("break", p);
      } else return;
    }
    if (p.dash) {
      p.x = clamp(p.x + Math.sign(p.dash) * 0.127, -5.55, 5.55);
      p.dash -= Math.sign(p.dash);
      return;
    }
    if (p.attack >= 0) {
      const move = attacks[p.id][p.attack];
      p.age++;
      if (p.age < move.start)
        p.x = clamp(p.x + p.dir * move.advance, -5.55, 5.55);
      const cancel =
        p.landed &&
        p.age >= move.start + 2 &&
        p.attack < 3 &&
        p.buffer &
          (K.Art |
            K.Super |
            K.Ult |
            (p.attack < 2 ? K.Heavy : 0) |
            (p.attack === 0 ? K.Medium : 0));
      if (!cancel && p.age < move.start + move.active + move.end) return;
      p.attack = -1;
    }
    if (opponentX !== p.x) p.dir = opponentX > p.x ? 1 : -1;
    const q = p.buffer;
    p.hold = m & K.Guard && !p.y ? p.hold + 1 : 0;
    if (p.hold) {
      const shield = m & K.Art && p.energy > 0.3;
      if (shield) p.energy -= 0.25;
      p.pose(shield ? "shield" : m & K.Down ? "low" : "block");
      p.buffer = 0;
      return;
    }
    if (
      q & K.Tag &&
      this.opt.mode === "Tag Team" &&
      !p.tagCD &&
      p.reserve > 0
    ) {
      this.switch(p);
      p.buffer = 0;
      return;
    }
    if (q & K.Jump && (!p.y || (!p.double && [0, 4, 6].includes(p.id % 8)))) {
      p.double = !!p.y;
      p.vy = p.double ? 5.75 : 7.3;
      p.y += 0.01;
      p.pose(p.double ? "double" : "jump", true);
      p.buffer = 0;
      p.moves++;
    } else if (q & K.Dash && p.stamina >= 18 && !p.airdash) {
      p.dash = (dx || p.dir) * 9;
      p.stamina -= 18;
      p.buffer = 0;
      p.airdash = !!p.y;
      p.moves++;
      if (p.id === 0) p.energy = clamp(p.energy + 5);
      if (p.id > 0 && p.id % 8 === 0) p.guard = clamp(p.guard + 8);
      if (p.dash * p.dir < 0) {
        p.invuln = p.id % 8 === 4 ? 12 : 7;
        p.pose("evade", true);
      } else p.pose(p.airdash ? "glide" : "dash", true);
      return;
    }
    let j =
      q & K.Ult
        ? 12 + Number(!!(q & K.Down))
        : q & K.Super
          ? 9 + (q & K.Down ? 2 : q & f ? 1 : 0)
          : q & K.Art
            ? 3 +
              (q & K.Light
                ? 5
                : p.y
                  ? 4
                  : q & K.Down
                    ? 3
                    : q & back
                      ? 2
                      : q & f
                        ? 1
                        : 0)
            : q & K.Heavy
              ? 2
              : q & K.Medium
                ? 1
                : q & K.Light
                  ? 0
                  : -1;
    if (j >= 0) {
      const a = attacks[p.id][j];
      if (!p.cd[j] && p.energy >= a.cost) {
        p.energy -= a.cost;
        p.cd[j] = a.cd;
        p.buffer = 0;
        p.attack = j;
        p.age = 0;
        p.landed = false;
        p.low = a.low || (!!(m & K.Down) && j < 3);
        let clip = a.clip;
        if (j < 3) {
          const stance = p.y
            ? "air"
            : p.low
              ? "crouch"
              : dx === p.dir
                ? "step"
                : dx
                  ? "turn"
                  : "";
          clip = stance + a.clip;
        } else if (p.combo) clip = "chain" + (j - 3);
        p.pose(clip, true);
        this.emit("start", p, j);
        if (j >= 12) this.cinema = 42;
        return;
      }
    }
    if (!p.y && m & K.Down) {
      p.pose("duck");
      return;
    }
    p.x = clamp(p.x + dx * 0.059 * style[6], -5.55, 5.55);
    if (p.y) {
      if (!["jump", "double"].includes(p.clip)) p.pose("jump");
    } else if (["jump", "double"].includes(p.clip)) p.pose("land");
    else if (p.clip !== "land" || p.frame > 9 || dx)
      p.pose(dx ? (dx === p.dir ? "walk" : "reverse") : "idle");
  }
  connects(p: Body, o: Body) {
    if (p.attack < 0 || p.landed || o.invuln) return;
    const j = p.attack,
      a = attacks[p.id][j];
    if (
      p.age < a.start ||
      p.age >= a.start + a.active ||
      Math.abs(p.x - o.x) > a.range ||
      Math.abs(p.y - o.y) > (a.launch > 3 ? 1.9 : 1.04) ||
      (o.x - p.x) * p.dir < -0.1
    )
      return;
    if (o.clip === "duck" && j === 0 && !p.low) return;
    return true;
  }
  strike(p: Body, o: Body, j: number, attackerHP: number) {
    const a = attacks[p.id][j];
    p.landed = true;
    const guarding = o.hold && (!p.low || ["shield", "low"].includes(o.clip));
    if (guarding) {
      o.blocks++;
      if (o.hold <= 5) {
        o.perfect++;
        o.pose("parry");
        o.energy = clamp(o.energy + (o.id % 8 === 7 ? 23 : 12));
        p.stun = 22;
        p.attack = -1;
        p.pose("hit");
        this.emit("parry", o);
        this.freeze = 4;
        return;
      }
      const shield = o.clip === "shield";
      o.guard = clamp(
        o.guard - a.damage * (shield ? 0.34 : o.id % 8 === 3 ? 1.03 : 1.74),
      );
      if (o.guard > 0) {
        if (j >= 3 && !shield) o.hp = Math.max(1, o.hp - a.damage * 0.08);
        this.emit("block", o);
        return;
      }
      this.emit("break", o);
    }
    let dmg =
      (a.damage *
        this.opt.power *
        (p.id % 8 === 1 && attackerHP < 50 ? 1.18 : 1) *
        Math.max(0.55, 1 - p.combo * 0.07)) /
      (1 + (roster[o.id][8] - 1) * 0.52);
    o.hp = clamp(o.hp - dmg);
    p.lastHit = j;
    p.damage += dmg;
    p.hits++;
    p.combo++;
    p.best = Math.max(p.best, p.combo);
    p.chain = 39;
    o.stun = guarding
      ? 44
      : j === 0
        ? 14
        : j === 1
          ? 18
          : p.id % 8 === 2 && j >= 3
            ? 30
            : 22;
    o.attack = -1;
    o.dash = 0;
    o.hold = 0;
    o.buffer = 0;
    o.pose("hit", true);
    o.x = clamp(
      o.x + p.dir * (p.id % 8 === 5 && j === 2 ? -0.23 : a.push),
      -5.55,
      5.55,
    );
    o.vy = a.launch;
    o.energy = clamp(o.energy + dmg * 0.72);
    p.energy = clamp(p.energy + (j < 9 ? dmg * 1.14 : 0));
    this.freeze = Math.max(this.freeze, j >= 9 ? 7 : j >= 2 ? 4 : 2);
    this.emit("hit", o, j);
  }
}
