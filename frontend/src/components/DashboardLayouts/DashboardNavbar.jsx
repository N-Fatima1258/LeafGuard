import React, { useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import { useAuth } from '../../context/authContext';
import { useNavigate } from 'react-router-dom';
import { FaSun, FaMoon, FaGlobe } from 'react-icons/fa';
import NotificationBell from '../NotificationBell';

const DashboardNavbar = () => {
  const { darkMode, setDarkMode, language, setLanguage, t } = useContext(AppContext);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    localStorage.removeItem("token");
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-10 w-full border-b border-gray-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-colors duration-300">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 md:px-10 py-3 sm:py-0 sm:min-h-[5rem]">

        {/* Left Side: Welcome Message */}
        <div dir={language === 'ur' ? 'rtl' : 'ltr'} className="text-start min-w-0">
          <h1 className="text-base sm:text-xl font-black text-slate-700 dark:text-white leading-tight truncate">
            {t('Welcome')},{' '}
            <span className="text-green-600 uppercase">{user?.name || 'Admin'}</span>
          </h1>
          <p className="text-[11px] sm:text-xs text-gray-400 font-medium italic">
            {t('leafguard_dash')}
          </p>
        </div>

        {/* Right Side: Controls */}
        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">

          {/* Notification Bell */}
          <NotificationBell />

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 sm:p-3 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-yellow-400 hover:scale-110 transition-all shadow-sm"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <FaSun size={16} className="sm:hidden" /> : <FaMoon size={16} className="sm:hidden" />}
            {darkMode ? <FaSun size={20} className="hidden sm:block" /> : <FaMoon size={20} className="hidden sm:block" />}
          </button>

          {/* Language Selector */}
          <div className="flex items-center gap-1.5 sm:gap-2 bg-gray-50 dark:bg-slate-800 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-green-100 dark:border-slate-700 shadow-sm">
            <FaGlobe className="text-green-600 dark:text-green-400 flex-shrink-0" size={14} />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-bold focus:outline-none text-gray-700 dark:text-white cursor-pointer
                         [&>option]:bg-white [&>option]:dark:bg-slate-800 [&>option]:text-gray-800 [&>option]:dark:text-white"
              style={{ colorScheme: darkMode ? 'dark' : 'light' }}
            >
              <option value="en">English</option>
              <option value="ur">اردو</option>
            </select>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 sm:px-8 py-2 sm:py-2.5 rounded-full font-bold hover:bg-red-700 transition-all shadow-lg active:scale-95 text-xs sm:text-sm whitespace-nowrap"
          >
            {t('Logout')}
          </button>
        </div>

      </div>
    </nav>
  );
};

export default DashboardNavbar;