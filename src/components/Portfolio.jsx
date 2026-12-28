import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Map, MapMarker, useKakaoLoader } from "react-kakao-maps-sdk";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import clsx from "clsx";
import { MdClose } from "react-icons/md";
import { FiExternalLink } from "react-icons/fi";

import { localize, pins, properties } from "../data/properties";
import { useHydrated } from "../useHydrated";
import ProjectPhoto from "./ProjectPhoto";
import SectionHeader from "./SectionHeader";

const CATEGORIES = ["living", "commercial", "officetel"];
const categoryOf = (property) => property.filterTag || property.type;

const Fact = ({ label, highlight, children }) => (
  <div>
    <dt className="text-xs text-silver-400">{label}</dt>
    <dd className={clsx("mt-0.5 break-keep text-sm font-semibold", highlight ? "text-bronze-400" : "text-white")}>
      {children}
    </dd>
  </div>
);

// Finished projects have a completion year. The others show what they will be used for.
const YearOrUsage = ({ property }) => {
  const { t } = useTranslation();
  return property.status === "inProgress" ? (
    <Fact label={t("portfolio.usage")}>{property.usage}</Fact>
  ) : (
    <Fact label={t("portfolio.completion")}>{property.completionYear}</Fact>
  );
};

/* ───────────────────────── InfoWindow ───────────────────────── */
const InfoWindow = ({ ref, property, onClose }) => {
  const { t } = useTranslation();
  if (!property) return null;

  const status = t(property.status === "inProgress" ? "portfolio.statusInProgress" : "portfolio.statusCompleted");

  return (
    // Never taller than the map: the text scrolls and the close button stays in place.
    <div
      ref={ref}
      role="group"
      aria-label={property.title}
      tabIndex={-1}
      className="absolute inset-x-4 bottom-4 z-20 flex max-h-[calc(100%-2rem)] animate-fade-in flex-col overflow-hidden rounded-2xl border border-white/10 bg-midnight-900 shadow-2xl outline-none focus-visible:border-bronze-400 sm:right-auto sm:w-80 lg:bottom-auto lg:top-4"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-2 top-2 z-10 rounded-full bg-midnight-900 p-2 text-silver-400 transition-colors hover:text-white"
        aria-label={t("a11y.close")}
      >
        <MdClose size={18} />
      </button>

      <div className="overflow-y-auto overscroll-contain p-5">
        <p className="text-xs text-bronze-400">
          {status} · {t(`portfolio.${categoryOf(property)}`)}
        </p>
        <h2 className="mt-1.5 break-keep pr-6 font-bold leading-snug text-white">{property.title}</h2>
        <p className="mt-1 break-keep text-xs text-silver-400">{property.location}</p>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 [&>:first-child]:col-span-2">
          <Fact label={t("portfolio.scale")} highlight>{property.scale}</Fact>
          <Fact label={t("portfolio.floors")}>{property.floors}</Fact>
          <YearOrUsage property={property} />
        </dl>

        <a
          href={property.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center justify-center gap-1.5 rounded-full border border-white/30 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10"
        >
          {t("portfolio.viewOnKakaoMap")}
          <FiExternalLink className="shrink-0" size={12} />
        </a>
      </div>
    </div>
  );
};

/* ───────────────────────── ProjectCard ───────────────────────── */
const ProjectCard = ({ property, isSelected, onSelect }) => {
  const { t } = useTranslation();

  return (
    <article
      data-selected={isSelected || undefined}
      className={clsx(
        "card-surface group relative flex flex-col overflow-hidden",
        "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bronze-400",
        isSelected && "border-bronze-400 hover:border-bronze-400"
      )}
    >
      <div className="relative aspect-[4/3] shrink-0 overflow-hidden">
        <ProjectPhoto
          property={property}
          eager={property.status === "inProgress"}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <span className="badge">{t(`portfolio.${categoryOf(property)}`)}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-3 break-keep text-lg font-bold leading-snug text-white">
          {/* Its ::after covers the card, so the whole card is clickable while screen
              readers and the keyboard get a normal heading with one button. */}
          <button type="button" onClick={onSelect} className="text-left after:absolute after:inset-0 focus:outline-none">
            {property.title}
          </button>
        </h3>
        <p className="mt-1 break-keep text-sm text-silver-400">{property.location}</p>
        <dl className="mt-auto grid grid-cols-2 gap-4 pt-4">
          <Fact label={t("portfolio.scale")} highlight>{property.scale}</Fact>
          <YearOrUsage property={property} />
        </dl>
      </div>
    </article>
  );
};

/* ───────────────────────── Portfolio Page ───────────────────────── */
const Portfolio = () => {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const listRef = useRef(null);
  const mapRef = useRef(null);
  const infoRef = useRef(null);
  const viewRef = useRef(null);

  // Load the Kakao Maps SDK on demand (only this page needs it).
  const [kakaoLoading, kakaoError] = useKakaoLoader({
    appkey: import.meta.env.VITE_KAKAO_MAP_API_KEY,
    libraries: ["services"],
  });

  // The filter lives in the URL (?type=living), so links to this page set or clear it.
  // The prerendered HTML lists everything.
  const typeParam = useHydrated() ? searchParams.get("type") : null;
  const activeType = CATEGORIES.includes(typeParam) ? typeParam : "all";
  // Phones and tablets show either the list or the map. Wide screens always show both.
  const [view, setView] = useState("list");
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [map, setMap] = useState(null);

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

  const scrollToCard = (options) =>
    listRef.current.querySelector("[data-selected]")?.scrollIntoView(options);

  // flushSync: the page has to show the new selection or view before it can scroll there.
  const handleCardClick = (property) => {
    flushSync(() => {
      selectProperty(property);
      setView("map");
    });
    mapRef.current.scrollIntoView({ block: "nearest" });
    // Phones hide the list, and the card with it, so the keyboard moves on to the details.
    infoRef.current.focus({ preventScroll: true });
  };

  // Back to the card, or to the list/map switch where the list is hidden.
  const handleInfoClose = () => {
    const card = listRef.current.querySelector("[data-selected] button");
    const target = card?.offsetParent ? card : viewRef.current.querySelector("[aria-pressed=true]");
    setSelectedProperty(null);
    target.focus({ preventScroll: true });
  };

  const handleMarkerClick = (property) => {
    flushSync(() => selectProperty(property));
    scrollToCard({ block: "nearest" });
  };

  const handleViewChange = (nextView) => {
    flushSync(() => setView(nextView));
    if (nextView === "list") scrollToCard({ block: "center", behavior: "instant" });
  };

  const shown = useMemo(
    () =>
      activeType === "all"
        ? properties
        : properties.filter((p) => categoryOf(p) === activeType),
    [activeType]
  );

  // A link can change the filter too, not only the buttons on this page.
  useEffect(() => setSelectedProperty(null), [activeType]);

  // Shows the selected project up close, or else all projects of the chosen type.
  // Also runs when the map appears, as a card can be picked while it is loading.
  useEffect(() => {
    if (!map || shown.length === 0) return;
    const { LatLng, LatLngBounds, Point } = window.kakao.maps;
    map.relayout(); // it has no size while a phone shows the list

    if (selectedProperty) {
      map.setLevel(5);
      // The pin goes in the middle of what the info window leaves free: above or below it,
      // or next to it where it fills the height (a phone held sideways).
      const area = mapRef.current.getBoundingClientRect();
      const info = infoRef.current.getBoundingClientRect();
      const above = info.top - area.top;
      const below = area.bottom - info.bottom;
      const beside = Math.max(above, below) < 80;
      const middleX = beside ? (info.right - area.left + area.width) / 2 : area.width / 2;
      const middleY = (beside ? area.height / 2 : above > below ? above / 2 : area.height - below / 2) + 20; // half the pin
      const projection = map.getProjection();
      const pin = projection.pointFromCoords(new LatLng(selectedProperty.lat, selectedProperty.lng));
      map.panTo(projection.coordsFromPoint(new Point(pin.x + area.width / 2 - middleX, pin.y + area.height / 2 - middleY)));
      return;
    }
    const bounds = new LatLngBounds();
    shown.forEach((p) => bounds.extend(new LatLng(p.lat, p.lng)));
    map.setBounds(bounds, 60, 60, 60, 60);
  }, [map, view, selectedProperty, shown]);

  const filters = ["all", ...CATEGORIES].map((id) => ({
    id,
    count: properties.filter((p) => id === "all" || categoryOf(p) === id).length,
  }));

  const groups = [
    { status: "inProgress", title: t("portfolio.statusInProgress") },
    { status: "completed", title: t("portfolio.statusCompleted") },
  ]
    .map((group) => ({
      ...group,
      // The ones with a photo come first.
      items: shown
        .filter((p) => p.status === group.status)
        .sort((a, b) => !a.image - !b.image),
    }))
    .filter(({ items }) => items.length > 0);

  return (
    <section id="portfolio" className="min-h-dvh bg-midnight-950 px-4 pb-20 pt-28 sm:px-6 md:pb-28 lg:px-8">
      <div className="section-container lg:grid lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_27rem]">
        <div>
          <div className="flex items-end justify-between gap-4">
            <SectionHeader as="h1" title={t("portfolio.title")} />
            <div ref={viewRef} className="flex shrink-0 rounded-full border border-white/15 p-1 lg:hidden">
              {["list", "map"].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleViewChange(id)}
                  aria-pressed={id === view}
                  className={clsx(
                    "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                    id === view ? "bg-white/15 text-white" : "text-silver-400 hover:text-white"
                  )}
                >
                  {t(`portfolio.${id}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-1.5 sm:gap-2 md:mt-8">
            {filters.map(({ id, count }) => (
              <button
                key={id}
                type="button"
                onClick={() => selectFilter(id)}
                aria-pressed={id === activeType}
                className={clsx(
                  "rounded-full border px-3 py-2.5 text-sm font-semibold transition-colors sm:px-4",
                  id === activeType
                    ? "border-bronze-500 bg-bronze-500 text-midnight-950"
                    : "border-white/15 text-silver-200 hover:border-white/40 hover:text-white"
                )}
              >
                {t(`portfolio.${id}`)}{" "}
                <span className={id === activeType ? undefined : "text-silver-400"}>{count}</span>
              </button>
            ))}
          </div>

          <div ref={listRef} className={clsx(view === "map" && "max-lg:hidden")}>
            {groups.map(({ status, title, items }) => (
              <div key={status} className="mt-10">
                <h2 className="mb-4 text-xl font-bold text-white">
                  {title} <span className="text-bronze-400">{items.length}</span>
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {items.map((property) => (
                    <ProjectCard
                      key={property.id}
                      property={localize(property, i18n.language)}
                      isSelected={selectedProperty?.id === property.id}
                      onSelect={() => handleCardClick(property)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          ref={mapRef}
          className={clsx(
            "relative mt-6 h-[65svh] scroll-mb-4 scroll-mt-24 overflow-hidden rounded-2xl border border-white/10 bg-midnight-800 lg:sticky lg:top-24 lg:mt-0 lg:h-[calc(100svh-7.5rem)]",
            view === "list" && "max-lg:hidden"
          )}
        >
          {kakaoLoading || kakaoError ? (
            <p className="flex h-full items-center justify-center text-sm text-silver-400">
              {t(kakaoError ? "portfolio.mapUnavailable" : "portfolio.mapLoading")}
            </p>
          ) : (
            <Map center={{ lat: 37.2, lng: 127.0 }} level={12} className="size-full" onCreate={setMap}>
              {shown.map((property) => (
                <MapMarker
                  key={property.id}
                  position={{ lat: property.lat, lng: property.lng }}
                  onClick={() => handleMarkerClick(property)}
                  image={{ src: pins[property.status], size: { width: 32, height: 40 } }}
                  title={localize(property, i18n.language).title}
                />
              ))}
            </Map>
          )}

          <ul className="absolute bottom-4 right-4 z-10 space-y-1.5 rounded-xl bg-midnight-900/90 px-3.5 py-3 text-xs text-silver-200">
            {["completed", "inProgress"].map((status) => (
              <li key={status} className="flex items-center gap-2">
                <img src={pins[status]} alt="" className="h-4 w-auto" />
                {t(status === "inProgress" ? "portfolio.statusInProgress" : "portfolio.statusCompleted")}
              </li>
            ))}
          </ul>

          <InfoWindow
            key={selectedProperty?.id}
            ref={infoRef}
            property={selectedProperty && localize(selectedProperty, i18n.language)}
            onClose={handleInfoClose}
          />
        </div>
      </div>
    </section>
  );
};

export default Portfolio;
