// Shared by the app, the build script (scripts/prerender.mjs) and the tests.
export const SITE_URL = "https://kimnco.co.kr";
export const LANGUAGES = ["ko", "en"];
export const DEFAULT_LANGUAGE = "ko";
export const PAGES = ["home", "portfolio", "contact", "legal"];

export const pagePath = (lang, page) =>
  page === "home" ? `/${lang}` : `/${lang}/${page}`;
