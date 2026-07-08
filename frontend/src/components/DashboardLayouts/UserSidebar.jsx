import React, { useContext, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import { useAuth } from '../../context/authContext';
import LogoDark from '../../assets/logo.png';
import LogoWhite from '../../assets/logowhite.png';
import {
  FaChartLine,
  FaHistory,
  FaCamera,
  FaCloudSun,
  FaUserMd,
  FaQuestionCircle,
  FaSun,
  FaMoon,
  FaGlobe,
  FaSignOutAlt
} from 'react-icons/fa';
import { HiMenuAlt2, HiX } from 'react-icons/hi';
import NotificationBell from '../NotificationBell';

const SidebarContent = ({ menuItems, logo, panelLabel, onLinkClick }) => (
  <div className="flex flex-col h-full">
    <div className="flex flex-col items-center justify-center mb-10 border-b border-white/10 pb-6">
      <img src={logo} alt="Logo" className="w-24 md:w-28 h-auto mb-2" />
      <span className="text-white/60 text-[10px] tracking-widest uppercase font-bold">
        {panelLabel}
      </span>
    </div>
    <nav className="flex-1 space-y-3 overflow-y-auto">
      {menuItems.map((item, index) => (
        <NavLink
          key={index}
          to={item.path}
          onClick={onLinkClick}
          className={({ isActive }) =>
            `flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all ${
              isActive
                ? 'bg-white text-green-800 shadow-lg font-bold'
                : 'text-white/80 hover:bg-white/10'
            }`
          }
        >
          <span className="flex-shrink-0">{item.icon}</span>
          <span className="text-sm truncate">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  </div>
);

// ── Main component ──────────────────────────────────────────────────────────────────────────────────────────────────────
const UserSidebar = () => {
  const { darkMode, setDarkMode, language, setLanguage, t } = useContext(AppContext);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isRTL = language === 'ur';
  const logo = darkMode ? LogoWhite : LogoDark;
  const panelLabel = t('user_panel') || 'User Panel';

  const menuItems = [
    { path: '/user-dashboard/analysis', label: t('userNav_analysis') || 'Analysis',       icon: <FaChartLine size={18} /> },
    { path: '/user-dashboard/history',  label: t('userNav_history')  || 'Scan History',   icon: <FaHistory size={18} /> },
    { path: '/user-dashboard/scan',     label: t('userNav_scan')     || 'Scan Crop',       icon: <FaCamera size={18} /> },
    { path: '/user-dashboard/weather',  label: t('userNav_weather')  || 'Weather Alerts',  icon: <FaCloudSun size={18} /> },
    { path: '/user-dashboard/experts',  label: t('userNav_experts')  || 'Contact Expert',  icon: <FaUserMd size={18} /> },
    { path: '/user-dashboard/help',     label: t('userNav_help')     || 'Guide & Help',    icon: <FaQuestionCircle size={18} /> },
  ];

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const closeMobile = () => setMobileOpen(false);

  const handleLogout = () => {
    logout();
    localStorage.removeItem('token');
    closeMobile();
    navigate('/');
  };

  return (
    <>
      <style>{`
        @keyframes slideInLTR {
          from { transform: translateX(-100%); opacity: 0.6; }
          to   { transform: translateX(0);     opacity: 1; }
        }
        @keyframes slideInRTL {
          from { transform: translateX(100%);  opacity: 0.6; }
          to   { transform: translateX(0);     opacity: 1; }
        }
        .usr-drawer-ltr { animation: slideInLTR 0.22s cubic-bezier(0.4,0,0.2,1) forwards; }
        .usr-drawer-rtl { animation: slideInRTL 0.22s cubic-bezier(0.4,0,0.2,1) forwards; }
      `}</style>

      {/* ── Desktop sidebar (lg+) ──────────────────── */}
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        className={`
          hidden lg:flex flex-col
          fixed top-0 ${isRTL ? 'right-0' : 'left-0'}
          w-[220px] xl:w-[240px] h-screen
          bg-green-800 dark:bg-green-950
          p-6 shadow-2xl z-20
        `}
      >
        <SidebarContent menuItems={menuItems} logo={logo} panelLabel={panelLabel} />
      </div>

      {/* ── Mobile top bar (below lg) ───────────────────────────────────── */}
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-green-800 dark:bg-green-950 flex items-center justify-between px-4 py-3 shadow-lg"
      >
        <img src={logo} alt="Logo" className="h-8 w-auto" />
        <div className="flex items-center gap-1">
          <div className="text-white [&_button]:!bg-white/10 [&_button]:!text-white [&_span]:!border-green-800">
            <NotificationBell />
          </div>
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <HiMenuAlt2 size={26} />
          </button>
        </div>
      </div>

      {/* ── Mobile drawer ───────────────────────────────────────────────── */}
      {mobileOpen && (
        <div
          dir={isRTL ? 'rtl' : 'ltr'}
          className="lg:hidden fixed inset-0 z-40 flex"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeMobile}
          />

          {/* Panel */}
          <div
            className={`
              relative z-50 flex flex-col
              w-[80vw] max-w-[300px] h-full
              bg-white dark:bg-slate-900
              shadow-2xl overflow-y-auto
              ${isRTL ? 'ml-auto usr-drawer-rtl' : 'mr-auto usr-drawer-ltr'}
            `}
          >
            {/* 1. Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-800 flex-shrink-0">
              <img src={darkMode ? LogoWhite : LogoDark} alt="Logo" className="w-24 h-auto" />
              <button
                onClick={closeMobile}
                aria-label="Close menu"
                className="p-2 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:scale-110 transition-all"
              >
                <HiX size={18} />
              </button>
            </div>

            {/* 2. User card */}
            <div className="flex items-center gap-3 px-5 py-4 bg-green-50 dark:bg-slate-800/60 border-b border-gray-100 dark:border-slate-800 flex-shrink-0">
              <div className="w-11 h-11 rounded-full bg-green-700 text-white flex items-center justify-center font-bold text-sm shadow-md flex-shrink-0">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {isRTL ? 'خوش آمدید' : 'Welcome back,'}
                </p>
                <p className="text-sm font-bold text-slate-800 dark:text-white truncate">
                  {user?.name || 'User'}
                </p>
              </div>
            </div>

            {/* 3. Nav links — fills available space */}
            <div className="flex flex-col px-3 py-3 flex-1">
              {menuItems.map((item, index) => (
                <NavLink
                  key={index}
                  to={item.path}
                  onClick={closeMobile}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold transition-colors ${
                      isActive
                        ? 'bg-green-600 text-white shadow-md'
                        : 'text-gray-700 dark:text-gray-200 hover:bg-green-50 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  <span className="text-sm truncate">{item.label}</span>
                </NavLink>
              ))}

              {/* 4. Divider */}
              <div className="my-3 border-t border-gray-100 dark:border-slate-800" />

              {/* 5. Theme toggle + Language switcher */}
              <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 dark:bg-slate-800/50 mb-2">
                {/* Dark / Light toggle */}
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200"
                >
                  <span className="p-2 rounded-full bg-white dark:bg-slate-700 shadow-sm text-gray-600 dark:text-yellow-400">
                    {darkMode ? <FaSun size={15} /> : <FaMoon size={15} />}
                  </span>
                  {darkMode ? (isRTL ? 'لائٹ موڈ' : 'Light Mode') : (isRTL ? 'ڈارک موڈ' : 'Dark Mode')}
                </button>

                {/* Language */}
                <div className="flex items-center gap-1.5 bg-white dark:bg-slate-700 px-2.5 py-1.5 rounded-lg border border-green-100 dark:border-slate-600 shadow-sm">
                  <FaGlobe className="text-green-600 dark:text-green-400 flex-shrink-0" size={12} />
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-transparent text-xs font-bold focus:outline-none dark:text-white cursor-pointer"
                    style={{ colorScheme: darkMode ? 'dark' : 'light' }}
                  >
                    <option value="en" className="text-black">EN</option>
                    <option value="ur" className="text-black">اردو</option>
                  </select>
                </div>
              </div>

              {/* 6. Divider */}
              <div className="my-1 border-t border-gray-100 dark:border-slate-800" />

              {/* 7. Logout */}
              <div className="mt-3 px-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold text-white bg-red-500 hover:bg-red-600 active:scale-95 transition-all shadow-md"
                >
                  <FaSignOutAlt />
                  {isRTL ? 'لاگ آؤٹ' : (t('Logout') || 'Logout')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserSidebar;