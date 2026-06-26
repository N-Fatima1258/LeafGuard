import React, { useState, useEffect, useRef, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import {
  FaLeaf, FaCamera, FaUpload, FaSearch, FaUserMd,
  FaComments, FaCreditCard, FaCloudSun, FaHistory,
  FaQuestionCircle, FaChevronDown, FaArrowDown,
  FaCheckCircle, FaLock, FaShieldAlt, FaChartLine,
  FaMobileAlt, FaStar, FaLightbulb, FaBolt,
  FaArrowRight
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

// ── Phone mockup ──────────────────────────────────────────────────────────────
const PhoneMockup = ({ children }) => (
  <div className="flex justify-center">
    <div className="relative w-36 h-64 sm:w-44 sm:h-80 bg-slate-800 rounded-[1.4rem] border-[3px] border-slate-700 shadow-2xl overflow-hidden">
      <div className="absolute inset-0 flex flex-col">
        <div className="bg-slate-900 flex items-center justify-center py-1.5">
          <div className="w-8 h-1 bg-slate-600 rounded-full" />
        </div>
        <div className="flex-1 bg-white dark:bg-slate-900 overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  </div>
);

// ── Mini Screens ──────────────────────────────────────────────────────────────
const ScanScreen = () => (
  <div className="p-2 h-full bg-gray-50 flex flex-col items-center justify-center gap-2">
    <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center">
      <div className="w-10 h-10 rounded-xl bg-green-500" />
    </div>
    <div className="w-20 h-2 bg-gray-300 rounded" />
    <div className="w-16 h-2 bg-gray-200 rounded" />
    <div className="w-full grid grid-cols-2 gap-1 px-2 mt-1">
      <div className="h-6 bg-green-600 rounded-lg" />
      <div className="h-6 bg-blue-500 rounded-lg" />
    </div>
  </div>
);

const ResultScreen = () => (
  <div className="p-2 h-full bg-white">
    <div className="w-full h-14 bg-green-100 rounded-xl mb-2 flex items-center justify-center">
      <div className="w-8 h-8 rounded-full bg-green-500" />
    </div>
    <div className="w-3/4 h-2 bg-gray-700 rounded mb-1" />
    <div className="w-1/2 h-2 bg-gray-400 rounded mb-2" />
    <div className="space-y-1">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex gap-1 items-center">
          <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
          <div className="flex-1 h-1.5 bg-gray-200 rounded" />
        </div>
      ))}
    </div>
    <div className="mt-2 w-full h-5 bg-green-600 rounded-lg" />
  </div>
);

const ExpertScreen = () => (
  <div className="p-2 h-full bg-gray-50">
    <div className="bg-white rounded-xl p-1.5 mb-1.5 shadow-sm">
      <div className="flex items-center gap-1.5 mb-1">
        <div className="w-5 h-5 rounded-full bg-green-400 flex-shrink-0" />
        <div className="flex-1">
          <div className="w-12 h-1.5 bg-gray-700 rounded mb-0.5" />
          <div className="w-8 h-1 bg-gray-300 rounded" />
        </div>
      </div>
      <div className="w-full h-5 bg-green-600 rounded-lg" />
    </div>
    <div className="bg-white rounded-xl p-1.5 shadow-sm">
      <div className="flex items-center gap-1.5">
        <div className="w-5 h-5 rounded-full bg-blue-400 flex-shrink-0" />
        <div className="flex-1">
          <div className="w-14 h-1.5 bg-gray-700 rounded mb-0.5" />
          <div className="w-8 h-1 bg-gray-300 rounded" />
        </div>
      </div>
    </div>
  </div>
);

const ChatScreen = () => (
  <div className="p-2 h-full bg-gray-50 flex flex-col gap-1">
    <div className="self-start max-w-[75%] bg-white rounded-xl px-2 py-1 shadow-sm">
      <div className="w-16 h-1.5 bg-gray-700 rounded mb-0.5" />
      <div className="w-12 h-1 bg-gray-400 rounded" />
    </div>
    <div className="self-end max-w-[75%] bg-green-600 rounded-xl px-2 py-1">
      <div className="w-14 h-1.5 bg-white/80 rounded mb-0.5" />
      <div className="w-10 h-1 bg-white/60 rounded" />
    </div>
    <div className="self-start max-w-[75%] bg-white rounded-xl px-2 py-1 shadow-sm">
      <div className="w-18 h-1.5 bg-gray-700 rounded mb-0.5" />
      <div className="w-12 h-1 bg-gray-400 rounded mb-0.5" />
      <div className="w-14 h-1 bg-gray-300 rounded" />
    </div>
    <div className="mt-auto bg-white rounded-xl px-2 py-1 flex items-center gap-1">
      <div className="flex-1 h-2 bg-gray-100 rounded" />
      <div className="w-4 h-4 rounded-full bg-green-600" />
    </div>
  </div>
);

const WeatherScreen = () => (
  <div className="p-2 h-full bg-gradient-to-b from-blue-400 to-blue-600 flex flex-col items-center justify-center gap-1">
    <div className="w-10 h-10 rounded-full bg-yellow-300 flex items-center justify-center">
      <div className="w-6 h-6 rounded-full bg-yellow-400" />
    </div>
    <div className="w-16 h-2 bg-white/60 rounded" />
    <div className="w-12 h-1.5 bg-white/40 rounded" />
    <div className="w-full grid grid-cols-3 gap-1 mt-2">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white/20 rounded-lg p-1 flex flex-col items-center gap-0.5">
          <div className="w-3 h-3 rounded-full bg-white/40" />
          <div className="w-5 h-1 bg-white/40 rounded" />
        </div>
      ))}
    </div>
  </div>
);

const PaymentScreen = () => (
  <div className="p-2 h-full bg-white">
    <div className="bg-green-600 rounded-xl p-2 mb-2 text-center">
      <div className="w-12 h-2 bg-white/60 rounded mx-auto mb-1" />
      <div className="w-16 h-3 bg-white rounded mx-auto" />
    </div>
    <div className="space-y-1.5">
      {['Basic', 'Weekly', 'Monthly'].map((plan, i) => (
        <div key={i} className={`rounded-xl p-1.5 border-2 flex items-center gap-1.5 ${i === 2 ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
          <div className={`w-3 h-3 rounded-full flex-shrink-0 ${i === 2 ? 'bg-green-500' : 'bg-gray-200'}`} />
          <div className="flex-1 h-1.5 bg-gray-200 rounded" />
          <div className="w-6 h-1.5 bg-gray-300 rounded" />
        </div>
      ))}
    </div>
    <div className="mt-2 w-full h-5 bg-green-600 rounded-lg" />
  </div>
);

// ── FAQ ───────────────────────────────────────────────────────────────────────
const FAQItem = ({ q, a, index }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border-2 rounded-2xl overflow-hidden transition-all duration-300 ${open ? 'border-green-300 dark:border-green-700 shadow-md' : 'border-gray-100 dark:border-slate-700'}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-3 sm:gap-4 p-4 sm:p-5 text-left hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
        <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex-shrink-0 flex items-center justify-center text-xs sm:text-sm font-black ${open ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500'}`}>
          {index + 1}
        </span>
        <span className="font-bold text-slate-700 dark:text-white text-xs sm:text-sm flex-1 leading-snug">{q}</span>
        <FaChevronDown className={`text-green-600 flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} size={12} />
      </button>
      {open && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 ml-10 sm:ml-12">
          <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 sm:p-4 border-l-4 border-green-400">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{a}</p>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Step card ─────────────────────────────────────────────────────────────────
const StepCard = ({ step, icon, title, desc, color, mockup, isLast, stepLabel }) => {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), step * 80);
    return () => clearTimeout(timer);
  }, [step]);

  return (
    <div
      ref={ref}
      className="grid grid-cols-1 md:grid-cols-5 gap-5 md:gap-10 items-center py-4"
      style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(16px)', transition: 'all 0.5s ease' }}
    >
      {/* On mobile: phone always on top, text below. On md+: alternating layout */}
      <div className={`md:col-span-2 ${step % 2 === 0 ? 'md:order-1' : ''}`}>
        <PhoneMockup>{mockup}</PhoneMockup>
      </div>

      <div className={`md:col-span-3 ${step % 2 === 0 ? 'md:order-2' : ''}`}>
        <div className="flex items-center gap-3 mb-3 sm:mb-4">
          <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg flex-shrink-0`}>{icon}</div>
          <span className="text-xs font-black uppercase tracking-widest text-gray-400">{stepLabel} {step}</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white mb-2 sm:mb-3">{title}</h3>
        <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
      </div>

      {!isLast && (
        <div className="md:col-span-5 flex justify-center py-1">
          <div className="flex flex-col items-center gap-1">
            <div className="w-0.5 h-8 bg-gradient-to-b from-green-300 to-transparent" />
            <FaArrowDown className="text-green-300" size={11} />
          </div>
        </div>
      )}
    </div>
  );
};

// ── Feature Card ──────────────────────────────────────────────────────────────
const FeatureCard = ({ icon, title, desc, color, bg }) => (
  <div className={`${bg} rounded-3xl p-5 sm:p-6 border-2 border-transparent hover:shadow-lg transition-all`}>
    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl ${color} flex items-center justify-center text-white mb-3 sm:mb-4 shadow-md`}>{icon}</div>
    <h3 className="font-black text-slate-800 dark:text-white text-base sm:text-lg mb-1 sm:mb-2">{title}</h3>
    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{desc}</p>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
const UserGuideHelp = () => {
  const { language, t } = useContext(AppContext);
  const isRTL = language === 'ur';
  const [activeTab, setActiveTab] = useState('guide');
  const [activeFeature, setActiveFeature] = useState('scan');

  const STEPS = {
    scan: [
      {
        icon: <FaCamera size={16} />, color: 'bg-green-600',
        title: t('ugh_scan_s1_title'),
        desc: t('ugh_scan_s1_desc'),
        mockup: <ScanScreen />
      },
      {
        icon: <FaSearch size={16} />, color: 'bg-blue-600',
        title: t('ugh_scan_s2_title'),
        desc: t('ugh_scan_s2_desc'),
        mockup: <ScanScreen />
      },
      {
        icon: <FaLeaf size={16} />, color: 'bg-emerald-600',
        title: t('ugh_scan_s3_title'),
        desc: t('ugh_scan_s3_desc'),
        mockup: <ResultScreen />
      },
    ],
    experts: [
      {
        icon: <FaUserMd size={16} />, color: 'bg-purple-600',
        title: t('ugh_exp_s1_title'),
        desc: t('ugh_exp_s1_desc'),
        mockup: <ExpertScreen />
      },
      {
        icon: <FaComments size={16} />, color: 'bg-green-600',
        title: t('ugh_exp_s2_title'),
        desc: t('ugh_exp_s2_desc'),
        mockup: <ChatScreen />
      },
      {
        icon: <FaCreditCard size={16} />, color: 'bg-orange-500',
        title: t('ugh_exp_s3_title'),
        desc: t('ugh_exp_s3_desc'),
        mockup: <PaymentScreen />
      },
    ],
    weather: [
      {
        icon: <FaCloudSun size={16} />, color: 'bg-blue-500',
        title: t('ugh_wea_s1_title'),
        desc: t('ugh_wea_s1_desc'),
        mockup: <WeatherScreen />
      },
    ],
    history: [
      {
        icon: <FaHistory size={16} />, color: 'bg-slate-600',
        title: t('ugh_his_s1_title'),
        desc: t('ugh_his_s1_desc'),
        mockup: <ResultScreen />
      },
    ],
  };

  const FEATURE_META = {
    scan:    { label: t('ugh_feat_scan'),    icon: <FaCamera size={12} />,   activeColor: 'bg-green-600 text-white',  inactiveColor: 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300' },
    experts: { label: t('ugh_feat_experts'), icon: <FaUserMd size={12} />,   activeColor: 'bg-purple-600 text-white', inactiveColor: 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' },
    weather: { label: t('ugh_feat_weather'), icon: <FaCloudSun size={12} />, activeColor: 'bg-blue-600 text-white',   inactiveColor: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' },
    history: { label: t('ugh_feat_history'), icon: <FaHistory size={12} />,  activeColor: 'bg-slate-600 text-white',  inactiveColor: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300' },
  };

  const faqs = [
    { q: t('ugh_faq1_q'), a: t('ugh_faq1_a') },
    { q: t('ugh_faq2_q'), a: t('ugh_faq2_a') },
    { q: t('ugh_faq3_q'), a: t('ugh_faq3_a') },
    { q: t('ugh_faq4_q'), a: t('ugh_faq4_a') },
    { q: t('ugh_faq5_q'), a: t('ugh_faq5_a') },
    { q: t('ugh_faq6_q'), a: t('ugh_faq6_a') },
    { q: t('ugh_faq7_q'), a: t('ugh_faq7_a') },
  ];

  const steps = STEPS[activeFeature];

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-6 sm:space-y-8 px-2 sm:px-0">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-green-700 via-green-600 to-emerald-800 p-5 sm:p-8 md:p-12">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/5 rounded-full" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-white/5 rounded-full" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 sm:gap-8">
          <div className="max-w-lg">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <FaLeaf className="text-green-300" size={14} />
              <span className="text-green-300 text-xs font-bold uppercase tracking-widest">{t('ugh_badge')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight mb-3 sm:mb-4">
              {t('ugh_hero_title_line1')}<br />
              <span className="text-green-300">{t('ugh_hero_title_line2')}</span>
            </h1>
            <p className="text-green-100 leading-relaxed text-sm sm:text-base">
              {t('ugh_hero_subtitle')}
            </p>
          </div>
          <div className="flex gap-2 sm:gap-4 flex-wrap">
            {[
              { label: t('ugh_stat_features'), val: 4 },
              { label: t('ugh_stat_steps'), val: 7 },
              { label: t('ugh_stat_faqs'), val: 7 },
            ].map(s => (
              <div key={s.label} className="bg-white/10 backdrop-blur-sm rounded-xl sm:rounded-2xl px-4 sm:px-6 py-3 sm:py-5 text-center border border-white/10 min-w-[72px] sm:min-w-[90px]">
                <p className="text-2xl sm:text-3xl font-black text-white"><AnimCounter to={s.val} /></p>
                <p className="text-green-200 text-xs font-bold uppercase mt-0.5 sm:mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 sm:gap-2 bg-gray-100 dark:bg-slate-800 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl w-full sm:w-fit overflow-x-auto">
        {[
          { key: 'guide', label: t('ugh_tab_guide') },
          { key: 'features', label: t('ugh_tab_features') },
          { key: 'faq', label: t('ugh_tab_faq') },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === tab.key
                ? 'bg-white dark:bg-slate-900 text-green-700 dark:text-green-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── GUIDE TAB ── */}
      {activeTab === 'guide' && (
        <>
          {/* Feature pills */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 dark:border-slate-800 shadow-sm">
            <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3 sm:mb-4">{t('ugh_select_feature')}</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(FEATURE_META).map(([key, f]) => {
                const isActive = activeFeature === key;
                return (
                  <button key={key} onClick={() => setActiveFeature(key)}
                    className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all border-2 border-transparent ${
                      isActive ? `${f.activeColor} shadow-md scale-105` : `${f.inactiveColor} hover:scale-105`
                    }`}>
                    {f.icon} {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
            <span className="text-xs font-black uppercase tracking-widest text-gray-400 px-2 sm:px-4 text-center">
              {FEATURE_META[activeFeature].label} — {t('ugh_guide_suffix')}
            </span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
          </div>

          {/* Steps */}
          <div className="space-y-0">
            {steps.map((s, i) => (
              <StepCard
                key={`${activeFeature}-${i}`}
                step={i + 1}
                icon={s.icon}
                title={s.title}
                desc={s.desc}
                color={s.color}
                mockup={s.mockup}
                isLast={i === steps.length - 1}
                stepLabel={t('ugh_step_label')}
              />
            ))}
          </div>
        </>
      )}

      {/* ── FEATURES TAB ── */}
      {activeTab === 'features' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {[
            {
              icon: <FaCamera size={20} />, color: 'bg-green-600', bg: 'bg-green-50 dark:bg-green-900/10',
              title: t('ugh_fo_scan_title'),
              desc: t('ugh_fo_scan_desc'),
            },
            {
              icon: <FaUserMd size={20} />, color: 'bg-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/10',
              title: t('ugh_fo_exp_title'),
              desc: t('ugh_fo_exp_desc'),
            },
            {
              icon: <FaCloudSun size={20} />, color: 'bg-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/10',
              title: t('ugh_fo_wea_title'),
              desc: t('ugh_fo_wea_desc'),
            },
            {
              icon: <FaHistory size={20} />, color: 'bg-slate-600', bg: 'bg-slate-50 dark:bg-slate-800',
              title: t('ugh_fo_his_title'),
              desc: t('ugh_fo_his_desc'),
            },
            {
              icon: <FaShieldAlt size={20} />, color: 'bg-red-500', bg: 'bg-red-50 dark:bg-red-900/10',
              title: t('ugh_fo_sec_title'),
              desc: t('ugh_fo_sec_desc'),
            },
            {
              icon: <FaBolt size={20} />, color: 'bg-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/10',
              title: t('ugh_fo_inst_title'),
              desc: t('ugh_fo_inst_desc'),
            },
          ].map((f, i) => <FeatureCard key={i} {...f} />)}
        </div>
      )}

      {/* ── FAQ TAB ── */}
      {activeTab === 'faq' && (
        <div className="w-full max-w-3xl space-y-3 sm:space-y-4">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-green-100 dark:bg-green-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
                <FaQuestionCircle className="text-green-600" size={16} />
              </div>
              <div>
                <p className="font-bold text-green-800 dark:text-green-300 mb-1 text-sm sm:text-base">{t('ugh_faq_banner_title')}</p>
                <p className="text-xs sm:text-sm text-green-700 dark:text-green-400">{t('ugh_faq_banner_desc')}</p>
              </div>
            </div>
          </div>
          {faqs.map((faq, i) => <FAQItem key={i} q={faq.q} a={faq.a} index={i} />)}
        </div>
      )}

      {/* Quick Tips — always visible */}
      <div className="bg-slate-900 dark:bg-slate-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-700">
        <h3 className="text-xs sm:text-sm font-black uppercase tracking-widest text-slate-400 mb-4 sm:mb-6 flex items-center gap-2">
          <FaLightbulb className="text-yellow-400" /> {t('ugh_tips_title')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {[
            { tip: t('ugh_tip1'), icon: <FaCamera /> },
            { tip: t('ugh_tip2'), icon: <FaLeaf /> },
            { tip: t('ugh_tip3'), icon: <FaComments /> },
            { tip: t('ugh_tip4'), icon: <FaStar /> },
            { tip: t('ugh_tip5'), icon: <FaCloudSun /> },
            { tip: t('ugh_tip6'), icon: <FaHistory /> },
          ].map((item, i) => (
            <div key={i} className="bg-slate-800 dark:bg-slate-700/50 rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-slate-700 hover:border-green-700 transition-colors">
              <div className="flex items-start gap-3">
                <span className="text-green-400 flex-shrink-0 mt-0.5">{item.icon}</span>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">{item.tip}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserGuideHelp;