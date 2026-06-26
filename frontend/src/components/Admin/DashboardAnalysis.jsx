import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import axios from 'axios';
import { AppContext } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../shared/LoadingSpinner';
import {
  FaUsers, FaClock, FaCheckCircle, FaTimesCircle,
  FaBlog, FaLeaf, FaRegEdit, FaSync,
  FaChartBar, FaArrowRight
} from 'react-icons/fa';

const dashCache = {
  experts: { data: null, timestamp: null },
  blogs:   { data: null, timestamp: null },
};
const CACHE_TTL = 60 * 1000;

const AnimCounter = ({ to, duration = 1000 }) => {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (to === 0) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        let start = 0;
        const step = Math.ceil(to / (duration / 16));
        const timer = setInterval(() => {
          start += step;
          if (start >= to) { setVal(to); clearInterval(timer); }
          else setVal(start);
        }, 16);
        obs.disconnect();
      }
    }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [to, duration]);
  return <span ref={ref}>{val}</span>;
};

const StatCard = ({ icon, label, value, color, bg, border, onClick, badge }) => (
  <div
    onClick={onClick}
    className={`relative rounded-2xl p-4 sm:p-6 border-2 ${bg} ${border} ${onClick ? 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]' : ''} transition-all shadow-sm`}
  >
    {badge && (
      <span className="absolute top-2 right-2 sm:top-3 sm:right-3 text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-1.5 sm:px-2 py-0.5 rounded-full bg-white/60 dark:bg-black/20 text-gray-600 dark:text-gray-300">
        {badge}
      </span>
    )}
    <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center mb-3 sm:mb-4 ${color} bg-white/50 dark:bg-white/10`}>
      {icon}
    </div>
    <p className={`text-3xl sm:text-4xl font-black mb-1 ${color}`}>
      <AnimCounter to={value} />
    </p>
    <p className="text-xs sm:text-sm font-bold text-gray-600 dark:text-gray-400">{label}</p>
  </div>
);

const SectionHeader = ({ icon, title, subtitle, accent }) => (
  <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
    <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${accent}`}>
      {icon}
    </div>
    <div>
      <h3 className="text-base sm:text-lg font-black text-slate-800 dark:text-white leading-tight">{title}</h3>
      {subtitle && <p className="text-[11px] sm:text-xs text-gray-400">{subtitle}</p>}
    </div>
  </div>
);

const MiniBar = ({ label, value, total, color }) => {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="flex items-center gap-1.5 sm:gap-3">
      <span className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 w-12 sm:w-20 text-right flex-shrink-0 truncate">
        {label}
      </span>
      <div className="flex-1 h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden min-w-0">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-white flex-shrink-0">
        {value}<span className="text-gray-400 font-normal hidden xs:inline"> ({pct}%)</span>
      </span>
    </div>
  );
};

const DashboardAnalysis = () => {
  const { language, t } = useContext(AppContext);
  const navigate = useNavigate();
  const isRTL = language === 'ur';

  const now = Date.now();
  const expertsValid = dashCache.experts.data && dashCache.experts.timestamp && (now - dashCache.experts.timestamp < CACHE_TTL);
  const blogsValid   = dashCache.blogs.data   && dashCache.blogs.timestamp   && (now - dashCache.blogs.timestamp   < CACHE_TTL);

  const [experts,    setExperts]    = useState(expertsValid ? dashCache.experts.data : []);
  const [blogs,      setBlogs]      = useState(blogsValid   ? dashCache.blogs.data   : []);
  const [loading,    setLoading]    = useState(!(expertsValid && blogsValid));
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAll = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      const needsFetch = !expertsValid || !blogsValid;
      if (needsFetch) setLoading(true);
    }
    setFetchError(false);
    try {
      const fetchExpertsNow = Date.now();
      const fetchBlogsNow   = Date.now();
      const expertsFresh = isRefresh || !(dashCache.experts.data && dashCache.experts.timestamp && (fetchExpertsNow - dashCache.experts.timestamp < CACHE_TTL));
      const blogsFresh   = isRefresh || !(dashCache.blogs.data   && dashCache.blogs.timestamp   && (fetchBlogsNow   - dashCache.blogs.timestamp   < CACHE_TTL));
      const requests = [];
      if (expertsFresh) requests.push(axios.get('http://localhost:3000/api/experts/all'));
      if (blogsFresh)   requests.push(axios.get('http://localhost:3000/api/blogs/all'));
      const results = await Promise.all(requests);
      let i = 0;
      if (expertsFresh) {
        const data = results[i++].data.experts || [];
        dashCache.experts.data      = data;
        dashCache.experts.timestamp = Date.now();
        setExperts(data);
      }
      if (blogsFresh) {
        const data = results[i++].data || [];
        dashCache.blogs.data      = data;
        dashCache.blogs.timestamp = Date.now();
        setBlogs(data);
      }
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setFetchError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const totalExperts    = experts.length;
  const pendingExperts  = experts.filter(e => e.status === 'pending').length;
  const approvedExperts = experts.filter(e => e.status === 'approved').length;
  const rejectedExperts = experts.filter(e => e.status === 'rejected').length;
  const totalBlogs      = blogs.length;

  const categoryCounts = blogs.reduce((acc, b) => {
    const cat = b.category || 'Farming';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const recentExperts = [...experts]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);
  const recentBlogs = [...blogs]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const statusColor = {
    pending:  'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    approved: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };
  const statusIcon = { pending: '', approved: '', rejected: '' };
  const catColors = {
    Farming:    'bg-green-500',
    Diseases:   'bg-red-500',
    Tips:       'bg-blue-500',
    Technology: 'bg-purple-500',
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="p-3 sm:p-4 md:p-8 space-y-6 sm:space-y-8">

      {/* Page header */}
      <div className="flex flex-col xs:flex-row xs:items-start justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">{t('da_title')}</h2>
          <p className="text-gray-400 text-xs sm:text-sm mt-1">
            {t('da_subtitle')}
            {lastUpdated && (
              <span className="ml-2 text-[10px] sm:text-[11px] text-gray-300 dark:text-gray-600">
                · {t('da_last_updated')} {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => fetchAll(true)}
          disabled={refreshing || loading}
          className="flex items-center gap-2 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all disabled:opacity-50 self-start flex-shrink-0"
        >
          <FaSync size={12} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? t('da_refreshing') : t('da_refresh')}
        </button>
      </div>

      {fetchError && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 text-red-600 dark:text-red-400 text-sm font-medium">
          {t('da_error')}
        </div>
      )}

      {loading && <LoadingSpinner message={t('da_loading')} inline />}

      {!loading && !fetchError && (
        <>
          {/* ── Experts section ── */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 border border-gray-100 dark:border-slate-800 shadow-sm space-y-4 sm:space-y-6">
            <SectionHeader
              icon={<FaUsers size={15} className="text-white" />}
              title={t('da_expert_title')}
              subtitle={t('da_expert_subtitle')}
              accent="bg-purple-600"
            />

            {/* ✅ FIXED: 1 col on mobile, 2 on sm, 4 on md+ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <StatCard
                icon={<FaUsers size={18} />}
                label={t('da_total_applications')}
                value={totalExperts}
                color="text-slate-700 dark:text-white"
                bg="bg-slate-50 dark:bg-slate-800"
                border="border-slate-200 dark:border-slate-700"
              />
              <StatCard
                icon={<FaClock size={18} />}
                label={t('da_pending_review')}
                value={pendingExperts}
                color="text-yellow-600"
                bg="bg-yellow-50 dark:bg-yellow-900/20"
                border="border-yellow-200 dark:border-yellow-800"
                badge={pendingExperts > 0 ? t('da_action_needed') : undefined}
                onClick={pendingExperts > 0 ? () => navigate('/admin-dashboard/expert-approval') : undefined}
              />
              <StatCard
                icon={<FaCheckCircle size={18} />}
                label={t('da_approved')}
                value={approvedExperts}
                color="text-green-600"
                bg="bg-green-50 dark:bg-green-900/20"
                border="border-green-200 dark:border-green-800"
              />
              <StatCard
                icon={<FaTimesCircle size={18} />}
                label={t('da_rejected')}
                value={rejectedExperts}
                color="text-red-500"
                bg="bg-red-50 dark:bg-red-900/20"
                border="border-red-200 dark:border-red-800"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {/* Distribution */}
              <div className="bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 sm:p-5">
                <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-gray-400 mb-3 sm:mb-4">{t('da_distribution')}</p>
                {totalExperts === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">{t('da_no_applications')}</p>
                ) : (
                  <div className="space-y-3">
                    <MiniBar label={t('da_pending_label')}  value={pendingExperts}  total={totalExperts} color="bg-yellow-400" />
                    <MiniBar label={t('da_approved_label')} value={approvedExperts} total={totalExperts} color="bg-green-500" />
                    <MiniBar label={t('da_rejected_label')} value={rejectedExperts} total={totalExperts} color="bg-red-400" />
                  </div>
                )}
              </div>

              {/* Recent applications */}
              <div className="bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-gray-400">{t('da_recent_applications')}</p>
                  <button
                    onClick={() => navigate('/admin-dashboard/expert-approval')}
                    className="text-[11px] sm:text-xs text-purple-600 dark:text-purple-400 font-bold hover:underline flex items-center gap-1"
                  >
                    {t('da_view_all')} <FaArrowRight size={9} />
                  </button>
                </div>
                {recentExperts.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">{t('da_no_applications')}</p>
                ) : (
                  <div className="space-y-2">
                    {recentExperts.map(e => (
                      <div key={e._id} className="flex items-center gap-2 sm:gap-3 bg-white dark:bg-slate-700 rounded-xl px-2.5 sm:px-3 py-2">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden flex-shrink-0">
                          {e.profilePic ? (
                            <img src={e.profilePic} alt={e.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white text-xs font-black">
                              {(e.name || 'E')[0].toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-700 dark:text-white truncate">{e.name || '—'}</p>
                          <p className="text-[10px] text-gray-400 truncate">{e.specialization || e.expertise || '—'}</p>
                        </div>
                        <span className={`text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full flex-shrink-0 ${statusColor[e.status]}`}>
                          {statusIcon[e.status]} {e.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Pending banner */}
            {pendingExperts > 0 && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl p-3 sm:p-4 flex flex-col xs:flex-row items-start xs:items-center justify-between gap-3">
                <div className="flex items-center gap-2 sm:gap-3">
                  <span className="text-xl sm:text-2xl">⚠️</span>
                  <div>
                    <p className="text-xs sm:text-sm font-black text-yellow-800 dark:text-yellow-300">
                      {pendingExperts} {pendingExperts > 1 ? t('da_pending_banner_plural') : t('da_pending_banner')}
                    </p>
                    <p className="text-[11px] sm:text-xs text-yellow-600">{t('da_review_desc')}</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/admin-dashboard/expert-approval')}
                  className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm transition-all flex-shrink-0"
                >
                  {t('da_review_now')} <FaArrowRight size={11} />
                </button>
              </div>
            )}
          </section>

          {/* ── Blogs section ── */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 border border-gray-100 dark:border-slate-800 shadow-sm space-y-4 sm:space-y-6">
            <SectionHeader
              icon={<FaBlog size={15} className="text-white" />}
              title={t('da_blog_title')}
              subtitle={t('da_blog_subtitle')}
              accent="bg-orange-500"
            />

            {/* ✅ FIXED: 1 col on mobile, 2 on sm, 4 on md+ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <StatCard
                icon={<FaBlog size={18} />}
                label={t('da_total_blogs')}
                value={totalBlogs}
                color="text-orange-600"
                bg="bg-orange-50 dark:bg-orange-900/20"
                border="border-orange-200 dark:border-orange-800"
              />
              <StatCard
                icon={<FaLeaf size={18} />}
                label={t('da_farming')}
                value={categoryCounts['Farming'] || 0}
                color="text-green-600"
                bg="bg-green-50 dark:bg-green-900/20"
                border="border-green-200 dark:border-green-800"
              />
              <StatCard
                icon={<FaChartBar size={18} />}
                label={t('da_diseases')}
                value={categoryCounts['Diseases'] || 0}
                color="text-red-500"
                bg="bg-red-50 dark:bg-red-900/20"
                border="border-red-200 dark:border-red-800"
              />
              <StatCard
                icon={<FaRegEdit size={18} />}
                label={t('da_tips_tech')}
                value={(categoryCounts['Tips'] || 0) + (categoryCounts['Technology'] || 0)}
                color="text-blue-600"
                bg="bg-blue-50 dark:bg-blue-900/20"
                border="border-blue-200 dark:border-blue-800"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {/* By category */}
              <div className="bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 sm:p-5">
                <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-gray-400 mb-3 sm:mb-4">{t('da_by_category')}</p>
                {totalBlogs === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">{t('da_no_blogs')}</p>
                ) : (
                  <div className="space-y-3">
                    <MiniBar label={t('blog_cat_farming')}    value={categoryCounts['Farming']    || 0} total={totalBlogs} color={catColors['Farming']} />
                    <MiniBar label={t('blog_cat_diseases')}   value={categoryCounts['Diseases']   || 0} total={totalBlogs} color={catColors['Diseases']} />
                    <MiniBar label={t('blog_cat_tips')}       value={categoryCounts['Tips']       || 0} total={totalBlogs} color={catColors['Tips']} />
                    <MiniBar label={t('blog_cat_technology')} value={categoryCounts['Technology'] || 0} total={totalBlogs} color={catColors['Technology']} />
                  </div>
                )}
              </div>

              {/* Recent posts */}
              <div className="bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-gray-400">{t('da_recent_posts')}</p>
                  <button
                    onClick={() => navigate('/admin-dashboard/add-blogs')}
                    className="text-[11px] sm:text-xs text-orange-600 dark:text-orange-400 font-bold hover:underline flex items-center gap-1"
                  >
                    {t('da_manage')} <FaArrowRight size={9} />
                  </button>
                </div>
                {recentBlogs.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">{t('da_no_blogs')}</p>
                ) : (
                  <div className="space-y-2">
                    {recentBlogs.map(b => (
                      <div key={b._id} className="flex items-center gap-2 sm:gap-3 bg-white dark:bg-slate-700 rounded-xl px-2.5 sm:px-3 py-2">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden flex-shrink-0">
                          {b.image ? (
                            <img src={b.image} alt={b.title} className="w-full h-full object-cover"
                              onError={e => { e.target.style.display = 'none'; }} />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                              <FaBlog className="text-white" size={11} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-700 dark:text-white truncate">{b.title}</p>
                          <p className="text-[10px] text-gray-400">
                            {t(`blog_cat_${b.category?.toLowerCase()}`) || b.category} · {new Date(b.createdAt).toLocaleDateString(isRTL ? 'ur-PK' : 'en-US')}
                          </p>
                        </div>
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${catColors[b.category] || 'bg-gray-400'}`} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Blog banner */}
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-2xl p-3 sm:p-4 flex flex-col xs:flex-row items-start xs:items-center justify-between gap-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="text-xl sm:text-2xl">📝</span>
                <div>
                  <p className="text-xs sm:text-sm font-black text-orange-800 dark:text-orange-300">
                    {totalBlogs === 0
                      ? t('da_no_blogs')
                      : `${totalBlogs} ${totalBlogs > 1 ? t('da_blogs_published') : t('da_blog_published_single')}`}
                  </p>
                  <p className="text-[11px] sm:text-xs text-orange-600">{t('da_blog_manage_desc')}</p>
                </div>
              </div>
              <button
                onClick={() => navigate('/admin-dashboard/add-blogs')}
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm transition-all flex-shrink-0"
              >
                {t('da_manage_blogs')} <FaArrowRight size={11} />
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default DashboardAnalysis;