// src/components/ScrollToTop.jsx
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  // Ignore the /ko or /en prefix: switching language keeps the scroll position.
  const page = pathname.replace(/^\/[^/]+/, '');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]); // This effect runs every time the page changes

  return null; // This component doesn't render any HTML
}

export default ScrollToTop;