import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { localize, properties } from "../data/properties";
import SectionHeader from "./SectionHeader";
import ScrollReveal from "./ScrollReveal";

const AREAS = [
  { key: "living", path: "/portfolio?type=living", ctaKey: "business.cta" },
  { key: "commercial", path: "/portfolio?type=commercial", ctaKey: "business.cta" },
  // No consulting project to show, so this one leads to the contact form.
  { key: "consulting", path: "/contact", ctaKey: "cta.button" },
];

const BusinessAreas = () => {
  const { t } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || "ko";
  const pictured = localize(properties.find((p) => p.id === 2), currentLang);

  return (
    <section id="business" className="section-padding bg-midnight-950">
      <div className="section-container grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <ScrollReveal className="lg:col-span-7">
          <SectionHeader title={t("business.title")} description={t("business.description")} />

          <ul className="mt-10 divide-y divide-white/10 border-y border-white/10">
            {AREAS.map(({ key, path, ctaKey }) => (
              <li key={key}>
                <Link
                  to={`/${currentLang}${path}`}
                  className="group flex flex-col gap-x-8 gap-y-3 py-6 sm:flex-row sm:items-center sm:justify-between sm:py-7"
                >
                  <div>
                    <h3 className="text-2xl font-bold text-white transition-colors group-hover:text-bronze-400">
                      {t(`business.areas.${key}.title`)}
                    </h3>
                    <p className="mt-1.5 text-balance break-keep leading-relaxed text-silver-400">
                      {t(`business.areas.${key}.text`)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-bronze-400">
                    {t(ctaKey)}{" "}
                    <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </ScrollReveal>

        <ScrollReveal className="lg:col-span-5">
          <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 sm:aspect-[2/1] lg:aspect-[4/5]">
            <img src="/img/business.webp" alt={pictured.title} loading="lazy" className="size-full object-cover lg:object-[6%_50%]" />
            <figcaption className="badge">{pictured.title}</figcaption>
          </figure>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default BusinessAreas;
