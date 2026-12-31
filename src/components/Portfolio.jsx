import { useEffect, useMemo, useRef, useState } from "react";
import { Map, MapMarker, useKakaoLoader } from "react-kakao-maps-sdk";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import clsx from "clsx";
import { MdClose } from "react-icons/md";
import { FiExternalLink, FiLink } from "react-icons/fi";

import { projectPath } from "../site";
import { localize, pins, properties } from "../data/properties";
import { useHydrated } from "../useHydrated";
import ProjectPhoto from "./ProjectPhoto";
import SectionHeader from "./SectionHeader";

const CATEGORIES = ["living", "commercial", "officetel"];
const categoryOf = (property) => property.filterTag || property.type;

const ProjectLink = ({ id }) => {
  const { t, i18n } = useTranslation();
  const [result, setResult] = useState(null);
  const copy = async () => {
    const url = new URL(projectPath(i18n.language, id), window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setResult("copied");
    } catch {
      // Let the visitor copy the address manually if clipboard access is disabled.
      setResult(url);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="flex grow items-center justify-center gap-1.5 rounded-full border border-white/30 px-3 py-2.5 text-xs font-semibold text-white hover:border-white/60"
      >
        <FiLink aria-hidden="true" />
        <span aria-live="polite">{t(result === "copied" ? "portfolio.linkCopied" : "portfolio.copyLink")}</span>
      </button>
      {result && result !== "copied" && (
        <input
          readOnly
          aria-label={t("portfolio.linkLabel")}
          value={result}
          onFocus={(event) => event.target.select()}
          className="min-w-0 basis-full rounded bg-white/10 p-2 text-sm text-white"
          onClick={(event) => event.currentTarget.select()}
        />
      )}
    </>
  );
};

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
  const { t, i18n } = useTranslation();
  if (!property) return null;

  const category = categoryOf(property);
  const acceptsInquiries = category === "officetel" || category === "commercial";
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
          {status} · {t(`portfolio.${category}`)}
        </p>
        <h2 className="mt-1.5 break-keep pr-6 font-bold leading-snug text-white">{property.title}</h2>
        <p className="mt-1 break-keep text-xs text-silver-400">{property.location}</p>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 [&>:first-child]:col-span-2">
          <Fact label={t("portfolio.scale")} highlight>{property.scale}</Fact>
          <Fact label={t("portfolio.floors")}>{property.floors}</Fact>
          <YearOrUsage property={property} />
        </dl>

        <div className="mt-4 flex flex-wrap gap-2">
          {acceptsInquiries && (
            <Link
              to={`/${i18n.language}/contact?project=${property.id}`}
              className="button-gold min-h-11 w-full px-3 py-2.5 normal-case tracking-normal"
            >
              {t("portfolio.inquire")}
            </Link>
          )}
          <a
            href={property.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex grow items-center justify-center gap-1.5 rounded-full border border-white/30 px-3 py-2.5 text-xs font-semibold text-white hover:border-white/60"
          >
            {t("portfolio.viewOnKakaoMap")}
            <FiExternalLink aria-hidden="true" />
          </a>
          <ProjectLink key={property.title} id={property.id} />
        </div>
      </div>
    </div>
  );
};

/* ───────────────────────── ProjectCard ───────────────────────── */
const ProjectCard = ({ property, isSelected, onSelect }) => {
  const { t } = useTranslation();

  return (
    <article
      data-project-id={property.id}
      data-selected={isSelected || undefined}
      className={clsx(
        "card-surface group relative flex scroll-mt-24 flex-col overflow-hidden",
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

  // Derive the selection from the URL for direct visits, refresh, Back and Forward.
  const hydrated = useHydrated();
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const typeParam = hydrated ? searchParams.get("type") : null;
  const activeType = CATEGORIES.includes(typeParam) ? typeParam : "all";
  const shown = useMemo(
    () => activeType === "all" ? properties : properties.filter((p) => categoryOf(p) === activeType),
    [activeType]
  );
  const projectId = hydrated ? searchParams.get("project") : null;
  const selectedProperty = shown.find((p) => String(p.id) === projectId);
  const mapView = hydrated && searchParams.get("view") === "map";
  const view = selectedProperty || mapView ? "map" : "list";
  const [map, setMap] = useState(null);

  const updateView = (key, value) => {
    const next = new URLSearchParams(searchParams);
    next.delete("project");
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const selectProperty = (property) => {
    const next = new URLSearchParams(searchParams);
    next.set("project", property.id);
    // Keep a single detail entry when switching projects on the map.
    setSearchParams(next, {
      replace: !!selectedProperty,
      state: selectedProperty ? state : { fromPortfolio: pathname },
    });
  };

  const handleInfoClose = () => {
    if (state?.fromPortfolio === pathname) {
      navigate(-1);
      return;
    }
    // A home card or shared link has no previous list entry.
    updateView("view", mapView ? "map" : null);
  };

  const handleViewChange = (nextView) => {
    if (nextView === view) return;
    if (selectedProperty && !mapView) handleInfoClose();
    else updateView("view", nextView === "map" ? "map" : null);
  };

  // Restore focus for both the close button and browser Back.
  const lastProject = useRef(null);
  useEffect(() => {
    const previous = lastProject.current;
    lastProject.current = selectedProperty;
    if (selectedProperty) {
      const card = listRef.current.querySelector("[data-selected]");
      const options = { block: "nearest", behavior: "instant" };
      if (card?.offsetParent) card.scrollIntoView(options);
      // The sticky map slides off screen when the footer comes into view.
      mapRef.current.scrollIntoView(options);
      infoRef.current.focus({ preventScroll: true });
    } else if (previous) {
      const card = listRef.current.querySelector(`[data-project-id="${previous.id}"]`);
      if (card?.offsetParent) {
        card.scrollIntoView({ block: "nearest", behavior: "instant" });
        card.querySelector("button").focus({ preventScroll: true });
      } else if (mapView) {
        viewRef.current.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
      }
    }
  }, [selectedProperty, mapView]);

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

          <div
            role="group"
            aria-label={t("portfolio.filters")}
            className="-mx-1.5 mt-4 flex gap-1 overflow-x-auto p-1.5 sm:gap-2 md:mt-6"
          >
            {filters.map(({ id, count }) => (
              <button
                key={id}
                type="button"
                onClick={() => updateView("type", id === "all" ? null : id)}
                aria-pressed={id === activeType}
                className={clsx(
                  "min-h-11 shrink-0 grow whitespace-nowrap rounded-full border px-px py-2 text-xs font-semibold transition-colors max-sm:tracking-tight min-[375px]:text-sm sm:grow-0 sm:px-4",
                  id === activeType
                    ? "border-bronze-500 bg-bronze-500 text-midnight-950"
                    : "border-white/15 text-silver-200 hover:border-white/40 hover:text-white"
                )}
              >
                {t(`portfolio.${id}`)}{" "}
                <span className={clsx("max-[419px]:sr-only", id !== activeType && "text-silver-400")}>{count}</span>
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
                      onSelect={() => selectProperty(property)}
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
          {kakaoError && selectedProperty ? (
            <ProjectPhoto property={localize(selectedProperty, i18n.language)} className="opacity-60" />
          ) : kakaoLoading || kakaoError ? (
            <p className="flex h-full items-center justify-center text-sm text-silver-400">
              {t(kakaoError ? "portfolio.mapUnavailable" : "portfolio.mapLoading")}
            </p>
          ) : (
            <Map center={{ lat: 37.2, lng: 127.0 }} level={12} className="size-full" onCreate={setMap}>
              {shown.map((property) => (
                <MapMarker
                  key={property.id}
                  position={{ lat: property.lat, lng: property.lng }}
                  onClick={() => selectProperty(property)}
                  image={{ src: pins[property.status], size: { width: 32, height: 40 } }}
                  title={localize(property, i18n.language).title}
                />
              ))}
            </Map>
          )}

          {!kakaoLoading && !kakaoError && (
            <ul className="absolute bottom-4 right-4 z-10 space-y-1.5 rounded-xl bg-midnight-900/90 px-3.5 py-3 text-xs text-silver-200">
              {["completed", "inProgress"].map((status) => (
                <li key={status} className="flex items-center gap-2">
                  <img src={pins[status]} alt="" className="h-4 w-auto" />
                  {t(status === "inProgress" ? "portfolio.statusInProgress" : "portfolio.statusCompleted")}
                </li>
              ))}
            </ul>
          )}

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
