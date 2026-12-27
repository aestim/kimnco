import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { Link, useLocation } from 'react-router-dom';
import { pagePath } from '../site';
import { useHydrated } from '../useHydrated';

const OPTIONS = [
  { code: 'ko', label: '한', name: '한국어' },
  { code: 'en', label: 'EN', name: 'English' },
];

const LanguageToggle = ({ lang, page, className, onSelect }) => {
  const { t } = useTranslation();
  const { pathname, search, hash } = useLocation();
  const hydrated = useHydrated();

  // Stay on the same page: swap only the leading /:lang segment. The HTML can't do that
  // for a 404 page, which every unknown address shares, so its links start as the home page.
  const pathIn = (code) =>
    hydrated
      ? pathname.replace(/^\/[^/]+/, `/${code}`) + search + hash
      : pagePath(code, page || 'home');

  return (
    <div
      className={clsx("flex items-center space-x-2", className)}
      role="group"
      aria-label={t('a11y.language')}
    >
      {OPTIONS.map(({ code, label, name }, index) => (
        <span key={code} className="flex items-center space-x-2">
          {index > 0 && <span className="text-silver-500" aria-hidden="true">/</span>}
          <Link
            to={pathIn(code)}
            onClick={onSelect}
            lang={code}
            hrefLang={code}
            aria-label={name}
            aria-current={code === lang ? 'true' : undefined}
            className={clsx(
              "rounded p-1 text-sm transition-colors duration-200 ease-in-out",
              code === lang
                ? "font-semibold text-white"
                : "font-medium text-silver-400 hover:text-white"
            )}
          >
            {label}
          </Link>
        </span>
      ))}
    </div>
  );
};

export default LanguageToggle;
