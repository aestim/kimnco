// Checks the finished site in dist/, so run `npm run build` first.
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { properties } from "../src/data/properties.js";
import { DEFAULT_LANGUAGE, LANGUAGES, PAGES, SITE_URL, pagePath } from "../src/site.js";

const dist = new URL("../dist/", import.meta.url);
assert.ok(existsSync(new URL("ko/index.html", dist)), "dist/ has no pages yet: run `npm run build` first");

const read = (file) => readFileSync(new URL(file, dist), "utf8");
const isFile = (path) => statSync(new URL(`.${path}`, dist), { throwIfNoEntry: false })?.isFile() ?? false;
const count = (html, pattern) => [...html.matchAll(pattern)].length;
// If something changes the HTML on its way to the visitor, React has to rebuild the page (see index.html).
const assertStaysAsBuilt = (html) => {
  assert.ok(html.includes('<meta name="format-detection" content="telephone=no" />'), "iPhones leave phone numbers alone");
  assert.match(html, /<!--email_off-->\s*<div id="root">.*<\/footer>.*<!--\/email_off-->/s, "Cloudflare leaves email addresses alone");
};

const pages = LANGUAGES.flatMap((lang) =>
  PAGES.map((page) => ({ lang, page, path: pagePath(lang, page), html: read(`.${pagePath(lang, page)}/index.html`) }))
);
const notFoundPages = [
  { lang: DEFAULT_LANGUAGE, path: "/404.html", html: read("404.html") },
  ...LANGUAGES.map((lang) => ({ lang, path: `/${lang}/404.html`, html: read(`${lang}/404.html`) })),
];

for (const { lang, page, path, html } of pages) {
  test(`${path} is a finished page`, () => {
    assert.ok(html.includes(`<html lang="${lang}">`), "language");
    assert.equal(count(html, /<h1[\s>]/g), 1, "one main heading");
    assert.equal(count(html, /<main[\s>]/g), 1, "one main area");
    assert.equal(count(html, /<title>[^<]+<\/title>/g), 1, "one title");
    assert.equal(count(html, /<meta name="description" content="[^"]+"/g), 1, "one description");
    assert.equal(count(html, /application\/ld\+json/g), 1, "company data for search engines");
    assert.equal(count(html, /rel="canonical"/g), 1, "one canonical address");
    assert.ok(html.includes(`<link rel="canonical" href="${SITE_URL}${path}"/>`), "canonical address");
    for (const other of LANGUAGES) {
      assert.ok(html.includes(`hrefLang="${other}" href="${SITE_URL}${pagePath(other, page)}"`), `link to the ${other} page`);
    }
    assert.ok(!html.includes("noindex"), "search engines may list it");
    assertStaysAsBuilt(html);
  });
}

for (const { lang, path, html } of notFoundPages) {
  test(`${path} is a "not found" page`, () => {
    assert.ok(html.includes(`<html lang="${lang}">`), "language");
    assert.equal(count(html, /<title>[^<]+<\/title>/g), 1, "one title");
    assert.ok(html.includes('<meta name="robots" content="noindex"/>'), "kept out of search results");
    assert.ok(!html.includes('rel="canonical"'), "no canonical address");
    assertStaysAsBuilt(html);
  });
}

test("the home page shows every project in progress", () => {
  const inProgress = properties.filter(({ status }) => status === "inProgress");
  for (const { lang, path, html } of pages.filter(({ page }) => page === "home")) {
    for (const project of inProgress) assert.ok(html.includes(`>${project[lang].title}</h3>`), `${path}: ${project[lang].title}`);
  }
});

test("English pages have no Korean apart from the language switch", () => {
  for (const { path, html } of [...pages, ...notFoundPages].filter(({ lang }) => lang === "en")) {
    const text = html
      .replace(/<script type="application\/ld\+json">.*?<\/script>/s, "") // the registered company name
      .replace(/<a [^>]*\blang="ko"[^>]*>[^<]*<\/a>/g, "");
    assert.deepEqual(text.match(/[^<>"]*[ㄱ-ㅎㅏ-ㅣ가-힣][^<>"]*/g), null, path);
  }
});

test("links, images and scripts lead somewhere", () => {
  const known = new Map(pages.map(({ path, html }) => [path, html]));

  for (const { path, html } of [...pages, ...notFoundPages]) {
    // srcset="/img/a.webp 1920w, /img/b.webp 2880w" names several files.
    const sizes = [...html.matchAll(/\bsrcset="([^"]+)"/gi)].flatMap((match) => match[1].split(",").map((image) => image.trim().split(" ")[0]));
    const addresses = [...html.matchAll(/\b(?:href|src|content)="([^"]+)"/g)]
      .map((match) => match[1])
      .concat(sizes)
      .map((address) => address.replace(SITE_URL, "").replaceAll("&amp;", "&"))
      .filter((address) => /^\/(?!\/)/.test(address));
    assert.ok(addresses.length > 10, `${path}: found almost no links, so this test needs an update`);

    for (const address of addresses) {
      const { pathname, hash } = new URL(address, SITE_URL);
      assert.ok(known.has(pathname) || isFile(pathname), `${path} links to ${address}`);
      // The legal page picks its tab from the hash. Everywhere else it is a section.
      if (hash && known.has(pathname) && !pathname.endsWith("/legal")) {
        assert.ok(known.get(pathname).includes(`id="${hash.slice(1)}"`), `${path} links to ${address}`);
      }
    }
  }
});

test("sitemap.xml lists every page", () => {
  assert.deepEqual(
    [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]).sort(),
    pages.map(({ path }) => SITE_URL + path).sort()
  );
});
