import { useEffect, useLayoutEffect, useRef } from 'react';
import { I18nContext, useTranslation } from 'react-i18next';
import { Routes, Route, useParams, useNavigate, useLocation, Outlet } from 'react-router-dom';

import NavBar from "./components/Navbar";
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import ErrorBoundary from './components/ErrorBoundary';
import Seo from './components/Seo';
import HomePage from './components/HomePage';
import Portfolio from './components/Portfolio';
import Contact from './components/Contact';
import Legal from './components/Legal';
import NotFound from './components/NotFound';
import { DEFAULT_LANGUAGE, LANGUAGES, PAGES, pagePath } from './site';

// --- 1. Root Redirect Component ---
// The live site redirects '/' on the server (public/_redirects). This does the
// same on the dev server.
function RootRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate(`/${DEFAULT_LANGUAGE}`, { replace: true });
  }, [navigate]);

  return null; // This component renders nothing.
}


// --- 2. Language Layout Component (The Core Logic) ---
// Wraps every page: SEO tags, navigation, footer, and the language from the URL.
function LanguageLayout() {
  const params = useParams();
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const mainRef = useRef(null);

  // An address without a known language ('/foo') is a 404, shown in the default language.
  const isSupported = LANGUAGES.includes(params.lang);
  const lang = isSupported ? params.lang : DEFAULT_LANGUAGE;

  // Unknown pages (404) get no SEO tags, so they don't claim another page's canonical.
  const page = PAGES.find((name) => pagePath(lang, name) === pathname.replace(/\/+$/, ''));

  // Follow the language in the URL. This runs before the browser paints, so the
  // page switches in place without showing the wrong language. Don't unmount it
  // meanwhile: that would wipe whatever the visitor typed in the contact form.
  useLayoutEffect(() => {
    // Keep <html lang> in sync for accessibility and SEO.
    document.documentElement.lang = lang;

    if (i18n.language !== lang) i18n.changeLanguage(lang);
  }, [lang, i18n]);

  // Moves the keyboard past the navigation without putting #main in the URL
  // (the legal page picks its tab from the hash).
  const skipToContent = (e) => {
    e.preventDefault();
    mainRef.current.focus();
  };

  return (
    <>
      {page && <Seo page={page} lang={lang} />}
      <ScrollToTop />
      <a
        href="#main"
        onClick={skipToContent}
        className="sr-only z-[60] rounded-lg bg-bronze-500 px-5 py-3 text-sm font-bold text-midnight-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t('a11y.skipToContent')}
      </a>
      <NavBar lang={lang} page={page} />
      <main id="main" ref={mainRef} tabIndex={-1} className="outline-none">
        <ErrorBoundary resetKey={pathname}>
          {/* A page that mounts in the same step as a language change (going back
              several pages at once) misses i18next's change event and would keep
              the old language. The new object on each render makes it update. */}
          <I18nContext.Provider value={{ i18n }}>
            {isSupported ? <Outlet /> : <NotFound />}
          </I18nContext.Provider>
        </ErrorBoundary>
      </main>
      <Footer lang={lang} />
    </>
  );
}

// --- 3. Main App Component ---
function App() {
  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        {/* All pages have the /:lang/ prefix */}
        <Route path="/:lang" element={<LanguageLayout />}>
          <Route index element={<HomePage />} />
          {/* caseSensitive like the server, which answers /ko/Portfolio with the 404 page */}
          <Route caseSensitive path="portfolio" element={<Portfolio />} />
          <Route caseSensitive path="contact" element={<Contact />} />
          <Route caseSensitive path="legal" element={<Legal />} />
          {/* Unknown paths show a 404 page */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;
