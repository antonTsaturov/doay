// src/i18n.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import Backend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  // Загрузка JSON-файлов из public/locales
  .use(Backend)
  // Автоопределение языка пользователя
  .use(LanguageDetector)
  // Связка с React
  .use(initReactI18next)
  .init({
    fallbackLng: 'en', // Default Language
    debug: true,
    interpolation: {
      escapeValue: false, // React уже безопасен, экранирование не нужно
    },
    backend: {
      // Путь к файлам переводов
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
  });

export default i18n;