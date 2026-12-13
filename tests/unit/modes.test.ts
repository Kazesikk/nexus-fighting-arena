import { it, expect } from "vitest";
import { Circuit } from "../../src/combat/circuit";
import { Match, rules } from "../../src/combat/match";
import { modes } from "../../src/content";
const make = (mode: string) => new Circuit({ ...rules, mode }, [0, 1, 2, 3], 0);
for (const [mode] of modes)
  it(mode + " accepts a result and advances correctly", () => {
    const r = make(mode);
    r.init();
    const m = new Match(r.ids, r.rules);
    m.p[0].hp = 64;
    m.p[0].best = 3;
    const outcome = r.record(m, 0);
    if (r.path || r.tournament) {
      expect(outcome).toBe("next");
      r.advance();
    } else if (mode === "Challenges") expect(outcome).toBe("clear");
    else expect(outcome).toBe("done");
    if (mode === "Survival") expect(r.hp).toBe(64);
    if (mode === "Time Attack") {
      m.remaining = 0;
      expect(r.record(m, 0)).toBe("lost");
    }
  });
it("propagates actual winners through an eight-person draw", () => {
  const r = make("Tournament");
  r.size = 8;
  r.init();
  for (let n = 0; n < 7; n++) {
    const m = new Match(r.ids, r.rules);
    const result = r.record(m, 1);
    if (n !== 6) {
      expect(result).toBe("next");
      r.advance();
    } else expect(result).toBe("champion");
  }
  expect(r.next).toEqual([7]);
});
it("changes opponents by story branch", () => {
  const r = make("Story");
  r.branch = 1;
  r.init();
  expect(r.ids[1]).toBe(4);
  const s = make("Story");
  s.branch = 2;
  s.init();
  expect(s.ids[1]).toBe(5);
});
it("completes multi-bout ladders and stops after defeat", () => {
  for (const mode of ["Arcade", "Story", "Boss Rush"]) {
    const r = make(mode);
    r.init();
    const m = new Match(r.ids, r.rules);
    for (let i = 0; i < r.line.length - 1; i++) {
      expect(r.record(m, 0)).toBe("next");
      r.advance();
    }
    expect(r.record(m, 0)).toBe("clear");
    const s = make(mode);
    s.init();
    expect(s.record(m, 1)).toBe("lost");
  }
});
it("simulates one minute of combat inside a generous regression budget", () => {
  const t = performance.now();
  for (let j = 0; j < 20; j++) {
    const m = new Match([j % 8, (j + 3) % 8], { ...rules, mode: "AI vs AI" });
    for (let i = 0; i < 3600; i++) m.step([0, 0]);
  }
  expect(performance.now() - t).toBeLessThan(2500);
});
