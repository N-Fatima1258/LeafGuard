import React, { useContext, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import LogoDark from '../../assets/logo.png';
import LogoWhite from '../../assets/logowhite.png';
import { AppContext } from '../../context/AppContext';
import { FaChartLine, FaUserCheck, FaRegEdit, FaQuestionCircle, FaWallet, FaInbox, FaPrescriptionBottleAlt, FaMoneyBillWave } from 'react-icons/fa';
import { HiMenuAlt2, HiX } from 'react-icons/hi';

// ── Declared OUTSIDE AdminSidebar to avoid "component created during render" error ──
const SidebarContent = ({ menuItems, logo, adminLabel, onLinkClick }) => (
  <div className="flex flex-col h-full">
    <div className="flex flex-col items-center justify-center mb-8 border-b border-white/10 pb-6 pt-2">
      <Link to="/" onClick={onLinkClick} aria-label="Go to home">
        <img src={logo} alt="LeafGuard Home" className="w-24 md:w-28 h-auto mb-2 cursor-pointer hover:opacity-90 transition-opacity" />
      </Link>
      <span className="text-white/60 text-[10px] tracking-widest uppercase font-bold">{adminLabel}</span>
    </div>
    <nav className="flex-1 space-y-2 overflow-y-auto">
      {menuItems.map((item, index) => (
        <NavLink
          key={index}
          to={item.path}
          onClick={onLinkClick}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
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

// ── Main component ────────────────────────────────────────────────────────────
const AdminSidebar = () => {
  const { darkMode, t, language } = useContext(AppContext);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isRTL = language === 'ur';
  const logo = darkMode ? LogoWhite : LogoDark;

  const menuItems = [
    { path: '/admin-dashboard/analysis',        label: t('dash_analysis'),    icon: <FaChartLine size={18} /> },
    { path: '/admin-dashboard/expert-approval', label: t('expert_approval'),  icon: <FaUserCheck size={18} /> },
    { path: '/admin-dashboard/treatments',      label: t('Treatments'),          icon: <FaPrescriptionBottleAlt size={18} /> },
    { path: '/admin-dashboard/add-blogs',       label: t('Blogs'),            icon: <FaRegEdit size={18} /> },
    { path: '/admin-dashboard/payment-setup',   label: t('payment_settings'), icon: <FaWallet size={18} /> },
    { path: '/admin-dashboard/received-payments', label: t('received_payments') || 'Payments Received', icon: <FaMoneyBillWave size={18} /> },
    { path: '/admin-dashboard/feedback',        label: t('feedback'),         icon: <FaInbox size={18} /> },
    { path: '/admin-dashboard/help',            label: t('guide_help'),       icon: <FaQuestionCircle size={18} /> },
  ];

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
        .drawer-ltr { animation: slideInLTR 0.22s cubic-bezier(0.4,0,0.2,1) forwards; }
        .drawer-rtl { animation: slideInRTL 0.22s cubic-bezier(0.4,0,0.2,1) forwards; }
      `}</style>

      {/* ── Desktop sidebar (lg+) ─────────────────────────────────────────── */}
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        className={`
          hidden lg:flex flex-col
          fixed top-0 ${isRTL ? 'right-0' : 'left-0'}
          w-[220px] xl:w-[240px] h-screen
          bg-green-800 dark:bg-green-950
          p-5 shadow-2xl z-20
        `}
      >
        <SidebarContent menuItems={menuItems} logo={logo} adminLabel={t('admin_panel')} />
      </div>

      {/* ── Mobile top bar (below lg) ─────────────────────────────────────── */}
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-green-800 dark:bg-green-950 flex items-center justify-between px-4 py-3 shadow-lg"
      >
        <Link to="/" aria-label="Go to home">
          <img src={logo} alt="LeafGuard Home" className="h-8 w-auto cursor-pointer hover:opacity-90 transition-opacity" />
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
        >
          <HiMenuAlt2 size={26} />
        </button>
      </div>

      {/* ── Mobile drawer ─────────────────────────────────────────────────── */}
      {mobileOpen && (
        <div
          dir={isRTL ? 'rtl' : 'ltr'}
          className="lg:hidden fixed inset-0 z-40 flex"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />

          {/* Panel */}
          <div
            className={`
              relative z-50 flex flex-col
              w-[72vw] max-w-[280px] h-full
              bg-green-800 dark:bg-green-950
              p-5 shadow-2xl
              ${isRTL ? 'ml-auto drawer-rtl' : 'mr-auto drawer-ltr'}
            `}
          >
            {/* Close button */}
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className={`absolute top-4 ${isRTL ? 'left-4' : 'right-4'} text-white/70 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors`}
            >
              <HiX size={22} />
            </button>

            <SidebarContent
              menuItems={menuItems}
              logo={logo}
              adminLabel={t('admin_panel')}
              onLinkClick={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;