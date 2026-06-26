import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import {
  FaUniversity, FaLock, FaWallet, FaShieldAlt,
  FaEdit, FaSpinner, FaCheckCircle, FaTimesCircle, FaEye, FaEyeSlash
} from 'react-icons/fa';
import LoadingSpinner from '../shared/LoadingSpinner';
import { AppContext } from '../../context/AppContext';
import CardBrandRow from '../shared/CardBrandLogos';

const PAKISTANI_BANKS = [
  'Habib Bank Limited (HBL)',
  'United Bank Limited (UBL)',
  'National Bank of Pakistan (NBP)',
  'Meezan Bank',
  'Bank Alfalah',
  'MCB Bank',
  'Allied Bank Limited (ABL)',
  'Askari Bank',
  'Faysal Bank',
  'Standard Chartered Pakistan',
  'Bank Al Habib',
  'Soneri Bank',
  'JS Bank',
  'Summit Bank',
  'Silk Bank',
  'Sindh Bank',
  'Bank of Punjab',
  'Bank of Khyber',
  'Dubai Islamic Bank Pakistan',
  'Al Baraka Bank Pakistan'
];

const AdminPaymentSetup = () => {
  const { t, language } = useContext(AppContext);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [adminPayments, setAdminPayments] = useState(null);
  const [editingBank, setEditingBank] = useState(false);
  const [showSensitive, setShowSensitive] = useState({});

  const [formData, setFormData] = useState({
    accountHolderName: '',
    bankName: '',
    accountNumber: '',
    iban: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(
          'http://localhost:3000/api/admin/payments',
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (isMounted && res.data.success) setAdminPayments(res.data.payments);
      } catch (err) {
        if (isMounted) console.error('Error fetching admin payments:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    load();
    return () => { isMounted = false; };
  }, []);

  const handleEdit = () => {
    setEditingBank(true);
    setFormData({
      accountHolderName: adminPayments?.bank?.accountHolderName || 'LeafGuard Platform',
      bankName: adminPayments?.bank?.bankName || '',
      accountNumber: '',
      iban: ''
    });
    setErrors({});
  };

  const isValidAccountNumber = (num) => /^\d{10,24}$/.test(num);

  const isValidIban = (iban) => {
    if (!iban) return true;
    return /^PK\d{2}[A-Z]{4}\d{16}$/.test(iban);
  };

  const formatIbanInput = (value) =>
    value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 24);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.accountHolderName.trim()) {
      newErrors.accountHolderName = t('aps_err_holder');
    }
    if (!formData.bankName.trim()) {
      newErrors.bankName = t('aps_err_bank');
    }
    if (!formData.accountNumber.trim()) {
      newErrors.accountNumber = t('aps_err_account');
    } else if (!isValidAccountNumber(formData.accountNumber)) {
      newErrors.accountNumber = t('aps_err_account_invalid') || 'Account number must be 10–24 digits';
    }
    if (formData.iban && !isValidIban(formData.iban)) {
      newErrors.iban = t('aps_err_iban_invalid') || 'IBAN must match format: PK36HABB0000000000000000';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:3000/api/admin/payments/update',
        {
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
        setEditingBank(false);
        setAdminPayments(res.data.payments);
        setFormData({ accountHolderName: '', bankName: '', accountNumber: '', iban: '' });
      }
    } catch (err) {
      alert(err.response?.data?.error || t('aps_update_failed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner inline message={t('aps_loading')} />;
  }

  return (
    <div dir={language === 'ur' ? 'rtl' : 'ltr'} className="space-y-4 sm:space-y-6">

      {/* ── Header ── */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <FaWallet size={20} />
          </div>
          <div>
            <h1 className="text-xl sm:text-3xl font-black">{t('aps_title')}</h1>
            <p className="text-green-100 text-xs sm:text-sm">{t('aps_subtitle')}</p>
          </div>
        </div>
      </div>

      {/* ── Info Banner ── */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-2xl p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <FaShieldAlt className="text-blue-600 mt-1 flex-shrink-0" size={18} />
          <div>
            <h3 className="font-black text-blue-800 dark:text-blue-300 mb-1 sm:mb-2 text-sm sm:text-base">{t('aps_info_title')}</h3>
            <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-400">{t('aps_info_desc')}</p>
          </div>
        </div>
      </div>

      {/* ── Bank Account Card (only payment method now) ── */}
      <div className="max-w-md">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border-2 border-gray-100 dark:border-slate-800 relative group hover:border-green-300 dark:hover:border-green-700 transition-all">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <FaUniversity className="text-blue-600" size={18} />
              <h3 className="font-black text-slate-800 dark:text-white text-sm sm:text-base">{t('aps_bank_title')}</h3>
            </div>
            <div className="flex items-center gap-2">
              <CardBrandRow size="small" />
              <button
                onClick={handleEdit}
                className="text-green-600 hover:text-green-700 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <FaEdit size={15} />
              </button>
            </div>
          </div>
          <div className="space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-gray-500 flex-shrink-0">{t('aps_account_holder')}:</span>
              <span className="font-bold text-slate-800 dark:text-white text-right">
                {adminPayments?.bank?.accountHolderName || t('aps_not_set')}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500 flex-shrink-0">{t('aps_bank_label')}:</span>
              <span className="font-bold text-slate-800 dark:text-white text-right">
                {adminPayments?.bank?.bankName || t('aps_not_set')}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500 flex-shrink-0">{t('aps_account_label')}:</span>
              <span className="font-mono text-slate-800 dark:text-white">
                {adminPayments?.bank?.accountNumberLast4 || t('aps_not_set')}
              </span>
            </div>
            {!adminPayments?.bank?.hasAccount && (
              <div className="mt-2 sm:mt-3">
                <span className="text-[10px] sm:text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 px-2 py-1 rounded-full">
                  {t('aps_not_configured')}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── How Payment Flow Works ── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border-2 border-gray-100 dark:border-slate-800">
        <h3 className="font-black text-slate-800 dark:text-white mb-3 sm:mb-4 text-sm sm:text-base">{t('aps_how_title')}</h3>
        <div className="space-y-2 sm:space-y-3">
          {[
            { step: 1, title: t('aps_step1_title'), desc: t('aps_step1_desc') },
            { step: 2, title: t('aps_step2_title'), desc: t('aps_step2_desc') },
            { step: 3, title: t('aps_step3_title'), desc: t('aps_step3_desc') },
            { step: 4, title: t('aps_step4_title'), desc: t('aps_step4_desc') },
            { step: 5, title: t('aps_step5_title'), desc: t('aps_step5_desc') },
          ].map(item => (
            <div key={item.step} className="flex items-start gap-3 sm:gap-4 p-3 bg-gray-50 dark:bg-slate-800 rounded-xl">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-black text-xs sm:text-sm flex-shrink-0">
                {item.step}
              </div>
              <div>
                <p className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm">{item.title}</p>
                <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Security Notice ── */}
      <div className="bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 rounded-2xl p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <FaLock className="text-green-600 mt-1 flex-shrink-0" size={18} />
          <div>
            <h3 className="font-black text-green-800 dark:text-green-300 mb-1 sm:mb-2 text-sm sm:text-base">{t('aps_security_title')}</h3>
            <p className="text-xs sm:text-sm text-green-700 dark:text-green-400">{t('aps_security_desc')}</p>
          </div>
        </div>
      </div>

      {/* ── Edit Modal ── */}
      {editingBank && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">

            {/* Modal Header */}
            <div className="bg-gradient-to-r from-green-700 to-green-600 p-4 sm:p-6 flex items-center justify-between">
              <div className="min-w-0">
                <h2 className="text-base sm:text-xl font-black text-white">{t('aps_edit_bank')}</h2>
                <p className="text-green-100 text-xs sm:text-sm">{t('aps_secure_encrypted')}</p>
              </div>
              <button onClick={() => setEditingBank(false)} className="text-white/70 hover:text-white flex-shrink-0 ml-3">
                <FaTimesCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-3 sm:space-y-4 max-h-[75vh] overflow-y-auto">

              {/* Account Holder Name */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 sm:mb-2">
                  {t('aps_holder_name_label')} *
                </label>
                <input
                  type="text"
                  value={formData.accountHolderName}
                  onChange={e => setFormData({ ...formData, accountHolderName: e.target.value })}
                  className={`w-full px-4 py-2.5 sm:py-3 rounded-xl border-2 ${
                    errors.accountHolderName ? 'border-red-500' : 'border-gray-200 dark:border-slate-700'
                  } bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none text-sm`}
                  placeholder="LeafGuard Platform"
                />
                {errors.accountHolderName && (
                  <p className="text-red-500 text-xs mt-1">{errors.accountHolderName}</p>
                )}
              </div>

              {/* Bank Name — dropdown */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 sm:mb-2">
                  {t('aps_bank_name_label')} *
                </label>
                <select
                  value={formData.bankName}
                  onChange={e => setFormData({ ...formData, bankName: e.target.value })}
                  className={`w-full px-4 py-2.5 sm:py-3 rounded-xl border-2 ${
                    errors.bankName ? 'border-red-500' : 'border-gray-200 dark:border-slate-700'
                  } bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none text-sm appearance-none cursor-pointer`}
                >
                  <option value="" disabled>{t('aps_select_bank') || 'Select your bank'}</option>
                  {PAKISTANI_BANKS.map(bank => (
                    <option key={bank} value={bank}>{bank}</option>
                  ))}
                </select>
                {errors.bankName && (
                  <p className="text-red-500 text-xs mt-1">{errors.bankName}</p>
                )}
              </div>

              {/* Account Number */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 sm:mb-2">
                  {t('aps_account_number_label')} *
                </label>
                <div className="relative">
                  <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={12} />
                  <input
                    type={showSensitive.accountNumber ? 'text' : 'password'}
                    value={formData.accountNumber}
                    onChange={e => setFormData({ ...formData, accountNumber: e.target.value.replace(/\D/g, '').slice(0, 24) })}
                    className={`w-full pl-10 pr-12 py-2.5 sm:py-3 rounded-xl border-2 ${
                      errors.accountNumber ? 'border-red-500' : 'border-gray-200 dark:border-slate-700'
                    } bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none font-mono text-sm`}
                    placeholder="e.g. 01234567890123 (10–24 digits)"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSensitive({ ...showSensitive, accountNumber: !showSensitive.accountNumber })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showSensitive.accountNumber ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
                  </button>
                </div>
                {errors.accountNumber && (
                  <p className="text-red-500 text-xs mt-1">{errors.accountNumber}</p>
                )}
                <p className="text-[10px] text-gray-400 mt-1">{t('aps_account_hint') || 'Digits only, 10–24 characters'}</p>
              </div>

              {/* IBAN */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 sm:mb-2">
                  {t('aps_iban_label')}
                </label>
                <input
                  type="text"
                  value={formData.iban}
                  onChange={e => setFormData({ ...formData, iban: formatIbanInput(e.target.value) })}
                  className={`w-full px-4 py-2.5 sm:py-3 rounded-xl border-2 ${
                    errors.iban ? 'border-red-500' : 'border-gray-200 dark:border-slate-700'
                  } bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none font-mono text-sm`}
                  placeholder="PK36HABB0000000000000000"
                  maxLength="24"
                />
                {errors.iban && (
                  <p className="text-red-500 text-xs mt-1">{errors.iban}</p>
                )}
                <p className="text-[10px] text-gray-400 mt-1">
                  {t('aps_iban_hint') || 'Format: PK + 2 digits + 4-letter bank code + 16 digits (24 characters total)'}
                </p>
              </div>

              {/* Encryption notice */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-3">
                <div className="flex items-start gap-2">
                  <FaLock className="text-blue-600 mt-0.5 flex-shrink-0" size={12} />
                  <p className="text-xs text-blue-700 dark:text-blue-400">{t('aps_enc_notice')}</p>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-3 sm:py-3.5 rounded-xl transition-all text-sm"
              >
                {saving ? (
                  <span className="flex items-center justify-center gap-2">
                    <FaSpinner className="animate-spin" />
                    {t('saving')}
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <FaCheckCircle />
                    {t('aps_update_btn')}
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

export default AdminPaymentSetup;