import { useEffect, useLayoutEffect, lazy, Suspense } from 'react';
import { I18nContext, useTranslation } from 'react-i18next';
import { Routes, Route, useParams, useNavigate, useLocation, Outlet } from 'react-router-dom';

import NavBar from "./components/Navbar";
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import Loading from './components/Loading';
import ErrorBoundary from './components/ErrorBoundary';
import Seo from './components/Seo';
import NotFound from './components/NotFound';

// A deploy replaces the hashed page chunks, so a tab opened before it can't load
// its next page. Reload once to pick up the new build. If no page has loaded in
// this document yet, reloading won't help: let ErrorBoundary show instead.
let pageLoaded = false;
const lazyPage = (load) =>
  lazy(async () => {
    try {
      const page = await load();
      pageLoaded = true;
      return page;
    } catch (error) {
      if (!pageLoaded) throw error;
      window.location.reload();
      return new Promise(() => {}); // stay pending until the reload happens
    }
  });

// Lazy load page components
const HomePage = lazyPage(() => import('./components/HomePage'));
const Portfolio = lazyPage(() => import('./components/Portfolio'));
const Contact = lazyPage(() => import('./components/Contact'));
const Legal = lazyPage(() => import('./components/Legal'));

// A list of your supported languages
const supportedLanguages = ['ko', 'en'];

// --- 1. Root Redirect Component ---
// Redirects from the root '/' to the default language 'ko'.
function RootRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    // This effect runs once on mount, navigating to the default language.
    navigate('/ko', { replace: true });
  }, [navigate]);

  return null; // This component renders nothing.
}


// --- 2. Language Layout Component (The Core Logic) ---
// This component acts as a gatekeeper for all language-specific routes.
function LanguageLayout() {
  const { lang } = useParams();
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isSupported = supportedLanguages.includes(lang);

  useEffect(() => {
    // If the language in the URL is not supported, redirect to the default.
    if (!isSupported) navigate('/ko', { replace: true });
  }, [isSupported, navigate]);

  // Follow the language in the URL. This runs before the browser paints, so the
  // page switches in place without showing the wrong language. Don't unmount it
  // meanwhile: that would wipe whatever the visitor typed in the contact form.
  useLayoutEffect(() => {
    if (!isSupported) return;

    // Keep <html lang> in sync for accessibility and SEO.
    document.documentElement.lang = lang;

    if (i18n.language !== lang) i18n.changeLanguage(lang);
  }, [isSupported, lang, i18n]);

  if (!isSupported) return <Loading />;

  // Derive the current page from the path for per-page SEO tags.
  // Unknown pages (404) get none, so they don't claim the home canonical.
  const segment = pathname.split('/')[2] || '';
  const seoPage = segment === '' ? 'home'
    : ['portfolio', 'contact', 'legal'].includes(segment) ? segment : null;

  // Render the main layout and the child route.
  return (
    <>
      {seoPage && <Seo page={seoPage} lang={lang} />}
      <ScrollToTop />
      <NavBar lang={lang} />
      {/* Outlet renders the matched child route (e.g., HomePage or PortfolioPage) */}
      <ErrorBoundary resetKey={pathname}>
        <Suspense fallback={<Loading />}>
          {/* A page that mounts in the same step as a language change (going back
              several pages at once) misses i18next's change event and would keep
              the old language. The new object on each render makes it update. */}
          <I18nContext.Provider value={{ i18n }}>
            <Outlet />
          </I18nContext.Provider>
        </Suspense>
      </ErrorBoundary>
      <Footer lang={lang} />
    </>
  );
}

// --- 3. Main App Component ---
function App() {
  return (
    <main className="relative min-h-screen w-full overflow-x-hidden">
      <Routes>
        {/* Route 1: If user lands on the absolute root, redirect them. */}
        <Route path="/" element={<RootRedirect />} />
        {/* Route 2: The language-aware layout route. */}
        {/* All nested routes will have the /:lang/ prefix */}
        <Route path="/:lang" element={<LanguageLayout />}>
          {/* Child routes rendered by the Outlet in LanguageLayout */}
          <Route index element={<HomePage />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="contact" element={<Contact />} />
          <Route path="legal" element={<Legal />} />
          {/* Unknown paths under a valid language show a 404 page */}
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Catch-all for paths without a language prefix */}
        <Route path="*" element={<RootRedirect />} />

      </Routes>
    </main>
  );
}

export default App;