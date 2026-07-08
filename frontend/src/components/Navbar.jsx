import React, { useContext, useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LogoDark from '../assets/logo.png';
import LogoWhite from '../assets/logowhite.png';
import { AppContext } from '../context/AppContext';
import { useAuth } from '../context/authContext';

import AuthModal from '../context/AuthModel';
import RegisterModal from '../context/RegisterModel';

import { FaSun, FaMoon, FaGlobe, FaSignOutAlt, FaThLarge, FaUserCog, FaBars, FaTimes } from 'react-icons/fa';

const Navbar = () => {
  const { darkMode, setDarkMode, language, setLanguage, t } = useContext(AppContext);
  const { user, logout } = useAuth();
  const navigate = useNavigate();  //hook

  const [isLoginOpen, setIsLoginOpen]       = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const menuRef    = useRef(null);
  const sidebarRef = useRef(null);

  const isRTL = language === 'ur';

  /* ── close desktop profile dropdown on outside click ── */
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(e.target) &&
        !e.target.closest('[data-hamburger]')
      ) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* ── lock body scroll when sidebar open ── */
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  /* ── close sidebar on desktop resize ── */
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setMobileMenuOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const switchToRegister = () => { setIsLoginOpen(false);    setIsRegisterOpen(true);  };
  const switchToLogin    = () => { setIsRegisterOpen(false); setIsLoginOpen(true);     };
  const closeMobile      = () => setMobileMenuOpen(false);

  const handleLogout = () => {
    logout();
    setShowProfileMenu(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    const role = user.role?.toLowerCase();
    if (role === 'admin')  return '/admin-dashboard';
    if (role === 'expert') return '/expert-dashboard';
    return '/user-dashboard';
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <>
      {/* ════════════════════════════════ NAVBAR ════════════════════════════════ */}
      <nav
        dir={isRTL ? 'rtl' : 'ltr'}
        className="bg-white dark:bg-slate-900 border-b-2 border-green-50 dark:border-slate-800 sticky top-0 z-50 h-20 transition-colors duration-300 w-full"
      >
        <div className="max-w-[1440px] mx-auto px-4 md:px-10 lg:px-12 h-full">
          <div className="flex justify-between h-full items-center">

            {/* Logo */}
            <div className="flex-shrink-0">
              <Link to="/" onClick={closeMobile} className="hover:scale-105 transition-transform duration-300 block">
                <img src={darkMode ? LogoWhite : LogoDark} alt="LeafGuard Logo" className="w-28 md:w-32 h-auto" />
              </Link>
            </div>

            {/* ── DESKTOP links ── */}
            <div className="hidden md:flex gap-4 lg:gap-8 items-center">
              <Link to="/" className="text-gray-700 dark:text-gray-200 hover:text-green-700 dark:hover:text-green-400 font-bold transition-colors">
                {t('Home')}
              </Link>

              <div className="relative group cursor-pointer">
                <button className="text-gray-700 dark:text-gray-200 group-hover:text-green-700 font-bold flex items-center gap-1 py-7">
                  {t('About')}
                  <svg className="w-4 h-4 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div className={`absolute ${isRTL ? 'left-0' : 'right-0'} mt-0 w-48 bg-white dark:bg-slate-800 rounded-md shadow-xl py-2 border border-green-50 dark:border-slate-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50`}>
                  <Link to="/about"   className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-green-50 dark:hover:bg-slate-700">{t('aboutUs')}</Link>
                  <Link to="/contact" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-green-50 dark:hover:bg-slate-700">{t('contactUs')}</Link>
                </div>
              </div>

              <Link to="/blogs" className="text-gray-700 dark:text-gray-200 hover:text-green-700 font-bold transition-colors">
                {t('Blogs')}
              </Link>

              <button onClick={() => setDarkMode(!darkMode)} className="p-2.5 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-yellow-400 hover:scale-110 transition-all">
                {darkMode ? <FaSun size={18} /> : <FaMoon size={18} />}
              </button>

              <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-800 px-3 py-2 rounded-xl border border-green-100 dark:border-slate-700 shadow-sm">
                <FaGlobe className="text-green-600 dark:text-green-400" size={14} />
                <select value={language} onChange={(e) => setLanguage(e.target.value)} className="bg-transparent text-sm font-bold focus:outline-none dark:text-white cursor-pointer">
                  <option value="en" className="text-black">English</option>
                  <option value="ur" className="text-black">اردو</option>
                </select>
              </div>

              {user ? (
                <div className="relative" ref={menuRef}>
                  <button onClick={() => setShowProfileMenu(!showProfileMenu)} className="flex items-center gap-2 focus:outline-none">
                    <div className="w-10 h-10 rounded-full bg-green-700 text-white flex items-center justify-center font-bold text-sm hover:bg-green-600 transition-colors shadow-md">
                      {getInitials(user.name)}
                    </div>
                  </button>
                  {showProfileMenu && (
                    <div className={`absolute ${isRTL ? 'left-0' : 'right-0'} mt-3 w-60 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl py-2 border border-gray-100 dark:border-slate-700 z-[60] overflow-hidden`}>
                      <div className="px-4 py-3 border-b border-gray-50 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-700/50">
                        <p className="text-xs text-gray-500 dark:text-gray-400">{isRTL ? 'خوش آمدید' : 'Welcome back,'}</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{user.name}</p>
                      </div>
                      <Link to={getDashboardPath()} onClick={() => setShowProfileMenu(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-green-50 dark:hover:bg-slate-700 transition-colors">
                        <FaThLarge className="text-green-600" />{isRTL ? 'ڈیش بورڈ' : 'Dashboard'}
                      </Link>
                      <Link to="/profile-settings" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-green-50 dark:hover:bg-slate-700 transition-colors">
                        <FaUserCog className="text-blue-600" />{isRTL ? 'پروفائل سیٹنگز' : 'Profile Settings'}
                      </Link>
                      <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors border-t border-gray-50 dark:border-slate-700">
                        <FaSignOutAlt />{isRTL ? 'لاگ آؤٹ' : 'Logout'}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button onClick={() => setIsLoginOpen(true)} className="bg-green-800 text-white px-8 py-2.5 rounded-full font-bold hover:bg-green-700 transition-all shadow-md active:scale-95">
                  {t('Login')}
                </button>
              )}
            </div>

            {/* ── MOBILE: hamburger only ── */}
            <button
              data-hamburger="true"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex md:hidden p-2.5 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 hover:scale-110 transition-all"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
            </button>

          </div>
        </div>
      </nav>

      {/* ════════════════════════ MOBILE SIDEBAR BACKDROP ════════════════════════ */}
      <div
        onClick={closeMobile}
        className={`fixed inset-0 bg-black/40 z-[70] md:hidden transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      />

      {/* ════════════════════════════ MOBILE SIDEBAR ═════════════════════════════
          Layout (top → bottom):
            1. Header  (logo + close)
            2. User card (if logged in)
            3. ── NAV LINKS ──  (Home / About / Blogs / Dashboard / Profile)
            4. Divider
            5. Theme toggle  +  Language switcher
            6. Divider
            7. Login button  OR  Logout button
      ══════════════════════════════════════════════════════════════════════════ */}
      <div
        ref={sidebarRef}
        dir={isRTL ? 'rtl' : 'ltr'}
        className={`
          fixed top-0 ${isRTL ? 'left-0' : 'right-0'} h-full w-72 max-w-[85vw]
          bg-white dark:bg-slate-900 shadow-2xl z-[80] md:hidden
          flex flex-col overflow-y-auto
          transform transition-transform duration-300 ease-in-out
          ${mobileMenuOpen ? 'translate-x-0' : isRTL ? '-translate-x-full' : 'translate-x-full'}
        `}
      >
        {/* 1. Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-800 flex-shrink-0">
          <img src={darkMode ? LogoWhite : LogoDark} alt="LeafGuard Logo" className="w-24 h-auto" />
          <button
            onClick={closeMobile}
            className="p-2 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:scale-110 transition-all"
          >
            <FaTimes size={15} />
          </button>
        </div>

        {/* 2. User card */}
        {user && (
          <div className="flex items-center gap-3 px-5 py-4 bg-green-50 dark:bg-slate-800/60 border-b border-gray-100 dark:border-slate-800 flex-shrink-0">
            <div className="w-11 h-11 rounded-full bg-green-700 text-white flex items-center justify-center font-bold text-sm shadow-md flex-shrink-0">
              {getInitials(user.name)}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-gray-500 dark:text-gray-400">{isRTL ? 'خوش آمدید' : 'Welcome back,'}</p>
              <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{user.name}</p>
            </div>
          </div>
        )}

        {/* 3. Nav links — fills available space */}
        <div className="flex flex-col px-3 py-3 flex-1">

          <Link to="/" onClick={closeMobile}
            className="flex items-center px-4 py-3.5 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-green-50 dark:hover:bg-slate-800 font-bold transition-colors">
            {t('Home')}
          </Link>

          {/* About accordion */}
          <div>
            <button
              onClick={() => setMobileAboutOpen(!mobileAboutOpen)}
              className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-green-50 dark:hover:bg-slate-800 font-bold transition-colors"
            >
              {t('About')}
              <svg className={`w-4 h-4 transition-transform duration-200 ${mobileAboutOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {mobileAboutOpen && (
              <div className={`${isRTL ? 'pr-6' : 'pl-6'} flex flex-col`}>
                <Link to="/about"   onClick={closeMobile} className="px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:text-green-700 dark:hover:text-green-400 rounded-lg hover:bg-green-50 dark:hover:bg-slate-800 transition-colors">{t('aboutUs')}</Link>
                <Link to="/contact" onClick={closeMobile} className="px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:text-green-700 dark:hover:text-green-400 rounded-lg hover:bg-green-50 dark:hover:bg-slate-800 transition-colors">{t('contactUs')}</Link>
              </div>
            )}
          </div>

          <Link to="/blogs" onClick={closeMobile}
            className="flex items-center px-4 py-3.5 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-green-50 dark:hover:bg-slate-800 font-bold transition-colors">
            {t('Blogs')}
          </Link>

          {/* Dashboard / Profile (logged-in only) */}
          {user && (
            <>
              <Link to={getDashboardPath()} onClick={closeMobile}
                className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-green-50 dark:hover:bg-slate-800 transition-colors">
                <FaThLarge className="text-green-600 flex-shrink-0" />
                <span className="font-medium">{isRTL ? 'ڈیش بورڈ' : 'Dashboard'}</span>
              </Link>
              <Link to="/profile-settings" onClick={closeMobile}
                className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-green-50 dark:hover:bg-slate-800 transition-colors">
                <FaUserCog className="text-blue-600 flex-shrink-0" />
                <span className="font-medium">{isRTL ? 'پروفائل سیٹنگز' : 'Profile Settings'}</span>
              </Link>
            </>
          )}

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
              >
                <option value="en" className="text-black">EN</option>
                <option value="ur" className="text-black">اردو</option>
              </select>
            </div>
          </div>

          {/* 6. Divider */}
          <div className="my-1 border-t border-gray-100 dark:border-slate-800" />

          {/* 7. Login / Logout at the bottom */}
          <div className="mt-3 px-1">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold text-white bg-red-500 hover:bg-red-600 active:scale-95 transition-all shadow-md"
              >
                <FaSignOutAlt />
                {isRTL ? 'لاگ آؤٹ' : 'Logout'}
              </button>
            ) : (
              <button
                onClick={() => { setIsLoginOpen(true); closeMobile(); }}
                className="w-full py-3 rounded-full text-sm font-bold text-white bg-green-800 hover:bg-green-700 active:scale-95 transition-all shadow-md"
              >
                {t('Login')}
              </button>
            )}
          </div>
        </div>
      </div>

      <AuthModal    isOpen={isLoginOpen}    onClose={() => setIsLoginOpen(false)}    openRegister={switchToRegister} />
      <RegisterModal isOpen={isRegisterOpen} onClose={() => setIsRegisterOpen(false)} openLogin={switchToLogin}     />
    </>
  );
};

export default Navbar;