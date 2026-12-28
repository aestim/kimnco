import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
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
    .map((p) => localize(p, currentLang));
  // One photo stands for all projects in progress, so its caption says which one it shows.
  const cover = inProgress.find((p) => p.image) ?? inProgress[0];

  const featured = featuredProjects.map((fp) => ({
    ...fp,
    ...localize(properties.find((p) => p.id === fp.id), currentLang),
  }));

  const allProjects = (className) => (
    <Link to={`/${currentLang}/portfolio`} className={`button-outline ${className}`}>
      {t("portfolioPreview.cta")}
    </Link>
  );

  return (
    <section id="projects" className="section-padding bg-black">
      <div className="section-container">
        <ScrollReveal className="flex items-center justify-between gap-8">
          <SectionHeader title={t("portfolioPreview.title")} />
          {allProjects("shrink-0 max-md:hidden")}
        </ScrollReveal>

        {cover && (
          <ScrollReveal className="mt-10 md:mt-14">
            <article className="card-surface grid overflow-hidden lg:grid-cols-12">
              <figure className="relative aspect-[16/10] overflow-hidden lg:col-span-7 lg:aspect-auto lg:min-h-[27rem]">
                <ProjectPhoto property={cover} className="absolute inset-0" />
                <figcaption className="badge">{cover.title}</figcaption>
              </figure>
              <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-5">
                <p className="self-start rounded-full bg-bronze-500 px-3 py-1 text-xs font-bold text-midnight-950">
                  {t("portfolio.statusInProgress")}
                </p>
                <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
                  {inProgress.map((project) => (
                    <li key={project.id} className="border-t border-white/10 pt-6">
                      <h3 className="break-keep text-2xl font-bold text-white">{project.title}</h3>
                      <p className="mt-1 break-keep text-sm text-silver-400">{project.location}</p>
                      <p className="mt-3 break-keep font-semibold text-bronze-400">{project.scale}</p>
                      <p className="mt-0.5 break-keep text-sm text-silver-300">
                        {project.usage} · {project.floors}
                      </p>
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
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-white/10">
                  <ProjectPhoto property={project} />
                </div>
                <h3 className="mt-4 break-keep font-bold leading-snug text-white md:text-lg">
                  {project.title}
                </h3>
                <p className="mt-1.5 break-keep text-sm text-silver-400">
                  {t("portfolioPreview.built", { year: project.completionYear })} · {project.scale}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-bronze-400">
                  {t(`portfolioPreview.metrics.${project.returnLabelKey}`, { rate: project.returnRate })}
                </p>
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
