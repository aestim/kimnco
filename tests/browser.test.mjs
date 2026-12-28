// Uses the finished site in dist/ like a visitor, in the installed Google Chrome.
// Run `npm run build` first. Nothing leaves this computer: requests to other sites are blocked.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { extname } from "node:path";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";

const PHONE = { width: 390, height: 844 };
const PHONE_SIDEWAYS = [{ width: 667, height: 375 }, { width: 568, height: 320 }];
const DESKTOP = { width: 1280, height: 800 };
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

// Answers like Cloudflare (wrangler.jsonc): exact upper and lower case, and the nearest 404.html.
const dist = new URL("../dist/", import.meta.url);
const files = new Set(readdirSync(dist, { recursive: true }));
const server = createServer((request, response) => {
  const path = new URL(request.url, "http://localhost").pathname.slice(1);
  const found = [path, `${path}/index.html`].find((file) => files.has(file) && extname(file));
  const file = found ?? [`${path.split("/")[0]}/404.html`, "404.html"].find((page) => files.has(page));
  response.writeHead(found ? 200 : 404, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
  response.end(readFileSync(new URL(file, dist)));
});

let browser;
let site;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  site = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ channel: "chrome" });
});
after(async () => {
  await browser?.close();
  server.close();
});

async function open(t, path, viewport) {
  const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
  t.after(() => page.close());
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route((url) => url.origin !== site, (route) => route.abort());
  const response = await page.goto(site + path);
  return { page, errors, status: response.status() };
}

// In the window and not covered: a click in its middle has to reach it.
async function assertReachable(locator, label) {
  const reachable = await locator.evaluate((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
    return top >= 0 && bottom <= window.innerHeight && element.contains(hit);
  });
  assert.ok(reachable, `${label} can't be reached`);
}

// Sends the form and holds the answer back until the test calls answer().
async function sendMessage(page) {
  const request = Promise.withResolvers();
  await page.route("https://api.emailjs.com/**", (route) => request.resolve(route));
  await page.fill("#name", "Test");
  await page.fill("#email", "test@example.com");
  await page.fill("#message", "First version");
  await page.click("form button[type=submit]");
  const route = await request.promise;
  return async (status) => {
    await route.fulfill({ status, body: status === 200 ? "OK" : "Error", headers: { "Access-Control-Allow-Origin": "*" } });
    await page.locator(".Toastify__toast").waitFor();
    await page.locator("form button[type=submit]:enabled").waitFor();
  };
}

test("a sent message leaves an empty form", async (t) => {
  const { page } = await open(t, "/ko/contact", DESKTOP);
  const answer = await sendMessage(page);
  await answer(200);
  assert.equal(await page.inputValue("#message"), "");
  assert.equal(await page.inputValue("#name"), "");
});

test("changes made while a message is being sent stay in the form", async (t) => {
  const { page } = await open(t, "/ko/contact", DESKTOP);
  const answer = await sendMessage(page);
  await page.fill("#message", "Second version");
  await answer(200);
  assert.equal(await page.inputValue("#message"), "Second version");
  assert.equal(await page.inputValue("#name"), "Test");
});

test("a message that could not be sent stays in the form", async (t) => {
  const { page } = await open(t, "/ko/contact", DESKTOP);
  const answer = await sendMessage(page);
  await answer(500);
  assert.equal(await page.inputValue("#message"), "First version");
});

for (const viewport of [PHONE, ...PHONE_SIDEWAYS]) {
  const size = `${viewport.width}x${viewport.height}`;

  for (const lang of ["ko", "en"]) {
    test(`every link of the ${lang} menu can be reached at ${size}`, async (t) => {
      const { page } = await open(t, `/${lang}/legal`, viewport);
      await page.click("[aria-controls=mobile-menu]");
      const links = await page.locator("#mobile-menu a").all();
      assert.equal(links.length, 7, "five pages and two languages");
      for (const link of links) await assertReachable(link, await link.textContent());
    });
  }

  test(`the project details can be read and closed with the keyboard at ${size}`, async (t) => {
    const { page } = await open(t, "/en/portfolio", viewport);
    await page.locator("article button").first().press("Enter");
    const details = page.getByRole("group", { name: "The K-Tower Geomdan Parking" });
    assert.ok(await details.evaluate((element) => element === document.activeElement), "the focus is on the details");

    const close = details.getByRole("button", { name: "Close" });
    await assertReachable(close, "the close button");
    await details.getByRole("link").scrollIntoViewIfNeeded();
    await assertReachable(details.getByRole("link"), "the map link");
    await assertReachable(close, "the close button after scrolling");

    await close.press("Enter");
    assert.equal(await details.count(), 0, "closed");
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "Map", "the focus is on the list/map switch");
  });
}

test("closing the project details on a wide screen leads back to the card", async (t) => {
  const { page } = await open(t, "/en/portfolio", DESKTOP);
  const card = page.locator("article button").nth(1);
  await card.press("Enter");
  await page.getByRole("button", { name: "Close" }).press("Enter");
  assert.ok(await card.evaluate((element) => element === document.activeElement));
});

for (const path of ["/ko/Portfolio", "/en/CONTACT", "/ko/unknown"]) {
  test(`${path} is "not found" for the server and for the visitor`, async (t) => {
    const { page, errors, status } = await open(t, path, DESKTOP);
    await page.locator("html").evaluate(() => new Promise((resolve) => setTimeout(resolve, 300))); // React takes over
    assert.equal(status, 404);
    assert.match(await page.locator("h1").textContent(), /페이지를 찾을 수 없습니다|Page not found/);
    assert.deepEqual(errors, []);
  });
}
