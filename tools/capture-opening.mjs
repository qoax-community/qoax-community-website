import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";

const directory = process.argv[2];
if (!directory) throw new Error("Pass an evidence directory");
await mkdir(directory, { recursive: true });
const viewports = [{ width: 390, height: 844 }, { width: 320, height: 740 }, { width: 430, height: 932 }, { width: 573, height: 1000 }, { width: 1440, height: 900 }];
const browser = await chromium.launch();
try {
  for (const viewport of viewports) {
    const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
    await page.goto("http://127.0.0.1:3000/");
    await page.getByRole("button", { name: "Reject analytics", exact: true }).click();
    await page.evaluate(() => { document.activeElement?.blur(); scrollTo({ top: 0, behavior: "instant" }); });
    await page.mouse.move(0, 0);
    await page.addStyleTag({ content: "nextjs-portal {display:none!important}" });
    await page.screenshot({ path: `${directory}/opening-${viewport.width}.png` });
    await page.addStyleTag({ content: "header {visibility:hidden}" });
    await page.locator("#upcoming").screenshot({ path: `${directory}/upcoming-${viewport.width}.png` });
    await page.close();
  }
  await writeFile(`${directory}/opening-manifest.json`, JSON.stringify({ route: "/", theme: "light", browser: "isolated Chromium", state: "First viewport with visible header, reduced motion gives reproducible settled duck, analytics rejected, pointer at 0,0, development indicator hidden. Header hidden only in separate upcoming component crops.", viewports }, null, 2));
} finally {
  await browser.close();
}
