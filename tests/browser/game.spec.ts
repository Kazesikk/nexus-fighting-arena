import { test, expect } from "@playwright/test";
test("loads production assets, lands an attack and persists profile choices", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/?webgl");
  const press = async (s: string) =>
    page.getByText(s, { exact: true }).first().click();
  await press("Fight Modes");
  await page.getByText("Training", { exact: false }).first().click();
  await page.getByText(/Choose fighters/i).click();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(page.locator(".hud")).toBeVisible();
  await page.keyboard.press("u");
  await expect(page.locator(".right.sidebars b")).not.toHaveText("100%");
  await page.keyboard.press("Escape");
  await press("Move list");
  await expect(page.getByText("How to play")).toBeVisible();
  await page.keyboard.press("Escape");
  await press("Main menu");
  await press("Settings");
  await page.getByText("High contrast", { exact: false }).click();
  await expect(page.locator("body")).toHaveClass(/contrast/);
  await page.reload();
  await expect(page.locator("body")).toHaveClass(/contrast/);
  await press("Quick Play");
  await expect(page.locator(".hud")).toBeVisible();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await page.getByText(/Resume/i).click();
  await expect(page.locator(".hud")).toBeVisible();
  expect(errors).toEqual([]);
});
