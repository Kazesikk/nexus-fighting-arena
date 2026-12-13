import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
let errors = [],
  modes = [];
try {
  const page = await browser.newPage({ viewport: { width: 720, height: 405 } });
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  const click = async (s) =>
    page.locator("button").filter({ hasText: s }).first().click();
  const enter = () => page.keyboard.press("Enter");
  await page.goto(process.env.APP_URL || "http://127.0.0.1:5187/?webgl");
  await click("Settings");
  await click("Resolution %");
  await click("Resolution %");
  await click("Resolution %");
  await click("Skip introductions");
  await page.keyboard.press("Escape");
  for (let i = 0; i < 14; i++) {
    await click("Fight Modes");
    const mode = page.locator(".grid button").nth(i);
    const title = (await mode.innerText()).split("\n")[0];
    await mode.click();
    await enter();
    if (![7, 11].includes(i)) {
      const steps = i === 12 ? 4 : [4, 5, 6, 9].includes(i) ? 1 : 2;
      for (let j = 0; j < steps; j++) {
        if (j === 0)
          await page
            .locator(".tile")
            .nth(i % 8)
            .click();
        await enter();
      }
      if (i !== 5)
        await page
          .locator(".tile.stage")
          .nth(i % 6)
          .click();
      await enter();
    }
    if ([4, 5, 6, 7, 8, 9, 10, 11].includes(i)) await enter();
    await page.locator(".hud").waitFor();
    if (i === 12) {
      await page.keyboard.press("h");
      await page.waitForTimeout(740);
    }
    if (i === 1) {
      await page.keyboard.press("Numpad4");
      await page.waitForTimeout(600);
    }
    await page.keyboard.press("Escape");
    await click("Main menu");
    console.log(i, title);
    modes.push(title);
  }
} finally {
  writeFileSync(
    "benchmarks/tour.json",
    JSON.stringify({ modes, errors }, null, 2),
  );
  await browser.close();
}
if (errors.length) throw Error(errors.join(", "));
