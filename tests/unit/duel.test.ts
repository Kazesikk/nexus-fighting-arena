import { describe, it, expect } from "vitest";
import { Match, K, rules, attacks } from "../../src/combat/match";
import { roster } from "../../src/content";
const duel = (id = 0) => {
  const game = new Match([id, 1], { ...rules, mode: "Two Player" });
  game.p[0].x = -0.45;
  game.p[1].x = 0.45;
  return game;
};
const tick = (m: Match, n: number, a = 0, b = 0) => {
  while (n-- > 0) m.step([a, b]);
};
describe("fixed-step combat", () => {
  it("awards both hits when attacks make contact on the same frame", () => {
    const m = duel(1);
    tick(m, 10, K.Light, K.Light);
    expect(m.p.map((p) => p.hits)).toEqual([1, 1]);
    expect(m.p[0].hp).toBeLessThan(100);
    expect(m.p[0].hp).toEqual(m.p[1].hp);
  });
  it("ignores keyboard input on CPU sides during hit stop", () => {
    const m = new Match([0, 1], { ...rules, mode: "AI vs AI" });
    m.freeze = 1;
    tick(m, 1, K.Ult, K.Light);
    expect(m.p.map((p) => p.buffer)).toEqual([0, 0]);
  });
  it("trades range for recovery and enforces meter cost", () => {
    const m = duel();
    tick(m, 1, K.Ult);
    expect(m.p[0].attack).toBe(-1);
    tick(m, 6, K.Light);
    expect(m.p[1].hp).toBeLessThan(100);
    const far = duel();
    far.p[1].x = 4;
    tick(far, 24, K.Heavy);
    expect(far.p[1].hp).toBe(100);
  });
  it("rewards parry timing and drains sustained guard", () => {
    const m = duel();
    tick(m, 3, K.Light);
    tick(m, 5, 0, K.Guard);
    expect(m.p[1].perfect).toBe(1);
    const g = duel();
    tick(g, 18, K.Medium, K.Guard);
    expect(g.p[1].hp).toBe(100);
    expect(g.p[1].guard).toBeLessThan(100);
  });
  it("cancels a buffered chain and ends it on timeout", () => {
    const m = duel();
    tick(m, 7, K.Light);
    tick(m, 18, K.Medium);
    expect(m.p[0].best).toBe(2);
    tick(m, 70);
    expect(m.p[0].combo).toBe(0);
  });
  it("switches partners with health and cooldown", () => {
    const m = duel();
    m.opt.mode = "Tag Team";
    m.p[0].reserveId = 1;
    m.p[0].hp = 24;
    tick(m, 1, K.Tag);
    expect(m.p[0].hp).toBe(100);
    expect(m.p[0].reserve).toBe(24);
  });
  for (const [id, r] of roster.entries())
    it("exercises all attack definitions for " + r[0], () => {
      for (const [j, action] of attacks[id].entries()) {
        const m = duel(id);
        m.p[0].attack = j;
        tick(m, action.start + 2);
        expect(m.p[1].hp, action.clip).toBeLessThan(100);
      }
    });
  for (let level = 0; level < 7; level++)
    it("resolves deterministic CPU battles L" + level, () => {
      const run = () => {
        const m = new Match([0, 1], { ...rules, level, mode: "AI vs AI" });
        tick(m, 6000);
        expect(m.winner).toBeGreaterThanOrEqual(0);
        expect(m.p[0].hits + m.p[1].hits).toBeGreaterThan(0);
        return m.p.map((p) => [p.hp, p.energy, p.hits]);
      };
      expect(run()).toEqual(run());
    });
});
