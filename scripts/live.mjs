import { mkdirSync, readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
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
  const meta = await version.json();
  console.log(meta);
  assert.equal(response.status(), 200);
  assert.equal(
    meta.version,
    JSON.parse(readFileSync("package.json", "utf8")).version,
  );
  assert.ok((await page.locator("footer").innerText()).includes(meta.version));
  const manifest = await (
    await page.request.get(url + "manifest.json?v=" + meta.stamp)
  ).json();
  assert.deepEqual(
    manifest,
    JSON.parse(readFileSync("public/manifest.json", "utf8")),
  );
  console.log(
    Object.keys(manifest).length +
      " assets match the local manifest, " +
      Object.values(manifest).reduce((n, a) => n + a.clips.length, 0) +
      " actions",
  );

  await page.getByText("Quick Play", { exact: true }).click();
  await page.locator(".hud").waitFor();
  await page.keyboard.press("Enter");
  await page.keyboard.press("u");
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll(".sidebars b")).some(
      (b) => b.textContent !== "100%",
    ),
  );
  mkdirSync("test-results", { recursive: true });
  await page.screenshot({ path: "test-results/live.jpg" });
  console.log(await page.locator(".hud").innerText(), errors);
  if (errors.length) throw Error("Page errors");
} finally {
  await browser.close();
}
