import clsx from "clsx";

// Project 1 at dusk, behind the first screen and the closing banner. Phones get an upright crop.
const HeroPhoto = ({ className, eager = false }) => (
  <picture>
    <source media="(max-width: 639px)" srcSet="/img/hero-phone.webp" />
    <img
      src="/img/hero-1920.webp"
      srcSet="/img/hero-1920.webp 1920w, /img/hero-2880.webp 2880w"
      sizes="max(100vw, 134vh)"
      alt=""
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={clsx("absolute inset-0 size-full object-cover", className)}
    />
  </picture>
);

export default HeroPhoto;
