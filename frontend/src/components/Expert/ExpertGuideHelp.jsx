import React, { useState, useEffect, useRef, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import {
  FaUserCheck, FaRegEdit, FaQuestionCircle,
  FaCheckCircle, FaWallet, FaLeaf, FaEye,
  FaArrowDown, FaLock, FaChevronDown,
  FaThumbsUp, FaThumbsDown, FaShieldAlt,
  FaClipboardList, FaHistory
} from 'react-icons/fa';

// ── Animated counter ──────────────────────────────────────────────────────────
const AnimCounter = ({ to, duration = 1200 }) => {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        let start = 0;
        const step = Math.ceil(to / (duration / 16));
        const t = setInterval(() => {
          start += step;
          if (start >= to) { setVal(to); clearInterval(t); }
          else setVal(start);
        }, 16);
        obs.disconnect();
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [to, duration]);
  return <span ref={ref}>{val}</span>;
};

// ── Laptop mockup ─────────────────────────────────────────────────────────────
const LaptopMockup = ({ children }) => (
  <div className="flex flex-col items-center gap-3 w-full max-w-xs sm:max-w-sm mx-auto">
    <div className="w-full">
      <div className="relative w-full bg-slate-800 rounded-t-xl border-4 border-slate-700 shadow-2xl overflow-hidden" style={{ paddingTop: '62%' }}>
        <div className="absolute inset-0 overflow-hidden rounded-t-lg">
          <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 border-b border-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
            <div className="flex-1 mx-3 bg-slate-700 rounded-full h-4 flex items-center px-2">
              <span className="text-[8px] text-slate-400">leafguard.pk/expert/dashboard</span>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 h-full overflow-hidden">{children}</div>
        </div>
      </div>
      <div className="w-full flex flex-col items-center">
        <div className="w-1/3 h-3 bg-slate-600 rounded-b-sm" />
        <div className="w-1/2 h-2 bg-slate-700 rounded-b-lg" />
      </div>
    </div>
  </div>
);

// ── Mini screens ──────────────────────────────────────────────────────────────
const QueryScreen = () => (
  <div className="p-2 h-full bg-gray-50">
    <div className="flex gap-2 mb-2">
      <div className="w-1/3 h-12 bg-green-100 rounded-lg flex items-center justify-center">
        <div className="w-6 h-6 bg-green-500 rounded-full" />
      </div>
      <div className="flex-1 space-y-1.5">
        <div className="w-full h-2 bg-gray-300 rounded" />
        <div className="w-3/4 h-2 bg-gray-200 rounded" />
        <div className="w-1/2 h-2 bg-gray-200 rounded" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <div className="h-8 bg-green-600 rounded flex items-center justify-center"><div className="w-6 h-1 bg-white/50 rounded" /></div>
      <div className="h-8 bg-red-100 rounded flex items-center justify-center"><div className="w-6 h-1 bg-red-400/50 rounded" /></div>
    </div>
  </div>
);

const WalletScreen = () => (
  <div className="p-3 h-full bg-white">
    <div className="w-full h-12 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl mb-3 p-2">
      <div className="w-10 h-2 bg-white/30 rounded mb-1" />
      <div className="w-16 h-4 bg-white rounded" />
    </div>
    {[...Array(2)].map((_, i) => (
      <div key={i} className="flex justify-between items-center py-1 border-b border-gray-100">
        <div className="w-12 h-2 bg-gray-200 rounded" />
        <div className="w-8 h-2 bg-green-200 rounded" />
      </div>
    ))}
  </div>
);

const ProfileScreen = () => (
  <div className="p-3 h-full flex flex-col items-center">
    <div className="w-10 h-10 rounded-full bg-slate-200 mb-2" />
    <div className="w-16 h-2 bg-slate-800 rounded mb-4" />
    <div className="w-full space-y-2">
      <div className="w-full h-6 bg-gray-100 rounded" />
      <div className="w-full h-6 bg-gray-100 rounded" />
    </div>
  </div>
);

const PaymentSetupScreen = () => (
  <div className="p-2 h-full bg-gray-50">
    <div className="bg-gradient-to-r from-green-700 to-green-800 rounded p-2 mb-2">
      <div className="w-4 h-4 bg-white/30 rounded mb-1" />
      <div className="w-16 h-1.5 bg-white rounded" />
    </div>
    <div className="grid grid-cols-3 gap-1 mb-2">
      {[['bg-blue-100','bg-blue-400'],['bg-green-100','bg-green-400'],['bg-red-100','bg-red-400']].map(([bg,acc],i)=>(
        <div key={i} className={`${bg} rounded p-1`}>
          <div className={`w-3 h-3 ${acc} rounded mb-0.5`} />
          <div className="w-full h-1 bg-gray-300 rounded" />
        </div>
      ))}
    </div>
    <div className="bg-white rounded p-1.5 space-y-1">
      <div className="w-full h-5 bg-green-100 rounded" />
      <div className="w-3/4 h-5 bg-gray-100 rounded" />
      <div className="w-full h-5 bg-gray-100 rounded" />
    </div>
  </div>
);

// ── FAQ accordion ─────────────────────────────────────────────────────────────
const FAQItem = ({ q, a, index }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border-2 rounded-2xl overflow-hidden transition-all duration-300 ${open ? 'border-green-300 dark:border-green-700 shadow-md' : 'border-gray-100 dark:border-slate-700'}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-3 sm:gap-4 p-4 sm:p-6 text-left hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
        <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex-shrink-0 flex items-center justify-center text-xs sm:text-sm font-black ${open ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400'}`}>
          {index + 1}
        </span>
        <span className="font-bold text-slate-700 dark:text-white text-xs sm:text-sm flex-1 leading-snug">{q}</span>
        <span className={`flex-shrink-0 text-green-600 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}><FaChevronDown size={14} /></span>
      </button>
      {open && (
        <div className="px-4 sm:px-6 pb-4 sm:pb-6 ml-10 sm:ml-12">
          <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 sm:p-4 border-l-4 border-green-400">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{a}</p>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Step with mockup ──────────────────────────────────────────────────────────
const StepWithMockup = ({ step, icon, title, desc, color, mockup, isLast }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-16 items-center py-6 sm:py-8">
    <div className={step % 2 === 0 ? 'md:order-2' : ''}>
      <div className="flex items-center gap-3 mb-3 sm:mb-4">
        <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg flex-shrink-0`}>{icon}</div>
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-gray-400">Step {step}</span>
      </div>
      <h3 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white mb-2 sm:mb-3">{title}</h3>
      <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
    </div>
    <div className={step % 2 === 0 ? 'md:order-1' : ''}><LaptopMockup>{mockup}</LaptopMockup></div>
    {!isLast && (
      <div className="col-span-1 md:col-span-2 flex justify-center py-2">
        <div className="flex flex-col items-center gap-1">
          <div className="w-0.5 h-8 bg-gradient-to-b from-green-300 to-transparent" />
          <FaArrowDown className="text-green-300" size={12} />
        </div>
      </div>
    )}
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
const ExpertGuideHelp = () => {
  const { language, t } = useContext(AppContext);
  const isRTL = language === 'ur';
  const [activeTab, setActiveTab] = useState('guide');

  const expertSteps = [
    { icon: <FaLock />,          title: t('egh_step1_title'), color: 'bg-green-600',   desc: t('egh_step1_desc'), mockup: <ProfileScreen /> },
    { icon: <FaClipboardList />, title: t('egh_step2_title'), color: 'bg-blue-600',    desc: t('egh_step2_desc'), mockup: <QueryScreen /> },
    { icon: <FaCheckCircle />,   title: t('egh_step3_title'), color: 'bg-purple-600',  desc: t('egh_step3_desc'), mockup: <QueryScreen /> },
    { icon: <FaWallet />,        title: t('egh_step4_title'), color: 'bg-emerald-600', desc: t('egh_step4_desc'), mockup: <WalletScreen /> },
    { icon: <FaShieldAlt />,     title: t('egh_step5_title'), color: 'bg-teal-600',    desc: t('egh_step5_desc'), mockup: <PaymentSetupScreen /> },
  ];

  const faqs = [
    { q: t('egh_faq1_q'), a: t('egh_faq1_a') },
    { q: t('egh_faq2_q'), a: t('egh_faq2_a') },
    { q: t('egh_faq3_q'), a: t('egh_faq3_a') },
    { q: t('egh_faq4_q'), a: t('egh_faq4_a') },
  ];

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="p-3 sm:p-4 md:p-6 space-y-6 sm:space-y-10 min-w-0 overflow-x-hidden">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-green-900 p-5 sm:p-8 md:p-12 text-white">
        <div className="absolute -top-10 -right-10 w-48 sm:w-64 h-48 sm:h-64 bg-white/5 rounded-full" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-8">
          <div className="w-full md:max-w-md">
            <div className="flex items-center gap-2 mb-3 sm:mb-4 text-green-400">
              <FaShieldAlt size={14} />
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest">{t('egh_badge')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black mb-3 sm:mb-4 leading-tight">
              {t('egh_hero_title')} <span className="text-green-400">{t('egh_hero_title_accent')}</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300">{t('egh_hero_subtitle')}</p>
          </div>
          <div className="flex gap-3 sm:gap-4 flex-wrap w-full md:w-auto">
            {[
              { val: 100, suffix: '%', label: t('egh_accuracy') },
              { val: 5,   suffix: '',  label: t('gh_stat_steps') },
              { val: 4,   suffix: '',  label: t('gh_stat_faqs') },
            ].map((s, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-md p-4 sm:p-6 rounded-2xl border border-white/10 text-center flex-1 min-w-[70px]">
                <p className="text-2xl sm:text-3xl font-black"><AnimCounter to={s.val} />{s.suffix}</p>
                <p className="text-[9px] sm:text-[10px] uppercase font-bold text-green-400 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 sm:gap-2 bg-gray-100 dark:bg-slate-800 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl w-fit max-w-full overflow-x-auto">
        {[
          { key: 'guide',   label: t('egh_tab_guide') },
          { key: 'faq',     label: t('egh_tab_faq') },
          { key: 'support', label: t('egh_tab_support') },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`px-4 sm:px-8 py-2 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === tab.key ? 'bg-white dark:bg-slate-900 text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-200'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Guide Tab */}
      {activeTab === 'guide' && (
        <div className="space-y-4">
          {expertSteps.map((s, i) => (
            <StepWithMockup key={i} step={i + 1} {...s} isLast={i === expertSteps.length - 1} />
          ))}
        </div>
      )}

      {/* FAQ Tab */}
      {activeTab === 'faq' && (
        <div className="max-w-3xl w-full space-y-3 sm:space-y-4">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-green-100 dark:bg-green-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
                <FaQuestionCircle className="text-green-600" size={16} />
              </div>
              <div>
                <p className="font-bold text-green-800 dark:text-green-300 mb-1 text-sm sm:text-base">{t('gh_faq_banner_title')}</p>
                <p className="text-xs sm:text-sm text-green-700 dark:text-green-400">{t('gh_faq_tip')}</p>
              </div>
            </div>
          </div>
          {faqs.map((faq, i) => <FAQItem key={i} q={faq.q} a={faq.a} index={i} />)}
        </div>
      )}

      {/* Support Tab */}
      {activeTab === 'support' && (
        <div className="max-w-2xl w-full space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl p-4 sm:p-6 border-2 border-gray-100 dark:border-slate-800">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              {t('egh_ref_support_label')}: <strong className="text-green-600">{t('egh_ref_support_val')}</strong>
            </p>
          </div>
        </div>
      )}

      {/* Quick Reference */}
      <div className="bg-slate-900 rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-700">
        <h3 className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-slate-400 mb-4 sm:mb-6 flex items-center gap-2">
          <FaHistory className="text-green-500" /> {t('egh_quick_ref')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {[
            { label: t('egh_ref_role'),         value: t('egh_ref_role_val'),    icon: <FaUserCheck /> },
            { label: t('egh_ref_timeout'),       value: t('egh_ref_timeout_val'), icon: <FaLock /> },
            { label: t('egh_ref_support_label'), value: t('egh_ref_support_val'), icon: <FaRegEdit /> },
          ].map((item, i) => (
            <div key={i} className="bg-slate-800 p-4 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-700 hover:border-green-700 transition-colors">
              <div className="flex items-center gap-2 text-green-400 mb-2">
                {item.icon}
                <span className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-500 leading-tight">{item.label}</span>
              </div>
              <p className="text-white text-sm sm:text-base font-bold break-all">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default ExpertGuideHelp;