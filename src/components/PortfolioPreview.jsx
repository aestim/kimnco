import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { projectPath } from "../site";
import { localize, properties } from "../data/properties";
import { featuredProjects } from "../data/featuredProjects";
import ProjectPhoto from "./ProjectPhoto";
import SectionHeader from "./SectionHeader";
import ScrollReveal from "./ScrollReveal";

const PortfolioPreview = () => {
  const { t } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || "ko";

  const inProgress = properties
    .filter((p) => p.status === "inProgress")
    .map((p) => localize(p, currentLang))
    .sort((a, b) => Number(!a.image) - Number(!b.image));
  // The first entry always matches the linked cover, even when projects change.
  const cover = inProgress[0];

  const featured = featuredProjects.map((fp) => ({
    ...fp,
    ...localize(properties.find((p) => p.id === fp.id), currentLang),
  }));

  const allProjects = (className) => (
    <Link to={`/${currentLang}/portfolio`} className={`button-outline border-stone-400 text-midnight-800 hover:border-stone-900 hover:bg-stone-200 ${className}`}>
      {t("portfolioPreview.cta")}
    </Link>
  );

  return (
    <section id="projects" className="section-padding bg-stone-50 text-midnight-800 max-lg:order-first">
      <div className="section-container">
        <ScrollReveal className="flex items-center justify-between gap-8">
          <SectionHeader light title={t("portfolioPreview.title")} />
          {allProjects("shrink-0 max-md:hidden")}
        </ScrollReveal>

        {cover && (
          <ScrollReveal className="mt-10 md:mt-14">
            <article className="grid overflow-hidden rounded-xl border border-stone-200 bg-white lg:grid-cols-12">
              <Link
                to={projectPath(currentLang, cover.id)}
                aria-label={cover.title}
                className="group relative block aspect-[16/10] overflow-hidden focus-visible:outline-offset-[-4px] lg:col-span-7 lg:aspect-auto lg:min-h-[27rem]"
              >
                <ProjectPhoto
                  property={cover}
                  className="absolute inset-0 motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                />
                <span className="badge">{cover.title}</span>
              </Link>
              <div className="flex flex-col justify-center px-6 pb-2 pt-6 sm:px-9 sm:pt-9 lg:col-span-5 lg:pb-4">
                <p className="mb-5 self-start rounded-full bg-bronze-100 px-3 py-1 text-xs font-bold text-[#70500b]">
                  {t("portfolio.statusInProgress")}
                </p>
                <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-1">
                  {inProgress.map((project) => (
                    <li key={project.id} className="border-t border-stone-200">
                      <Link
                        to={projectPath(currentLang, project.id)}
                        className="group block py-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="break-keep text-xl font-bold group-hover:underline sm:text-2xl">{project.title}</h3>
                          <FiArrowUpRight aria-hidden="true" size={22} className="mt-1 shrink-0 text-[#806018]" />
                        </div>
                        <p className="mt-1 break-keep text-sm text-stone-600">{project.location}</p>
                        <p className="mt-3 break-keep font-semibold text-[#806018]">{project.scale}</p>
                        <p className="mt-0.5 break-keep text-sm text-stone-600">
                          {project.usage} · {project.floors}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </ScrollReveal>
        )}

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
          {featured.map((project, index) => (
            <ScrollReveal key={project.id} delay={index * 80}>
              <article>
                <Link to={projectPath(currentLang, project.id)} className="group block rounded-lg">
                  <div className="aspect-[4/3] overflow-hidden rounded-lg">
                    <ProjectPhoto property={project} className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-1">
                    <h3 className="break-keep font-bold leading-snug group-hover:underline md:text-lg">
                      {project.title}
                    </h3>
                    <FiArrowUpRight aria-hidden="true" className="mt-1 shrink-0 text-[#806018]" />
                  </div>
                  <p className="mt-1.5 break-keep text-sm text-stone-600">
                    {t("portfolioPreview.built", { year: project.completionYear })} · {project.scale}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#806018]">
                    {t(`portfolioPreview.metrics.${project.returnLabelKey}`, { rate: project.returnRate })}
                  </p>
                </Link>
              </article>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-10 text-center md:hidden">{allProjects("w-full")}</div>
      </div>
    </section>
  );
};

export default PortfolioPreview;
