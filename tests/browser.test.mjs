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

test("whitespace in a name or message blocks sending until corrected", async (t) => {
  const { page } = await open(t, "/ko/contact", DESKTOP);
  let requests = 0;
  await page.route("https://api.emailjs.com/**", (route) => {
    requests += 1;
    return route.abort();
  });
  await page.fill("#name", "    ");
  await page.fill("#email", "test@example.com");
  await page.fill("#message", "  \n\t");
  for (const id of ["name", "message"]) {
    await page.click("form button[type=submit]");
    const input = page.locator(`#${id}`);
    assert.ok(await input.evaluate((field) => field.validity.customError && field === document.activeElement));
    await input.fill("Corrected");
    assert.ok(await input.evaluate((field) => field.validity.valid));
  }
  assert.equal(requests, 0);
});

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

test("the mobile menu keeps focus inside and releases it on close or resize", async (t) => {
  const { page } = await open(t, "/ko", PHONE);
  const toggle = page.locator("[aria-controls=mobile-menu]");
  const links = page.locator("#mobile-menu a");
  await toggle.press("Enter");
  await links.first().waitFor();
  await page.keyboard.press("Shift+Tab");
  assert.ok(await links.last().evaluate((el) => el === document.activeElement));
  await page.keyboard.press("Tab");
  assert.ok(await toggle.evaluate((el) => el === document.activeElement));
  await page.keyboard.press("Tab");
  assert.ok(await links.first().evaluate((el) => el === document.activeElement));
  await page.keyboard.press("Escape");
  await links.first().waitFor({ state: "hidden" });
  assert.ok(await toggle.evaluate((el) => el === document.activeElement));
  await toggle.click();
  await links.first().waitFor();
  await page.setViewportSize(DESKTOP);
  await page.locator("[aria-controls=mobile-menu][aria-expanded=false]").waitFor({ state: "attached" });
  await page.setViewportSize(PHONE);
  assert.ok(await links.first().isHidden());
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
    const mapLink = details.getByRole("link", { name: "View on Kakao Map" });
    await mapLink.scrollIntoViewIfNeeded();
    await assertReachable(mapLink, "the map link");
    await assertReachable(close, "the close button after scrolling");

    await close.press("Enter");
    await details.waitFor({ state: "detached" });
    await page.locator("article button:focus").waitFor();
    assert.ok(await page.locator("article button").first().evaluate((element) => element === document.activeElement));
  });
}

test("closing the project details on a wide screen leads back to the card", async (t) => {
  const { page } = await open(t, "/en/portfolio", DESKTOP);
  const card = page.locator("article button").nth(1);
  await card.press("Enter");
  await page.getByRole("button", { name: "Close" }).press("Enter");
  await page.locator("article button:focus").waitFor();
  assert.ok(await card.evaluate((element) => element === document.activeElement));
});

test("the last project opens with the close button in view above the footer", async (t) => {
  const { page } = await open(t, "/ko/portfolio?type=living", DESKTOP);
  const card = page.locator("article button").last();
  await page.locator("button[aria-pressed=true]").filter({ hasText: "아파트" }).waitFor();
  await card.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await card.click();
  const close = page.getByRole("button", { name: "닫기" });
  await close.waitFor();
  await assertReachable(close, "last project close button");
});

test("home project links open the selected detail and preserve it on reload", async (t) => {
  const { page, errors } = await open(t, "/ko", PHONE);
  const projects = page.locator("#projects");
  assert.ok((await projects.boundingBox()).y < (await page.locator("#intro").boundingBox()).y);
  const links = projects.locator("article a:has(h3)");
  const preview = links.last();
  const title = await preview.locator("h3").textContent();
  const href = await preview.getAttribute("href");
  assert.match(href, /^\/ko\/portfolio\?project=\d+$/);
  await preview.click();
  const detail = page.getByRole("group", { name: title, exact: true });
  await detail.waitFor();
  assert.equal(page.url(), site + href);
  await page.reload();
  await detail.waitFor();
  await detail.getByRole("button", { name: "닫기" }).click();
  await page.locator("article button:focus").waitFor();
  assert.equal(await page.locator("article button:focus").textContent(), title);
  assert.equal(page.url(), site + "/ko/portfolio");
  assert.deepEqual(errors, []);
});

test("contractor links lead to the corresponding completed projects", async (t) => {
  const { page } = await open(t, "/ko", PHONE);
  const section = page.getByRole("region", { name: "주요 시공사" });
  const links = section.getByRole("link");
  assert.deepEqual(await links.evaluateAll((items) => items.map((a) => a.search)), [
    "?project=6", "?project=2", "?project=1", "?project=1",
  ]);
  await section.getByRole("link", { name: /두산건설/ }).click();
  const detail = page.getByRole("group", { name: /천안행정타운/ });
  await detail.waitFor();
  assert.equal(await detail.locator('a[href*="/contact"]').count(), 0);
  assert.ok(await detail.getByRole("link", { name: "카카오맵에서 보기" }).isVisible());
  assert.ok(await detail.getByRole("button", { name: "링크 복사" }).isVisible());
});

test("a completed officetel still offers a project inquiry", async (t) => {
  // Bupyeong is a residential development, but its project category is officetel.
  const { page } = await open(t, "/en/portfolio?project=1", PHONE);
  const inquiry = page.getByRole("link", { name: "Ask about this project" });
  await inquiry.waitFor();
  assert.equal(await inquiry.getAttribute("href"), "/en/contact?project=1");
});

test("a project inquiry follows the chosen language and preserves user edits", async (t) => {
  const { page, errors } = await open(t, "/ko/portfolio?project=13", DESKTOP);
  await page.getByRole("link", { name: "이 사업 문의하기" }).click();
  await page.waitForURL(site + "/ko/contact?project=13");
  await page.getByRole("heading", { name: "프로젝트 문의" }).waitFor();
  assert.match(await page.inputValue("#message"), /검단 The K-tower 주차/);
  await page.locator("header a[lang=en]").click();
  await page.waitForFunction(() => document.getElementById("message").value.includes("The K-Tower Geomdan Parking"));
  await page.fill("#message", "My question");
  await page.locator("header a[lang=ko]").click();
  await page.getByRole("heading", { name: "프로젝트 문의" }).waitFor();
  assert.equal(await page.inputValue("#message"), "My question");
  const request = Promise.withResolvers();
  await page.route("https://api.emailjs.com/**", (route) => {
    request.resolve(route.request().postDataBuffer().toString());
    return route.fulfill({ status: 200, body: "OK", headers: { "Access-Control-Allow-Origin": "*" } });
  });
  await page.fill("#name", "Test");
  await page.fill("#email", "test@example.com");
  await page.click("form button[type=submit]");
  assert.match(await request.promise, /\[검단 The K-tower 주차\]\r?\nMy question/);
  await page.locator(".Toastify__toast").waitFor();
  await page.goto(site + "/ko/contact?project=unknown");
  await page.locator("form button[type=submit]:enabled").waitFor();
  assert.equal(await page.inputValue("#message"), "");
  assert.deepEqual(errors, []);
});

test("all project filters fit one row on small phones", async (t) => {
  for (const lang of ["ko", "en"]) {
    const { page } = await open(t, `/${lang}/portfolio`, { width: 320, height: 640 });
    const filters = page.getByRole("group", { name: lang === "ko" ? "프로젝트 유형" : "Project type" });
    const buttons = filters.getByRole("button");
    // Check where the labels grow and where the counts first appear as well.
    for (const width of [320, 375, 420]) {
      await page.setViewportSize({ width, height: 640 });
      const rows = await buttons.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top));
      assert.equal(rows.length, 4);
      assert.equal(new Set(rows).size, 1);
      const overflow = await filters.evaluate((el) => el.scrollWidth - el.clientWidth);
      assert.equal(overflow, 0, `${lang} filters overflow by ${overflow}px at ${width}px`);
    }
    await buttons.last().click();
    await page.waitForURL(site + `/${lang}/portfolio?type=officetel`);
  }
});

test("Back restores the filtered list and Forward reopens the project", async (t) => {
  const { page, errors } = await open(t, "/en/portfolio?type=living", PHONE);
  await page.locator("button[aria-pressed=true]").filter({ hasText: "Apartments" }).waitFor();
  const card = page.locator("article button").last();
  const title = await card.textContent();
  await card.click();
  const detail = page.getByRole("group", { name: title, exact: true });
  await detail.waitFor();
  const address = page.url();
  assert.match(address, /type=living&project=\d+$/);
  await page.goBack();
  await page.locator("article button:focus").waitFor();
  assert.equal(page.url(), site + "/en/portfolio?type=living");
  assert.ok(await card.evaluate((element) => element === document.activeElement));
  await page.goForward();
  await detail.waitFor();
  assert.equal(page.url(), address);
  await detail.getByRole("button", { name: "Close" }).click();
  await page.waitForURL(site + "/en/portfolio?type=living");
  assert.deepEqual(errors, []);
});

test("copy link shares only the selected project and the current language", async (t) => {
  const { page } = await open(t, "/ko/portfolio?type=commercial&project=13", DESKTOP);
  const copy = page.getByRole("button", { name: "링크 복사" });
  await copy.waitFor();
  // Don't write to the system clipboard during a test.
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (url) => { window.copiedURL = url; } },
    });
  });
  await copy.click();
  assert.equal(await page.evaluate(() => window.copiedURL), site + "/ko/portfolio?project=13");
  await page.locator("header a[lang=en]").click();
  await page.getByRole("button", { name: "Copy link" }).click();
  assert.equal(await page.evaluate(() => window.copiedURL), site + "/en/portfolio?project=13");
});

test("the phone number sits below its label on desktop and beside it on mobile", async (t) => {
  const { page } = await open(t, "/ko/contact", DESKTOP);
  const number = page.locator("#contact a[href^='tel:']");
  const label = page.locator("#contact").getByText("전화", { exact: true });
  const desktopLabel = await label.boundingBox();
  const desktopNumber = await number.boundingBox();
  assert.ok(desktopNumber.y >= desktopLabel.y + desktopLabel.height);
  assert.equal(desktopNumber.x, desktopLabel.x);

  await page.setViewportSize(PHONE);
  const mobileLabel = await label.boundingBox();
  const mobileNumber = await number.boundingBox();
  assert.ok(mobileNumber.x > mobileLabel.x + mobileLabel.width);
  assert.ok(mobileLabel.y >= mobileNumber.y && mobileLabel.y < mobileNumber.y + mobileNumber.height);
});

test("the mobile IR form starts above the address and confirms the request", async (t) => {
  const { page } = await open(t, "/ko", PHONE);
  await page.locator("main a[href$='intent=ir']").first().click();
  await page.locator("h1").filter({ hasText: "IR 자료 요청" }).waitFor();
  assert.match(await page.inputValue("#message"), /IR/);
  const message = await page.locator("#message").boundingBox();
  assert.ok(message.y < PHONE.height);
  assert.ok(message.y < (await page.locator("#contact dl").boundingBox()).y);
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
