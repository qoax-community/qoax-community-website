import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { chromium, firefox } from "playwright-core";
import { checkPhotoViewer } from "./check-photo-viewer.mjs";

const root = fileURLToPath(new URL("../out/", import.meta.url));
// These pages only forward visitors from an old address to the new one.
const movedPages = ["/projects/fmi-esports-tournament-2027/"];
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json" };

// Serves the static export the same way GitHub Pages does: "/x/" resolves to "/x/index.html".
async function serve() {
  const server = createServer(async (req, res) => {
    let file = normalize(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(root)) return res.writeHead(403).end();
    try {
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
      res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

function rgb(value) {
  const [r, g, b, a = 1] = value.match(/[\d.]+/g).map(Number);
  return { r, g, b, a };
}

function contrast(fg, bg) {
  const lum = ({ r, g, b }) => {
    const [R, G, B] = [r, g, b].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
  };
  const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// Only a missing browser download skips the test locally; any other launch failure, or any failure in CI, is a real failure.
const isMissingBrowser = (error) => error instanceof Error && error.message.includes("Executable doesn't exist");

async function launch(t, engine = chromium) {
  try {
    return await engine.launch({ timeout: 10_000 });
  } catch (error) {
    // CI installs both engines; a missing download there is a real failure.
    if (!isMissingBrowser(error) || process.env.CI) throw error;
    t.skip(`${engine.name()} is not installed for playwright-core: ${error.message.split("\n")[0]}`);
    return undefined;
  }
}

// CI installs both engines. Local runs can opt into the separate Firefox
// runtime; this does not use or alter the user's open Firefox session.
const footerEngines = process.env.CI || process.env.QOAX_TEST_FIREFOX ? [chromium, firefox] : [chromium];

test("project imagery preserves whole logos and source compositions on desktop and phones", { timeout: 45_000 }, async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const { server, origin } = await serve();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const routes = (await readdir(join(root, "projects"), { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => `/projects/${entry.name}/`).filter((route) => !movedPages.includes(route));
  const sitemap = await readFile(join(root, "sitemap.xml"), "utf8");
  const publishedRoutes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => new URL(url).pathname)
    .filter((path) => path.startsWith("/projects/"));
  assert.ok(publishedRoutes.length > 0, "published project records exist");
  assert.deepEqual([...routes].sort(), publishedRoutes.sort(), "all published project records are inspected");
  for (const width of [1440, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    for (const route of routes) {
      await page.goto(`${origin}${route}`);
      const result = await page.evaluate(async () => {
        const images = [...document.querySelectorAll("main img")];
        await Promise.all(images.map((image) => { image.loading = "eager"; return image.decode(); }));
        const hero = document.querySelector("[data-project-visual]");
        const image = hero?.querySelector("img");
        const gallery = [...document.querySelectorAll('[aria-label="Gallery"] img')];
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          imagesLoaded: images.every((image) => image.naturalWidth > 0),
          hero: image && {
            kind: hero.dataset.projectVisual,
            fit: getComputedStyle(image).objectFit,
            alt: image.alt,
            sourceRatio: image.naturalWidth / image.naturalHeight,
            frameRatio: hero.clientWidth / hero.clientHeight,
          },
          galleryFits: gallery.map((image) => getComputedStyle(image).objectFit),
        };
      });
      assert.equal(result.overflow, false, `${route} at ${width}px fits the viewport`);
      assert.ok(result.imagesLoaded, `${route}: images decode, including below the fold`);
      if (result.hero) {
        assert.ok(result.hero.alt, `${route}: the meaningful hero has alternative text`);
        assert.equal(result.hero.fit, result.hero.kind === "logo" ? "scale-down" : "contain", `${route}: the source stays whole and logos cannot be enlarged`);
        if (result.hero.kind === "image") assert.ok(Math.abs(result.hero.frameRatio - result.hero.sourceRatio) < .02, `${route}: space is reserved at the source aspect ratio`);
      }
      assert.ok(result.galleryFits.every((fit) => fit === "contain"), `${route}: gallery framing keeps the entire photograph`);
      if (route === "/projects/sofia-startup-society-002/") await checkPhotoViewer(page);
    }
    await page.close();
  }
});

for (const engine of footerEngines) {
  test(`${engine.name()}: footer reveal stays aligned through scrolling, resizing and keyboard focus`, { timeout: 30_000 }, async (t) => {
    const browser = await launch(t, engine);
    if (!browser) return;
    t.after(() => browser.close());
    const { server, origin } = await serve();
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

    for (const route of ["/", "/projects/internship-program-2026/"]) {
      await page.goto(`${origin}${route}`);
      await page.waitForFunction(() => document.querySelector("main").hasAttribute("data-footer-cover"));
      const first = await page.locator("footer").evaluate((footer) => ({
        top: footer.getBoundingClientRect().top,
        pageHeight: document.documentElement.scrollHeight,
      }));
      const samples = await page.evaluate(async () => {
        const footer = document.querySelector("footer");
        const main = document.querySelector("main");
        const end = document.documentElement.scrollHeight - innerHeight;
        const positions = [end - 230, end - 130, end - 30, end, end - 130];
        const result = [];
        for (const y of positions) {
          scrollTo({ top: y, behavior: "instant" });
          // Headless Firefox can pause animation frames in an occluded window.
          // The timer also lets these geometry assertions finish in that state.
          await new Promise((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(resolve));
            setTimeout(resolve, 80);
          });
          const edge = main.getBoundingClientRect().bottom;
          result.push({
            footerTop: footer.getBoundingClientRect().top,
            edge,
            pageHeight: document.documentElement.scrollHeight,
            contentCoversAbove: Boolean(document.elementFromPoint(40, edge - 10)?.closest("main")),
            footerImmediatelyBelow: Boolean(document.elementFromPoint(40, edge + 25)?.closest("footer")),
          });
        }
        return result;
      });
      for (const sample of samples) {
        assert.ok(Math.abs(sample.footerTop - first.top) < 1, `${route}: footer does not jump while scrolling`);
        assert.equal(sample.pageHeight, first.pageHeight, `${route}: scroll range remains stable`);
        assert.ok(sample.contentCoversAbove, `${route}: content covers the footer above the reveal edge`);
        assert.ok(sample.footerImmediatelyBelow, `${route}: no gap below the moving reveal edge`);
      }
      assert.ok(Math.abs(samples[0].edge - samples[1].edge - 100) < 1, `${route}: reveal edge follows scrolling`);

      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      const contact = page.locator('footer a[href="mailto:contact@qo.ax"]');
      await contact.focus();
      assert.ok(await contact.evaluate((link) => {
        const box = link.getBoundingClientRect();
        return link.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
      }), `${route}: keyboard focus reveals the contact link above the covering content`);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => !document.querySelector("main").hasAttribute("data-footer-cover"));
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    assert.ok(await page.locator("footer").evaluate((footer) => {
      const box = footer.getBoundingClientRect();
      return box.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth;
    }), "all footer content is reachable without overflow on mobile");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForFunction(() => document.querySelector("main").hasAttribute("data-footer-cover"));
    assert.ok(await page.locator("footer").evaluate((footer) => Math.abs(footer.getBoundingClientRect().bottom - innerHeight) < 1));
  });
}

test("the mobile opening stays compact on tall phones and leads to readable event records", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const { server, origin } = await serve();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  for (const viewport of [{ width: 320, height: 740 }, { width: 390, height: 844 }, { width: 430, height: 1400 }, { width: 573, height: 1000 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
    await page.goto(origin);
    await page.getByRole("button", { name: "Reject analytics", exact: true }).click();
    const geometry = await page.evaluate(() => {
      const intro = document.querySelector('[aria-labelledby="intro-title"]');
      const duck = intro.querySelector("[data-duck-intro]").getBoundingClientRect();
      const upcoming = document.querySelector("#upcoming").getBoundingClientRect();
      const visibleCopy = [...intro.querySelectorAll("p")].filter((el) => el.getBoundingClientRect().height > 0 && getComputedStyle(el).display !== "none");
      return { duckWidth: duck.width, gap: upcoming.top - duck.bottom, nextVisible: upcoming.top < innerHeight, copyCount: visibleCopy.length, text: visibleCopy[0].textContent, overflow: document.documentElement.scrollWidth > innerWidth };
    });
    assert.ok(geometry.duckWidth >= 128, `${viewport.width}px: the duck remains a substantial visual`);
    assert.ok(geometry.gap <= 90, `${viewport.width}px: tall screens do not insert a blank viewport-sized gap`);
    assert.ok(geometry.nextVisible, "the opening reveals the next section");
    assert.equal(geometry.copyCount, 1);
    assert.ok(geometry.text.length < 90, "the phone introduction is concise");
    assert.equal(geometry.overflow, false);
    assert.equal(await page.locator('#upcoming p:visible').count(), 0, "long event previews are reserved for the record pages");
    const row = page.locator('#upcoming a[href*="/projects/"]').first();
    const title = await row.locator("h3").textContent();
    await row.click();
    await page.waitForURL(/\/projects\/[^/]+\/$/);
    await page.getByRole("heading", { level: 1, name: title, exact: true }).waitFor();
    assert.ok(await page.getByRole("heading", { level: 1, name: title, exact: true }).isVisible(), "the compact preview still opens its complete record");
    await page.close();
  }
});

test("partner logos loop left seamlessly, pause and remain reachable with reduced motion", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const { server, origin } = await serve();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(origin);
  const section = page.locator("#partners");
  await section.scrollIntoViewIfNeeded();
  const track = section.locator("ul").first().locator("..");
  await page.mouse.move(0, 0);
  const loop = await track.evaluate((el) => {
    const animation = el.getAnimations()[0];
    animation.pause();
    animation.currentTime = 0;
    const start = el.querySelector("li").getBoundingClientRect().x;
    animation.currentTime = Number(animation.effect.getTiming().duration) / 2;
    const middle = el.querySelector("li").getBoundingClientRect().x;
    animation.currentTime = Number(animation.effect.getTiming().duration) - .01;
    const end = el.querySelectorAll("ul")[1].querySelector("li").getBoundingClientRect().x;
    animation.play();
    return { start, middle, end };
  });
  assert.ok(loop.middle < loop.start, "logos travel from right to left");
  assert.ok(Math.abs(loop.end - loop.start) < 1, "the duplicate meets the start without a gap or jump");
  const pause = section.getByRole("button", { name: "Pause logo animation" });
  assert.ok(await pause.evaluate((el) => el.getBoundingClientRect().width <= 1), "no playback button is displayed at rest");
  await page.keyboard.press("Tab");
  await pause.focus();
  await page.keyboard.press("Enter");
  assert.equal(await track.evaluate((el) => getComputedStyle(el).animationPlayState), "paused");
  await page.keyboard.press("Enter");
  await page.evaluate(() => document.activeElement?.blur());
  await track.locator("..").hover();
  assert.equal(await track.evaluate((el) => getComputedStyle(el).animationPlayState), "paused", "hover pauses movement");
  await page.mouse.move(0, 0);
  assert.equal(await track.evaluate((el) => getComputedStyle(el).animationPlayState), "running");
  await section.getByRole("link").first().focus();
  assert.equal(await track.evaluate((el) => el.getAnimations().length), 0, "keyboard targets stay still");
  assert.equal(await section.locator('ul[aria-hidden="true"]').evaluate((el) => el.inert), true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => document.activeElement?.blur());
  assert.equal(await track.evaluate((el) => el.getAnimations().length), 0);
  assert.equal(await section.getByRole("button", { name: /logo animation/ }).count(), 0, "no motion control is exposed when motion is disabled");
  const reachable = await track.evaluate((el) => {
    const viewport = el.parentElement;
    viewport.scrollLeft = viewport.scrollWidth;
    const last = el.querySelector("ul").lastElementChild.getBoundingClientRect();
    const bounds = viewport.getBoundingClientRect();
    return last.right <= bounds.right + 1 && last.left >= bounds.left && document.documentElement.scrollWidth <= innerWidth;
  });
  assert.ok(reachable, "the final logo is reachable without horizontal page overflow");
  await section.getByRole("button", { name: /View all/ }).click();
  assert.equal(await section.locator("ul").count(), 1);
  assert.equal(await section.locator("li").count(), 12);
  assert.equal(await section.getByText("Sensory Theatre Sofia", { exact: true }).count(), 1);
  await section.getByRole("button", { name: "Collapse" }).click();
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await phone.goto(origin);
  await phone.getByRole("button", { name: "Reject analytics", exact: true }).click();
  const phoneSection = phone.locator("#partners");
  await phoneSection.scrollIntoViewIfNeeded();
  const phoneTrack = phoneSection.locator("ul").first().locator("..");
  const strip = phoneTrack.locator("..");
  await strip.tap({ position: { x: 184, y: 1 } });
  assert.equal(await phoneSection.getAttribute("data-paused"), "true");
  assert.equal(await phoneTrack.evaluate((el) => getComputedStyle(el).animationPlayState), "paused");
  await strip.tap({ position: { x: 184, y: 1 } });
  assert.equal(await phoneSection.getAttribute("data-paused"), "false");
  assert.equal(await phoneTrack.evaluate((el) => getComputedStyle(el).animationPlayState), "running", "a second tap resumes without a sticky touch hover");
});

test("skips only when the browser is missing, not when it fails to start", () => {
  assert.equal(isMissingBrowser(new Error("browserType.launch: Executable doesn't exist at /x/chrome-headless-shell")), true);
  assert.equal(isMissingBrowser(new Error("browserType.launch: Target page, context or browser has been closed")), false);
  assert.equal(isMissingBrowser(new Error("spawn EACCES")), false);
});

test("a refreshed playlist reveals three videos at a time and keeps keyboard focus in the new content", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const { server, origin } = await serve();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const snapshot = JSON.parse(await readFile(new URL("../public/data/youtube-playlist.json", import.meta.url), "utf8"));
  const videos = [];
  for (let index = 0; index < 4; index++) {
    const id = `fixture000${index}`;
    videos.push({ id, title: `Test broadcast ${index + 1}`, published: index ? "2026-10-01T00:00:00Z" : "2099-01-01T00:00:00Z", thumbnail: `/streams/thumbs/${id}.jpg` });
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.route("**/data/youtube-playlist.json", (route) => route.fulfill({ json: { ...snapshot, videos } }));
  const image = await readFile(new URL("../public/events/mice-at-the-opera-2026/recording.jpg", import.meta.url));
  await page.route("**/streams/thumbs/fixture*.jpg", (route) => route.fulfill({ body: image, contentType: "image/jpeg" }));
  const external = [];
  page.on("request", (request) => { if (/youtube|ytimg|google/.test(new URL(request.url()).hostname)) external.push(request.url()); });
  await page.goto(origin);
  const section = page.locator("#streams");
  await section.getByText("Test broadcast 1", { exact: true }).waitFor();
  const total = Number((await section.getByRole("status").innerText()).match(/^Showing 3 of (\d+) videos$/)?.[1]);
  assert.ok(total >= videos.length + 2);
  const more = section.getByRole("button", { name: "Show more", exact: true });
  assert.equal(await section.locator("li").count(), 3);
  for (let shown = 3; shown < total; shown += 3) {
    await more.click();
    await page.waitForFunction((index) => document.querySelectorAll("#streams li a")[index] === document.activeElement, shown);
    assert.equal(await section.locator("li").count(), Math.min(shown + 3, total));
  }
  assert.equal(await more.count(), 0);
  assert.equal(await section.locator('a[href$="watch?v=VhvmIfzI9TQ"]').count(), 1);
  assert.equal(await section.locator('a[href$="watch?v=ivLpB4m1EI0"]').count(), 1);
  assert.equal(await section.locator('a[href*="fixture"]').count(), videos.length);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(external, [], "playlist UI never contacts YouTube or Google before a click");
});

test("playlist refresh errors and responses from another playlist retain the rendered videos", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const { server, origin } = await serve();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const home = await readFile(join(root, "index.html"), "utf8");
  const initialLinks = [...home.split('id="streams"')[1].split("</section>")[0].matchAll(/href="(https:\/\/www\.youtube\.com\/watch\?[^"]+)"/g)]
    .map(([, link]) => link.replaceAll("&amp;", "&"));
  for (const response of [{ status: 503, body: "Unavailable" }, { json: { playlistId: "another-playlist", videos: [] } }]) {
    const page = await browser.newPage();
    await page.route("**/data/youtube-playlist.json", (route) => route.fulfill(response));
    const finished = page.waitForResponse("**/data/youtube-playlist.json");
    await page.goto(origin);
    await finished;
    assert.equal(await page.locator("#streams li").count(), 3);
    assert.deepEqual(await page.locator("#streams li a").evaluateAll((links) => links.map((link) => link.href)), initialLinks);
    await page.close();
  }
});

// Buttons animate colour changes over 140ms; without this the test would read the colour before the change ends.
async function open(page, url) {
  await page.goto(url);
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
}

// The colour a reader actually sees behind an element: see-through backgrounds (alpha below 1) are blended with
// whatever is painted under them, down to the first opaque one or the white page. Text alpha is blended the same way.
// Pass "parent" to measure what surrounds the element, e.g. for a focus ring drawn outside it.
const painted = (locator, start = "self") =>
  locator.evaluate((el, start) => {
    const parse = (value) => {
      const [r = 0, g = 0, b = 0, a = 1] = (value.match(/[\d.]+/g) ?? []).map(Number);
      return value === "transparent" ? { r: 0, g: 0, b: 0, a: 0 } : { r, g, b, a };
    };
    const over = (top, below) => ({ r: top.a * top.r + (1 - top.a) * below.r, g: top.a * top.g + (1 - top.a) * below.g, b: top.a * top.b + (1 - top.a) * below.b, a: 1 });
    const layers = [];
    for (let node = start === "parent" ? el.parentElement : el; node; node = node.parentElement) {
      const layer = parse(getComputedStyle(node).backgroundColor);
      if (layer.a > 0) layers.push(layer);
      if (layer.a >= 1) break;
    }
    const background = layers.reverse().reduce((below, layer) => over(layer, below), { r: 255, g: 255, b: 255, a: 1 });
    const color = over(parse(getComputedStyle(el).color), background);
    const css = ({ r, g, b }) => `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
    return { color: css(color), background: css(background) };
  }, start);

test("blends see-through backgrounds instead of treating them as solid", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.setContent('<div style="background: rgb(0, 0, 0)"><a style="color: rgb(255, 255, 255); background: rgba(255, 255, 255, 0.5)">x</a></div>');
  // Half-white over black is mid grey, which a solid-white reading would hide.
  assert.deepEqual(await painted(page.locator("a")), { color: "rgb(255, 255, 255)", background: "rgb(128, 128, 128)" });
  assert.deepEqual(await painted(page.locator("a"), "parent"), { color: "rgb(255, 255, 255)", background: "rgb(0, 0, 0)" });
});

const look = (locator) =>
  locator.evaluate((el) => {
    const s = getComputedStyle(el);
    return { color: s.color, background: s.backgroundColor, outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth, outlineColor: s.outlineColor };
  });

test("the NASA primary button stays readable on hover, after a tap, and on keyboard focus", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  const { server, origin } = await serve();
  t.after(async () => {
    await browser.close();
    server.close();
  });

  for (const viewport of [{ width: 390, height: 844, touch: true }, { width: 1440, height: 900, touch: false }]) {
    const context = await browser.newContext({ viewport, hasTouch: viewport.touch, isMobile: viewport.touch });
    const page = await context.newPage();
    await open(page, `${origin}/projects/nasa-space-apps-2026/`);
    const primary = page.locator("article > header").getByRole("link", { name: "Watch the recording", exact: true });
    // A tap must not leave the page; the test only cares about the state the tap leaves behind.
    await primary.evaluate((el) => el.addEventListener("click", (event) => event.preventDefault()));

    const rest = await look(primary);
    assert.equal(rest.color, "rgb(255, 255, 255)", `${viewport.width}px: white text at rest`);

    if (viewport.touch) await primary.tap();
    else await primary.hover();
    const pressed = await look(primary);
    // iOS and Android keep :hover after a tap, which is where the dark-on-dark text showed up.
    assert.equal(pressed.color, "rgb(255, 255, 255)", `${viewport.width}px: white text on hover or after a tap`);
    const seen = await painted(primary);
    assert.ok(contrast(rgb(seen.color), rgb(seen.background)) >= 4.5, `${viewport.width}px: hover contrast is at least 4.5:1 against ${seen.background}`);

    // The main action comes first, so it never wraps onto a row of its own.
    const first = await primary.evaluate((el) => el === el.parentElement.firstElementChild);
    assert.ok(first, `${viewport.width}px: the recording button leads the action row`);

    // Keyboard users get a visible focus ring.
    await page.mouse.move(0, 0);
    await page.locator("body").evaluate(() => document.activeElement?.blur());
    let focused = false;
    for (let i = 0; i < 80 && !focused; i += 1) {
      await page.keyboard.press("Tab");
      focused = await primary.evaluate((el) => el === document.activeElement);
    }
    assert.ok(focused, `${viewport.width}px: the recording button is reachable with Tab`);
    const ring = await look(primary);
    assert.notEqual(ring.outlineStyle, "none", `${viewport.width}px: focus outline is drawn`);
    assert.ok(parseFloat(ring.outlineWidth) >= 2, `${viewport.width}px: focus outline is at least 2px`);
    // A transparent or faint ring passes the style and width checks, so measure it against the page behind the button.
    const { background: surface } = await painted(primary, "parent");
    const outline = rgb(ring.outlineColor);
    assert.ok(outline.a === 1, `${viewport.width}px: focus outline is opaque (${ring.outlineColor})`);
    assert.ok(contrast(outline, rgb(surface)) >= 3, `${viewport.width}px: focus outline has at least 3:1 contrast against ${surface}`);
    assert.equal(ring.color, "rgb(255, 255, 255)", `${viewport.width}px: white text on focus`);

    // The secondary buttons next to it stay readable on hover too. They can be see-through, so measure what is painted behind them.
    for (const name of [/^Visit spaceappschallenge.org$/, /^Ask about this event/]) {
      const secondary = page.getByRole("link", { name });
      await secondary.hover();
      const { color, background } = await painted(secondary);
      assert.ok(contrast(rgb(color), rgb(background)) >= 4.5, `${viewport.width}px: ${name} hover contrast against ${background}`);
    }
    await context.close();
  }
});

test("primary and secondary buttons on other pages stay readable on hover and after a tap", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  const { server, origin } = await serve();
  t.after(async () => {
    await browser.close();
    server.close();
  });

  // Next 16.4 names CSS-module classes "<hash>_btn", and 16.3 named them "<file>-module__<hash>__btn".
  // Match the single underscore that both formats put before the class name.
  const buttons = [
    { path: "/", selector: 'a[class*="_btn"]' },
    { path: "/blog/", selector: 'a[class*="_btn"]' },
    { path: "/schools/", selector: 'a[class*="_btn"]' },
  ];
  for (const viewport of [{ width: 390, height: 844, touch: true }, { width: 1440, height: 900, touch: false }]) {
    const context = await browser.newContext({ viewport, hasTouch: viewport.touch, isMobile: viewport.touch });
    const page = await context.newPage();
    for (const { path, selector } of buttons) {
      await open(page, `${origin}${path}`);
      const links = page.locator(selector);
      const count = await links.count();
      assert.ok(count > 0, `${path}: has at least one button to check`);
      for (let i = 0; i < count; i += 1) {
        const link = links.nth(i);
        if (!(await link.isVisible())) continue;
        await link.evaluate((el) => el.addEventListener("click", (event) => event.preventDefault()));
        if (viewport.touch) await link.tap();
        else await link.hover();
        // Ghost buttons are see-through, so measure what is painted behind them.
        const s = await painted(link);
        const name = (await link.innerText()).trim();
        assert.ok(contrast(rgb(s.color), rgb(s.background)) >= 4.5, `${viewport.width}px ${path}: "${name}" keeps 4.5:1 on hover or after a tap`);
      }
    }
    await context.close();
  }
});

// Every exported page, as a phone shows it.
async function pages(dir = root, prefix = "/") {
  const { readdir } = await import("node:fs/promises");
  const found = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    if (item.name.startsWith("_next")) continue;
    if (item.isDirectory()) found.push(...(await pages(join(dir, item.name), `${prefix}${item.name}/`)));
    else if (item.name === "index.html") found.push(prefix);
  }
  return found;
}

test("duck intro settles, can replay without losing focus, and respects motion and image failures", { timeout: 30_000 }, async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const { server, origin } = await serve();
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" });
  await page.goto(origin);
  const intro = page.locator("[data-duck-intro][data-ready]");
  await intro.waitFor();
  await page.waitForFunction(() => {
    const animations = document.querySelector("[data-duck-intro][data-ready]").getAnimations({ subtree: true });
    return animations.length === 2 && animations.every((animation) => animation.playState === "finished");
  });
  assert.equal(await intro.locator('[class*="_finish"]').evaluate((el) => getComputedStyle(el).opacity), "1", "the intro settles into the solid mark");
  const replay = page.getByRole("button", { name: "Replay the duck intro" });
  const initialPhotos = await intro.locator("[data-scene]").evaluateAll((images) => images.map((image) => image.getAttribute("href")));
  assert.equal(new Set(initialPhotos).size, 3, "a play has three distinct photos");
  await replay.focus();
  await page.keyboard.press("Enter");
  await page.waitForFunction((previous) => {
    const images = [...document.querySelectorAll("[data-duck-intro] [data-scene]")].map((image) => image.getAttribute("href"));
    return images.length === 3 && images.every((src) => !previous.includes(src));
  }, initialPhotos);
  await page.waitForFunction(() => document.querySelector("[data-duck-intro]").getAnimations({ subtree: true }).some((animation) => animation instanceof CSSAnimation && animation.playState === "running"));
  assert.ok(await replay.evaluate((el) => el === document.activeElement), "replay keeps keyboard focus");
  assert.equal(new URL(page.url()).hash, "", "replay does not navigate or scroll the page");
  assert.equal(await replay.innerText(), "", "the duck itself is the replay target, with no visible Replay label");
  await page.waitForFunction(() => document.querySelector("[data-duck-intro]").getAnimations({ subtree: true }).every((animation) => animation.playState === "finished"));
  const keyboardPhotos = await intro.locator("[data-scene]").evaluateAll((images) => images.map((image) => image.getAttribute("href")));
  await replay.hover();
  await page.waitForFunction((previous) => [...document.querySelectorAll("[data-duck-intro] [data-scene]")].every((image) => !previous.includes(image.getAttribute("href"))), keyboardPhotos);
  await page.waitForFunction(() => document.querySelector("[data-duck-intro]").getAnimations({ subtree: true }).some((animation) => animation instanceof CSSAnimation && animation.playState === "running"));
  await page.waitForFunction(() => getComputedStyle(document.querySelector("[data-duck-intro] button")).transform !== "none");
  await page.mouse.move(0, 0);
  await replay.click();
  await page.waitForFunction(() => document.querySelector("[data-duck-intro]").getAnimations({ subtree: true }).some((animation) => animation instanceof CSSAnimation && animation.playState === "running"));

  const phone = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await phone.goto(origin);
  await phone.locator("[data-duck-intro][data-ready]").waitFor();
  await phone.waitForFunction(() => document.querySelector("[data-duck-intro]").getAnimations({ subtree: true }).every((animation) => animation.playState === "finished"));
  await phone.getByRole("button", { name: "Replay the duck intro" }).tap();
  await phone.waitForFunction(() => document.querySelector("[data-duck-intro]").getAnimations({ subtree: true }).some((animation) => animation instanceof CSSAnimation && animation.playState === "running"));

  const reduced = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  await reduced.goto(origin);
  assert.equal(await reduced.getByRole("button", { name: "Replay the duck intro" }).isDisabled(), true, "reduced motion presents the static mark without replay");
  assert.equal(await reduced.locator("[data-duck-intro]").evaluate((el) => el.getAnimations({ subtree: true }).length), 0);

  const failed = await browser.newPage();
  await failed.route(/\/(?:events|journal)\/.+\.(?:jpe?g|png|webp)(?:\?.*)?$/, (route) => route.abort());
  await failed.goto(origin);
  await failed.locator("[data-duck-intro][data-failed]").waitFor();
  assert.equal(await failed.getByRole("button", { name: "Replay the duck intro" }).isDisabled(), true, "an unavailable frame keeps the static fallback");
  assert.equal(await failed.locator('[data-duck-intro] [class*="_finish"]').evaluate((el) => getComputedStyle(el).opacity), "1");
});

for (const engine of footerEngines) {
  test(`${engine.name()}: hovering the duck leaves no painted line beneath the silhouette`, { timeout: 30_000 }, async (t) => {
    const browser = await launch(t, engine);
    if (!browser) return;
    t.after(() => browser.close());
    const { server, origin } = await serve();
    t.after(() => new Promise((resolve) => server.close(resolve)));
    for (const deviceScaleFactor of [1, 2]) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor });
      const page = await context.newPage();
      await page.goto(origin);
      const duck = page.getByRole("button", { name: "Replay the duck intro" });
      await page.locator("[data-duck-intro][data-ready]").waitFor();
      await duck.hover();
      await page.waitForFunction(() => {
        const animations = document.querySelector("[data-duck-intro]").getAnimations({ subtree: true });
        return animations.filter((animation) => animation instanceof CSSAnimation).length === 2;
      });
      for (const time of [1000, 2500, 2800]) {
        await duck.evaluate((el, time) => {
          for (const animation of el.getAnimations({ subtree: true })) {
            animation.pause();
            animation.currentTime = animation instanceof CSSAnimation ? time : 200;
          }
        }, time);
        const screenshot = await page.screenshot();
        const paint = await page.evaluate(async (png) => {
          const button = document.querySelector("[data-duck-intro] button");
          const bounds = button.getBoundingClientRect();
          const style = getComputedStyle(button);
          const width = parseFloat(style.width), height = parseFloat(style.height);
          const matrix = new DOMMatrix(style.transform);
          const inverse = matrix.inverse();
          const image = new Image();
          image.src = `data:image/png;base64,${png}`;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = image.width; canvas.height = image.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(image, 0, 0);
          const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const scale = canvas.width / innerWidth;
          const paper = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
          const bg = [1, 3, 5].map((start) => parseInt(paper.slice(start, start + 2), 16));
          let count = 0;
          // This strip is empty in the actual brand artwork: below the tail,
          // left of the dot. Unrotate each screenshot pixel into logo coordinates.
          for (let py = Math.floor(bounds.top * scale); py < Math.min(canvas.height, (bounds.bottom + 20) * scale); py++) {
            for (let px = Math.floor(bounds.left * scale); px < Math.min(canvas.width, (bounds.right + 20) * scale); px++) {
              const local = inverse.transformPoint(new DOMPoint((px + .5) / scale - (bounds.left + bounds.right) / 2, (py + .5) / scale - (bounds.top + bounds.bottom) / 2));
              const x = local.x / width + .5, y = local.y / height + .5;
              if (x < .1 || x > .7 || y < .965 || y > 1.025) continue;
              const index = (py * canvas.width + px) * 4;
              // The reported seam differs from the paper by only 1–3 RGB levels.
              if (bg.some((channel, i) => data[index + i] !== channel)) count++;
            }
          }
          const pixelAt = (x, y) => {
            const point = matrix.transformPoint(new DOMPoint((x - .5) * width, (y - .5) * height));
            const px = Math.floor((point.x + (bounds.left + bounds.right) / 2) * scale);
            const py = Math.floor((point.y + (bounds.top + bounds.bottom) / 2) * scale);
            return [...data.slice((py * canvas.width + px) * 4, (py * canvas.width + px) * 4 + 3)];
          };
          return { strayPixels: count, eye: pixelAt(832.6 / 1380, 641 / 1530), shadow: pixelAt(832.6 / 1380, 814.7 / 1530) };
        }, screenshot.toString("base64"));
        if (paint.strayPixels) {
          await mkdir(new URL("../outputs/duck-hover-line/", import.meta.url), { recursive: true });
          await writeFile(new URL(`../outputs/duck-hover-line/${engine.name()}-${deviceScaleFactor}x-${time}ms.png`, import.meta.url), screenshot);
        }
        assert.equal(paint.strayPixels, 0, `${engine.name()} at ${deviceScaleFactor}x, ${time}ms: no faint edge in the empty strip below the logo`);
        if (time === 2800) assert.ok(paint.eye.every((channel) => channel < 50), "the settled duck itself is still painted");
        assert.ok(paint.shadow[0] > 200 && paint.shadow[1] > 150 && paint.shadow[2] < 120, "the yellow offset is still painted");
      }
      await context.close();
    }
  });
}

test("the moving photo stays inside the duck's solid silhouette during the hover tilt", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const { server, origin } = await serve();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  for (const { viewport, deviceScaleFactor } of [
    { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
    { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
    { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 },
    { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 },
  ]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor });
    // A vivid fixture makes even a partially transparent photo fringe measurable.
    await page.route(/\/(?:events|journal)\/.+\.(?:jpe?g|png|webp)(?:\?.*)?$/, (route) => route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><path fill="#ff00ff" d="M0 0h64v64H0z"/></svg>' }));
    await page.goto(origin);
    await page.locator("[data-duck-intro][data-ready]").waitFor();
    const duck = page.getByRole("button", { name: "Replay the duck intro" });
    await duck.hover();
    await page.waitForFunction(() => document.querySelector("[data-duck-intro]").getAnimations({ subtree: true }).filter((animation) => animation instanceof CSSAnimation).length === 2);
    await duck.evaluate((el) => {
      for (const animation of el.getAnimations({ subtree: true })) {
        animation.pause();
        animation.currentTime = animation instanceof CSSAnimation ? 1000 : 200;
      }
    });
    const photo = await duck.screenshot();
    const referenceStyle = await page.addStyleTag({ content: '[data-duck-intro] [class*="_reel"] { opacity: 0 !important; } [data-duck-intro] [class*="_finish"] { opacity: 1 !important; }' });
    const reference = await duck.screenshot();
    await referenceStyle.evaluate((el) => el.remove());
    const pixels = await page.evaluate(async ({ photo, reference }) => {
      const read = async (png) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.width; canvas.height = image.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(image, 0, 0);
        return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      };
      const [active, solid] = await Promise.all([read(photo), read(reference)]);
      let photoPixels = 0, fringePixels = 0;
      for (let i = 0; i < active.length; i += 4) {
        if (active[i] > 100 && active[i + 1] < 100 && active[i + 2] > 100) {
          photoPixels++;
          if (solid[i] > 60 || solid[i + 1] > 60 || solid[i + 2] > 60) fringePixels++;
        }
      }
      return { photoPixels, fringePixels };
    }, { photo: photo.toString("base64"), reference: reference.toString("base64") });
    assert.ok(pixels.photoPixels > 100, "the fixture exercises the visible photo effect");
    assert.equal(pixels.fringePixels, 0, `${viewport.width}px at ${deviceScaleFactor}x: no photo pixels escape into the silhouette's antialiased edge`);
    await page.close();
  }
});

test("the closing contact opens its own draft form and restores focus without sending", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const { server, origin } = await serve();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  for (const width of [1440, 768, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
    await page.goto(origin);
    const section = page.locator("#community-contact");
    const trigger = section.getByRole("button", { name: "Start a conversation" });
    await trigger.scrollIntoViewIfNeeded();
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Contact Qoax" });
    assert.ok(await dialog.isVisible(), `${width}px: the closing contact opens the existing native form`);
    assert.equal(await page.locator('dialog[open]').count(), 1, "only the activated form opens");
    assert.ok(await section.locator("dialog").evaluate((el) => el.open), "the closing trigger owns the open dialog");
    const start = await page.evaluate(() => scrollY);
    await page.mouse.move(2, 400);
    await page.mouse.wheel(0, -600);
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => scrollY), start, "background remains locked at the closing section");
    assert.equal(await dialog.getByRole("link", { name: "+359 889 231 578", exact: true }).getAttribute("href"), "tel:+359889231578");
    assert.equal(await section.getByRole("link", { name: "contact@qo.ax", exact: true }).first().getAttribute("href"), "mailto:contact@qo.ax");
    assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth), "the dialog fits without horizontal scrolling");
    assert.ok(await dialog.locator("h2").evaluate((el) => parseFloat(getComputedStyle(el).fontSize) <= 28), "the closing headline styles do not leak into the modal");
    await page.keyboard.press("Escape");
    assert.ok(await trigger.evaluate((el) => el === document.activeElement), "Escape restores focus to the closing trigger");
    assert.equal(await page.evaluate(() => scrollY), start);
    await trigger.click();
    await page.getByRole("button", { name: "Close contact form" }).click();
    assert.equal(await page.locator('dialog[open]').count(), 0);
    assert.ok(await trigger.evaluate((el) => el === document.activeElement));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "the page fits the viewport");
    const links = await page.locator("#schools li a").evaluateAll((els) => els.map((el) => el.getAttribute("href")));
    assert.deepEqual(links, ["https://www.fmi.uni-sofia.bg/", "/projects/tues/", "/projects/john-atanasoff-school/", "/projects/telecommunications-schools-bulgaria/", "/projects/popov-school/", "https://163ou.bg/", "https://8sou.com/"]);
    await page.close();
  }
});

test("the contact draft can be copied when an email app or clipboard access is unavailable", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const { server, origin } = await serve();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage();
  await page.addInitScript(() => document.addEventListener("click", (event) => {
    if (event.target.closest('a[href^="mailto:"]')) event.preventDefault();
  }, true));
  await page.goto(origin);
  await page.locator("#community-contact").getByRole("button", { name: "Start a conversation" }).click();
  const dialog = page.getByRole("dialog", { name: "Contact Qoax" });
  await dialog.getByLabel("Your name").fill("Alex Example");
  await dialog.getByLabel("Your email").fill("alex@example.com");
  await dialog.getByLabel("How can we help?").fill("A school game jam, please.");
  await dialog.getByRole("button", { name: "Open email draft" }).click();
  assert.match(await dialog.getByRole("status").innerText(), /If your email app didn’t open/);
  await dialog.getByRole("button", { name: "Copy message" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(copied, /^To: contact@qo\.ax\nSubject: Website contact from Alex Example/);
  assert.match(copied, /alex@example\.com/);
  assert.match(copied, /A school game jam, please\./);
  assert.match(await dialog.getByRole("status").innerText(), /Message copied/);
  await dialog.getByLabel("How can we help?").fill("An updated workshop idea.");
  assert.doesNotMatch(await dialog.getByRole("status").innerText(), /Message copied/, "editing clears stale copy confirmation");
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => { throw new DOMException("Clipboard denied", "NotAllowedError"); } } }));
  await dialog.getByRole("button", { name: "Copy message" }).click();
  assert.match(await dialog.getByRole("status").innerText(), /Select the draft below and copy it/);
  const draft = dialog.getByLabel("Email draft", { exact: true });
  assert.match(await draft.inputValue(), /An updated workshop idea\./);
  assert.ok(await draft.evaluate((el) => el.readOnly));
  await draft.focus();
  await page.keyboard.press("ControlOrMeta+A");
  assert.ok(await draft.evaluate((el) => el.selectionStart === 0 && el.selectionEnd === el.value.length), "manual copying remains possible when Clipboard API fails");
  await page.keyboard.press("Escape");
  assert.equal(await page.locator('dialog[open]').count(), 0);
});

test("the contact modal locks background scrolling and restores the page on close", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const { server, origin } = await serve();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  for (const viewport of [{ width: 1440, height: 600 }, { width: 390, height: 740 }]) {
    const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
    await page.goto(origin);
    await page.getByRole("button", { name: "Contact us", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Contact Qoax" });
    const start = await page.evaluate(() => ({ y: scrollY, width: document.querySelector("main").getBoundingClientRect().width }));
    await page.mouse.move(4, viewport.height / 2);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => scrollY), start.y, `${viewport.width}px: wheel over the backdrop cannot move the page`);
    const box = await dialog.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, 2000);
    await page.waitForFunction(() => document.querySelector("dialog").scrollTop > 0);
    await page.mouse.wheel(0, 2000);
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => scrollY), start.y, `${viewport.width}px: scrolling past the modal's end cannot move the page`);
    await page.keyboard.press("Escape");
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await page.evaluate(() => scrollY), start.y, "closing preserves the original page position");
    assert.equal(await page.evaluate(() => document.querySelector("main").getBoundingClientRect().width), start.width, "closing does not shift the page width");
    await page.mouse.move(viewport.width / 2, viewport.height / 2);
    await page.mouse.wheel(0, 300);
    await page.waitForFunction((y) => scrollY > y, start.y);
    await page.getByRole("button", { name: "Contact us", exact: true }).click();
    await page.getByRole("button", { name: "Close contact form" }).click();
    await page.mouse.wheel(0, 300);
    assert.equal(await page.evaluate(() => document.querySelector("dialog").open), false, "the close button also releases the modal");
    await page.close();
  }
});

test("the contact form prepares a correctly addressed draft and offers a phone call without sending", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  t.after(() => browser.close());
  const { server, origin } = await serve();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(origin);
  const trigger = page.getByRole("button", { name: "Contact us", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Contact Qoax" });
  assert.ok(await dialog.isVisible());
  // Cancel the native mailto link before it can open an email client.
  await page.evaluate(() => {
    window.preparedDrafts = [];
    document.addEventListener("click", (event) => {
      const link = event.target.closest?.('a[href^="mailto:"]');
      if (!link) return;
      event.preventDefault();
      window.preparedDrafts.push(link.href);
    }, true);
  });
  assert.equal(await dialog.locator("form").evaluate((form) => form.checkValidity()), false);
  await dialog.getByRole("button", { name: "Open email draft" }).click();
  assert.equal(await page.evaluate(() => window.preparedDrafts.length), 0, "invalid fields do not open a draft");
  await dialog.getByLabel("Your name").fill("Alex & Co");
  await dialog.getByLabel("Your email").fill("alex+website@example.com");
  await dialog.getByLabel("How can we help?").fill("   ");
  assert.equal(await dialog.locator("form").evaluate((form) => form.checkValidity()), false, "whitespace is not a message");
  await dialog.getByLabel("How can we help?").fill("Let's build together.\nA workshop & a game jam?");
  assert.equal(await dialog.locator("form").evaluate((form) => form.checkValidity()), true);
  await dialog.getByLabel("Your name").focus();
  await page.keyboard.press("Enter");
  const draft = new URL(await page.evaluate(() => window.preparedDrafts[0]));
  assert.equal(draft.protocol, "mailto:");
  assert.equal(draft.pathname, "contact@qo.ax");
  assert.equal(draft.searchParams.get("subject"), "Website contact from Alex & Co");
  assert.ok(draft.searchParams.get("body").includes("alex+website@example.com"));
  assert.ok(draft.searchParams.get("body").includes("Let's build together.\nA workshop & a game jam?"));
  await dialog.getByRole("button", { name: "Open email draft" }).click();
  const drafts = await page.evaluate(() => window.preparedDrafts);
  assert.equal(drafts.length, 2);
  assert.equal(drafts[0], drafts[1], "Enter and the visible button prepare the same draft");
  assert.equal(await dialog.getByRole("link", { name: "+359 889 231 578", exact: true }).getAttribute("href"), "tel:+359889231578");
  await page.setViewportSize({ width: 320, height: 740 });
  assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth), "the form fits a narrow phone");
  await page.keyboard.press("Escape");
  assert.equal(await dialog.isVisible(), false);
  assert.ok(await trigger.evaluate((el) => document.activeElement === el), "closing restores focus to Contact us");
});

test("the old league address opens the new page", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  const { server, origin } = await serve();
  t.after(async () => {
    await browser.close();
    server.close();
  });

  const page = await browser.newPage();
  await page.goto(`${origin}/projects/fmi-esports-tournament-2027/`);
  await page.waitForURL(`${origin}/projects/sugaming-eleague-spring-2027/`);
  assert.equal(await page.locator("h1").innerText(), "SUGAMING ELEAGUE Spring 2027");
});

test("every page fits a 390px phone without widening or scrolling sideways", async (t) => {
  const browser = await launch(t);
  if (!browser) return;
  const { server, origin } = await serve();
  t.after(async () => {
    await browser.close();
    server.close();
  });

  const routes = (await pages()).filter((route) => !movedPages.includes(route));
  assert.ok(routes.includes("/projects/nasa-space-apps-2026/"), "the NASA page is among the checked pages");
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  for (const route of routes) {
    await open(page, `${origin}${route}`);
    // A phone browser lays out wider than the screen and zooms out when content cannot shrink, so innerWidth grows too.
    const { inner, scroll } = await page.evaluate(() => ({ inner: innerWidth, scroll: document.documentElement.scrollWidth }));
    assert.equal(inner, 390, `${route}: lays out at the phone width, not ${inner}px`);
    assert.ok(scroll <= 390, `${route}: no sideways scroll (${scroll}px wide)`);
    // The registration notice reads as one paragraph, with the address inline.
    for (const notice of await page.locator('[class*="_notice"]').all()) {
      const lines = await notice.evaluate((el) => [...el.childNodes].length > 1 && getComputedStyle(el).display);
      assert.notEqual(lines, "flex", `${route}: the notice is a paragraph, not a row of columns`);
    }
  }
  await context.close();
});
