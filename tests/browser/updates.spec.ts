import { test, expect } from "@playwright/test";

test("standard gamepad attack, controller disconnect and a pending release during training", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // Supply an isolated virtual controller and trigger just the 90-second version check on demand.
  await page.addInitScript(() => {
    const pad = {
      axes: [0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
    };
    Object.defineProperty(navigator, "getGamepads", { value: () => [pad] });
    addEventListener("special", () => {
      pad.buttons[3].pressed = true;
    });
    addEventListener("gamepaddisconnected", () => {
      pad.buttons[3].pressed = false;
    });
    const interval = window.setInterval.bind(window);
    window.setInterval = ((
      fn: TimerHandler,
      ms?: number,
      ...args: unknown[]
    ) => {
      if (ms === 90000 && typeof fn === "function")
        addEventListener("check-release", () => fn(...args));
      return interval(fn, ms, ...args);
    }) as typeof window.setInterval;
  });
  await page.route("**/version.json", (route) =>
    route.fulfill({ json: { stamp: "build-next", version: "9.0.0-test" } }),
  );
  await page.goto("/?webgl");
  const click = async (name: string) =>
    page.locator("button").filter({ hasText: name }).first().click();
  const enter = () => page.keyboard.press("Enter");
  await click("Settings");
  // High -> Ultra -> Cinematic -> Competitive. Hold render resolution constant.
  for (let n = 0; n < 3; n++) await click("Preset");
  await click("Adaptive resolution");
  await click("Performance overlay");
  await click("High contrast");
  await page.keyboard.press("Escape");
  await click("Fight Modes");
  await click("Training");
  await click("Choose fighters");
  await enter();
  await enter();
  await enter();
  await expect(page.locator(".hud")).toBeVisible();
  await enter();
  await expect(page.locator("#stats")).toContainText("LOD 1");
  const response = page.waitForResponse("**/version.json");
  await page.evaluate(() => window.dispatchEvent(new Event("check-release")));
  await response;
  await page.evaluate(() => window.dispatchEvent(new Event("special")));
  await expect(page.locator(".right.sidebars b")).not.toHaveText("100%");
  await page.evaluate(() =>
    window.dispatchEvent(new Event("gamepaddisconnected")),
  );
  await expect(page.getByRole("heading", { name: "Paused" })).toBeVisible();
  await click("Main menu");
  await expect(page.locator("footer")).toContainText("Update available");
  await click("Extras");
  await Promise.all([
    page.waitForEvent("load"),
    click("Apply update 9.0.0-test"),
  ]);
  await expect(page.getByText("Quick Play", { exact: true })).toBeVisible();
  await expect(page.locator("body")).toHaveClass(/contrast/);
  expect(errors).toEqual([]);
});
