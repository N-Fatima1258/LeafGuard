import React, { useState, useEffect, useRef, useCallback, useContext } from 'react';
import axios from 'axios';
import { AppContext } from '../../context/AppContext';
import {
  FaTimes, FaPaperPlane, FaSpinner, FaExclamationTriangle,
  FaCreditCard, FaCheckCircle, FaStar,
  FaCalendarAlt, FaInfinity, FaComments
} from 'react-icons/fa';
import LoadingSpinner from '../shared/LoadingSpinner';
import CardBrandRow from '../shared/CardBrandLogos';

// ── Pakistani banks (same list as Admin Payment Setup) ────────────────────────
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

// ── Validation helpers ────────────────────────────────────────────────────────
const luhnValid = (num) => {
  const digits = num.replace(/\D/g, '');
  if (digits.length < 12 || digits.length > 19) return false;
  let sum = 0, alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = parseInt(digits[i], 10);
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
};



const expiryValid = (mmYY) => {
  const m = mmYY.match(/^(\d{2})\/(\d{2})$/);
  if (!m) return false;
  const month = parseInt(m[1], 10);
  const year = 2000 + parseInt(m[2], 10);
  if (month < 1 || month > 12) return false;
  const endOfMonth = new Date(year, month, 0, 23, 59, 59); // last day of that month
  return endOfMonth >= new Date();
};

const cvvValid = (cvv) => /^\d{3,4}$/.test(cvv);

// ── Plan metadata ────────────────────────────────────────────────────────────
const PLAN_META = {
  basic:   { icon: <FaComments />,    color: 'blue',   badge_en: '25 msgs',       badge_ur: '25 پیغامات' },
  weekly:  { icon: <FaCalendarAlt />, color: 'green',  badge_en: '7 days',        badge_ur: '7 دن' },
  monthly: { icon: <FaStar />,        color: 'purple', badge_en: '30 days',       badge_ur: '30 دن' },
  yearly:  { icon: <FaInfinity />,    color: 'yellow', badge_en: '1 year – best', badge_ur: '1 سال – بہترین' },
};

const COLOR_MAP = {
  blue:   { bg: 'bg-blue-50 dark:bg-blue-900/20',   border: 'border-blue-300 dark:border-blue-700',   text: 'text-blue-700 dark:text-blue-300',   badge: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300' },
  green:  { bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-300 dark:border-green-700', text: 'text-green-700 dark:text-green-300', badge: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' },
  purple: { bg: 'bg-purple-50 dark:bg-purple-900/20', border: 'border-purple-300 dark:border-purple-700', text: 'text-purple-700 dark:text-purple-300', badge: 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300' },
  yellow: { bg: 'bg-yellow-50 dark:bg-yellow-900/20', border: 'border-yellow-300 dark:border-yellow-700', text: 'text-yellow-700 dark:text-yellow-300', badge: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300' },
};

// ── Payment Modal ─────────────────────────────────────────────────────────────
const PaymentModal = ({ consultationId, onClose, availablePlans, t, language }) => {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [card, setCard] = useState({ cardHolderName: '', bankName: '', cardNumber: '', expMonth: '', expYear: '', cvv: '' });
  const [errors, setErrors] = useState({});

  const planKeys = Object.keys(availablePlans || {});

  const expiryStr = (m = card.expMonth, y = card.expYear) => (m && y ? `${m}/${y}` : '');

  const handleChange = (field, value) => {
    setCard(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleCardNumber = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 19);
    const grouped = digits.replace(/(.{4})/g, '$1 ').trim();
    handleChange('cardNumber', grouped);
  };

  // ── Per-field validation (used on blur and on submit) ──
  const fieldError = (field, c = card) => {
    switch (field) {
      case 'cardHolderName':
        return !c.cardHolderName.trim() ? (t('pm_err_name') || 'Cardholder name is required') : '';
      case 'bankName':
        return !c.bankName ? (t('pm_err_bank') || 'Please select your bank') : '';
      case 'cardNumber':
        return !luhnValid(c.cardNumber) ? (t('pm_err_card') || 'Invalid card number') : '';
      case 'expiry':
        return !expiryValid(expiryStr(c.expMonth, c.expYear)) ? (t('pm_err_expiry') || 'Invalid or expired date') : '';
      case 'cvv':
        return !cvvValid(c.cvv) ? (t('pm_err_cvv') || 'CVV must be 3–4 digits') : '';
      default:
        return '';
    }
  };

  const handleBlur = (field) => {
    const msg = fieldError(field);
    setErrors(prev => ({ ...prev, [field]: msg }));
  };

  const validate = () => {
    const e = {};
    ['cardHolderName', 'bankName', 'cardNumber', 'expiry', 'cvv'].forEach(f => {
      const msg = fieldError(f);
      if (msg) e[f] = msg;
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePayment = async () => {
    if (!selectedPlan) {
      alert(t('pm_select_plan_first') || 'Please select a plan first');
      return;
    }
    if (!validate()) return;

    setProcessing(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `http://localhost:3000/api/consultations/consultation/${consultationId}/payment`,
        {
          plan: selectedPlan,
          paymentDetails: {
            cardHolderName: card.cardHolderName,
            bankName: card.bankName,
            cardNumber: card.cardNumber
          }
        },
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
      );

      if (res.data.success) {
        alert(t('pm_payment_success') || 'Payment successful! Your plan is now active.');
        onClose();
        window.location.reload();
      } else {
        setProcessing(false);
        alert(res.data.error || 'Unexpected response from server.');
      }
    } catch (err) {
      console.error('Payment Error:', err);
      setProcessing(false);
      const msg = err.response?.data?.error || err.message || (t('pm_payment_failed') || 'Payment failed. Please try again.');
      alert(`${t('pm_payment_error') || 'Payment Error:'} ${msg}`);
    }
  };

  const inputCls = (field) =>
    `w-full px-3 py-2.5 rounded-lg border-2 bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none text-sm ${
      errors[field] ? 'border-red-500 focus:border-red-500' : 'border-gray-200 dark:border-slate-700 focus:border-green-600'
    }`;

  const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
  const years = Array.from({ length: 11 }, (_, i) => String((new Date().getFullYear() + i) % 100).padStart(2, '0'));

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl w-full max-w-sm sm:max-w-lg overflow-hidden shadow-2xl max-h-[95vh] flex flex-col">

        <div className="bg-gradient-to-r from-green-700 to-green-600 p-4 sm:p-6 flex items-center justify-between flex-shrink-0">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg sm:text-xl font-black text-white truncate">
              {t('pm_choose_plan') || 'Choose a Plan'}
            </h2>
            <p className="text-green-100 text-xs sm:text-sm mt-0.5 line-clamp-1">
              {t('pm_select_best_plan') || 'Select the best plan for your consultation'}
            </p>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white transition-colors ml-2 flex-shrink-0">
            <FaTimes size={18} className="sm:w-5 sm:h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-3 sm:space-y-4 overflow-y-auto flex-1">

          <div className="bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-200 dark:border-yellow-800 rounded-lg sm:rounded-xl p-3 sm:p-4">
            <div className="flex items-start gap-2 sm:gap-3">
              <FaExclamationTriangle className="text-yellow-600 mt-0.5 flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5" />
              <div className="min-w-0">
                <p className="font-bold text-yellow-800 dark:text-yellow-300 text-xs sm:text-sm">
                  {t('pm_free_limit_reached') || 'Free limit reached'}
                </p>
                <p className="text-[10px] sm:text-xs text-yellow-700 dark:text-yellow-400 mt-0.5">
                  {t('pm_free_limit_desc') || "You've used your 5 free messages. Choose a plan to continue chatting."}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 sm:space-y-3">
            {planKeys.map(key => {
              const plan = availablePlans[key];
              const meta = PLAN_META[key] || {};
              const c = COLOR_MAP[meta.color || 'green'];
              const isSelected = selectedPlan === key;
              const badge = language === 'ur' ? meta.badge_ur : meta.badge_en;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedPlan(key)}
                  className={`w-full text-left p-3 sm:p-4 rounded-lg sm:rounded-2xl border-2 transition-all flex items-center gap-3 sm:gap-4
                    ${isSelected ? `${c.bg} ${c.border} shadow-md` : 'border-gray-100 dark:border-slate-800 hover:border-gray-200 dark:hover:border-slate-700'}`}
                >
                  <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0 text-sm sm:text-base ${isSelected ? c.bg : 'bg-gray-100 dark:bg-slate-800'}`}>
                    <span className={isSelected ? c.text : 'text-gray-400'}>{meta.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={`font-bold text-xs sm:text-sm ${isSelected ? c.text : 'text-slate-800 dark:text-white'}`}>{plan.label}</p>
                      {badge && (
                        <span className={`text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full whitespace-nowrap ${isSelected ? c.badge : 'bg-gray-100 dark:bg-slate-700 text-gray-500'}`}>
                          {badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5">
                      {plan.messageLimit > 0
                        ? `${plan.messageLimit} ${t('pm_messages') || 'messages'}`
                        : (t('pm_unlimited_messages') || 'Unlimited messages')}
                      {plan.durationDays ? ` · ${plan.durationDays} ${t('pm_days') || 'days'}` : ''}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-base sm:text-lg font-black ${isSelected ? c.text : 'text-slate-800 dark:text-white'}`}>
                      {language === 'ur' ? 'روپے' : 'PKR'} {plan.price.toLocaleString()}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Card + bank details */}
          {selectedPlan && (
            <div className="space-y-2.5 pt-1">
              <div>
                <input
                  className={inputCls('cardHolderName')}
                  placeholder={t('pm_card_name') || 'Cardholder name'}
                  value={card.cardHolderName}
                  onChange={e => handleChange('cardHolderName', e.target.value)}
                  onBlur={() => handleBlur('cardHolderName')}
                />
                {errors.cardHolderName && <p className="text-red-500 text-[11px] mt-1">{errors.cardHolderName}</p>}
              </div>

              <div>
                <select
                  className={`${inputCls('bankName')} appearance-none cursor-pointer`}
                  value={card.bankName}
                  onChange={e => handleChange('bankName', e.target.value)}
                  onBlur={() => handleBlur('bankName')}
                >
                  <option value="" disabled>{t('pm_select_bank') || 'Select your bank'}</option>
                  {PAKISTANI_BANKS.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
                {errors.bankName && <p className="text-red-500 text-[11px] mt-1">{errors.bankName}</p>}
              </div>

              <div>
                <input
                  className={inputCls('cardNumber')}
                  placeholder={t('pm_card_number') || 'Card number'}
                  inputMode="numeric"
                  value={card.cardNumber}
                  onChange={e => handleCardNumber(e.target.value)}
                  onBlur={() => handleBlur('cardNumber')}
                />
                {errors.cardNumber && <p className="text-red-500 text-[11px] mt-1">{errors.cardNumber}</p>}
              </div>

              <div className="flex gap-2">
                {/* Expiry — Month + Year dropdowns */}
                <div className="flex-1">
                  <div className="flex gap-2">
                    <select
                      className={`${inputCls('expiry')} appearance-none cursor-pointer`}
                      value={card.expMonth}
                      onChange={e => handleChange('expMonth', e.target.value)}
                      onBlur={() => handleBlur('expiry')}
                    >
                      <option value="">{t('pm_month') || 'MM'}</option>
                      {months.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <select
                      className={`${inputCls('expiry')} appearance-none cursor-pointer`}
                      value={card.expYear}
                      onChange={e => handleChange('expYear', e.target.value)}
                      onBlur={() => handleBlur('expiry')}
                    >
                      <option value="">{t('pm_year') || 'YY'}</option>
                      {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  {errors.expiry && <p className="text-red-500 text-[11px] mt-1">{errors.expiry}</p>}
                </div>

                {/* CVV */}
                <div className="flex-1">
                  <input
                    className={inputCls('cvv')}
                    placeholder="CVV"
                    inputMode="numeric"
                    maxLength={4}
                    value={card.cvv}
                    onChange={e => handleChange('cvv', e.target.value.replace(/\D/g, ''))}
                    onBlur={() => handleBlur('cvv')}
                  />
                  {errors.cvv && <p className="text-red-500 text-[11px] mt-1">{errors.cvv}</p>}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between px-1">
            <p className="text-[10px] sm:text-xs text-gray-400">
              {t('pm_secure_checkout') || 'Secure checkout'}
            </p>
            <CardBrandRow size="small" />
          </div>

          <button
            onClick={handlePayment}
            disabled={!selectedPlan || processing}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 dark:disabled:bg-slate-700 text-white font-bold py-3 sm:py-3.5 rounded-lg sm:rounded-xl transition-all text-sm sm:text-base flex items-center justify-center gap-2"
          >
            {processing ? <FaSpinner className="animate-spin w-4 h-4" /> : <FaCreditCard className="w-4 h-4" />}
            <span>
              {processing
                ? (t('pm_processing') || 'Processing…')
                : selectedPlan
                  ? `${t('pm_pay') || 'Pay'} ${language === 'ur' ? 'روپے' : 'PKR'} ${availablePlans[selectedPlan]?.price?.toLocaleString()}`
                  : (t('pm_continue') || 'Continue')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Chat Interface ─────────────────────────────────────────────────────────────
const ChatInterface = ({ expert, onClose }) => {
  const { darkMode, t, language } = useContext(AppContext);
  const [consultation, setConsultation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [freeRemaining, setFreeRemaining] = useState(5);
  const [activePlan, setActivePlan] = useState('none');
  const [planExpiresAt, setPlanExpiresAt] = useState(null);
  const [availablePlans, setAvailablePlans] = useState({});
  const messagesEndRef = useRef(null);

  const defaultPlans = useCallback(() => ({
    basic:   { label: language === 'ur' ? 'بنیادی (25 پیغامات)' : 'Basic (25 messages)',   price: 1000, messageLimit: 25, durationDays: null },
    weekly:  { label: language === 'ur' ? 'ہفتہ وار (لامحدود)' : 'Weekly (unlimited)',    price: 1500, messageLimit: 0,  durationDays: 7   },
    monthly: { label: language === 'ur' ? 'ماہانہ (لامحدود)' : 'Monthly (unlimited)',   price: 4000, messageLimit: 0,  durationDays: 30  },
    yearly:  { label: language === 'ur' ? 'سالانہ (لامحدود)' : 'Yearly (unlimited)',    price: 30000,messageLimit: 0,  durationDays: 365 },
  }), [language]);

  const fetchConsultationData = useCallback(async () => {
    if (!expert?._id) return null;
    const token = localStorage.getItem('token');
    const res = await axios.get(
      `http://localhost:3000/api/consultations/consultation/${expert._id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
  }, [expert]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const data = await fetchConsultationData();
        if (!isMounted || !data) return;
        if (data.success) {
          setConsultation(data.consultation);
          setMessages(data.consultation.messages || []);
          setFreeRemaining(data.freeRemaining ?? 5);
          setActivePlan(data.activePlan || 'none');
          setPlanExpiresAt(data.planExpiresAt);
          setAvailablePlans(data.availablePlans || defaultPlans());
          // Mark the expert's messages as read so the unread dot clears
          try {
            const token = localStorage.getItem('token');
            await axios.put(
              `http://localhost:3000/api/consultations/consultation/${data.consultation._id}/read`,
              {},
              { headers: { Authorization: `Bearer ${token}` } }
            );
          } catch (e) { 
            console.error('Error marking messages as read:', e);
          }
          
        }
      } catch (err) {
        if (isMounted) console.error('Error fetching consultation:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, [fetchConsultationData, defaultPlans]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    if (!consultation) return;
    let isMounted = true;
    const interval = setInterval(async () => {
      try {
        const data = await fetchConsultationData();
        if (!isMounted || !data) return;
        if (data.success) {
          setMessages(data.consultation.messages || []);
          setActivePlan(data.activePlan || 'none');
          setPlanExpiresAt(data.planExpiresAt);
          setFreeRemaining(data.freeRemaining ?? freeRemaining);
          // Keep clearing unread while the chat stays open
          try {
            const token = localStorage.getItem('token');
            await axios.put(
              `http://localhost:3000/api/consultations/consultation/${data.consultation._id}/read`,
              {},
              { headers: { Authorization: `Bearer ${token}` } }
            );
          } catch (e) { 
            console.error('Error marking messages as read:', e);
          }
        }
      } catch (err) {
        console.log(err);
      }
    }, 3000);
    return () => { isMounted = false; clearInterval(interval); };
  }, [consultation, fetchConsultationData, freeRemaining]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending || !consultation) return;
    setSending(true);
    const optimistic = {
      senderId: 'me', senderType: 'user',
      content: newMessage.trim(), timestamp: new Date(), isRead: false
    };
    setMessages(prev => [...prev, optimistic]);
    const msgToSend = newMessage.trim();
    setNewMessage('');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `http://localhost:3000/api/consultations/consultation/${consultation._id}/message`,
        { content: msgToSend },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setMessages(res.data.consultation.messages || []);
        setFreeRemaining(res.data.freeRemaining ?? freeRemaining);
        setActivePlan(res.data.activePlan || 'none');
      }
    } catch (err) {
      setMessages(prev => prev.filter(m => m !== optimistic));
      if (err.response?.data?.requiresPayment) {
        setShowPayment(true);
        if (err.response?.data?.availablePlans) setAvailablePlans(err.response.data.availablePlans);
      } else {
        alert(err.response?.data?.error || (t('chat_send_failed') || 'Failed to send message'));
      }
    } finally {
      setSending(false);
    }
  };

  const renderStatusPill = () => {
    if (activePlan && activePlan !== 'none') {
      const planLabel = availablePlans[activePlan]?.label || activePlan;
      const expires = planExpiresAt ? new Date(planExpiresAt).toLocaleDateString() : null;
      return (
        <div className="bg-white/20 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <FaCheckCircle className="text-green-200 flex-shrink-0 w-3 h-3" />
          <p className="text-white text-[10px] sm:text-xs font-bold line-clamp-1">
            {planLabel}{expires ? ` · ${t('chat_expires') || 'expires'} ${expires}` : ''}
          </p>
        </div>
      );
    }
    if (freeRemaining !== null && freeRemaining >= 0) {
      return (
        <div className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-full flex-shrink-0 ${freeRemaining <= 1 ? 'bg-red-500/30' : 'bg-white/20'}`}>
          <p className="text-white text-[10px] sm:text-xs font-bold whitespace-nowrap">
            {language === 'ur'
              ? `${freeRemaining} ${t('chat_free_left') || 'مفت پیغامات باقی'}`
              : `${freeRemaining} ${t('chat_free_left') || 'free messages left'}`
            }
          </p>
        </div>
      );
    }
    return null;
  };

  if (!expert || !expert._id) return null;

  if (loading) {
    return (
      <div className={`fixed inset-0 z-[400] flex items-center justify-center backdrop-blur-sm ${darkMode ? 'bg-black/70' : 'bg-black/50'}`}>
        <LoadingSpinner inline message={t('chat_loading') || 'Loading chat…'} />
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4 h-[100dvh]">
        <div
          dir={language === 'ur' ? 'rtl' : 'ltr'}
          className="bg-white dark:bg-slate-900 w-full h-[100dvh] sm:h-[85vh] sm:max-w-3xl sm:rounded-3xl flex flex-col shadow-2xl rounded-lg"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-green-700 to-green-600 p-3 sm:p-5 flex items-center justify-between flex-shrink-0 gap-2 sm:gap-4 rounded-t-lg sm:rounded-t-3xl">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-white/30 flex-shrink-0">
                {expert.profilePic ? (
                  <img src={expert.profilePic} alt={expert.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-white/20 flex items-center justify-center text-white font-black text-base sm:text-lg">
                    {expert.name?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-black text-white truncate">{expert.name}</h3>
                <p className="text-green-100 text-[10px] sm:text-xs truncate">{expert.specialization || expert.expertise}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
              {renderStatusPill()}
              <button onClick={onClose} className="text-white/80 hover:text-white transition-colors flex-shrink-0">
                <FaTimes size={18} className="sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-2 sm:space-y-3 bg-gray-50 dark:bg-slate-950">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center px-4">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <FaComments className="text-green-600 w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                  <p className="text-gray-400 font-medium text-sm sm:text-base">
                    {t('chat_start_conversation') || 'Start a conversation with'} {expert.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {language === 'ur'
                      ? `آپ کے پاس ${freeRemaining} مفت پیغامات ہیں`
                      : `You have ${freeRemaining} free messages`
                    }
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isUser = msg.senderType === 'user';
                const showTime = index === 0 || new Date(msg.timestamp).getTime() - new Date(messages[index - 1]?.timestamp).getTime() > 5 * 60 * 1000;
                return (
                  <div key={index}>
                    {showTime && (
                      <p className="text-center text-[9px] sm:text-[10px] text-gray-400 my-1 sm:my-2">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} gap-1 sm:gap-2`}>
                      {!isUser && (
                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full overflow-hidden border border-gray-200 dark:border-slate-700 flex-shrink-0">
                          {expert.profilePic
                            ? <img src={expert.profilePic} alt="" className="w-full h-full object-cover" />
                            : <div className="w-full h-full bg-green-600 flex items-center justify-center text-white text-[10px] sm:text-xs font-bold">{expert.name?.charAt(0)}</div>
                          }
                        </div>
                      )}
                      <div className={`max-w-[75%] sm:max-w-[70%] rounded-lg sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 text-sm ${
                        isUser
                          ? 'bg-green-600 text-white rounded-br-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white border border-gray-200 dark:border-slate-700 rounded-bl-sm'
                      }`}>
                        <p className="text-xs sm:text-sm leading-relaxed break-words">{msg.content}</p>
                        <div className={`flex items-center justify-end gap-1 mt-1 ${isUser ? 'text-green-100' : 'text-gray-400'}`}>
                          <span className="text-[9px] sm:text-[10px]">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isUser && msg.isRead && <FaCheckCircle size={7} className="sm:w-2.5 sm:h-2.5" />}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 sm:p-4 border-t dark:border-slate-800 bg-white dark:bg-slate-900 rounded-b-lg sm:rounded-b-3xl flex-shrink-0">
            {freeRemaining !== null && freeRemaining <= 2 && activePlan === 'none' && (
              <div className="flex items-center justify-between mb-2 sm:mb-3 px-1 gap-2">
                <p className="text-[10px] sm:text-xs text-orange-600 dark:text-orange-400 font-semibold truncate">
                  {language === 'ur'
                    ? `صرف ${freeRemaining} مفت پیغام باقی ${freeRemaining !== 1 ? 'ہیں' : 'ہے'}`
                    : `Only ${freeRemaining} free message${freeRemaining !== 1 ? 's' : ''} remaining`
                  }
                </p>
                <button onClick={() => setShowPayment(true)} className="text-[10px] sm:text-xs text-green-600 font-bold hover:underline whitespace-nowrap flex-shrink-0">
                  {t('chat_upgrade_plan') || 'Upgrade'} →
                </button>
              </div>
            )}
            <div className="flex gap-2 sm:gap-3 items-end">
              <textarea
                rows={1}
                value={newMessage}
                onChange={e => {
                  setNewMessage(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                }}
                onFocus={e => setTimeout(() => e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={t('chat_input_placeholder') || 'Type a message…'}
                className="flex-1 px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-2xl border-2 border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none resize-none overflow-hidden leading-relaxed text-sm"
                style={{ minHeight: '40px', maxHeight: '120px' }}
              />
              <button
                onClick={handleSendMessage}
                disabled={sending || !newMessage.trim()}
                className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 dark:disabled:bg-slate-700 text-white w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-2xl flex items-center justify-center transition-all flex-shrink-0"
              >
                {sending ? <FaSpinner className="animate-spin w-4 h-4" /> : <FaPaperPlane size={14} className="sm:w-4 sm:h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showPayment && consultation && (
        <PaymentModal
          consultationId={consultation._id}
          onClose={() => setShowPayment(false)}
          availablePlans={availablePlans}
          t={t}
          language={language}
        />
      )}
    </>
  );
};

export default ChatInterface;