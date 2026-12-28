import { useTranslation } from "react-i18next";
import SectionHeader from "./SectionHeader";
import ScrollReveal from "./ScrollReveal";

const Timeline = () => {
  const { t } = useTranslation();
  const highlights = t("timeline.highlights", { returnObjects: true });

  return (
    <section id="history" className="section-padding bg-midnight-950">
      <div className="section-container">
        <ScrollReveal>
          <SectionHeader title={t("timeline.mainTitle")} />
        </ScrollReveal>

        {/* The line runs down the page on phones and across it from tablets up. */}
        <ScrollReveal className="mt-12 lg:mt-16">
          <ol className="ml-1.5 space-y-8 border-l border-bronze-500/40 md:ml-0 md:grid md:grid-cols-3 md:gap-y-12 md:space-y-0 md:border-l-0 lg:grid-cols-6">
            {highlights.map((item) => (
              <li key={item.year} className="relative border-bronze-500/40 pl-7 md:border-t md:pl-0 md:pr-6 md:pt-7">
                <span
                  aria-hidden="true"
                  className="absolute left-[-7px] top-2.5 size-[13px] rounded-full border-2 border-bronze-500 bg-midnight-950 md:left-0 md:top-[-7px]"
                />
                <p className="text-2xl font-bold text-bronze-400">{item.year}</p>
                <h3 className="mt-1.5 break-keep font-bold leading-snug text-white">{item.title}</h3>
                <p className="mt-1 break-keep text-sm text-silver-400">{item.detail}</p>
              </li>
            ))}
          </ol>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default Timeline;
