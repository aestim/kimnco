import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { localize, properties } from "../data/properties";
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

      <div className="relative z-10 flex min-h-dvh flex-col justify-center px-4 pb-32 pt-24 sm:px-6 lg:px-8">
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

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to={`/${currentLang}/contact?intent=partnership`}
              className="button-gold"
            >
              {t("hero.ctaPartnership")}
            </Link>
            <Link
              to={`/${currentLang}/contact?intent=ir`}
              className="button-outline"
            >
              {t("hero.ctaIR")}
            </Link>
          </div>

          {Array.isArray(stats) && (
            <div className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-white/15 bg-black/45 p-5 backdrop-blur-sm"
                >
                  <p className="break-keep text-lg font-bold text-bronze-400 min-[350px]:text-xl min-[390px]:text-2xl lg:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 break-keep text-sm font-medium text-silver-200">
                    {stat.label}
                  </p>
                  {stat.sub && (
                    <p className="mt-0.5 break-keep text-xs text-silver-300">
                      {stat.sub}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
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
