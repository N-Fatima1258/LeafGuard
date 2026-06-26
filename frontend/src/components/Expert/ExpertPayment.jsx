import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import {
  FaDollarSign, FaSpinner, FaCheckCircle, FaTimesCircle,
  FaCreditCard, FaMobileAlt, FaLock, FaEye, FaEyeSlash,
  FaFlask, FaCalendarAlt, FaInfinity, FaComments, FaStar
} from 'react-icons/fa';
import LoadingSpinner from '../shared/LoadingSpinner';
import { AppContext } from '../../context/AppContext';

const PLAN_META = {
  basic:   { label: 'Basic',   icon: <FaComments size={12} />,    color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
  weekly:  { label: 'Weekly',  icon: <FaCalendarAlt size={12} />, color: 'text-green-600 bg-green-50 dark:bg-green-900/20' },
  monthly: { label: 'Monthly', icon: <FaStar size={12} />,        color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' },
  yearly:  { label: 'Yearly',  icon: <FaInfinity size={12} />,    color: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20' },
};

const VerificationModal = ({ payment, onClose, onVerify, t }) => {
  const [verifying, setVerifying] = useState(false);
  const [showCardNumber, setShowCardNumber] = useState(false);

  const handleVerify = async (verified) => {
    setVerifying(true);
    try {
      await onVerify(payment._id, verified);
      onClose();
    } catch (err) {
      console.error('Verification error:', err);
      alert(t('ep_verify_failed'));
    } finally {
      setVerifying(false);
    }
  };

  const pm = PLAN_META[payment.plan];
  const details = payment.safeDetails || {};

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-5 sm:p-8 w-full max-w-md shadow-2xl">
        <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white mb-4 sm:mb-6">{t('ep_verify_payment')}</h2>

        <div className="space-y-3 mb-4 sm:mb-6 max-h-[55vh] overflow-y-auto pr-1 sm:pr-2">
          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3 sm:p-4">
            <p className="text-xs text-gray-500 font-bold mb-1">{t('ep_user_label')}</p>
            <p className="font-bold text-sm sm:text-base text-slate-800 dark:text-white">{payment.userId?.name || 'Unknown'}</p>
            <p className="text-xs text-gray-400">{payment.userId?.email}</p>
          </div>

          {pm && (
            <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3 sm:p-4">
              <p className="text-xs text-gray-500 font-bold mb-2">{t('ep_plan_label')}</p>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-sm ${pm.color}`}>
                {pm.icon} {pm.label}
              </span>
            </div>
          )}

          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3 sm:p-4">
            <p className="text-xs text-gray-500 font-bold mb-1">{t('ep_amount_label')}</p>
            <p className="text-xl sm:text-2xl font-black text-green-600">PKR {payment.amount?.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">
              {t('ep_expert_receives')}: PKR {payment.expertAmount?.toLocaleString()} ({t('ep_after_platform_fee')})
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3 sm:p-4">
            <p className="text-xs text-gray-500 font-bold mb-2">{t('ep_payment_method_label')}</p>
            <div className="flex items-center gap-2">
              {payment.paymentMethod === 'card' ? (
                <FaCreditCard className="text-blue-600" />
              ) : payment.paymentMethod === 'test' ? (
                <FaFlask className="text-orange-500" />
              ) : (
                <FaMobileAlt className="text-green-600" />
              )}
              <span className="font-bold text-sm text-slate-800 dark:text-white capitalize">
                {payment.paymentMethod === 'test' ? ` ${t('ep_test_payment')}` : payment.paymentMethod}
              </span>
            </div>
          </div>

          {payment.paymentMethod === 'card' && details.cardLast4 && (
            <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3 sm:p-4">
              <p className="text-xs text-gray-500 font-bold mb-2 flex items-center gap-1">
                <FaLock size={10} /> {t('ep_card_masked')}
              </p>
              <div className="flex items-center justify-between">
                <code className="font-mono text-sm text-slate-700 dark:text-slate-300">
                  {showCardNumber ? details.cardLast4 : '••••  ••••  ••••  ' + details.cardLast4.slice(-4)}
                </code>
                <button onClick={() => setShowCardNumber(v => !v)} className="text-gray-400 hover:text-gray-600 ml-2" type="button">
                  {showCardNumber ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
                </button>
              </div>
            </div>
          )}

          {payment.paymentProof && (
            <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3 sm:p-4">
              <p className="text-xs text-gray-500 font-bold mb-2">{t('ep_payment_proof')}</p>
              <img src={payment.paymentProof} alt="Proof" className="w-full h-40 sm:h-48 object-contain rounded-lg border border-gray-200 dark:border-slate-700" />
            </div>
          )}
        </div>

        <div className="flex gap-2 sm:gap-3">
          <button
            onClick={() => handleVerify(false)}
            disabled={verifying}
            type="button"
            className="flex-1 bg-red-50 text-red-600 border-2 border-red-200 hover:bg-red-100 font-bold py-2.5 sm:py-3 rounded-xl disabled:opacity-50 text-sm"
          >
            <FaTimesCircle className="inline mr-1.5" /> {t('ep_reject')}
          </button>
          <button
            onClick={() => handleVerify(true)}
            disabled={verifying}
            type="button"
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 sm:py-3 rounded-xl disabled:opacity-50 text-sm"
          >
            {verifying ? <FaSpinner className="inline animate-spin mr-1.5" /> : <FaCheckCircle className="inline mr-1.5" />}
            {verifying ? t('ep_verifying') : t('ep_verify_btn')}
          </button>
        </div>

        <button onClick={onClose} type="button" className="w-full mt-3 text-gray-500 hover:text-gray-700 text-sm font-semibold">
          {t('ep_cancel')}
        </button>
      </div>
    </div>
  );
};

const ExpertPayments = () => {
  const { t, language } = useContext(AppContext);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [filter, setFilter] = useState('all');

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(
        'http://localhost:3000/api/consultations/expert/payments',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) setPayments(res.data.payments);
    } catch (err) {
      console.error('Error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(
          'http://localhost:3000/api/consultations/expert/payments',
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (isMounted && res.data.success) setPayments(res.data.payments);
      } catch (err) {
        if (isMounted) console.error('Error fetching payments:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, []);

  const handleVerifyPayment = async (paymentId, verified) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:3000/api/consultations/expert/payment/${paymentId}/verify`,
        { verified },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchPayments();
      alert(verified ? ` ${t('ep_verify_success')}` : `${t('ep_verify_rejected_msg')}`);
    } catch (err) {
      console.error('Verify payment error:', err);
      throw err;
    }
  };

  const filteredPayments = payments.filter(p => {
    if (filter === 'pending')  return !p.expertVerified && p.status !== 'failed';
    if (filter === 'verified') return p.expertVerified;
    return true;
  });

  const stats = {
    total:         payments.length,
    pending:       payments.filter(p => !p.expertVerified && p.status !== 'failed').length,
    verified:      payments.filter(p => p.expertVerified).length,
    totalEarnings: payments.filter(p => p.expertVerified).reduce((s, p) => s + (p.expertAmount || 0), 0)
  };

  if (loading) return <LoadingSpinner inline message={t('ep_loading')} />;

  return (
    <div dir={language === 'ur' ? 'rtl' : 'ltr'} className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6 min-w-0 overflow-x-hidden">

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <FaDollarSign size={22} />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-black leading-tight">{t('ep_title')}</h1>
            <p className="text-sm text-green-100">{t('ep_subtitle')}</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: t('ep_total_payments'), value: stats.total,    cls: 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800' },
          { label: t('ep_pending'),        value: stats.pending,  cls: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-400' },
          { label: t('ep_verified'),       value: stats.verified, cls: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400' },
          { label: t('ep_total_earned'),   value: `PKR ${stats.totalEarnings.toLocaleString()}`, cls: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400' },
        ].map(s => (
          <div key={s.label} className={`rounded-2xl p-3 sm:p-5 border-2 ${s.cls}`}>
            <p className="text-[9px] sm:text-xs font-bold opacity-70 mb-1 truncate">{s.label.toUpperCase()}</p>
            <p className="text-lg sm:text-2xl font-black truncate">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filter Buttons */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['all', 'pending', 'verified'].map(id => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            type="button"
            className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap flex-shrink-0 ${
              filter === id
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
            }`}
          >
            {t(`ep_${id}`)} ({id === 'all' ? payments.length : id === 'pending' ? stats.pending : stats.verified})
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border dark:border-slate-800 overflow-hidden">
        {filteredPayments.length === 0 ? (
          <div className="text-center py-16 sm:py-20">
            <FaDollarSign className="text-gray-300 dark:text-gray-600 mx-auto mb-4" size={48} />
            <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold">{t('ep_no_payments')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="bg-gray-50 dark:bg-slate-800">
                <tr>
                  {[t('ep_user'), t('ep_plan'), t('ep_amount'), t('ep_expert_gets'), t('ep_method'), t('ep_date'), t('ep_status'), t('ep_action')].map(h => (
                    <th key={h} className="px-3 sm:px-5 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-bold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                {filteredPayments.map(p => {
                  const pm = PLAN_META[p.plan];
                  return (
                    <tr key={p._id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-3 sm:px-5 py-3 sm:py-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                            {p.userId?.name?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-xs sm:text-sm text-slate-800 dark:text-white truncate max-w-[80px] sm:max-w-[120px]">{p.userId?.name || 'Unknown'}</p>
                            <p className="text-[10px] sm:text-xs text-gray-400 truncate max-w-[80px] sm:max-w-[120px]">{p.userId?.email || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 sm:px-5 py-3 sm:py-4">
                        {pm ? (
                          <span className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-full font-bold text-[10px] sm:text-xs whitespace-nowrap ${pm.color}`}>
                            {pm.icon} {pm.label}
                          </span>
                        ) : <span className="text-xs text-gray-400">—</span>}
                      </td>
                      <td className="px-3 sm:px-5 py-3 sm:py-4">
                        <p className="font-black text-xs sm:text-sm text-green-600 whitespace-nowrap">PKR {p.amount?.toLocaleString() || 0}</p>
                      </td>
                      <td className="px-3 sm:px-5 py-3 sm:py-4">
                        <p className="font-bold text-xs sm:text-sm text-emerald-600 whitespace-nowrap">PKR {p.expertAmount?.toLocaleString() || 0}</p>
                      </td>
                      <td className="px-3 sm:px-5 py-3 sm:py-4">
                        <span className="text-xs sm:text-sm font-semibold capitalize text-slate-700 dark:text-slate-300">
                          {p.paymentMethod}
                        </span>
                      </td>
                      <td className="px-3 sm:px-5 py-3 sm:py-4 text-[10px] sm:text-xs text-gray-500 whitespace-nowrap">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-3 sm:px-5 py-3 sm:py-4">
                        {p.expertVerified ? (
                          <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold whitespace-nowrap">
                            <FaCheckCircle size={9} /> {t('ep_status_verified')}
                          </span>
                        ) : p.status === 'failed' ? (
                          <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold whitespace-nowrap">
                            <FaTimesCircle size={9} /> {t('ep_status_rejected')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-700 px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold whitespace-nowrap">
                            <FaSpinner size={9} className="animate-spin" /> {t('ep_status_pending')}
                          </span>
                        )}
                      </td>
                      <td className="px-3 sm:px-5 py-3 sm:py-4">
                        {!p.expertVerified && p.status !== 'failed' && (
                          <button
                            onClick={() => setSelectedPayment(p)}
                            type="button"
                            className="bg-green-600 hover:bg-green-700 text-white px-2.5 sm:px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            {t('ep_review')}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedPayment && (
        <VerificationModal
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
          onVerify={handleVerifyPayment}
          t={t}
        />
      )}
    </div>
  );
};

export default ExpertPayments;