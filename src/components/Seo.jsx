import { useTranslation } from "react-i18next";
import { DEFAULT_LANGUAGE, LANGUAGES, SITE_URL, pagePath } from "../site";

const OG_IMAGE = `${SITE_URL}/img/og-image.jpg`;

/**
 * Per-page SEO tags. React 19 moves <title>/<meta>/<link> into <head> by itself.
 * The build puts the same tags in each page's HTML (scripts/prerender.mjs), so
 * crawlers that don't run JavaScript (KakaoTalk, Naver) see them too.
 */
const Seo = ({ page, lang }) => {
  const { t } = useTranslation();

  const title = t(`seo.${page}.title`);
  const description = t(`seo.${page}.description`);
  const url = SITE_URL + pagePath(lang, page);

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {LANGUAGES.map((l) => (
        <link
          key={l}
          rel="alternate"
          hrefLang={l}
          href={SITE_URL + pagePath(l, page)}
        />
      ))}
      <link rel="alternate" hrefLang="x-default" href={SITE_URL + pagePath(DEFAULT_LANGUAGE, page)} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Kim & Co" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={OG_IMAGE} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content={lang === "ko" ? "ko_KR" : "en_US"} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={OG_IMAGE} />
    </>
  );
};

export default Seo;
