import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  page.on("pageerror", (err) =>
    console.log("ERROR", err.message, err.stack?.slice(0, 390)),
  );
  page.on("console", (msg) => {
    if (["warning", "error"].includes(msg.type()))
      console.log(msg.text().slice(0, 400));
  });
  await page.goto("http://127.0.0.1:5187/" + (process.argv[2] || ""));
  await page
    .getByText("Quick Play", { exact: true })
    .waitFor({ timeout: 8000 });
  await page.waitForTimeout(2100);
  async function shot(name) {
    await page.screenshot({ path: "../../work/" + name + ".jpg", quality: 90 });
  }
  await shot("menu");
  await page.getByText("Quick Play", { exact: true }).click({ timeout: 3000 });
  await page.locator(".hud").waitFor();
  await page.keyboard.press("Enter");
  await page.keyboard.down("u");
  await page.waitForTimeout(1120);
  await shot("duel");
  console.log((await page.locator("body").innerText()).slice(0, 240));
} finally {
  await browser.close();
}
