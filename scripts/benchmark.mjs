import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
const hardware = process.argv.includes("--hardware");
const preset = process.argv.includes("--potato")
  ? "Potato"
  : process.argv.includes("--competitive")
    ? "Competitive"
    : "High";
const baseline = process.argv.includes("--fullmesh");
const label =
  (hardware
    ? "hardware"
    : preset === "High"
      ? "browser"
      : preset.toLowerCase()) + (baseline ? "-fullmesh" : "");
const browser = await chromium.launch({
  channel: process.env.CI ? undefined : "chrome",
  headless: !hardware,
  args: hardware
    ? [
        "--enable-gpu",
        "--force-high-performance-gpu",
        "--disable-frame-rate-limit",
        "--disable-gpu-vsync",
      ]
    : ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  let errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const url = new URL(process.env.APP_URL || "http://127.0.0.1:5187/");
  if (baseline) url.searchParams.set("fullmesh", "1");
  await page.goto(url.href);
  await page.getByText("Settings", { exact: true }).click();
  const row = page.locator("button").filter({ hasText: "Preset" }).first();
  for (
    let n = 0;
    n < 8 &&
    !(await row.innerText()).toLowerCase().includes(preset.toLowerCase());
    n++
  )
    await row.click();
  if (!(await row.innerText()).toLowerCase().includes(preset.toLowerCase()))
    throw Error("Missing preset");
  await page.getByText("Adaptive resolution", { exact: false }).click();
  await page.getByText("Performance overlay", { exact: false }).click();
  await page.keyboard.press("Escape");
  await page.getByText("Quick Play", { exact: true }).click();
  await page.locator(".hud").waitFor();
  await page.keyboard.press("Enter");
  if (preset !== "High")
    await page
      .locator("#stats")
      .filter({
        hasText: "LOD " + (baseline ? 0 : preset === "Potato" ? 2 : 1),
      })
      .waitFor();
  await page.waitForTimeout(1500);
  const res = await page.evaluate(async () => {
    const times = [],
      t0 = performance.now();
    let t = t0;
    while (t - t0 < 6500) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const n = performance.now();
      times.push(n - t);
      t = n;
    }
    times.shift();
    const median = [...times].sort((a, b) => a - b);
    const canvas = document.querySelector("canvas"),
      gl = canvas.getContext("webgl2"),
      ext = gl?.getExtension("WEBGL_debug_renderer_info");
    return {
      resolution: [canvas.width, canvas.height],
      backend: gl ? "WebGL 2" : "WebGPU",
      gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "Unreported",
      frames: times.length,
      meanFPS: (1000 * times.length) / times.reduce((a, b) => a + b, 0),
      p50ms: median[Math.floor(0.5 * times.length)],
      p95ms: median[Math.floor(0.95 * times.length)],
      overlay: document.querySelector("#stats").innerText,
    };
  });
  const report = {
    ...res,
    preset,
    baseline,
    browser: browser.version(),
    hardwareRequested: hardware,
    errors,
  };
  console.log(report);
  await page.screenshot({
    path: "benchmarks/" + (label === "browser" ? "play" : label) + ".jpg",
  });
  if (errors.length || !(res.meanFPS > 0)) throw Error("Failed benchmark");
  writeFileSync(
    "benchmarks/" + label + ".json",
    JSON.stringify(report, null, 2),
  );
} finally {
  await browser.close();
}
