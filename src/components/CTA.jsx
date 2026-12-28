import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import HeroPhoto from "./HeroPhoto";
import ScrollReveal from "./ScrollReveal";

const CTA = () => {
  const { t } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || "ko";

  return (
    <section className="section-padding relative overflow-hidden">
      {/* The photo from the first screen again, so the page ends the way it began. */}
      <HeroPhoto className="object-[50%_45%]" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 to-black/55" />

      <ScrollReveal className="section-container relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
        <h2 className="heading text-white">
          {t("cta.title")}
        </h2>
        <Link to={`/${currentLang}/contact`} className="button-gold shrink-0">
          {t("cta.button")}
        </Link>
      </ScrollReveal>
    </section>
  );
};

export default CTA;
