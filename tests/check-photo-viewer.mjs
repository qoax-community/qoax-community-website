import assert from "node:assert/strict";

export async function checkPhotoViewer(page) {
  const viewer = page.getByRole("dialog", { name: "Photo viewer" });
  const cover = page.locator('[data-project-visual] a[aria-haspopup="dialog"]');
  const links = page.locator('#photos a[aria-haspopup="dialog"]');
  const last = links.last();
  const count = await links.count() + 1;
  const check = async (position, link) => {
    await viewer.waitFor({ state: "visible" });
    const src = await link.getAttribute("href");
    await viewer.locator(`img[src="${src}"]`).waitFor();
    await viewer.locator("img").evaluate((image) => image.decode());
    assert.equal(await viewer.getByRole("status").innerText(), `${position} of ${count}`);
    assert.ok(await viewer.evaluate((el) => el.scrollWidth <= el.clientWidth));
  };
  const more = page.getByRole("button", { name: "Show more", exact: true });
  const shown = page.locator("#photos figure:visible");
  assert.equal(await shown.count(), 3);
  await links.first().click();
  await check(2, links.first());
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await check(count, last);
  await page.keyboard.press("Escape");
  await more.click();
  assert.equal(await shown.count(), count - 1);
  await last.click();
  await check(count, last);
  await page.keyboard.press("ArrowRight");
  await check(1, cover);
  await viewer.getByRole("button", { name: "Next photo" }).click();
  await check(2, links.first());
  await page.keyboard.press("Escape");
  await viewer.waitFor({ state: "hidden" });
  assert.ok(await last.evaluate((el) => document.activeElement === el));
  await cover.focus();
  await page.keyboard.press("Enter");
  await check(1, cover);
  // Reopen in the same task, before the browser delivers the previous close event.
  await viewer.evaluate((dialog) => new Promise((resolve) => {
    dialog.addEventListener("close", () => requestAnimationFrame(() => resolve()), { once: true });
    dialog.close();
    document.querySelector('#photos a[aria-haspopup="dialog"]').click();
  }));
  await check(2, links.first());
  await page.keyboard.press("ArrowLeft");
  await check(1, cover);
  await viewer.getByRole("button", { name: "Previous photo" }).click();
  await check(count, last);
  await viewer.getByRole("button", { name: "Close photo viewer" }).click();
  await viewer.waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "Show less" }).click();
  assert.equal(await shown.count(), 3);
  assert.equal(await more.getAttribute("aria-expanded"), "false");
}
