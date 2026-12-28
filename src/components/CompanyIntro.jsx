import { useTranslation } from "react-i18next";
import SectionHeader from "./SectionHeader";
import ScrollReveal from "./ScrollReveal";

const CompanyIntro = () => {
  const { t } = useTranslation();
  const achievements = t("chairman.achievements", { returnObjects: true });

  return (
    <section id="intro" className="section-padding bg-midnight-950">
      {/* From tablets up: the photo on the left, from the top of the first text to the bottom of the second. */}
      <div className="section-container grid gap-10 md:grid-cols-12 md:gap-x-8 lg:gap-x-16">
        <ScrollReveal className="md:col-span-7 md:col-start-6 md:mt-[-5px]">
          <SectionHeader
            eyebrow={t("intro.eyebrow")}
            title={t("intro.title")}
            description={t("chairman.message")}
          />
        </ScrollReveal>

        <ScrollReveal className="relative md:col-span-5 md:col-start-1 md:row-span-2 md:row-start-1 md:min-h-[30rem]">
          <img
            src="/img/chairman.webp"
            alt={t("chairman.name")}
            className="mx-auto aspect-[4/5] w-full max-w-md -scale-x-100 rounded-2xl object-cover object-[66%_0%] md:absolute md:inset-0 md:aspect-auto md:size-full md:max-w-none"
            loading="lazy"
          />
        </ScrollReveal>

        <ScrollReveal className="md:col-span-7 md:col-start-6 md:self-end">
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-2xl font-bold text-white">{t("chairman.name")}</span>
            <span className="text-bronze-400">{t("chairman.role")}</span>
          </p>
          <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
            {achievements.map((achievement) => (
              <li key={achievement} className="break-keep py-4 text-silver-200">
                {achievement}
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default CompanyIntro;
