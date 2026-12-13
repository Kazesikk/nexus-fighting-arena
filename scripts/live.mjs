import { chromium } from "@playwright/test";
const url = "https://kazesikk.github.io/nexus-fighting-arena/";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  const response = await page.goto(url);
  console.log(response.status(), page.url());
  const version = await page.request.get(url + "version.json");
  console.log(await version.json());
  await page.getByText("Quick Play", { exact: true }).click();
  await page.locator(".hud").waitFor();
  await page.keyboard.press("Enter");
  await page.keyboard.press("u");
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll(".sidebars b")).some(
      (b) => b.textContent !== "100%",
    ),
  );
  await page.screenshot({ path: "../../work/live.jpg" });
  console.log(await page.locator(".hud").innerText(), errors);
  if (errors.length) throw Error("Page errors");
} finally {
  await browser.close();
}
