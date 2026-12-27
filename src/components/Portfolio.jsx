import { useState, useEffect, useMemo, useRef } from "react";
import { Map, MapMarker, useKakaoLoader } from "react-kakao-maps-sdk";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import clsx from "clsx";
import { MdClose } from "react-icons/md";
import { FiExternalLink } from "react-icons/fi";

import { localize, markerSources, properties } from "../data/properties";
import { useHydrated } from "../useHydrated";

const CATEGORY_COLORS = {
  living: "bg-red-600 text-white",
  commercial: "bg-amber-500 text-midnight-950",
  officetel: "bg-blue-600 text-white",
};
const CATEGORIES = Object.keys(CATEGORY_COLORS);
const categoryOf = (property) => property.filterTag || property.type;

/* ───────────────────────── InfoWindow ───────────────────────── */
const InfoWindow = ({ property, onClose }) => {
  const { t } = useTranslation();
  if (!property) return null;

  const statusLabel = t(
    property.status === "inProgress"
      ? "portfolio.statusInProgress"
      : "portfolio.statusCompleted"
  );

  return (
    <div className="absolute bottom-4 left-4 z-20 w-[calc(100%-2rem)] max-w-xs animate-fade-in lg:bottom-auto lg:top-4 lg:w-72">
      <div className="relative rounded-2xl border border-white/10 bg-[#1c1c1e] p-5 text-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 text-gray-400 transition-colors hover:text-white"
          aria-label={t("a11y.close")}
        >
          <MdClose size={18} />
        </button>

        <p className="mb-1.5 text-xs text-gray-400">
          {statusLabel} · {t(`portfolio.${categoryOf(property)}`)}
        </p>
        <h2 className="mb-1 break-keep text-base font-bold leading-snug text-white">
          {property.title}
        </h2>
        <p className="mb-4 text-xs text-gray-400">{property.location}</p>

        <div className="grid grid-cols-2 gap-y-3 border-t border-white/10 pt-3 text-sm">
          <div>
            <p className="mb-0.5 text-xs text-gray-400">{t("portfolio.scale")}</p>
            <p className="font-semibold text-yellow-400">{property.scale}</p>
          </div>
          <div>
            <p className="mb-0.5 text-xs text-gray-400">{t("portfolio.floors")}</p>
            <p className="font-semibold text-white">{property.floors}</p>
          </div>
          <div>
            <p className="mb-0.5 text-xs text-gray-400">
              {t(property.status === "inProgress" ? "portfolio.usage" : "portfolio.completion")}
            </p>
            <p className="font-semibold text-white">
              {property.status === "inProgress" ? property.usage : property.completionYear}
            </p>
          </div>
        </div>

        <a
          href={property.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
        >
          {t("portfolio.viewOnKakaoMap")}
          <FiExternalLink className="ml-1.5 shrink-0" size={12} />
        </a>
      </div>
    </div>
  );
};

/* ───────────────────────── ProjectCard ───────────────────────── */
const ProjectCard = ({ property, isSelected, onSelect }) => {
  const { t } = useTranslation();
  const hasImage = property.hasImage !== false;
  const category = categoryOf(property);

  // The button's ::after covers the card, so the whole card is clickable while
  // screen readers and the keyboard get a normal heading with one button.
  const title = (
    <button type="button" onClick={onSelect} className="text-left after:absolute after:inset-0 focus:outline-none">
      {property.title}
    </button>
  );

  const cardClass = clsx(
    "group relative flex size-full flex-col border transition-all duration-200",
    "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bronze-400",
    isSelected && "border-bronze-400 shadow-lg shadow-bronze-500/10"
  );

  if (!hasImage) {
    return (
      <article className={clsx(cardClass, "rounded-2xl bg-[#1c1c1e] p-5 hover:bg-[#242428]", !isSelected && "border-white/10 hover:border-white/20")}>
        <div className="mb-3">
          <span className="rounded-full bg-green-700 px-2.5 py-1 text-xs font-semibold text-white">{t("portfolio.statusInProgress")}</span>
        </div>
        <h2 className="mb-1 line-clamp-2 break-keep text-base font-bold leading-snug text-white">
          {title}
        </h2>
        <p className="mb-4 text-xs text-gray-400">{property.location}</p>
        <div className="mt-auto grid grid-cols-2 gap-y-3 border-t border-white/10 pt-3">
          <div>
            <p className="mb-0.5 text-xs text-gray-400">{t("portfolio.scale")}</p>
            <p className="text-sm font-semibold text-yellow-400">{property.scale}</p>
          </div>
          <div>
            <p className="mb-0.5 text-xs text-gray-400">{t("portfolio.floors")}</p>
            <p className="text-sm font-semibold text-white">{property.floors}</p>
          </div>
          <div>
            <p className="mb-0.5 text-xs text-gray-400">{t("portfolio.usage")}</p>
            <p className="text-sm font-semibold text-white">{property.usage}</p>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={clsx(cardClass, "overflow-hidden rounded-xl bg-gray-900", !isSelected && "border-gray-700/50 hover:border-gray-600")}>
      <div className="relative aspect-[4/3] shrink-0 overflow-hidden bg-gray-800">
        <img
          src={property.image}
          alt={property.title}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
        <span className={clsx("absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-xs font-semibold", CATEGORY_COLORS[category])}>
          {t(`portfolio.${category}`)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="mb-3 line-clamp-2 flex-1 break-keep font-bold leading-snug text-white">
          {title}
        </h2>
        <div className="flex justify-between gap-2 text-sm">
          <div>
            <p className="mb-0.5 text-xs text-gray-400">{t("portfolio.completion")}</p>
            <p className="font-semibold text-white">{property.completionYear}</p>
          </div>
          <div className="text-right">
            <p className="mb-0.5 text-xs text-gray-400">{t("portfolio.scale")}</p>
            <p className="font-semibold text-yellow-400">{property.scale}</p>
          </div>
        </div>
      </div>
    </article>
  );
};

/* ───────────────────────── Portfolio Page ───────────────────────── */
const Portfolio = () => {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const mapContainerRef = useRef(null);

  // Load the Kakao Maps SDK on demand (only this page needs it).
  const [kakaoLoading, kakaoError] = useKakaoLoader({
    appkey: import.meta.env.VITE_KAKAO_MAP_API_KEY,
    libraries: ["services"],
  });

  // The filter lives in the URL (?type=living), so links to this page set or clear it.
  // The prerendered HTML lists everything.
  const typeParam = useHydrated() ? searchParams.get("type") : null;
  const activeType = CATEGORIES.includes(typeParam) ? typeParam : "all";
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [map, setMap] = useState(null);

  // Stats
  const completedCount   = properties.filter((p) => p.status === "completed").length;
  const inProgressCount  = properties.filter((p) => p.status === "inProgress").length;
  const livingCount      = properties.filter((p) => categoryOf(p) === "living").length;
  const commercialCount  = properties.filter((p) => categoryOf(p) === "commercial").length;
  const officetelCount   = properties.filter((p) => categoryOf(p) === "officetel").length;

  const selectFilter = (type) => {
    setSelectedProperty(null);
    setSearchParams(
      (prev) => {
        if (type === "all") prev.delete("type");
        else prev.set("type", type);
        return prev;
      },
      { replace: true }
    );
  };

  // A copy, so that picking the same project again moves the map back to it.
  const selectProperty = (property) => setSelectedProperty({ ...property });

  const handleCardClick = (property) => {
    selectProperty(property);
    mapContainerRef.current?.scrollIntoView({ block: "center" });
  };

  const filteredMarkers = useMemo(
    () =>
      activeType === "all"
        ? properties
        : properties.filter((p) => categoryOf(p) === activeType),
    [activeType]
  );

  // A link can change the filter too, not only the buttons above the map.
  useEffect(() => setSelectedProperty(null), [activeType]);

  // Shows the selected project up close, or else all projects of the chosen type.
  // Also runs when the map appears, as a card can be picked while it is loading.
  useEffect(() => {
    if (!map || filteredMarkers.length === 0) return;
    const { LatLng, LatLngBounds } = window.kakao.maps;

    if (selectedProperty) {
      map.setLevel(5);
      map.panTo(new LatLng(selectedProperty.lat, selectedProperty.lng));
      return;
    }
    const bounds = new LatLngBounds();
    filteredMarkers.forEach((p) => bounds.extend(new LatLng(p.lat, p.lng)));
    map.setBounds(bounds, 100, 100, 100, 100);
  }, [map, selectedProperty, filteredMarkers]);

  const filterButtons = [
    { id: "all", activeClass: "bg-zinc-600 text-white" },
    ...CATEGORIES.map((id) => ({ id, activeClass: CATEGORY_COLORS[id] })),
  ];

  const renderCard = (property) => (
    <ProjectCard
      key={property.id}
      property={localize(property, i18n.language)}
      isSelected={selectedProperty?.id === property.id}
      onSelect={() => handleCardClick(property)}
    />
  );

  return (
    <section
      id="portfolio"
      className="flex min-h-screen flex-col items-center bg-black px-4 py-16 pt-24 text-gray-200 sm:px-6 lg:px-8"
    >
      <div className="container mx-auto w-full max-w-7xl">

        {/* ── Header ── */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-100 md:text-5xl">
            {t("portfolio.title")}
          </h1>
        </div>

        {/* ── Stats row ── */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
          {[
            { dot: "bg-bronze-400", label: t("portfolio.statusCompleted"),  value: `${completedCount}${t("portfolio.unitCases")}` },
            { dot: "bg-green-400",  label: t("portfolio.statusInProgress"), value: `${inProgressCount}${t("portfolio.unitCases")}` },
            { dot: "bg-red-400",    label: t("portfolio.living"),           value: `${livingCount}${t("portfolio.unitItems")}` },
            { dot: "bg-amber-400",  label: t("portfolio.commercial"),       value: `${commercialCount}${t("portfolio.unitItems")}` },
            { dot: "bg-blue-400",   label: t("portfolio.officetel"),        value: `${officetelCount}${t("portfolio.unitItems")}` },
          ].map(({ dot, label, value }) => (
            <div
              key={label}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm"
            >
              <span className={clsx("size-2 shrink-0 rounded-full", dot)} />
              <span className="text-gray-400">{label}</span>
              <span className="font-bold text-white">{value}</span>
            </div>
          ))}
        </div>

        {/* ── Filter buttons ── */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
          {filterButtons.map((btn) => {
            const isActive = btn.id === activeType;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => selectFilter(btn.id)}
                aria-pressed={isActive}
                className={clsx(
                  "rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 hover:scale-105",
                  isActive
                    ? `${btn.activeClass} shadow-lg`
                    : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                )}
              >
                {t(`portfolio.${btn.id}`)}
              </button>
            );
          })}
        </div>

        {/* ── Map ── */}
        <div
          ref={mapContainerRef}
          className="relative mb-10 overflow-hidden rounded-xl border border-gray-700 shadow-2xl"
        >
          {kakaoLoading || kakaoError ? (
            <div
              style={{ width: "100%", height: "65vh" }}
              className="flex items-center justify-center bg-gray-900 text-sm text-gray-400"
            >
              {t(kakaoError ? "portfolio.mapUnavailable" : "portfolio.mapLoading")}
            </div>
          ) : (
            <Map
              center={{ lat: 37.2, lng: 127.0 }}
              style={{ width: "100%", height: "65vh" }}
              level={12}
              className="bg-gray-900"
              onCreate={setMap}
            >
              {filteredMarkers.map((property) => (
                <MapMarker
                  key={property.id}
                  position={{ lat: property.lat, lng: property.lng }}
                  onClick={() => selectProperty(property)}
                  image={{
                    src:
                      property.status === "inProgress"
                        ? markerSources.inProgress
                        : markerSources[categoryOf(property)],
                    size: { width: 42, height: 52 },
                  }}
                  title={localize(property, i18n.language).title}
                />
              ))}
            </Map>
          )}

          {/* 마커 범례 */}
          <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-1.5 rounded-lg bg-black/60 px-3 py-2.5 text-xs text-gray-200 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full bg-red-500" />{t("portfolio.living")}
            </div>
            <div className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full bg-amber-500" />{t("portfolio.commercial")}
            </div>
            <div className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full bg-blue-500" />{t("portfolio.officetel")}
            </div>
            <div className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full bg-green-500" />{t("portfolio.statusInProgress")}
            </div>
          </div>

          <InfoWindow
            property={selectedProperty && localize(selectedProperty, i18n.language)}
            onClose={() => setSelectedProperty(null)}
          />
        </div>

        {/* ── Card grid ── */}
        {filteredMarkers.length > 0 && (() => {
          const completed   = filteredMarkers.filter(p => p.status === "completed");
          const inProgress  = filteredMarkers.filter(p => p.status === "inProgress");
          return (
            <>
              {completed.length > 0 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {completed.map(renderCard)}
                </div>
              )}
              {inProgress.length > 0 && (
                <div className={`mt-3 grid gap-3 ${inProgress.length === 1 ? "max-w-sm grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
                  {inProgress.map(renderCard)}
                </div>
              )}
            </>
          );
        })()}
      </div>
    </section>
  );
};

export default Portfolio;
