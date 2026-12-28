import { Link, useParams } from "react-router-dom";

const COPY = {
  ko: {
    heading: "페이지를 찾을 수 없습니다",
    body: "주소를 다시 확인하거나 홈에서 원하는 페이지를 찾아보세요.",
    cta: "홈으로 돌아가기",
  },
  en: {
    heading: "Page not found",
    body: "Check the address or go to the homepage to find what you need.",
    cta: "Go to Homepage",
  },
};

const NotFound = () => {
  const { lang } = useParams();
  const currentLang = COPY[lang] ? lang : "ko";
  const copy = COPY[currentLang];

  return (
    <section className="flex min-h-dvh flex-col items-center justify-center bg-midnight-950 px-6 text-center">
      <title>{`${copy.heading} | Kim & Co`}</title>
      <meta name="robots" content="noindex" />
      <p className="text-sm font-semibold uppercase tracking-[0.35em] text-bronze-400">
        404
      </p>
      <h1 className="mt-4 break-keep font-display text-4xl font-bold uppercase text-white md:text-6xl">
        {copy.heading}
      </h1>
      <p className="mt-4 max-w-md text-base text-silver-400">{copy.body}</p>
      <Link
        to={`/${currentLang}`}
        className="button-gold mt-10"
      >
        {copy.cta}
      </Link>
    </section>
  );
};

export default NotFound;
