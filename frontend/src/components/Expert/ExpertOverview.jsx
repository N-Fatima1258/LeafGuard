import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import {
  FaComments, FaCheckCircle, FaClock, FaDollarSign,
  FaSpinner, FaChartLine
} from 'react-icons/fa';
import LoadingSpinner from '../shared/LoadingSpinner';
import { AppContext } from '../../context/AppContext';

const StatCard = ({ icon, label, value, color, trend }) => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border-2 border-gray-100 dark:border-slate-800 hover:shadow-lg transition-all">
    <div className="flex items-center justify-between mb-3 sm:mb-4">
      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl ${color} flex items-center justify-center`}>
        {icon}
      </div>
      {trend && (
        <span className="text-[10px] sm:text-xs font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg truncate max-w-[90px] sm:max-w-none">
          {trend}
        </span>
      )}
    </div>
    <p className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mb-1 truncate">{value}</p>
    <p className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400">{label}</p>
  </div>
);

const ExpertOverview = () => {
  const { t, language } = useContext(AppContext);

  const [stats, setStats] = useState({
    totalConsultations: 0,
    activeConsultations: 0,
    pendingPayment: 0,
    paidConsultations: 0,
    totalMessages: 0,
    totalEarnings: 0,
    averageEarning: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentConsultations, setRecentConsultations] = useState([]);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');

      const consultationsRes = await axios.get(
        'http://localhost:3000/api/consultations/expert/consultations',
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const paymentsRes = await axios.get(
        'http://localhost:3000/api/consultations/expert/payments',
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (consultationsRes.data.success) {
        const consultations = consultationsRes.data.consultations;
        const payments = paymentsRes.data.success ? paymentsRes.data.payments : [];

        const totalConsultations = consultations.length;
        const activeConsultations = consultations.filter(c => c.status === 'active').length;
        const pendingPayment = consultations.filter(c => c.status === 'pending_payment').length;
        const paidConsultations = consultations.filter(c => c.isPaid).length;
        const totalMessages = consultations.reduce((sum, c) => sum + (c.messages?.length || 0), 0);

        const totalEarnings = payments
          .filter(p => p.status === 'completed' || p.status === 'verified_by_expert')
          .reduce((sum, p) => sum + (p.expertAmount || 0), 0);

        const paidPaymentsCount = payments.filter(p => p.status === 'completed' || p.status === 'verified_by_expert').length;
        const averageEarning = paidPaymentsCount > 0
          ? Math.round(totalEarnings / paidPaymentsCount)
          : 0;

        setStats({
          totalConsultations,
          activeConsultations,
          pendingPayment,
          paidConsultations,
          totalMessages,
          totalEarnings,
          averageEarning
        });

        setRecentConsultations(
          consultations
            .sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt))
            .slice(0, 5)
        );
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner inline message={t('eo_loading')} />;

  return (
    <div dir={language === 'ur' ? 'rtl' : 'ltr'} className="p-3 sm:p-4 md:p-6 space-y-6 sm:space-y-8 min-w-0 overflow-x-hidden">

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <FaChartLine size={22} className="sm:hidden" />
            <FaChartLine size={28} className="hidden sm:block" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-black leading-tight">{t('eo_title')}</h1>
            <p className="text-sm sm:text-base text-green-100">{t('eo_subtitle')}</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
        <StatCard
          icon={<FaComments className="text-blue-600" size={20} />}
          label={t('eo_total_consultations')}
          value={stats.totalConsultations}
          color="bg-blue-100 dark:bg-blue-900/30"
          trend={stats.totalConsultations > 0 ? `+${stats.totalConsultations}` : null}
        />
        <StatCard
          icon={<FaCheckCircle className="text-green-600" size={20} />}
          label={t('eo_active_consultations')}
          value={stats.activeConsultations}
          color="bg-green-100 dark:bg-green-900/30"
        />
        <StatCard
          icon={<FaClock className="text-yellow-600" size={20} />}
          label={t('eo_pending_payment')}
          value={stats.pendingPayment}
          color="bg-yellow-100 dark:bg-yellow-900/30"
        />
        <StatCard
          icon={<FaDollarSign className="text-emerald-600" size={20} />}
          label={t('eo_paid_consultations')}
          value={stats.paidConsultations}
          color="bg-emerald-100 dark:bg-emerald-900/30"
        />
        <StatCard
          icon={<FaComments className="text-purple-600" size={20} />}
          label={t('eo_total_messages')}
          value={stats.totalMessages}
          color="bg-purple-100 dark:bg-purple-900/30"
        />
        <StatCard
          icon={<FaDollarSign className="text-green-600" size={20} />}
          label={t('eo_total_earnings')}
          value={`PKR ${stats.totalEarnings.toLocaleString()}`}
          color="bg-green-100 dark:bg-green-900/30"
          trend={stats.totalEarnings > 0 ? `PKR ${stats.totalEarnings.toLocaleString()}` : null}
        />
      </div>

      {/* Recent Consultations */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border dark:border-slate-800 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-black text-slate-800 dark:text-white mb-4 sm:mb-6">
          {t('eo_recent_consultations')}
        </h2>
        {recentConsultations.length === 0 ? (
          <div className="text-center py-8 sm:py-10">
            <FaComments className="text-gray-300 dark:text-gray-600 mx-auto mb-3" size={40} />
            <p className="text-sm text-gray-500 dark:text-gray-400">{t('eo_no_consultations')}</p>
          </div>
        ) : (
          <div className="space-y-2 sm:space-y-3">
            {recentConsultations.map((consultation) => (
              <div
                key={consultation._id}
                className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 dark:bg-slate-800 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-all gap-2"
              >
                {/* Left: avatar + info */}
                <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border-2 border-gray-200 dark:border-slate-600 flex-shrink-0">
                    {consultation.userId?.profilePic ? (
                      <img src={consultation.userId.profilePic} alt={consultation.userId.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-bold text-sm">
                        {consultation.userId?.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm sm:text-base text-slate-800 dark:text-white truncate">
                      {consultation.userId?.name}
                    </p>
                    <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 truncate">
                      {consultation.messages?.length || 0} {t('eo_messages')}
                      {consultation.isPaid && consultation.paymentAmount && (
                        <span className="ml-2 text-green-600 dark:text-green-400 font-semibold">
                          • PKR {consultation.paymentAmount.toLocaleString()}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Right: badges */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {consultation.isPaid && (
                    <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold whitespace-nowrap">
                      {t('eo_paid')}
                    </span>
                  )}
                  <span className="text-[10px] sm:text-xs text-gray-400 whitespace-nowrap hidden xs:block">
                    {new Date(consultation.lastMessageAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Earnings Breakdown */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl border-2 border-green-200 dark:border-green-800 p-5 sm:p-8">
        <div className="flex items-center gap-3 mb-4 sm:mb-6">
          <FaDollarSign className="text-green-600 dark:text-green-400 flex-shrink-0" size={24} />
          <h2 className="text-lg sm:text-2xl font-black text-slate-800 dark:text-white">{t('eo_earnings_summary')}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">{t('eo_total_paid')}</p>
            <p className="text-2xl sm:text-3xl font-black text-green-600 dark:text-green-400">{stats.paidConsultations}</p>
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">{t('eo_avg_per')}</p>
            <p className="text-2xl sm:text-3xl font-black text-green-600 dark:text-green-400">
              PKR {stats.averageEarning.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">{t('eo_total_earnings')}</p>
            <p className="text-2xl sm:text-3xl font-black text-green-600 dark:text-green-400">
              PKR {stats.totalEarnings.toLocaleString()}
            </p>
          </div>
        </div>
        <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-white dark:bg-slate-800 rounded-xl">
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{t('eo_note')}</p>
        </div>
      </div>

    </div>
  );
};

export default ExpertOverview;