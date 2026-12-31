import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { localize, properties } from "../data/properties";
import { projectPath } from "../site";
import ScrollReveal from "./ScrollReveal";

// Two contractors shared the Bupyeong project. The captions identify the firms
// by the names used at the time as well as today's names.
const CONTRACTORS = [
  {
    key: "gs", projectId: 6,
    logo: (
      <span className="flex items-center gap-1">
        <img src="/img/logos/gs-symbol.svg" alt="" className="h-9 w-auto brightness-150 grayscale" />
        <img src="/img/logos/gs-title.svg" alt="" className="h-[18px] w-auto" />
      </span>
    ),
  },
  {
    key: "doosan", projectId: 2,
    logo: <img src="/img/logos/doosan.png" alt="" className="h-7 w-auto" />,
  },
  {
    key: "dl", projectId: 1,
    // Both source files below have extra whitespace to the right of the mark.
    logo: (
      <span className="relative block h-8 w-28 overflow-hidden">
        <img src="/img/logos/dl-construction.png" alt="" className="absolute left-[-11%] top-1/2 w-[170%] max-w-none -translate-y-1/2 [filter:grayscale(1)_invert(1)_contrast(.875)]" />
      </span>
    ),
  },
  {
    key: "daelim", projectId: 1,
    logo: (
      <span className="block w-[108px] overflow-hidden">
        <img src="/img/logos/daelim.png" alt="" width="213" height="14" className="max-w-none" />
      </span>
    ),
  },
];

const Partners = () => {
  const { t } = useTranslation();
  const { lang } = useParams();

  return (
    <section aria-labelledby="contractors" className="bg-midnight-850 px-4 py-12 sm:px-6 md:py-14 lg:px-8">
      <ScrollReveal className="section-container flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-12">
        <h2 id="contractors" className="shrink-0 text-xl font-bold text-silver-100">{t("partners.title")}</h2>
        <ul className="grid flex-1 grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4">
          {CONTRACTORS.map(({ key, projectId, logo }) => {
            const project = localize(properties.find((p) => p.id === projectId), lang);
            return (
              <li key={key}>
                <Link
                  to={projectPath(lang, projectId)}
                  className="group flex flex-col items-center gap-3 text-center"
                  title={project.title}
                >
                  <span className="flex h-10 items-center justify-center opacity-80 transition-opacity group-hover:opacity-100">
                    {logo}
                  </span>
                  <span className="text-balance break-keep text-xs leading-relaxed text-silver-300 group-hover:text-bronze-400 sm:text-sm">
                    {t(`partners.${key}`)}
                    <FiArrowUpRight aria-hidden="true" className="ml-1 inline-block align-text-bottom" />
                  </span>
                  <span className="sr-only">{project.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </ScrollReveal>
    </section>
  );
};

export default Partners;
