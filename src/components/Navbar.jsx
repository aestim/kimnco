import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { preload } from "react-dom";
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
  const menuRef = useRef(null);
  const toggleRef = useRef(null);
  const isHome = page === "home";

  // Every page shows the company name in this font on its first screen.
  preload("/fonts/Anton-Regular-latin.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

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

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const root = document.documentElement;
    const toggle = toggleRef.current;
    const links = menuRef.current.querySelectorAll("a[href]");
    const lastLink = links[links.length - 1];
    const desktop = window.matchMedia("(min-width: 1024px)");
    const close = () => setIsMobileMenuOpen(false);
    const handleKey = (event) => {
      if (event.key === "Escape") {
        close();
        toggle.focus({ preventScroll: true });
      } else if (event.key === "Tab") {
        // The close button and the menu links form one tab sequence.
        if (event.shiftKey && document.activeElement === toggle) {
          event.preventDefault();
          lastLink.focus();
        } else if (!event.shiftKey && document.activeElement === lastLink) {
          event.preventDefault();
          toggle.focus({ preventScroll: true });
        }
      }
    };

    toggle.focus({ preventScroll: true });
    root.classList.add("max-lg:overflow-hidden");
    desktop.addEventListener("change", close);
    window.addEventListener("keydown", handleKey);
    return () => {
      root.classList.remove("max-lg:overflow-hidden");
      desktop.removeEventListener("change", close);
      window.removeEventListener("keydown", handleKey);
    };
  }, [isMobileMenuOpen]);

  const handleLogoClick = (e) => {
    setIsMobileMenuOpen(false);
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
          <div className="section-container flex size-full items-center justify-between px-4 sm:px-6 xl:px-0">
            <Link
              to={`/${lang}`}
              className="flex shrink-0 items-center gap-3"
              onClick={handleLogoClick}
            >
              <img src="/img/logo-small.webp" alt="Kim & Co" width="144" height="105" className="w-10" />
              {/* Hidden while the home page shows the same words in large letters. */}
              <span
                aria-hidden="true"
                className={clsx(
                  "font-display text-xl font-bold uppercase leading-none text-white transition-opacity duration-300 [word-spacing:-0.05em]",
                  isHome && isAtTop && !isMobileMenuOpen && "opacity-0"
                )}
              >
                Kim &amp; Co
              </span>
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
                ref={toggleRef}
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="z-50 p-2 text-silver-200 transition-colors hover:text-white"
                aria-label={t(isMobileMenuOpen ? "a11y.close" : "a11y.menu")}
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
        ref={menuRef}
        aria-label={t("a11y.menu")}
        className={clsx(
          "fixed inset-0 z-40 bg-midnight-950/95 pt-20 backdrop-blur-md transition-opacity duration-300 sm:pt-24 lg:hidden",
          {
            "visible opacity-100": isMobileMenuOpen,
            "invisible opacity-0": !isMobileMenuOpen,
          }
        )}
      >
        {/* A phone held sideways gets the links in rows. If they still don't fit, they scroll below the bar. */}
        <div className="h-full overflow-y-auto overscroll-contain">
          <div className="flex min-h-full flex-col items-center justify-center px-6 py-4">
            <div className="flex flex-col items-center gap-6 text-center [@media(max-height:480px)]:flex-row [@media(max-height:480px)]:flex-wrap [@media(max-height:480px)]:justify-center [@media(max-height:480px)]:gap-x-10">
              {navItems.map((item) => (
                <Link
                  key={item.id}
                  to={getNavHref(item)}
                  onClick={(e) => handleNavClick(item, e)}
                  className="text-2xl font-semibold text-silver-200 transition-colors hover:text-white"
                >
                  {item.text}
                </Link>
              ))}
            </div>
            <div className="mt-12 [@media(max-height:480px)]:mt-8">
              <LanguageToggle lang={lang} page={page} onSelect={() => setIsMobileMenuOpen(false)} />
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default NavBar;
