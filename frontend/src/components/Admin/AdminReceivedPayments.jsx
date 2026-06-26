import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AppContext } from '../../context/AppContext';
import LoadingSpinner from '../shared/LoadingSpinner';
import { FaMoneyBillWave, FaWallet, FaUserMd, FaPercentage, FaLock, FaSync, FaCheckCircle } from 'react-icons/fa';

const fmt = (n) => 'PKR ' + (n || 0).toLocaleString();

const SummaryCard = ({ icon, label, value, color, bg }) => (
  <div className={`rounded-2xl p-4 sm:p-5 border-2 ${bg}`}>
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 bg-white/60 dark:bg-white/10 ${color}`}>{icon}</div>
    <p className={`text-lg sm:text-2xl font-black ${color}`}>{value}</p>
    <p className="text-[11px] sm:text-xs font-bold text-gray-600 dark:text-gray-400 mt-0.5">{label}</p>
  </div>
);

const AdminReceivedPayments = () => {
  const { t, language } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [payments, setPayments] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:3000/api/admin/received-payments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setSummary(res.data.summary);
        setPayments(res.data.payments);
      }
    } catch (err) {
      console.error('Error fetching received payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3000/api/admin/received-payments', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (isMounted && res.data.success) {
          setSummary(res.data.summary);
          setPayments(res.data.payments);
        }
      } catch (err) {
        if (isMounted) console.error('Error fetching received payments:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, []);

  if (loading) return <LoadingSpinner inline message={t('arp_loading') || 'Loading payments…'} />;

  return (
    <div dir={language === 'ur' ? 'rtl' : 'ltr'} className="space-y-4 sm:space-y-6">

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white flex items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <FaMoneyBillWave size={20} />
          </div>
          <div>
            <h1 className="text-xl sm:text-3xl font-black">{t('arp_title') || 'Payments Received'}</h1>
            <p className="text-green-100 text-xs sm:text-sm">{t('arp_subtitle') || 'All payments collected from users'}</p>
          </div>
        </div>
        <button onClick={load} className="bg-white/20 hover:bg-white/30 p-2.5 rounded-xl transition-colors">
          <FaSync size={16} />
        </button>
      </div>

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <SummaryCard icon={<FaWallet size={16} />} label={t('arp_total_collected') || 'Total Collected'}
            value={fmt(summary.totalCollected)} color="text-green-700 dark:text-green-400"
            bg="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" />
          <SummaryCard icon={<FaPercentage size={16} />} label={t('arp_platform_fee') || 'Platform Fee (10%)'}
            value={fmt(summary.totalPlatformFee)} color="text-blue-700 dark:text-blue-400"
            bg="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800" />
          <SummaryCard icon={<FaUserMd size={16} />} label={t('arp_to_experts') || 'Experts Share (90%)'}
            value={fmt(summary.totalToExperts)} color="text-purple-700 dark:text-purple-400"
            bg="bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800" />
          <SummaryCard icon={<FaLock size={16} />} label={t('arp_held') || 'Held in Admin Account'}
            value={fmt(summary.heldInAdmin)} color="text-orange-700 dark:text-orange-400"
            bg="bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800" />
          <SummaryCard icon={<FaCheckCircle size={16} />} label={t('arp_released') || 'Released to Experts'}
            value={fmt(summary.releasedToExperts)} color="text-teal-700 dark:text-teal-400"
            bg="bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800" />
        </div>
      )}

      {/* Payments table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border-2 border-gray-100 dark:border-slate-800 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-slate-800">
          <h3 className="font-black text-slate-800 dark:text-white text-sm sm:text-base">
            {t('arp_recent') || 'All Transactions'} ({payments.length})
          </h3>
        </div>

        {payments.length === 0 ? (
          <div className="text-center py-12">
            <FaMoneyBillWave className="text-gray-300 dark:text-gray-600 mx-auto mb-3 w-12 h-12" />
            <p className="text-gray-500 dark:text-gray-400 font-semibold">{t('arp_none') || 'No payments received yet'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm min-w-[820px]">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-slate-800">
                  <th className="px-4 py-3 font-bold">{t('arp_user') || 'Paid By (User)'}</th>
                  <th className="px-4 py-3 font-bold">{t('arp_expert') || 'For Expert'}</th>
                  <th className="px-4 py-3 font-bold">{t('arp_plan') || 'Plan'}</th>
                  <th className="px-4 py-3 font-bold text-right">{t('arp_amount') || 'Amount'}</th>
                  <th className="px-4 py-3 font-bold text-right">{t('arp_fee') || 'Fee (10%)'}</th>
                  <th className="px-4 py-3 font-bold text-right">{t('arp_expert_gets') || 'Expert Gets'}</th>
                  <th className="px-4 py-3 font-bold">{t('arp_transfer') || 'Where Money Is'}</th>
                  <th className="px-4 py-3 font-bold">{t('arp_verified') || 'Expert Verified'}</th>
                  <th className="px-4 py-3 font-bold">{t('arp_date') || 'Date'}</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p._id} className="border-b border-gray-50 dark:border-slate-800/50 hover:bg-gray-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-800 dark:text-white">{p.userName}</p>
                      <p className="text-[10px] text-gray-400">{p.userEmail}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-700 dark:text-slate-300 font-semibold">{p.expertName}</p>
                      <p className="text-[10px] text-gray-400">
                        {p.expertConnected ? (t('arp_acct_linked') || 'bank linked') : (t('arp_acct_pending') || 'no bank yet')}
                      </p>
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-700 dark:text-slate-300">{p.plan}</td>
                    <td className="px-4 py-3 text-right font-bold text-green-700 dark:text-green-400">{fmt(p.amount)}</td>
                    <td className="px-4 py-3 text-right text-blue-600">{fmt(p.platformFee)}</td>
                    <td className="px-4 py-3 text-right text-purple-600">{fmt(p.expertAmount)}</td>
                    <td className="px-4 py-3">
                      {p.transferredToExpert ? (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400">
                          {t('arp_paid_out') || 'Sent to Expert'}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400">
                          {t('arp_held_badge') || 'Held by Admin'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {p.expertVerified ? (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-400">
                          {t('arp_verified_yes') || 'Verified'}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-gray-100 dark:bg-slate-700 text-gray-500">
                          {t('arp_verified_no') || 'Not yet'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{new Date(p.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReceivedPayments;