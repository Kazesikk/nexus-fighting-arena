import { test, expect } from "@playwright/test";
test("last roster page, motion playback and final arena", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  const click = async (name: string) =>
    page
      .locator("button")
      .filter({ hasText: name })
      .first()
      .click({ timeout: 20000 });
  const enter = () => page.keyboard.press("Enter");
  const back = () => page.keyboard.press("Escape");
  await page.goto("/?webgl");
  await click("Career");
  await click("Banner");
  await click("Return");
  await click("Fighters");
  await click("Outfit");
  await expect(page.getByText("Nightfall")).toBeVisible();
  await click("Motion library");
  await expect(page.getByText(/001 \/ 100/)).toBeVisible();
  await click("Combos");
  await expect(page.getByText("combo0")).toBeVisible();
  await click("Rotate");
  await back();
  await back();
  await click("Fight Modes");
  await click("Two Player");
  await enter();
  await page.getByTitle("Previous roster page").click();
  await click("Genesis");
  await expect(
    page.getByRole("heading", { name: "Genesis", exact: true }),
  ).toBeVisible();
  await enter();
  await enter();
  await page.getByTitle("Previous stages").click();
  await click("Championship Stadium");
  await enter();
  await expect(page.locator(".hud")).toContainText("Genesis");
  await enter();
  await page.keyboard.press("Numpad4");
  await expect(page.locator(".sidebars").first().locator("b")).not.toHaveText(
    "100%",
  );
  expect(errors).toEqual([]);
});
