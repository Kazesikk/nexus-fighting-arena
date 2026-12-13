import type { Match, Rules } from "./match";
import { roster, stages } from "../content";
export const tasks = [
  "Land a three-hit chain",
  "Parry one strike",
  "Use five jumps or dashes",
  "Win with your signature art",
];
export const story = [
  [
    "The warning",
    "A flare from the transit tower splits the sky. A voice on the emergency channel says, “The last gate is failing. Choose whose signal gets through.”",
  ],
  [
    "The bargain",
    "Nyx holds up a mirror. “I could let every lost voice through. I cannot promise what else will follow.”",
  ],
  [
    "The lock",
    "Atlas guards the mountain relay. “Seal the gate and we lose everyone on the far side. Open it and we could lose this city.”",
  ],
  [
    "The last crossing",
    "Nexus steps out of the breach. “I have seen the end of both roads. Show me a third.”",
  ],
];
export class Circuit {
  leg = 0;
  hp = 100;
  line: number[] = [];
  entrants: number[] = [];
  next: number[] = [];
  branch = 0;
  task = 0;
  size = 4;
  elapsed = 0;
  first = 0;
  won = 0;
  constructor(
    public rules: Rules,
    public ids: number[],
    public arena: number,
  ) {}
  get mode() {
    return this.rules.mode;
  }
  get tournament() {
    return this.mode === "Tournament";
  }
  get path() {
    return ["Arcade", "Story", "Survival", "Boss Rush"].includes(this.mode);
  }
  get objective() {
    return tasks[this.task];
  }
  init() {
    const n = this.ids[0],
      r = this.rules;
    this.first = r.level;
    if (
      this.path ||
      ["Challenges", "Time Attack", "Tournament", "Randomizer"].includes(r.mode)
    )
      r.wins = 1;
    if (this.mode === "Arcade")
      this.line = [(n + 1) % 7, (n + 2) % 7, (n + 4) % 7, 5, 7];
    if (this.mode === "Story") this.line = [this.branch === 1 ? 4 : 5, 7];
    if (this.mode === "Boss Rush") this.line = [3, 5, 7];
    if (this.mode === "Survival") this.line = [(n + 1) % roster.length];
    if (this.mode === "Time Attack") r.time = 30;
    if (this.mode === "Challenges") r.time = 45;
    if (this.tournament)
      this.entrants = Array.from({ length: this.size }, (_, i) => i);
    this.prepare();
  }
  prepare() {
    if (this.path) {
      this.ids[1] = this.line[this.leg];
      if (this.ids[1] === this.ids[0])
        this.ids[1] = (this.ids[1] + 1) % roster.length;
      this.rules.level = Math.min(
        6,
        this.first +
          Math.floor(this.leg / 2) +
          (this.mode === "Boss Rush" ? 2 : 0),
      );
      if (this.mode === "Story")
        this.arena = this.leg === 0 ? (this.branch === 1 ? 3 : 1) : 4;
    }
    if (this.tournament) {
      this.ids[0] = this.entrants[0];
      this.ids[1] = this.entrants[1];
    }
  }
  record(m: Match, w: number) {
    const a = m.p[0];
    this.elapsed += m.t;
    if (this.mode === "Time Attack" && m.remaining <= 0) return "lost";
    if (this.mode === "Challenges")
      return [
        a.best >= 3,
        a.perfect > 0,
        a.moves >= 5,
        w === 0 && a.lastHit >= 3,
      ][this.task]
        ? "clear"
        : "lost";
    if (this.tournament) {
      if (w === 2) return "retry";
      this.next.push(this.entrants[w]);
      this.entrants.splice(0, 2);
      if (this.entrants.length === 0) {
        if (this.next.length === 1) return "champion";
        this.entrants = this.next;
        this.next = [];
      }
      this.leg++;
      return "next";
    }
    if (!this.path) return "done";
    if (w !== 0) return "lost";
    this.won++;
    this.leg++;
    if (this.mode === "Survival") {
      this.hp = a.hp;
      this.line.push((this.ids[1] + 1) % roster.length);
    }
    return this.leg < this.line.length ? "next" : "clear";
  }
  advance() {
    if (this.path) this.arena = (this.arena + 1) % stages.length;
    this.prepare();
  }
  goalMet(m: Match) {
    return (
      this.mode === "Challenges" &&
      [m.p[0].best >= 3, m.p[0].perfect > 0, m.p[0].moves >= 5, false][
        this.task
      ]
    );
  }
}
