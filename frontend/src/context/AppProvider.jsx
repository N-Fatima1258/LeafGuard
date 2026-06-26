import React, { useState, useEffect } from 'react';
import { AppContext } from './AppContext'; //  matches the file above
import { useTranslation } from 'react-i18next';

export const AppProvider = ({ children }) => {
  const { t, i18n } = useTranslation();
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('theme') === 'dark'
  );

  const setLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('language', lng); // persist language choice
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  return (
    <AppContext.Provider value={{ darkMode, setDarkMode, t, i18n, language: i18n.language, setLanguage }}>
      <div dir={i18n.language === 'ur' ? 'rtl' : 'ltr'} className="min-h-screen transition-all duration-300">
        {children}
      </div>
    </AppContext.Provider>
  );
};