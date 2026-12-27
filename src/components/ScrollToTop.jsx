import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  // Ignore the /ko or /en prefix: switching language keeps the scroll position.
  const page = pathname.replace(/^\/[^/]+/, '');
  const lastPage = useRef(page);

  useEffect(() => {
    if (lastPage.current === page) return; // first load or language switch
    lastPage.current = page;
    // Going back or forward ('POP'), the browser returns to where the visitor was.
    if (navigationType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [page, navigationType]);

  return null; // This component doesn't render any HTML
}

export default ScrollToTop;
