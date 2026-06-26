import React, { useState, useEffect, useRef, useContext } from 'react';
import { AppContext } from '../../context/AppContext';
import {
  FaChartLine, FaUserCheck, FaRegEdit, FaQuestionCircle,
  FaCheckCircle, FaEnvelope, FaIdCard, FaUsers,
  FaArrowDown, FaLock, FaPlay, FaChevronDown,
  FaThumbsUp, FaThumbsDown, FaShieldAlt, FaLeaf, FaEye,
  FaWallet, FaArrowRight, FaInbox, FaSearch, FaTrash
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
  <div className="flex flex-col items-center gap-3 w-full max-w-[260px] sm:max-w-sm mx-auto">
    <div className="w-full">
      <div className="relative w-full bg-slate-800 rounded-t-xl border-4 border-slate-700 shadow-2xl overflow-hidden" style={{ paddingTop: '62%' }}>
        <div className="absolute inset-0 overflow-hidden rounded-t-lg">
          <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 border-b border-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
            <div className="flex-1 mx-3 bg-slate-700 rounded-full h-4 flex items-center px-2">
              <span className="text-[8px] text-slate-400">leafguard.pk/admin</span>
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
const DashboardScreen = () => (
  <div className="p-2 h-full bg-gray-50">
    <div className="flex gap-1 mb-2">
      <div className="w-16 bg-slate-800 rounded p-1.5">
        <div className="w-6 h-1 bg-green-400 rounded mb-1" />
        {['bg-slate-600', 'bg-slate-600', 'bg-slate-600', 'bg-slate-600', 'bg-slate-600'].map((c, i) => (
          <div key={i} className={`w-full h-1 ${c} rounded mb-1 opacity-60`} />
        ))}
      </div>
      <div className="flex-1">
        <div className="grid grid-cols-2 gap-1 mb-1">
          {[['bg-purple-100', 'bg-purple-400'], ['bg-yellow-100', 'bg-yellow-400'], ['bg-green-100', 'bg-green-400'], ['bg-red-100', 'bg-red-400']].map(([bg, accent], i) => (
            <div key={i} className={`${bg} rounded p-1`}>
              <div className={`w-3 h-3 ${accent} rounded mb-0.5`} />
              <div className="w-6 h-1.5 bg-gray-400 rounded" />
            </div>
          ))}
        </div>
        <div className="bg-white rounded p-1">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-1 items-center mb-0.5">
              <div className="w-3 h-3 rounded bg-gray-200" />
              <div className="flex-1 h-1 bg-gray-200 rounded" />
              <div className="w-4 h-1 bg-green-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const ExpertScreen = () => (
  <div className="p-2 h-full bg-gray-50">
    <div className="bg-white rounded p-2 mb-1 shadow-sm">
      <div className="flex gap-1 items-center mb-1">
        <div className="w-5 h-5 rounded-full bg-purple-400" />
        <div><div className="w-12 h-1.5 bg-gray-700 rounded" /><div className="w-8 h-1 bg-gray-300 rounded mt-0.5" /></div>
        <div className="ml-auto w-8 h-3 bg-yellow-200 rounded-full" />
      </div>
    </div>
    <div className="flex gap-1">
      <div className="flex-1 bg-green-500 rounded py-1 text-center"><div className="w-8 h-1.5 bg-white rounded mx-auto" /></div>
      <div className="flex-1 bg-red-100 rounded py-1 text-center"><div className="w-8 h-1.5 bg-red-400 rounded mx-auto" /></div>
    </div>
  </div>
);

const BlogScreen = () => (
  <div className="p-2 h-full bg-gray-50">
    <div className="flex justify-between items-center mb-1">
      <div className="w-10 h-2 bg-gray-700 rounded" />
      <div className="w-10 h-3 bg-green-500 rounded-full" />
    </div>
    {[...Array(3)].map((_, i) => (
      <div key={i} className="bg-white rounded p-1.5 mb-1 shadow-sm flex gap-1">
        <div className="w-8 h-8 rounded bg-orange-200 flex-shrink-0" />
        <div className="flex-1"><div className="w-full h-1.5 bg-gray-700 rounded mb-0.5" /><div className="w-3/4 h-1 bg-gray-300 rounded" /></div>
      </div>
    ))}
  </div>
);

const LoginScreen = () => (
  <div className="p-3 h-full bg-gradient-to-br from-green-800 to-green-900 flex flex-col items-center justify-center">
    <div className="w-8 h-8 bg-green-400 rounded-xl mb-2" />
    <div className="w-16 h-2 bg-white/60 rounded mb-3" />
    <div className="w-full space-y-1.5">
      <div className="w-full h-4 bg-white/20 rounded" />
      <div className="w-full h-4 bg-white/20 rounded" />
      <div className="w-full h-5 bg-green-400 rounded" />
    </div>
  </div>
);

const PaymentScreen = () => (
  <div className="p-2 h-full bg-gray-50">
    <div className="bg-gradient-to-r from-green-700 to-green-800 rounded p-2 mb-2">
      <div className="w-4 h-4 bg-white/30 rounded mb-1" />
      <div className="w-16 h-1.5 bg-white rounded mb-0.5" />
      <div className="w-12 h-1 bg-green-300 rounded" />
    </div>
    <div className="grid grid-cols-3 gap-1 mb-1">
      {[['bg-blue-100', 'bg-blue-400'], ['bg-green-100', 'bg-green-400'], ['bg-red-100', 'bg-red-400']].map(([bg, acc], i) => (
        <div key={i} className={`${bg} rounded p-1`}>
          <div className={`w-3 h-3 ${acc} rounded mb-0.5`} />
          <div className="w-full h-1 bg-gray-300 rounded" />
        </div>
      ))}
    </div>
    <div className="bg-white rounded p-1">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="flex gap-1 items-center mb-0.5">
          <div className="w-3 h-3 rounded-full bg-green-200 flex-shrink-0" />
          <div className="flex-1 h-1 bg-gray-200 rounded" />
        </div>
      ))}
    </div>
  </div>
);

const FeedbackScreen = () => (
  <div className="p-2 h-full bg-gray-50">
    <div className="bg-gradient-to-r from-green-700 to-green-800 rounded p-2 mb-2 flex items-center gap-1.5">
      <div className="w-4 h-4 bg-white/30 rounded" />
      <div><div className="w-12 h-1.5 bg-white rounded mb-0.5" /><div className="w-8 h-1 bg-green-300 rounded" /></div>
      <div className="ml-auto w-6 h-3 bg-red-400 rounded-full" />
    </div>
    <div className="grid grid-cols-4 gap-1 mb-2">
      {['bg-slate-200', 'bg-blue-200', 'bg-yellow-200', 'bg-green-200'].map((c, i) => (
        <div key={i} className={`${c} rounded-lg p-1`}><div className="w-full h-2 bg-white/50 rounded" /></div>
      ))}
    </div>
    {[...Array(4)].map((_, i) => (
      <div key={i} className="bg-white rounded-lg p-1.5 mb-1 flex items-center gap-1.5 shadow-sm">
        <div className="w-4 h-4 rounded-full bg-green-200 flex-shrink-0" />
        <div className="flex-1"><div className="w-10 h-1.5 bg-gray-700 rounded mb-0.5" /><div className="w-16 h-1 bg-gray-300 rounded" /></div>
        <div className="w-8 h-3 bg-blue-100 rounded-full" />
      </div>
    ))}
  </div>
);

// ── FAQ ───────────────────────────────────────────────────────────────────────
const FAQItem = ({ q, a, index }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border-2 rounded-2xl overflow-hidden transition-all duration-300 ${open ? 'border-green-300 dark:border-green-700 shadow-md' : 'border-gray-100 dark:border-slate-700'}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-3 sm:gap-4 p-4 sm:p-6 text-left hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
        <span className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex-shrink-0 flex items-center justify-center text-xs sm:text-sm font-black transition-colors ${open ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400'}`}>
          {index + 1}
        </span>
        <span className="font-bold text-slate-700 dark:text-white text-xs sm:text-sm flex-1 leading-snug">{q}</span>
        <span className={`flex-shrink-0 text-green-600 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}><FaChevronDown size={14} /></span>
      </button>
      {open && (
        <div className="px-4 sm:px-6 pb-4 sm:pb-6 pt-0">
          <div className="ml-10 sm:ml-12 bg-green-50 dark:bg-green-900/20 rounded-xl p-3 sm:p-4 border-l-4 border-green-400">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{a}</p>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Step with device mockup ───────────────────────────────────────────────────
const StepWithMockup = ({ step, icon, title, desc, color, mockup, isLast }) => {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), step * 100);
    return () => clearTimeout(timer);
  }, [step]);

  const isEven = step % 2 === 0;

  return (
    <div
      ref={ref}
      className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-16 items-center"
      style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.5s ease' }}
    >
      {/* Text block */}
      <div className={isEven ? 'md:order-2' : ''}>
        <div className="flex items-center gap-3 mb-3 sm:mb-4">
          <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg flex-shrink-0`}>{icon}</div>
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-gray-400">Step {step}</span>
        </div>
        <h3 className="text-lg sm:text-2xl font-black text-slate-800 dark:text-white mb-2 sm:mb-3">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
      </div>

      {/* Mockup — always below text on mobile */}
      <div className={isEven ? 'md:order-1' : ''}>
        <LaptopMockup>{mockup}</LaptopMockup>
      </div>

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
};

// ── Module card ───────────────────────────────────────────────────────────────
const ModuleCard = ({ icon, title, color, status, points, statusActive }) => (
  <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-lg transition-shadow">
    <div className={`bg-gradient-to-r ${color} p-5 sm:p-8`}>
      <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-white/20 flex items-center justify-center text-white mb-3 sm:mb-4">{icon}</div>
      <h3 className="text-base sm:text-xl font-black text-white mb-2">{title}</h3>
      <span className={`text-xs font-bold px-3 py-1 rounded-full ${status === statusActive ? 'bg-white/20 text-white' : 'bg-yellow-400/20 text-yellow-200'}`}>{status}</span>
    </div>
    <div className="p-5 sm:p-8 space-y-3">
      {points.map((p, j) => (
        <div key={j} className="flex items-start gap-3">
          <FaCheckCircle className="text-green-500 flex-shrink-0 mt-0.5" size={13} />
          <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{p}</span>
        </div>
      ))}
    </div>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
const GuideHelp = () => {
  const { language, t } = useContext(AppContext);
  const isRTL = language === 'ur';
  const [activeTab, setActiveTab] = useState('guide');
  const [activeFeature, setActiveFeature] = useState('all');

  const FEATURE_STEPS = {
    all: [
      { icon: <FaLock size={16} />,      title: t('gh_step_login_title'),    color: 'bg-green-600',  desc: t('gh_step_login_desc'),    mockup: <LoginScreen /> },
      { icon: <FaChartLine size={16} />, title: t('gh_step_analysis_title'), color: 'bg-blue-600',   desc: t('gh_step_analysis_desc'), mockup: <DashboardScreen /> },
      { icon: <FaUserCheck size={16} />, title: t('gh_step_review_title'),   color: 'bg-purple-600', desc: t('gh_step_review_desc'),   mockup: <ExpertScreen /> },
      { icon: <FaThumbsUp size={16} />,  title: t('gh_step_approve_title'),  color: 'bg-emerald-600',desc: t('gh_step_approve_desc'),  mockup: <ExpertScreen /> },
      { icon: <FaRegEdit size={16} />,   title: t('gh_step_blogs_title'),    color: 'bg-orange-500', desc: t('gh_step_blogs_desc'),    mockup: <BlogScreen /> },
      { icon: <FaInbox size={16} />,     title: 'View User Feedback',        color: 'bg-indigo-600', desc: 'Navigate to "Feedback" in the sidebar to view all contact form submissions. Filter by status (new/read/resolved) and search by name, email, or content.', mockup: <FeedbackScreen /> },
    ],
    analysis: [
      { icon: <FaLock size={16} />,      title: t('gh_step_login_title'),     color: 'bg-green-600',  desc: t('gh_analysis_step1_desc'), mockup: <LoginScreen /> },
      { icon: <FaChartLine size={16} />, title: t('gh_analysis_step2_title'), color: 'bg-blue-600',   desc: t('gh_analysis_step2_desc'), mockup: <DashboardScreen /> },
      { icon: <FaEye size={16} />,       title: t('gh_analysis_step3_title'), color: 'bg-blue-500',   desc: t('gh_analysis_step3_desc'), mockup: <DashboardScreen /> },
      { icon: <FaUsers size={16} />,     title: t('gh_analysis_step4_title'), color: 'bg-indigo-600', desc: t('gh_analysis_step4_desc'), mockup: <DashboardScreen /> },
    ],
    experts: [
      { icon: <FaUserCheck size={16} />, title: t('gh_experts_step1_title'), color: 'bg-purple-600',  desc: t('gh_experts_step1_desc'), mockup: <ExpertScreen /> },
      { icon: <FaEye size={16} />,       title: t('gh_experts_step2_title'), color: 'bg-purple-500',  desc: t('gh_experts_step2_desc'), mockup: <ExpertScreen /> },
      { icon: <FaThumbsUp size={16} />,  title: t('gh_experts_step3_title'), color: 'bg-emerald-600', desc: t('gh_experts_step3_desc'), mockup: <ExpertScreen /> },
      { icon: <FaThumbsDown size={16} />,title: t('gh_experts_step4_title'), color: 'bg-red-500',     desc: t('gh_experts_step4_desc'), mockup: <ExpertScreen /> },
      { icon: <FaShieldAlt size={16} />, title: t('gh_experts_step5_title'), color: 'bg-gray-600',    desc: t('gh_experts_step5_desc'), mockup: <ExpertScreen /> },
    ],
    blogs: [
      { icon: <FaRegEdit size={16} />,     title: t('gh_blogs_step1_title'), color: 'bg-orange-500', desc: t('gh_blogs_step1_desc'), mockup: <BlogScreen /> },
      { icon: <FaPlay size={16} />,        title: t('gh_blogs_step2_title'), color: 'bg-orange-400', desc: t('gh_blogs_step2_desc'), mockup: <BlogScreen /> },
      { icon: <FaEye size={16} />,         title: t('gh_blogs_step3_title'), color: 'bg-orange-600', desc: t('gh_blogs_step3_desc'), mockup: <BlogScreen /> },
      { icon: <FaRegEdit size={16} />,     title: t('gh_blogs_step4_title'), color: 'bg-red-500',    desc: t('gh_blogs_step4_desc'), mockup: <BlogScreen /> },
      { icon: <FaCheckCircle size={16} />, title: t('gh_blogs_step5_title'), color: 'bg-green-600',  desc: t('gh_blogs_step5_desc'), mockup: <BlogScreen /> },
    ],
    payment: [
      { icon: <FaWallet size={16} />,      title: t('gh_payment_step1_title'), color: 'bg-teal-600',    desc: t('gh_payment_step1_desc'), mockup: <PaymentScreen /> },
      { icon: <FaRegEdit size={16} />,     title: t('gh_payment_step2_title'), color: 'bg-teal-500',    desc: t('gh_payment_step2_desc'), mockup: <PaymentScreen /> },
      { icon: <FaCheckCircle size={16} />, title: t('gh_payment_step3_title'), color: 'bg-cyan-600',    desc: t('gh_payment_step3_desc'), mockup: <PaymentScreen /> },
      { icon: <FaLock size={16} />,        title: t('gh_payment_step4_title'), color: 'bg-green-700',   desc: t('gh_payment_step4_desc'), mockup: <PaymentScreen /> },
      { icon: <FaArrowRight size={16} />,  title: t('gh_payment_step5_title'), color: 'bg-emerald-600', desc: t('gh_payment_step5_desc'), mockup: <PaymentScreen /> },
    ],
    feedback: [
      { icon: <FaInbox size={16} />,        title: 'Open Feedback Section',    color: 'bg-indigo-600', desc: "Click \"Feedback\" in the left sidebar. A badge shows unread message count. You'll see all contact form submissions from users in a sortable table.", mockup: <FeedbackScreen /> },
      { icon: <FaSearch size={16} />,       title: 'Filter & Search Messages', color: 'bg-indigo-500', desc: 'Use the search bar to find messages by name, email, or content. Filter by status: New (unread), Read (opened), or Resolved (handled).', mockup: <FeedbackScreen /> },
      { icon: <FaEye size={16} />,          title: 'Open a Message',           color: 'bg-blue-600',   desc: "Click any row or the eye icon to open the full message. Opening a \"New\" message automatically marks it as \"Read\". You'll see full name, email, and message content.", mockup: <FeedbackScreen /> },
      { icon: <FaCheckCircle size={16} />,  title: 'Mark as Resolved',         color: 'bg-green-600',  desc: "After addressing a user's query, click \"Mark Resolved\" to change the status. Resolved messages are hidden from the \"New\" filter but still accessible under \"All\" or \"Resolved\".", mockup: <FeedbackScreen /> },
      { icon: <FaTrash size={16} />,        title: 'Delete Messages',          color: 'bg-red-500',    desc: "Delete old or irrelevant messages using the trash icon. You'll be asked to confirm before deletion. This action is permanent and cannot be undone.", mockup: <FeedbackScreen /> },
    ],
    access: [
      { icon: <FaShieldAlt size={16} />,  title: t('gh_access_step1_title'), color: 'bg-green-700',   desc: t('gh_access_step1_desc'), mockup: <LoginScreen /> },
      { icon: <FaLock size={16} />,       title: t('gh_access_step2_title'), color: 'bg-green-600',   desc: t('gh_access_step2_desc'), mockup: <LoginScreen /> },
      { icon: <FaUsers size={16} />,      title: t('gh_access_step3_title'), color: 'bg-teal-600',    desc: t('gh_access_step3_desc'), mockup: <DashboardScreen /> },
      { icon: <FaUserCheck size={16} />,  title: t('gh_access_step4_title'), color: 'bg-emerald-600', desc: t('gh_access_step4_desc'), mockup: <ExpertScreen /> },
      { icon: <FaCheckCircle size={16} />,title: t('gh_access_step5_title'), color: 'bg-green-500',   desc: t('gh_access_step5_desc'), mockup: <DashboardScreen /> },
    ],
  };

  const FEATURE_META = {
    all:      { label: t('gh_feature_all'),      icon: <FaLeaf size={12} />,      activeColor: 'bg-green-600 text-white',   inactiveColor: 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300' },
    analysis: { label: t('gh_feature_analysis'), icon: <FaChartLine size={12} />, activeColor: 'bg-blue-600 text-white',    inactiveColor: 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' },
    experts:  { label: t('gh_feature_experts'),  icon: <FaUserCheck size={12} />, activeColor: 'bg-purple-600 text-white',  inactiveColor: 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' },
    blogs:    { label: t('gh_feature_blogs'),    icon: <FaRegEdit size={12} />,   activeColor: 'bg-orange-500 text-white',  inactiveColor: 'bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300' },
    payment:  { label: t('gh_feature_payment'),  icon: <FaWallet size={12} />,    activeColor: 'bg-teal-600 text-white',    inactiveColor: 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300' },
    feedback: { label: 'Feedback',               icon: <FaInbox size={12} />,     activeColor: 'bg-indigo-600 text-white',  inactiveColor: 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' },
    access:   { label: t('gh_feature_access'),   icon: <FaShieldAlt size={12} />, activeColor: 'bg-green-700 text-white',   inactiveColor: 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300' },
  };

  const faqs = [
    { q: t('gh_faq1_q'), a: t('gh_faq1_a') },
    { q: t('gh_faq2_q'), a: t('gh_faq2_a') },
    { q: t('gh_faq3_q'), a: t('gh_faq3_a') },
    { q: t('gh_faq4_q'), a: t('gh_faq4_a') },
    { q: t('gh_faq5_q'), a: t('gh_faq5_a') },
    { q: t('gh_faq6_q'), a: t('gh_faq6_a') },
    { q: t('gh_faq7_q'), a: t('gh_faq7_a') },
    { q: 'Where do contact form submissions appear?', a: 'All messages sent through the Contact Us page are saved to the database and appear in the "Feedback" section of the admin dashboard. You can filter by status, search by keyword, and manage each message individually.' },
    { q: 'How do I know when new feedback arrives?', a: 'New messages appear with a blue "new" badge. The sidebar Feedback link shows a red count badge when there are unread messages.' },
  ];

  const steps = FEATURE_STEPS[activeFeature];

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="p-3 sm:p-4 md:p-8 space-y-5 sm:space-y-8 min-w-0 overflow-x-hidden">

      {/* ── Hero ── */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-green-800 via-green-700 to-green-900 p-5 sm:p-8 md:p-12">
        <div className="absolute -top-10 -right-10 w-48 sm:w-64 h-48 sm:h-64 bg-white/5 rounded-full" />
        <div className="absolute -bottom-10 -left-10 w-36 sm:w-48 h-36 sm:h-48 bg-white/5 rounded-full" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 md:gap-8">
          <div className="max-w-lg w-full">
            <div className="flex items-center gap-2 mb-3">
              <FaLeaf className="text-green-300" size={13} />
              <span className="text-green-300 text-[10px] sm:text-xs font-bold uppercase tracking-widest">{t('gh_hero_badge')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-black text-white leading-tight mb-2 sm:mb-4">
              {t('gh_hero_title_line1')}<br />
              <span className="text-green-300">{t('gh_hero_title_line2')}</span>
            </h1>
            <p className="text-sm text-green-100 leading-relaxed">{t('gh_hero_subtitle')}</p>
          </div>

          {/* ✅ Stats: full row on mobile */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 w-full md:w-auto">
            {[
              { label: t('gh_stat_modules'), val: 6 },
              { label: t('gh_stat_steps'),   val: 9 },
              { label: 'FAQs',               val: 9 },
            ].map(s => (
              <div key={s.label} className="bg-white/10 backdrop-blur-sm rounded-xl sm:rounded-2xl px-3 sm:px-6 py-3 sm:py-5 text-center border border-white/10">
                <p className="text-xl sm:text-3xl font-black text-white"><AnimCounter to={s.val} /></p>
                <p className="text-green-200 text-[9px] sm:text-xs font-bold uppercase mt-1 leading-tight">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tab Navigation ── */}
      <div className="flex gap-1 sm:gap-2 bg-gray-100 dark:bg-slate-800 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl w-full sm:w-fit overflow-x-auto">
        {[
          { key: 'guide',   label: t('gh_tab_guide') },
          { key: 'modules', label: t('gh_tab_modules') },
          { key: 'faq',     label: t('gh_tab_faq') },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeTab === tab.key
                ? 'bg-white dark:bg-slate-900 text-green-700 dark:text-green-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── GUIDE TAB ── */}
      {activeTab === 'guide' && (
        <>
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-100 dark:border-slate-800 shadow-sm">
            <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-gray-400 mb-3">{t('gh_explore_by_feature')}</p>
            {/* ✅ 2-col grid on mobile, wraps on larger */}
            <div className="grid grid-cols-2 xs:grid-cols-3 sm:flex sm:flex-wrap gap-2">
              {Object.entries(FEATURE_META).map(([key, f]) => {
                const isActive = activeFeature === key;
                return (
                  <button key={key} onClick={() => setActiveFeature(key)}
                    className={`flex items-center justify-center gap-1.5 px-2 sm:px-5 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-sm font-bold transition-all border-2 border-transparent w-full sm:w-auto ${
                      isActive ? `${f.activeColor} shadow-md scale-105` : `${f.inactiveColor} hover:scale-105`
                    }`}>
                    {f.icon}
                    <span className="truncate">{f.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
            <span className="text-[9px] sm:text-sm font-black uppercase tracking-widest text-gray-400 px-1 sm:px-4 text-center leading-tight">
              {FEATURE_META[activeFeature].label} — {t('gh_guide_label')}
            </span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
          </div>

          <div className="space-y-0">
            {steps.map((s, i) => (
              <StepWithMockup key={`${activeFeature}-${i}`} step={i + 1} icon={s.icon} title={s.title} desc={s.desc} color={s.color} mockup={s.mockup} isLast={i === steps.length - 1} />
            ))}
          </div>
        </>
      )}

      {/* ── MODULES TAB ── */}
      {activeTab === 'modules' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {[
            { icon: <FaChartLine size={22} />, title: t('gh_mod_analysis_title'), color: 'from-blue-500 to-blue-700',    status: t('gh_status_coming_soon'), points: [t('gh_mod_analysis_p1'), t('gh_mod_analysis_p2'), t('gh_mod_analysis_p3'), t('gh_mod_analysis_p4')] },
            { icon: <FaUserCheck size={22} />, title: t('gh_mod_experts_title'),  color: 'from-purple-500 to-purple-700',status: t('gh_status_active'),      points: [t('gh_mod_experts_p1'), t('gh_mod_experts_p2'), t('gh_mod_experts_p3'), t('gh_mod_experts_p4'), t('gh_mod_experts_p5')] },
            { icon: <FaRegEdit size={22} />,   title: t('gh_mod_blogs_title'),    color: 'from-orange-500 to-orange-700',status: t('gh_status_active'),      points: [t('gh_mod_blogs_p1'), t('gh_mod_blogs_p2'), t('gh_mod_blogs_p3'), t('gh_mod_blogs_p4'), t('gh_mod_blogs_p5')] },
            { icon: <FaWallet size={22} />,    title: t('gh_mod_payment_title'),  color: 'from-teal-500 to-teal-700',   status: t('gh_status_active'),      points: [t('gh_mod_payment_p1'), t('gh_mod_payment_p2'), t('gh_mod_payment_p3'), t('gh_mod_payment_p4'), t('gh_mod_payment_p5')] },
            { icon: <FaInbox size={22} />,     title: 'User Feedback',            color: 'from-indigo-500 to-indigo-700',status: t('gh_status_active'),     points: [
              'View all contact form submissions from users',
              'Filter by status: New, Read, or Resolved',
              'Search messages by name, email, or content',
              'Mark messages as Read or Resolved with one click',
              'Delete outdated or spam messages permanently',
            ]},
            { icon: <FaShieldAlt size={22} />, title: t('gh_mod_access_title'),  color: 'from-green-500 to-green-700',  status: t('gh_status_active'),      points: [t('gh_mod_access_p1'), t('gh_mod_access_p2'), t('gh_mod_access_p3'), t('gh_mod_access_p4'), t('gh_mod_access_p5')] },
          ].map((mod, i) => <ModuleCard key={i} {...mod} statusActive={t('gh_status_active')} />)}
        </div>
      )}

      {/* ── FAQ TAB ── */}
      {activeTab === 'faq' && (
        <div className="w-full max-w-3xl space-y-3 sm:space-y-4">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-green-100 dark:bg-green-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
                <FaQuestionCircle className="text-green-600" size={15} />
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

      {/* ── Quick Reference ── */}
      <div className="bg-slate-900 dark:bg-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-700">
        <h3 className="text-xs sm:text-sm font-black uppercase tracking-widest text-gray-400 mb-4 sm:mb-6">⚡ {t('gh_quick_ref_title')}</h3>
        {/* ✅ 1 col on mobile, 2 on sm, 4 on md+ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: t('gh_ref_email_format'), value: 'name-no/leafguard',          icon: <FaEnvelope size={13} /> },
            { label: t('gh_ref_password'),      value: t('gh_ref_password_val'),     icon: <FaIdCard size={13} /> },
            { label: t('gh_ref_admin_access'),  value: t('gh_ref_admin_access_val'), icon: <FaShieldAlt size={13} /> },
            { label: t('gh_ref_token_expiry'),  value: t('gh_ref_token_expiry_val'), icon: <FaLock size={13} /> },
          ].map((item, i) => (
            <div key={i} className="bg-slate-800 dark:bg-slate-700/50 rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-slate-700 hover:border-green-700 transition-colors">
              <div className="flex items-center gap-2 text-green-400 mb-2 sm:mb-3">
                {item.icon}
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-gray-500 leading-tight">{item.label}</span>
              </div>
              <p className="text-white text-xs sm:text-sm font-bold break-all leading-snug">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GuideHelp;