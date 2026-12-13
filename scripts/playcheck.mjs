import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { createServer } from "vite";
const server = await createServer({
  server: { host: "127.0.0.1", port: 5195 },
  configFile: false,
});
await server.listen();
const browser = await chromium.launch({
  channel: process.env.CI ? undefined : "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(
    "http://127.0.0.1:" +
      server.httpServer.address().port +
      "/scripts/validate.html",
  );
  const data = await page.evaluate(async () => await window.verify);
  console.log(data, errors.slice(0, 5));
  if (errors.length || !data?.ok)
    throw Error("Three.js runtime validation failed");
  writeFileSync("benchmarks/animation.json", JSON.stringify(data, null, 2));
} finally {
  await browser.close();
  await server.close();
}
