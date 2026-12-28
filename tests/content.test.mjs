// Checks the texts and the project list. Needs no build.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { featuredProjects } from "../src/data/featuredProjects.js";
import { properties } from "../src/data/properties.js";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const texts = {
  ko: JSON.parse(read("src/locales/ko.json")),
  en: JSON.parse(read("src/locales/en.json")),
};
const HANGUL = /[ㄱ-ㅎㅏ-ㅣ가-힣]/;

// { a: { b: ["x"] } } -> [["a.b.0", "x"]]
const entries = (value, path = []) =>
  value !== null && typeof value === "object"
    ? Object.entries(value).flatMap(([key, child]) => entries(child, [...path, key]))
    : [[path.join("."), value]];
const lookup = (lang, key) => key.split(".").reduce((node, part) => node?.[part], texts[lang]);

test("ko.json and en.json have the same entries", () => {
  assert.deepEqual(
    entries(texts.en).map(([key]) => key).sort(),
    entries(texts.ko).map(([key]) => key).sort()
  );
});

test("en.json has no Korean", () => {
  assert.deepEqual(entries(texts.en).filter(([, text]) => HANGUL.test(text)), []);
});

test("every text the components ask for exists", () => {
  const used = readdirSync(new URL("src", root), { recursive: true })
    .filter((file) => /\.jsx?$/.test(file))
    .flatMap((file) => [...read(`src/${file}`).matchAll(/\bt\(\s*["'`]([\w.]+)["'`]/g)])
    .map((match) => match[1]);

  assert.ok(used.length > 50, "found almost no t() calls, so this test needs an update");
  for (const lang of ["ko", "en"]) {
    assert.deepEqual(used.filter((key) => lookup(lang, key) === undefined), [], `missing in ${lang}.json`);
  }
});

test("every project is complete in both languages", () => {
  assert.equal(new Set(properties.map(({ id }) => id)).size, properties.length, "ids must be unique");
  const images = properties.map(({ image }) => image).filter(Boolean);
  assert.equal(new Set(images).size, images.length, "two projects share a photo");

  for (const property of properties) {
    const label = `project ${property.id}`;
    const inProgress = property.status === "inProgress";
    const fields = ["title", "location", "scale", "floors", ...(inProgress ? ["usage"] : [])];

    assert.ok(["completed", "inProgress"].includes(property.status), `${label}: status`);
    for (const field of fields) {
      assert.ok(property.ko[field], `${label}: ko.${field}`);
      assert.ok(property.en[field], `${label}: en.${field}`);
      assert.doesNotMatch(property.en[field], HANGUL, `${label}: en.${field}`);
    }
    if (!inProgress) assert.match(property.completionYear, /^\d{4}$/, `${label}: completionYear`);
    for (const lang of ["ko", "en"]) {
      const category = property.filterTag ?? property.type;
      assert.ok(texts[lang].portfolio[category], `${label}: no ${lang} name for "${category}"`);
    }
    assert.ok(property.image !== undefined, `${label}: image (null if there is no photo)`);
    if (property.image) {
      assert.ok(existsSync(new URL(`public${property.image}`, root)), `${label}: ${property.image} is missing`);
    }
  }
});

test("featured projects exist and have a photo", () => {
  for (const { id, returnLabelKey } of featuredProjects) {
    const property = properties.find((p) => p.id === id);
    assert.ok(property, `project ${id} is not in properties.js`);
    assert.ok(existsSync(new URL(`public${property.image}`, root)), `${property.image} is missing`);
    assert.ok(texts.ko.portfolioPreview.metrics[returnLabelKey], returnLabelKey);
  }
});
