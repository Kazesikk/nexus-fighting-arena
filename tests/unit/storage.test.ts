import { it, expect } from "vitest";
import { apply, save } from "../../src/settings";
it("restores a versioned save and safely rejects invalid data", () => {
  const orig = structuredClone(save);
  apply({ ...orig, xp: 75 });
  expect(save.xp).toBe(75);
  expect(() => apply({ ...orig, kit: [-1] })).toThrow();
  expect(() => apply({ ...orig, hero: 400 })).toThrow();
  expect(() => apply({ ...orig, history: [true] as never[] })).toThrow();
  expect(() =>
    apply({ ...orig, settings: { ...orig.settings, bindings: [["<"], []] } }),
  ).toThrow();
  expect(save.xp).toBe(75);
  apply(orig);
});
