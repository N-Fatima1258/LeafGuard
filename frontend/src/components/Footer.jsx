import React, { useContext } from 'react';
import LogoDark from '../assets/logo.png';
import LogoWhite from '../assets/logowhite.png';
import { FaFacebookF, FaInstagram, FaLinkedinIn } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { AppContext } from '../context/AppContext';
import { Link } from 'react-router-dom';

const Footer = () => {
  const { t, darkMode } = useContext(AppContext);

  const socialLinks = [
    { icon: <FaFacebookF />, color: 'hover:bg-[#1877F2]', href: '#' },
    { icon: <FaInstagram />, color: 'hover:bg-gradient-to-r hover:from-[#f9ce34] hover:to-[#6228d7]', href: '#' },
    { icon: <FaXTwitter />, color: 'hover:bg-black', href: '#' },
    { icon: <FaLinkedinIn />, color: 'hover:bg-[#0077b5]', href: '#' },
  ];

  return (
    <footer className="bg-green-900 dark:bg-slate-990 text-white pt-10 sm:pt-16 pb-6 sm:pb-8 transition-colors duration-300 border-t border-green-800 dark:border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-12">

        {/* Column 1: Logo & Grabbing Line — full width on mobile */}
        <div className="col-span-2 md:col-span-1 flex flex-col items-start">
          <img
            src={darkMode ? LogoWhite : LogoDark}
            alt="LeafGuard Logo"
            className="w-28 sm:w-36 h-auto mb-4 sm:mb-6"
          />
          <p className="text-green-100 dark:text-gray-400 font-medium text-base sm:text-lg leading-snug">
            {t('grabbingLine')}
          </p>
        </div>

        {/* Column 2: Support */}
        <div>
          <h4 className="font-bold text-base sm:text-xl mb-4 sm:mb-6 text-black uppercase tracking-wider">{t('support')}</h4>
          <ul className="space-y-3 sm:space-y-4 text-green-100 dark:text-gray-400 text-sm sm:text-base">
            <li>
              <Link to="/help" className="hover:text-white transition-colors">
                {t('helpCenter')}
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white transition-colors">
                {t('contactUs')}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Company */}
        <div>
          <h4 className="font-bold text-base sm:text-xl mb-4 sm:mb-6 text-black uppercase tracking-wider">{t('company')}</h4>
          <ul className="space-y-3 sm:space-y-4 text-green-100 dark:text-gray-400 text-sm sm:text-base">
            <li>
              <Link to="/about" className="hover:text-white transition-colors">
                {t('aboutUs')}
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-white transition-colors">
                {t('privacy')}
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-white transition-colors">
                {t('terms')}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Social Media */}
        <div>
          <h4 className="font-bold text-base sm:text-xl mb-4 sm:mb-6 text-black uppercase tracking-wider">{t('social')}</h4>
          <div className="flex flex-wrap gap-3 sm:gap-4">
            {socialLinks.map((social, index) => (
              <a
                key={index}
                href={social.href}
                className="relative w-10 h-10 sm:w-11 sm:h-11 bg-white/10 rounded-full flex items-center justify-center overflow-hidden group transition-all duration-300 border border-white/5"
              >
                <span className={`absolute inset-0 w-0 h-full ${social.color} transition-all duration-500 ease-out group-hover:w-full`}></span>
                <span className="relative z-10 text-white group-hover:scale-110 transition-transform text-sm sm:text-base">
                  {social.icon}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="mt-10 sm:mt-16 pt-6 sm:pt-8 border-t border-green-800/50 dark:border-slate-800 text-center text-green-500/80 text-xs sm:text-sm px-4">
        {t('copyRight')}
      </div>
    </footer>
  );
};

export default Footer;