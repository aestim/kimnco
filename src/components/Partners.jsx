import { useTranslation } from "react-i18next";
import ScrollReveal from "./ScrollReveal";

const LOGOS = [
  { src: "/img/logos/logo1.webp", width: 130, height: 45, name: "ICONIX", light: true },
  { src: "/img/logos/logo2.svg", width: 611, height: 400, name: "We've" },
  { src: "/img/logos/logo3.svg", width: 365, height: 195, name: "Xi" },
  { src: "/img/logos/logo4.svg", width: 57, height: 47, name: "Blooming" },
];

const Partners = () => {
  const { t } = useTranslation();

  return (
    <section className="bg-midnight-850 px-4 py-12 sm:px-6 md:py-14 lg:px-8">
      <ScrollReveal className="section-container flex flex-col gap-8 md:flex-row md:items-center md:justify-between md:gap-12">
        <h2 className="break-keep text-xl font-bold text-silver-100">{t("partners.title")}</h2>
        <ul className="grid grid-cols-2 items-center gap-8 sm:flex sm:justify-between sm:gap-12 lg:gap-20">
          {LOGOS.map(({ src, width, height, name, light }) => (
            <li key={name}>
              <img
                src={src}
                alt={name}
                width={width}
                height={height}
                loading="lazy"
                className={`h-10 w-auto opacity-80 md:h-12 ${light ? "" : "[filter:grayscale(1)_invert(1)_brightness(1.9)]"}`}
              />
            </li>
          ))}
        </ul>
      </ScrollReveal>
    </section>
  );
};

export default Partners;
