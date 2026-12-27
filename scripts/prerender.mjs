#!/usr/bin/env node
/**
 * Post-build: write every page as finished HTML.
 *
 * Why: KakaoTalk, Naver and most link-preview scrapers don't run JavaScript, so
 * they would only see an empty page. Visitors also get to read the page before
 * the app has loaded; src/main.jsx then takes the same HTML over.
 *
 * Runs after `vite build` (dist/) and `vite build --ssr` (dist-ssr/).
 * Also writes the 404 pages and sitemap.xml.
 */

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DEFAULT_LANGUAGE, LANGUAGES, PAGES, SITE_URL, pagePath } from "../src/site.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const SERVER = join(ROOT, "dist-ssr");

const { render } = await import(pathToFileURL(join(SERVER, "entry-server.js")));
const template = readFileSync(join(DIST, "index.html"), "utf8");

const ORG_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Kim&Co",
  alternateName: "주식회사 킴앤코",
  url: SITE_URL,
  logo: `${SITE_URL}/img/logo.png`,
  foundingDate: "1992",
  telephone: "+82-31-714-5567",
  email: "master@kimnco.co.kr",
  address: {
    "@type": "PostalAddress",
    streetAddress: "46 Daehak-ro, Yeongtong-gu",
    addressLocality: "Suwon-si",
    addressRegion: "Gyeonggi-do",
    addressCountry: "KR",
  },
};

// Replaces a marker that must be there exactly once, so a change in index.html
// can't silently leave the pages without their content.
function fill(html, marker, content) {
  if (html.split(marker).length !== 2) throw new Error(`Expected "${marker}" once in index.html`);
  return html.replace(marker, () => content);
}

async function writePage(url, lang, file) {
  const markup = await render(url, lang);
  // React puts <title>, <meta> and <link> first; the page itself starts at the first <div>.
  const start = markup.indexOf("<div");
  let html = fill(template, '<html lang="ko">', `<html lang="${lang}">`);
  html = fill(html, "<!--page-head-->", `${markup.slice(0, start)}
    <script type="application/ld+json">${JSON.stringify(ORG_JSONLD)}</script>`);
  html = fill(html, '<div id="root"></div>', `<div id="root">${markup.slice(start)}</div>`);

  const path = join(DIST, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
}

for (const lang of LANGUAGES) {
  for (const page of PAGES) {
    const path = pagePath(lang, page);
    await writePage(path, lang, join(path, "index.html"));
  }
  // Cloudflare answers an unknown address with the nearest 404.html (wrangler.jsonc).
  await writePage(`/${lang}/404`, lang, `${lang}/404.html`);
}
await writePage("/404", DEFAULT_LANGUAGE, "404.html");

const urls = LANGUAGES.flatMap((lang) =>
  PAGES.map((page) => `  <url><loc>${SITE_URL}${pagePath(lang, page)}</loc></url>`)
).join("\n");
writeFileSync(
  join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);

rmSync(SERVER, { recursive: true });
console.log(`Prerendered ${LANGUAGES.length * PAGES.length} pages, the 404 pages and sitemap.xml`);
