import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/authContext';
import { AppContext } from './AppContext';
import login_image from '../assets/login image.avif';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const AuthModal = ({ isOpen, onClose, openRegister }) => {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [view, setView] = useState('login');
  const { login: setAuthUser } = useAuth();
  const { t, language } = useContext(AppContext);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [fieldId] = useState(() => Math.random().toString(36).slice(2));

  const [formData, setFormData] = useState({
    emailOrExpertId: '',
    password: '',
    confirmPassword: ''
  });

  const isRtl = language === 'ur';

  // Clear form every time modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({ emailOrExpertId: '', password: '', confirmPassword: '' });
      setErrors({});
      setView('login');
      setShowPassword(false);
      setShowNewPw(false);
      setShowConfirmPw(false);
    }
  }, [isOpen]);

  // Prevent body scroll when modal open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    let tempErrors = {};
    if (!formData.emailOrExpertId) {
      tempErrors.emailOrExpertId = t('auth_email_id_required');
    }
    if (view === 'login') {
      if (!formData.password) tempErrors.password = t('passwordRequired');
    }
    if (view === 'reset') {
      if (!formData.password) tempErrors.password = t('passwordRequired');
      else if (formData.password.length < 6) tempErrors.password = t('minPassword');
      if (formData.password !== formData.confirmPassword) tempErrors.confirm = t('passwordMismatch');
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:3000/api/auth/login', {
        emailOrExpertId: formData.emailOrExpertId,
        password: formData.password
      });
      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        setAuthUser(response.data.user, response.data.token);
        onClose();
        const role = response.data.user.role;
        let dashPath = '/user-dashboard';
        if (role === 'admin') dashPath = '/admin-dashboard';
        else if (role === 'expert') dashPath = '/expert-dashboard';
        window.open(dashPath, '_blank');
      }
    } catch (err) {
      setErrors({ form: err.response?.data?.message || t('authFailed') });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!formData.emailOrExpertId) return setErrors({ emailOrExpertId: t('emailRequired') });
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:3000/api/auth/verify-email', { email: formData.emailOrExpertId });
      if (res.data.success) {
        setErrors({});
        setView('reset');
      }
    } catch (err) {
      setErrors({ emailOrExpertId: err.response?.data?.message || t('auth_email_not_found') });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:3000/api/auth/reset-password', {
        email: formData.emailOrExpertId,
        newPassword: formData.password
      });
      if (res.data.success) {
        alert(t('auth_password_updated'));
        setView('login');
        setErrors({});
      }
    } catch (err) {
      setErrors({ form: t('auth_update_failed') });
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-3 sm:p-4"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Modal container:
          - Mobile  : full-width card, scrollable, no image panel
          - Desktop : two-column with image on the right
      */}
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative border border-white/10 max-h-[95vh] md:max-h-[90vh]">

        {/* Close button */}
        <button
          onClick={onClose}
          className={`absolute top-3 ${isRtl ? 'left-3' : 'right-3'} z-10 text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors bg-white/80 dark:bg-slate-800/80 rounded-full w-8 h-8 flex items-center justify-center shadow-sm`}
        >
          <span className="text-lg font-bold leading-none">✕</span>
        </button>

        {/* ── LEFT / FORM PANEL ── */}
        {/* On mobile: full width, scrollable. On desktop: fixed half. */}
        <div className="w-full md:w-1/2 p-6 sm:p-8 lg:p-12 overflow-y-auto">

          {/* ── LOGIN VIEW ── */}
          {view === 'login' && (
            <>
              <div className="mb-5 sm:mb-6">
                <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">
                  {t('signInTitle')}
                </h2>
                <p className="text-gray-500 text-sm mt-1">{t('heroSub')}</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4 sm:space-y-5" autoComplete="off">
                {errors.form && (
                  <p className="text-red-500 text-xs font-bold bg-red-50 dark:bg-red-900/20 p-2 rounded">
                    {errors.form}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">
                    {t('auth_email_or_id')}
                  </label>
                  <input
                    id={`email-${fieldId}`}
                    name={`email-${fieldId}`}
                    type="text"
                    autoComplete="off"
                    readOnly
                    onFocus={(e) => e.target.removeAttribute('readonly')}
                    className={`w-full px-4 py-3 rounded-lg border text-sm ${errors.emailOrExpertId ? 'border-red-500' : 'border-gray-200 dark:border-slate-700'} dark:bg-slate-800 dark:text-white outline-none focus:border-green-600 transition-colors`}
                    placeholder={t('auth_email_id_placeholder')}
                    value={formData.emailOrExpertId}
                    onChange={(e) => setFormData({ ...formData, emailOrExpertId: e.target.value })}
                  />
                  {errors.emailOrExpertId && (
                    <span className="text-red-500 text-[10px] font-bold">{errors.emailOrExpertId}</span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">
                    {t('password')}
                  </label>
                  <div className="relative">
                    <input
                      id={`password-${fieldId}`}
                      name={`password-${fieldId}`}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      readOnly
                      onFocus={(e) => e.target.removeAttribute('readonly')}
                      className={`w-full px-4 py-3 ${isRtl ? 'pl-10' : 'pr-10'} rounded-lg border text-sm ${errors.password ? 'border-red-500' : 'border-gray-200 dark:border-slate-700'} dark:bg-slate-800 dark:text-white outline-none focus:border-green-600 transition-colors`}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={`absolute ${isRtl ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600`}
                    >
                      {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                    </button>
                  </div>
                  {errors.password && (
                    <span className="text-red-500 text-[10px] font-bold">{errors.password}</span>
                  )}
                </div>

                <div className={`flex ${isRtl ? 'justify-start' : 'justify-end'}`}>
                  <button
                    type="button"
                    onClick={() => setView('forgot')}
                    className="text-sm font-semibold text-green-700 hover:underline"
                  >
                    {t('forgotPassword')}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-800 hover:bg-green-700 text-white font-bold py-3 sm:py-3.5 rounded-lg shadow-lg transition-all active:scale-95 text-sm sm:text-base"
                >
                  {loading ? t('authProgress') : t('signIn')}
                </button>
              </form>
            </>
          )}

          {/* ── FORGOT PASSWORD VIEW ── */}
          {view === 'forgot' && (
            <>
              <div className="mb-6 sm:mb-8">
                <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">
                  {t('auth_verify_email')}
                </h2>
                <p className="text-gray-500 text-sm mt-1">{t('auth_verify_email_desc')}</p>
              </div>

              <form onSubmit={handleForgotPassword} className="space-y-4 sm:space-y-5" autoComplete="off">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">
                    {t('emailAddress')}
                  </label>
                  <input
                    id={`forgot-email-${fieldId}`}
                    name={`forgot-email-${fieldId}`}
                    type="email"
                    autoComplete="off"
                    readOnly
                    onFocus={(e) => e.target.removeAttribute('readonly')}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white outline-none focus:border-green-600 text-sm transition-colors"
                    placeholder={t('reg_email_placeholder')}
                    value={formData.emailOrExpertId}
                    onChange={(e) => setFormData({ ...formData, emailOrExpertId: e.target.value })}
                  />
                  {errors.emailOrExpertId && (
                    <span className="text-red-500 text-[10px] font-bold">{errors.emailOrExpertId}</span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-800 text-white font-bold py-3 sm:py-3.5 rounded-lg shadow-lg text-sm sm:text-base active:scale-95 transition-all"
                >
                  {loading ? t('auth_verifying') : t('auth_continue')}
                </button>

                <button
                  type="button"
                  onClick={() => setView('login')}
                  className="w-full text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors py-1"
                >
                  {t('auth_back_to_login')}
                </button>
              </form>
            </>
          )}

          {/* ── RESET PASSWORD VIEW ── */}
          {view === 'reset' && (
            <>
              <div className="mb-6 sm:mb-8">
                <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">
                  {t('auth_new_password')}
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  {t('auth_resetting_for')}: <span className="font-bold break-all">{formData.emailOrExpertId}</span>
                </p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4 sm:space-y-5" autoComplete="off">
                {/* New password */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">
                    {t('auth_new_password')}
                  </label>
                  <div className="relative">
                    <input
                      id={`new-password-${fieldId}`}
                      name={`new-password-${fieldId}`}
                      type={showNewPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      readOnly
                      onFocus={(e) => e.target.removeAttribute('readonly')}
                      className={`w-full px-4 py-3 ${isRtl ? 'pl-10' : 'pr-10'} rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white outline-none focus:border-green-600 text-sm transition-colors`}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPw(!showNewPw)}
                      className={`absolute ${isRtl ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600`}
                    >
                      {showNewPw ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                    </button>
                  </div>
                  {errors.password && (
                    <span className="text-red-500 text-[10px] font-bold">{errors.password}</span>
                  )}
                </div>

                {/* Confirm password */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">
                    {t('confirmPassword')}
                  </label>
                  <div className="relative">
                    <input
                      id={`confirm-password-${fieldId}`}
                      name={`confirm-password-${fieldId}`}
                      type={showConfirmPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      readOnly
                      onFocus={(e) => e.target.removeAttribute('readonly')}
                      className={`w-full px-4 py-3 ${isRtl ? 'pl-10' : 'pr-10'} rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white outline-none focus:border-green-600 text-sm transition-colors`}
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPw(!showConfirmPw)}
                      className={`absolute ${isRtl ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600`}
                    >
                      {showConfirmPw ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                    </button>
                  </div>
                  {errors.confirm && (
                    <span className="text-red-500 text-[10px] font-bold">{errors.confirm}</span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-800 text-white font-bold py-3 sm:py-3.5 rounded-lg shadow-lg text-sm sm:text-base active:scale-95 transition-all"
                >
                  {loading ? t('auth_updating') : t('auth_update_password')}
                </button>
              </form>
            </>
          )}

          {/* Register link */}
          <div className="text-center pt-5 pb-1">
            <button
              type="button"
              onClick={openRegister}
              className="text-sm text-gray-600 dark:text-gray-400"
            >
              {t('auth_no_account')}{' '}
              <span className="text-green-700 font-bold hover:underline">{t('createAccount')}</span>
            </button>
          </div>
        </div>

        {/* ── RIGHT IMAGE PANEL (desktop only) ── */}
        <div className="hidden md:flex md:w-1/2 bg-slate-900 relative p-12 flex-col justify-center overflow-hidden">
          <div className="absolute inset-0">
            <img src={login_image} alt="Farming Tech" className="w-full h-full object-cover opacity-50" />
            <div className="absolute inset-0 bg-gradient-to-br from-green-950/90 via-slate-900/90 to-slate-900" />
          </div>
          <div className="relative z-10">
            <h3 className="text-4xl font-black text-white leading-tight">
              LeafGuard <br />
              <span className="text-green-400">{t('heroSub')}</span>
            </h3>
            <div className={`h-1 w-20 bg-green-500 my-6 rounded-full ${isRtl ? 'mr-0 ml-auto' : ''}`} />
            <div className="bg-white/10 rounded-2xl p-4 text-sm text-gray-300 space-y-2">
              <p className="text-green-400 font-bold">{t('auth_two_ways')}</p>
              <p><strong>{t('auth_user_dashboard')}</strong></p>
              <p><strong>{t('auth_expert_dashboard')}</strong></p>
            </div>
          </div>
        </div>

        {/* ── MOBILE-ONLY: mini brand strip at the bottom ── */}
        <div className="md:hidden flex items-center justify-center gap-2 py-3 bg-green-950 flex-shrink-0">
          <span className="text-green-400 font-black text-sm tracking-wide">LeafGuard</span>
          <span className="text-white/40 text-xs">·</span>
          <span className="text-white/50 text-xs">{t('heroSub')}</span>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;