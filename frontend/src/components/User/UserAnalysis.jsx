import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  FaLeaf, FaCheckCircle, FaExclamationTriangle,
  FaCamera, FaUserMd, FaChartLine, FaHistory,
  FaCloudSun, FaMicrochip
} from 'react-icons/fa';
import LoadingSpinner from '../shared/LoadingSpinner';
import { AppContext } from '../../context/AppContext';
import { diseaseName } from '../../utils/diseaseNames';

// ── Stat card — identical structure to ExpertOverview's StatCard ──────────────
const StatCard = ({ icon, label, value, color, trend }) => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border-2 border-gray-100 dark:border-slate-800 hover:shadow-lg transition-all">
    <div className="flex items-center justify-between mb-3 sm:mb-4">
      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl ${color} flex items-center justify-center`}>
        {icon}
      </div>
      {trend && (
        <span className="text-xs font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg">
          {trend}
        </span>
      )}
    </div>
    <p className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mb-1">{value}</p>
    <p className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400">{label}</p>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
const UserAnalysis = () => {
  const { t, language } = useContext(AppContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalScans:      0,
    healthyScans:    0,
    diseasedScans:   0,
    avgConfidence:   0,
    modelsUsed:      0,
    lastScanDate:    null,
  });
  const [recentScans, setRecentScans]   = useState([]);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3000/api/scans/history', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success) {
          const scans = res.data.scans ?? [];

          const totalScans    = scans.length;
          const healthyScans  = scans.filter(s => s.is_healthy).length;
          const diseasedScans = totalScans - healthyScans;
          const avgConfidence = totalScans > 0
            ? Math.round(scans.reduce((sum, s) => sum + (s.confidence || 0), 0) / totalScans)
            : 0;
          const modelsUsed = new Set(scans.map(s => s.model_used).filter(Boolean)).size;
          const lastScanDate = scans.length > 0
            ? scans.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0].createdAt
            : null;

          setStats({ totalScans, healthyScans, diseasedScans, avgConfidence, modelsUsed, lastScanDate });
          setRecentScans(
            [...scans]
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .slice(0, 5)
          );
        }
      } catch (err) {
        console.error('Error fetching scan stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner inline message={t('ua_loading') || 'Loading overview…'} />;

  return (
    <div dir={language === 'ur' ? 'rtl' : 'ltr'} className="space-y-6 sm:space-y-8 px-2 sm:px-0">

      {/* ── Header — mirrors ExpertOverview header ── */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <FaChartLine size={22} className="sm:hidden" />
            <FaChartLine size={28} className="hidden sm:block" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-black leading-tight">
              {t('ua_title') || 'My Overview'}
            </h1>
            <p className="text-green-100 text-xs sm:text-base mt-0.5">
              {t('ua_subtitle') || 'Your crop scan activity at a glance'}
            </p>
          </div>
        </div>
      </div>

      {/* ── Stat cards — 1 col on mobile, 2 on sm, 3 on lg ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
        <StatCard
          icon={<FaCamera className="text-blue-600" size={20} />}
          label={t('ua_total_scans') || 'Total Scans'}
          value={stats.totalScans}
          color="bg-blue-100 dark:bg-blue-900/30"
          trend={stats.totalScans > 0 ? `+${stats.totalScans}` : null}
        />
        <StatCard
          icon={<FaCheckCircle className="text-green-600" size={20} />}
          label={t('ua_healthy_scans') || 'Healthy Crops'}
          value={stats.healthyScans}
          color="bg-green-100 dark:bg-green-900/30"
          trend={stats.healthyScans > 0 ? `${stats.healthyScans}` : null}
        />
        <StatCard
          icon={<FaExclamationTriangle className="text-red-500" size={20} />}
          label={t('ua_diseased_scans') || 'Diseased Crops'}
          value={stats.diseasedScans}
          color="bg-red-100 dark:bg-red-900/30"
        />
        <StatCard
          icon={<FaChartLine className="text-purple-600" size={20} />}
          label={t('ua_avg_confidence') || 'Avg. Confidence'}
          value={`${stats.avgConfidence}%`}
          color="bg-purple-100 dark:bg-purple-900/30"
        />
        <StatCard
          icon={<FaMicrochip className="text-orange-500" size={20} />}
          label={t('ua_models_used') || 'AI Models Used'}
          value={stats.modelsUsed}
          color="bg-orange-100 dark:bg-orange-900/30"
        />
        <StatCard
          icon={<FaHistory className="text-slate-600" size={20} />}
          label={t('ua_last_scan') || 'Last Scan'}
          value={
            stats.lastScanDate
              ? new Date(stats.lastScanDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              : '—'
          }
          color="bg-slate-100 dark:bg-slate-800"
        />
      </div>

      {/* ── Recent Scans — mirrors ExpertOverview's recent consultations ── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border dark:border-slate-800 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-black text-slate-800 dark:text-white mb-4 sm:mb-6">
          {t('ua_recent_scans') || 'Recent Scans'}
        </h2>

        {recentScans.length === 0 ? (
          <div className="text-center py-8 sm:py-10">
            <FaCamera className="text-gray-300 dark:text-gray-600 mx-auto mb-3" size={40} />
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 px-4">
              {t('ua_no_scans') || 'No scans yet. Go to Scan Crop to get started.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2 sm:space-y-3">
            {recentScans.map((scan) => (
              <div
                key={scan._id}
                className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 dark:bg-slate-800 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-all cursor-pointer gap-2"
                onClick={() => navigate('/user-dashboard/history')}
              >
                <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                  {/* Thumbnail or fallback icon */}
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden border-2 border-gray-200 dark:border-slate-600 flex-shrink-0">
                    {scan.imageUrl ? (
                      <img src={scan.imageUrl} alt="scan" className="w-full h-full object-cover" />
                    ) : (
                      <div className={`w-full h-full flex items-center justify-center ${scan.is_healthy ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                        {scan.is_healthy
                          ? <FaCheckCircle className="text-green-600" size={14} />
                          : <FaExclamationTriangle className="text-red-500" size={14} />}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm truncate">
                      {diseaseName(scan.prediction, language === 'ur', scan.disease_info?.display || scan.prediction?.replace(/_/g, ' ') || 'Unknown')}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {scan.model_used && <span className="mr-1 sm:mr-2">{scan.model_used}</span>}
                      {scan.confidence && (
                        <span className={`font-semibold ${scan.is_healthy ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                          {scan.confidence}% confidence
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1 sm:gap-3 flex-shrink-0">
                  <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                    scan.is_healthy
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                      : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                  }`}>
                    {scan.is_healthy
                      ? (t('ua_healthy') || 'Healthy')
                      : (t('ua_diseased') || 'Diseased')}
                  </span>
                  <span className="text-xs text-gray-400 whitespace-nowrap hidden sm:inline">
                    {new Date(scan.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Scan Summary — mirrors ExpertOverview's Earnings Breakdown ── */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl border-2 border-green-200 dark:border-green-800 p-5 sm:p-8">
        <div className="flex items-center gap-3 mb-4 sm:mb-6">
          <FaLeaf className="text-green-600 dark:text-green-400 flex-shrink-0" size={22} />
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">
            {t('ua_scan_summary') || 'Scan Summary'}
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-6">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">
              {t('ua_total_scans') || 'Total Scans'}
            </p>
            <p className="text-2xl sm:text-3xl font-black text-green-600 dark:text-green-400">
              {stats.totalScans}
            </p>
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">
              {t('ua_health_rate') || 'Health Rate'}
            </p>
            <p className="text-2xl sm:text-3xl font-black text-green-600 dark:text-green-400">
              {stats.totalScans > 0
                ? `${Math.round((stats.healthyScans / stats.totalScans) * 100)}%`
                : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">
              {t('ua_avg_confidence') || 'Avg. Confidence'}
            </p>
            <p className="text-2xl sm:text-3xl font-black text-green-600 dark:text-green-400">
              {stats.avgConfidence}%
            </p>
          </div>
        </div>

        {/* Quick actions row */}
        <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
          {[
            { icon: <FaCamera size={13} />,   label: t('userNav_scan')    || 'Scan Crop',       path: '/user-dashboard/scan',    gradient: 'from-green-500 to-green-600'  },
            { icon: <FaUserMd size={13} />,   label: t('userNav_experts') || 'Contact Expert',  path: '/user-dashboard/experts', gradient: 'from-purple-500 to-purple-600' },
            { icon: <FaCloudSun size={13} />, label: t('userNav_weather') || 'Weather Alerts',  path: '/user-dashboard/weather', gradient: 'from-sky-400 to-blue-500'      },
          ].map((a, i) => (
            <button
              key={i}
              onClick={() => navigate(a.path)}
              className={`flex items-center justify-center gap-2 bg-gradient-to-r ${a.gradient} text-white font-bold py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl text-xs sm:text-sm hover:opacity-90 transition-all`}
            >
              {a.icon} {a.label}
            </button>
          ))}
        </div>

        <div className="mt-3 sm:mt-4 p-3 sm:p-4 bg-white dark:bg-slate-800 rounded-xl">
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            {t('ua_note') || 'Scans are automatically saved to your history after every analysis.'}
          </p>
        </div>
      </div>

    </div>
  );
};

export default UserAnalysis;