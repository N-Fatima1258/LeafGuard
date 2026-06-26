import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import {
  FaUniversity, FaCheckCircle, FaTimesCircle,
  FaLock, FaEye, FaEyeSlash, FaWallet, FaSpinner, FaShieldAlt
} from 'react-icons/fa';
import LoadingSpinner from '../shared/LoadingSpinner';
import { AppContext } from '../../context/AppContext';

const PAKISTANI_BANKS = [
  'Habib Bank Limited (HBL)', 'United Bank Limited (UBL)', 'National Bank of Pakistan (NBP)',
  'Meezan Bank', 'Bank Alfalah', 'MCB Bank', 'Allied Bank Limited (ABL)', 'Askari Bank',
  'Faysal Bank', 'Standard Chartered Pakistan', 'Bank Al Habib', 'Soneri Bank', 'JS Bank',
  'Summit Bank', 'Silk Bank', 'Sindh Bank', 'Bank of Punjab', 'Bank of Khyber',
  'Dubai Islamic Bank Pakistan', 'Al Baraka Bank Pakistan'
];

const ExpertPaymentSetup = () => {
  const { t, language } = useContext(AppContext);

  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [showSetup, setShowSetup]     = useState(false);
  const [showSensitive, setShowSensitive] = useState({});
  const [formData, setFormData]       = useState({ accountHolderName: '', bankName: '', accountNumber: '', iban: '' });
  const [errors, setErrors]           = useState({});

  const fetchPaymentStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:3000/api/experts/payment/status', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) setPaymentStatus(res.data.status);
    } catch (err) {
      console.error('Error fetching payment status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3000/api/experts/payment/status', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (isMounted && res.data.success) setPaymentStatus(res.data.status);
      } catch (err) {
        if (isMounted) console.error('Error fetching payment status:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, []);

  const validateForm = () => {
    const e = {};
    if (!formData.accountHolderName.trim()) e.accountHolderName = t('eps_err_holder') || 'Account holder name required';
    if (!formData.bankName.trim()) e.bankName = t('eps_err_bank') || 'Please select your bank';
    if (!formData.accountNumber.trim()) e.accountNumber = t('eps_err_account') || 'Account number required';
    else if (formData.accountNumber.length < 10) e.accountNumber = t('eps_err_account_invalid') || 'Account number must be at least 10 digits';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const endpoint = paymentStatus?.paymentConnected
        ? 'http://localhost:3000/api/experts/payment/update'
        : 'http://localhost:3000/api/experts/payment/connect';
      const method = paymentStatus?.paymentConnected ? 'put' : 'post';
      const res = await axios[method](
        endpoint,
        {
          paymentMethod: 'bank',
          paymentDetails: {
            accountHolderName: formData.accountHolderName,
            bankName: formData.bankName,
            accountNumber: formData.accountNumber,
            iban: formData.iban
          }
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        alert(res.data.message);
        setShowSetup(false);
        await fetchPaymentStatus();
        setFormData({ accountHolderName: '', bankName: '', accountNumber: '', iban: '' });
      }
    } catch (err) {
      alert(err.response?.data?.error || t('eps_save_failed') || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm(t('eps_disconnect_confirm') || 'Disconnect your bank account?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.delete('http://localhost:3000/api/experts/payment/disconnect', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) { alert(res.data.message); await fetchPaymentStatus(); }
    } catch (err) {
      alert(err.response?.data?.error || t('eps_disconnect_failed') || 'Failed to disconnect');
    }
  };

  const openSetup = () => { setErrors({}); setShowSetup(true); };

  if (loading) return <LoadingSpinner inline message={t('eps_loading')} />;

  const isConnected = paymentStatus?.paymentConnected && paymentStatus.paymentMethod === 'bank';
  const safeDetails = paymentStatus?.safePaymentDetails || {};

  return (
    <div dir={language === 'ur' ? 'rtl' : 'ltr'} className="max-w-6xl mx-auto px-4 py-6 md:py-8 space-y-6">

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-2xl md:rounded-3xl p-6 md:p-10 text-white">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
            <FaWallet size={28} />
          </div>
          <div>
            <h1 className="text-2xl md:text-4xl font-black">{t('eps_title') || 'Payment Settings'}</h1>
            <p className="text-green-100 text-sm md:text-base opacity-90">{t('eps_subtitle') || 'Connect your bank account to receive earnings'}</p>
          </div>
        </div>
      </div>

      {/* Earnings Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border-2 border-gray-100 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">{t('eps_total_earnings') || 'Total Earnings'}</p>
          <p className="text-2xl md:text-3xl font-black text-slate-800 dark:text-white">
            <span className="text-sm font-normal text-gray-400 mr-1">PKR</span>
            {paymentStatus?.totalEarnings?.toLocaleString() || 0}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border-2 border-yellow-100 dark:border-yellow-900/30 shadow-sm">
          <p className="text-xs font-bold text-yellow-600 uppercase mb-2 tracking-wider">{t('eps_pending_balance') || 'Pending Balance'}</p>
          <p className="text-2xl md:text-3xl font-black text-yellow-600">
            <span className="text-sm font-normal opacity-70 mr-1">PKR</span>
            {paymentStatus?.pendingBalance?.toLocaleString() || 0}
          </p>
          <p className="text-[10px] text-gray-400 mt-2 italic">{t('eps_pending_balance_note') || 'Held until payment method is connected'}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border-2 border-green-100 dark:border-green-900/30 shadow-sm sm:col-span-2 lg:col-span-1">
          <p className="text-xs font-bold text-green-600 uppercase mb-2 tracking-wider">{t('eps_withdrawable') || 'Withdrawable Balance'}</p>
          <p className="text-2xl md:text-3xl font-black text-green-600">
            <span className="text-sm font-normal opacity-70 mr-1">PKR</span>
            {paymentStatus?.withdrawableBalance?.toLocaleString() || 0}
          </p>
          <p className="text-[10px] text-gray-400 mt-2 italic">{t('eps_withdrawable_note') || 'Available after connecting payment'}</p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 dark:bg-blue-900/10 border-l-4 border-blue-500 rounded-xl p-4 md:p-6">
        <div className="flex gap-4">
          <FaShieldAlt className="text-blue-600 shrink-0 mt-1" size={24} />
          <div>
            <h3 className="font-black text-blue-900 dark:text-blue-300 text-sm md:text-base mb-1">{t('eps_info_title') || 'Expert Payment Account'}</h3>
            <p className="text-xs md:text-sm text-blue-800/80 dark:text-blue-400 leading-relaxed">
              {t('eps_info_desc') || 'Connect your bank account to start receiving your earnings. A platform fee of 10% is deducted per transaction.'}
            </p>
          </div>
        </div>
      </div>

      {/* Bank Account Card (only method) */}
      <div className="max-w-md">
        <div
          onClick={openSetup}
          className={`bg-white dark:bg-slate-900 rounded-2xl p-5 md:p-6 border-2 transition-all cursor-pointer ${
            isConnected ? 'border-green-400 dark:border-green-600' : 'border-gray-100 dark:border-slate-800 hover:border-green-300 dark:hover:border-green-700'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <FaUniversity className="text-blue-600" size={20} />
              <h3 className="font-black text-slate-800 dark:text-white text-sm md:text-base">{t('eps_bank_title') || 'Bank Account'}</h3>
            </div>
            {isConnected && (
              <button onClick={(e) => { e.stopPropagation(); handleDisconnect(); }} className="text-red-400 hover:text-red-600 transition-colors" title={t('eps_disconnect') || 'Disconnect'}>
                <FaTimesCircle size={18} />
              </button>
            )}
          </div>
          <div className="space-y-2 text-xs md:text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">{t('eps_account_holder') || 'Account Holder'}:</span>
              <span className="font-bold text-slate-800 dark:text-white text-right truncate max-w-[140px]">
                {isConnected ? safeDetails.accountHolderName || t('eps_not_set') : t('eps_not_set') || 'Not Set'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">{t('eps_bank_label') || 'Bank'}:</span>
              <span className="font-bold text-slate-800 dark:text-white text-right truncate max-w-[140px]">
                {isConnected ? safeDetails.bankName || t('eps_not_set') : t('eps_not_set') || 'Not Set'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">{t('eps_account_label') || 'Account'}:</span>
              <span className="font-mono text-slate-800 dark:text-white">
                {isConnected ? safeDetails.accountNumberLast4 || t('eps_not_set') : t('eps_not_set') || 'Not Set'}
              </span>
            </div>
            <div className="mt-4 pt-2 border-t border-gray-50 dark:border-slate-800 flex items-center justify-between">
              <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${isConnected ? 'bg-green-100 dark:bg-green-900/30 text-green-700' : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700'}`}>
                {isConnected ? (t('eps_connected') || 'Connected') : (t('eps_not_configured') || 'Not Configured')}
              </span>
              {isConnected && <span className="text-[10px] text-blue-500 font-bold uppercase">{t('eps_modal_update') || 'Update'}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Security Notice */}
      <div className="bg-green-50 dark:bg-green-900/10 border-2 border-green-200 dark:border-green-800/50 rounded-2xl p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-green-600 rounded-xl text-white shadow-lg shadow-green-600/20"><FaLock size={20} /></div>
          <div>
            <h3 className="font-black text-green-800 dark:text-green-300 mb-2">{t('eps_security_title') || 'Security & Encryption'}</h3>
            <p className="text-sm text-green-700/80 dark:text-green-400 leading-relaxed">{t('eps_security_desc') || 'All payment details are secured with AES-256 encryption. Your information is never stored in plain text.'}</p>
          </div>
        </div>
      </div>

      {/* Setup / Edit Modal — bank only */}
      {showSetup && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-green-700 to-green-600 p-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-white">
                  {paymentStatus?.paymentConnected ? (t('eps_modal_update') || 'Update Bank Account') : (t('eps_modal_connect') || 'Connect Bank Account')}
                </h2>
                <p className="text-green-100 text-xs mt-1">{t('eps_secure_encrypted') || 'Secure & encrypted'}</p>
              </div>
              <button onClick={() => setShowSetup(false)} className="bg-white/10 hover:bg-white/20 p-2 rounded-full text-white transition-colors">
                <FaTimesCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('eps_holder_label') || 'Account Holder Name'} *</label>
                <input type="text" value={formData.accountHolderName}
                  onChange={e => setFormData({ ...formData, accountHolderName: e.target.value })}
                  className={`w-full px-4 py-3.5 rounded-xl border-2 ${errors.accountHolderName ? 'border-red-500' : 'border-gray-100 dark:border-slate-800'} bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none`}
                  placeholder={t('eps_holder_placeholder') || 'Full name on account'} />
                {errors.accountHolderName && <p className="text-red-500 text-[10px] font-bold">{errors.accountHolderName}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('eps_bank_name_label') || 'Bank Name'} *</label>
                <select value={formData.bankName}
                  onChange={e => setFormData({ ...formData, bankName: e.target.value })}
                  className={`w-full px-4 py-3.5 rounded-xl border-2 ${errors.bankName ? 'border-red-500' : 'border-gray-100 dark:border-slate-800'} bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none appearance-none cursor-pointer`}>
                  <option value="" disabled>{t('eps_select_bank') || 'Select your bank'}</option>
                  {PAKISTANI_BANKS.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
                {errors.bankName && <p className="text-red-500 text-[10px] font-bold">{errors.bankName}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('eps_account_number_label') || 'Account Number'} *</label>
                <div className="relative">
                  <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input type={showSensitive.accountNumber ? 'text' : 'password'} value={formData.accountNumber}
                    onChange={e => setFormData({ ...formData, accountNumber: e.target.value.replace(/\D/g, '') })}
                    className={`w-full pl-11 pr-12 py-3.5 rounded-xl border-2 ${errors.accountNumber ? 'border-red-500' : 'border-gray-100 dark:border-slate-800'} bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none font-mono text-sm`}
                    placeholder="••••••••••••" />
                  <button type="button" onClick={() => setShowSensitive({ ...showSensitive, accountNumber: !showSensitive.accountNumber })} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-600">
                    {showSensitive.accountNumber ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                  </button>
                </div>
                {errors.accountNumber && <p className="text-red-500 text-[10px] font-bold">{errors.accountNumber}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('eps_iban_label') || 'IBAN (optional)'}</label>
                <input type="text" value={formData.iban}
                  onChange={e => setFormData({ ...formData, iban: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none font-mono text-xs uppercase"
                  placeholder="PK36HABB0000000000000000" maxLength="24" />
              </div>

              <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded-xl">
                <p className="text-[10px] text-gray-500 dark:text-gray-400 italic text-center">{t('eps_platform_fee_notice') || 'A platform fee of 10% is deducted per transaction.'}</p>
              </div>

              <button type="submit" disabled={saving}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-black py-4 rounded-2xl transition-all active:scale-[0.98]">
                {saving ? (
                  <span className="flex items-center justify-center gap-2"><FaSpinner className="animate-spin" />{t('saving') || 'Saving…'}</span>
                ) : (
                  <span className="flex items-center justify-center gap-2 uppercase tracking-widest text-sm">
                    <FaCheckCircle />
                    {paymentStatus?.paymentConnected ? (t('eps_modal_update') || 'Update') : (t('eps_modal_connect') || 'Connect')}
                  </span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpertPaymentSetup;