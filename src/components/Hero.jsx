import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { localize, properties } from "../data/properties";
import { FiFileText } from "react-icons/fi";
import HeroPhoto from "./HeroPhoto";

const Hero = () => {
  const { t } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || "ko";
  const stats = t("hero.stats", { returnObjects: true });
  const pictured = localize(properties.find((p) => p.id === 1), currentLang);

  return (
    <section className="relative min-h-dvh w-full overflow-hidden bg-midnight-950">
      {/* Comes a little closer for five seconds, then stands still. */}
      <HeroPhoto eager className="origin-[65%_40%] object-[50%_30%] motion-safe:animate-slow-zoom sm:object-[50%_42%]" />
      <div className="hero-shade absolute inset-0" />

      <div className="relative z-10 flex min-h-dvh flex-col justify-center px-4 pb-20 pt-24 sm:px-6 sm:pb-24 lg:px-8">
        <div className="section-container w-full">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.35em] text-bronze-400">
            {t("hero.eyebrow")}
          </p>
          <h1 className="font-display text-5xl font-bold uppercase leading-[0.95] text-white [word-spacing:-0.05em] sm:text-7xl md:text-8xl">
            Kim &amp; Co
          </h1>
          <p
            className="mt-6 max-w-xl break-keep text-xl font-medium leading-relaxed text-silver-200 md:text-2xl"
            dangerouslySetInnerHTML={{ __html: t("hero.tagline") }}
          />

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 sm:mt-10">
            <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
              <Link
                to={`/${currentLang}/contact?intent=partnership`}
                className="button-gold min-h-12 px-2 py-3 text-center max-[374px]:text-xs max-[374px]:tracking-normal sm:px-8 sm:py-4"
              >
                {t("hero.ctaPartnership")}
              </Link>
              <Link
                to={`/${currentLang}/portfolio`}
                className="button-outline min-h-12 bg-black/20 px-2 py-3 text-center max-[374px]:text-xs max-[374px]:tracking-normal sm:px-8 sm:py-4"
              >
                {t("business.cta")}
              </Link>
            </div>
            <Link
              to={`/${currentLang}/contact?intent=ir`}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-silver-200 transition-colors hover:text-bronze-400"
            >
              <FiFileText aria-hidden="true" size={16} />
              {t("hero.ctaIR")}
            </Link>
          </div>

          <dl className="mt-10 grid grid-cols-[0.88fr_1.12fr] gap-y-6 border-t border-white/30 pt-6 sm:mt-14 md:grid-cols-[1fr_1fr_1fr_1.2fr] md:divide-x md:divide-white/25 md:pt-8 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col max-md:even:border-l max-md:even:border-white/25 max-md:even:pl-3 md:pl-5 md:first:pl-0 lg:pl-8"
              >
                <dt className="mt-1.5 break-keep text-xs font-medium text-silver-200 min-[390px]:text-sm">
                  {stat.label}
                </dt>
                <dd className="order-first break-keep text-2xl font-bold leading-tight tracking-tight text-bronze-400 min-[390px]:text-3xl lg:text-4xl">
                  {stat.value}
                  {stat.unit && <span className="ml-0.5 text-[0.54em] font-semibold">{stat.unit}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <p className="absolute inset-x-0 bottom-8 z-10 px-4 text-right text-xs text-silver-300 sm:px-6 lg:px-8">
        <span className="section-container block">
          {pictured.title} · {t("portfolioPreview.built", { year: pictured.completionYear })}
        </span>
      </p>
    </section>
  );
};

export default Hero;
