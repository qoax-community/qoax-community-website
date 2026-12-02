import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";

const directory = process.argv[2];
if (!directory) throw new Error("Pass an evidence directory");
await mkdir(directory, { recursive: true });
const browser = await chromium.launch();
const manifest = {
  route: "/", theme: "light", browser: "isolated test Chromium",
  state: "Published local content, analytics rejected. Marquee paused at 18 seconds for repeatability. Sticky header and development indicator hidden only in cropped evidence.",
  viewports: [],
};
try {
  for (const width of (process.argv.includes("--expanded") ? [1440, 390, 768, 320] : [1440, 390])) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: "no-preference" });
    page.setDefaultTimeout(5000);
    await page.addInitScript(() => document.addEventListener("click", (event) => { if (event.target.closest('a[href^="mailto:"]')) event.preventDefault(); }, true));
    await page.goto("http://127.0.0.1:3000/");
    await page.getByRole("button", { name: "Reject analytics", exact: true }).click().catch(() => {});
    await page.evaluate(() => document.activeElement?.blur());
    await page.mouse.move(0, 0);
    await page.addStyleTag({ content: "header {visibility:hidden} nextjs-portal {display:none!important}" });
    await page.locator("#schools").scrollIntoViewIfNeeded();
    await page.evaluate(async () => {
      const images = [...document.querySelectorAll("#schools img, #partners img")];
      images.forEach((image) => { image.loading = "eager"; });
      await Promise.all(images.map((image) => image.decode()));
      const animation = document.querySelector("#partners ul").parentElement.getAnimations()[0];
      animation.pause();
      animation.currentTime = 18000;
    });
    const bounds = await page.evaluate(() => {
      const start = document.querySelector("#schools").getBoundingClientRect();
      const end = document.querySelector("#partners").nextElementSibling.getBoundingClientRect();
      return { x: 0, y: start.top + scrollY, width: innerWidth, height: end.bottom - start.top };
    });
    await page.screenshot({ path: `${directory}/context-${width}.png`, clip: bounds, fullPage: true });
    await page.locator("#schools").screenshot({ path: `${directory}/schools-${width}.png` });
    await page.locator("#partners + section").screenshot({ path: `${directory}/contact-${width}.png` });
    if (process.argv.includes("--expanded")) {
      await page.keyboard.press("Tab");
      await page.locator("#schools li a").first().focus();
      await page.locator("#schools").screenshot({ path: `${directory}/school-focus-${width}.png` });
      await page.locator("#community-contact").getByRole("button", { name: "Start a conversation" }).click();
      const dialog = page.getByRole("dialog", { name: "Contact Qoax" });
      await dialog.screenshot({ path: `${directory}/dialog-${width}.png` });
      if ([1440, 390].includes(width)) {
        await page.keyboard.press("Tab");
        await dialog.getByLabel("Your name").focus();
        await dialog.screenshot({ path: `${directory}/dialog-focus-${width}.png` });
        await dialog.getByLabel("Your name").fill("Alex Example");
        await dialog.getByLabel("Your email").fill("alex@example.com");
        await dialog.getByLabel("How can we help?").fill("We would like to plan a school workshop together.");
        await dialog.getByRole("button", { name: "Open email draft" }).click();
        await dialog.getByLabel("Email draft", { exact: true }).scrollIntoViewIfNeeded();
        await dialog.screenshot({ path: `${directory}/draft-${width}.png` });
      }
      await page.keyboard.press("Escape");
    }
    manifest.viewports.push({ width, height: 1000, screenshots: [`context-${width}.png`, `schools-${width}.png`, `contact-${width}.png`] });
    await page.close();
  }
  await writeFile(`${directory}/manifest.json`, JSON.stringify(manifest, null, 2));
} finally {
  await browser.close();
}
