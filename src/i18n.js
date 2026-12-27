import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import ko from './locales/ko.json';
import { DEFAULT_LANGUAGE, LANGUAGES } from './site';

i18n
  .use(LanguageDetector)
  .use(initReactI18next) // Passes i18n instance to react-i18next
  .init({
    resources: {
      ko: { translation: ko },
      en: { translation: en },
    },
    supportedLngs: LANGUAGES,
    fallbackLng: DEFAULT_LANGUAGE,
    debug: import.meta.env.DEV, // verbose logs in dev only
    showSupportNotice: false, // no advert for the makers' translation service in the console
    interpolation: {
      escapeValue: false, // react handles XSS protection
    },
    detection: {
      // Only the URL counts: the prerendered HTML is in the URL's language, and the
      // first client render has to match it.
      order: ['path'],
      caches: ['localStorage'],
    },
  });
export default i18n;
