import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import clsx from "clsx";
import LanguageToggle from "./LanguageToggle";
import { AiOutlineMenu, AiOutlineClose } from "react-icons/ai";

const NavBar = ({ lang, page }) => {
  const { t } = useTranslation();
  const navItems = t("nav", { returnObjects: true });
  const [isNavVisible, setIsNavVisible] = useState(true);
  const [isAtTop, setIsAtTop] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isHome = page === "home";

  // Hide the bar while scrolling down, bring it back when scrolling up.
  useEffect(() => {
    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      const { scrollY } = window;
      setIsAtTop(scrollY <= 10);
      if (scrollY !== lastScrollY) setIsNavVisible(scrollY <= 10 || scrollY < lastScrollY);
      lastScrollY = scrollY;
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock scrolling on <html>, not <body>: index.css sets overflow-x on <html>,
  // and the browser then ignores <body>'s overflow for the page scroll.
  // max-lg matches the overlay's lg:hidden, so rotating a tablet with the menu
  // open doesn't leave the wide layout locked.
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const root = document.documentElement;
    const closeOnEscape = (e) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    root.classList.add("max-lg:overflow-hidden");
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      root.classList.remove("max-lg:overflow-hidden");
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMobileMenuOpen]);

  const handleLogoClick = (e) => {
    if (isHome) {
      e.preventDefault();
      window.scrollTo({ top: 0 });
    }
  };

  const getNavHref = (item) => {
    if (item.type === "anchor") {
      return isHome ? `#${item.id}` : `/${lang}#${item.id}`;
    }
    return `/${lang}/${item.id}`;
  };

  const handleNavClick = (item, e) => {
    if (item.type === "anchor" && isHome) {
      e.preventDefault();
      document.getElementById(item.id)?.scrollIntoView();
    }
    setIsMobileMenuOpen(false);
  };

  const navLinkClass =
    "text-sm font-semibold uppercase tracking-wider text-silver-300 transition-colors hover:text-white";

  return (
    <>
      <div
        className={clsx(
          // Also comes back when the keyboard reaches a link in it.
          "fixed inset-x-0 top-0 z-50 p-3 transition-transform duration-300 ease-out has-[:focus-visible]:translate-y-0 sm:p-4",
          isNavVisible || isMobileMenuOpen ? "translate-y-0" : "-translate-y-full"
        )}
      >
        <header
          className={clsx(
            "relative h-16 w-full rounded-xl border transition-all duration-300",
            {
              "bg-midnight-900/90 backdrop-blur-xl shadow-lg border-white/10":
                !isAtTop || isMobileMenuOpen,
              "bg-transparent border-transparent":
                isAtTop && !isMobileMenuOpen,
            }
          )}
        >
          <div className="flex size-full items-center justify-between px-4 sm:px-6">
            <Link
              to={`/${lang}`}
              className="flex shrink-0 items-center"
              onClick={handleLogoClick}
            >
              <img src="/img/logo-small.webp" alt="Kim & Co" width="144" height="105" className="w-10" />
            </Link>

            <div className="hidden h-full items-center gap-6 lg:flex">
              <nav aria-label={t("a11y.menu")} className="flex items-center gap-6">
                {navItems.map((item) => (
                  <Link
                    key={item.id}
                    to={getNavHref(item)}
                    onClick={(e) => handleNavClick(item, e)}
                    className={navLinkClass}
                  >
                    {item.text}
                  </Link>
                ))}
              </nav>
              <LanguageToggle lang={lang} page={page} className="ml-4" />
            </div>

            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="z-50 p-2 text-gray-200 transition-colors hover:text-white"
                aria-label={t("a11y.menu")}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
              >
                {isMobileMenuOpen ? (
                  <AiOutlineClose size={28} />
                ) : (
                  <AiOutlineMenu size={28} />
                )}
              </button>
            </div>
          </div>
        </header>
      </div>

      <nav
        id="mobile-menu"
        aria-label={t("a11y.menu")}
        className={clsx(
          "fixed inset-0 z-40 bg-midnight-950/95 backdrop-blur-md transition-opacity duration-300 lg:hidden",
          {
            "visible opacity-100": isMobileMenuOpen,
            "invisible opacity-0": !isMobileMenuOpen,
          }
        )}
      >
        <div className="flex h-full flex-col items-center justify-center pt-16">
          <div className="flex flex-col items-center gap-6 text-center">
            {navItems.map((item) => (
              <Link
                key={item.id}
                to={getNavHref(item)}
                onClick={(e) => handleNavClick(item, e)}
                className="text-2xl font-semibold text-gray-200 transition-colors hover:text-white"
              >
                {item.text}
              </Link>
            ))}
          </div>
          <div className="mt-12">
            <LanguageToggle lang={lang} page={page} onSelect={() => setIsMobileMenuOpen(false)} />
          </div>
        </div>
      </nav>
    </>
  );
};

export default NavBar;
