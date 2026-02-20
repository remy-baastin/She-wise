import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import enTranslations from '@/public/locales/en/common.json';
import hiTranslations from '@/public/locales/hi/common.json';

const resources = {
  en: {
    translation: enTranslations
  },
  hi: {
    translation: hiTranslations
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already escapes values
    }
  });

// Function to change language and persist to localStorage
export const changeLanguage = (lang: string) => {
  i18n.changeLanguage(lang);
  if (typeof window !== 'undefined') {
    localStorage.setItem('she_agent_language', lang);
  }
};

// Function to get saved language from localStorage
export const getSavedLanguage = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('she_agent_language') || 'en';
  }
  return 'en';
};

export default i18n;
