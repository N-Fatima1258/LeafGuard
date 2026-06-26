import React, { useState, useContext, useEffect } from 'react';
import { useAuth } from '../../context/authContext';
import { AppContext } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  FaUser, FaEnvelope, FaLock, FaSave, 
  FaArrowLeft, FaSpinner, FaCheckCircle, FaExclamationCircle,
  FaTachometerAlt, FaBars, FaTimes
} from 'react-icons/fa';

const ProfileSettings = () => {
  const { user, login: setAuthUser } = useAuth();
  const { t, language, darkMode } = useContext(AppContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!user) navigate('/');
  }, [user, navigate]);

  // Close sidebar on tab change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [activeTab]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (activeTab === 'profile') {
      if (!formData.name.trim()) newErrors.name = t('nameRequired') || 'Name is required';
    }
    if (activeTab === 'password') {
      if (!formData.currentPassword) newErrors.currentPassword = 'Current password is required';
      if (!formData.newPassword) newErrors.newPassword = t('passwordRequired') || 'New password is required';
      else if (formData.newPassword.length < 6) newErrors.newPassword = t('minPassword') || 'Minimum 6 characters';
      if (formData.newPassword !== formData.confirmPassword) newErrors.confirmPassword = t('passwordMismatch') || 'Passwords do not match';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const token = localStorage.getItem('token');
      const payload = {
        name: formData.name,
        email: formData.email,
        ...(activeTab === 'password' && formData.newPassword && {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword
        })
      };
      const res = await axios.put(
        'http://localhost:3000/api/auth/update-profile',
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setAuthUser(res.data.user);
        setMessage({ type: 'success', text: t('profileUpdated') || 'Updated successfully!' });
        setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleGoToDashboard = () => {
    const role = user?.role?.toLowerCase();
    if (role === 'admin') navigate('/admin-dashboard');
    else if (role === 'expert') navigate('/expert-dashboard');
    else navigate('/user-dashboard');
  };

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    setErrors({});
    setMessage({ type: '', text: '' });
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div
      dir={language === 'ur' ? 'rtl' : 'ltr'}
      className={`min-h-screen ${darkMode ? 'dark bg-slate-950' : 'bg-gray-50'} py-6 sm:py-8 md:py-12 px-3 sm:px-4 md:px-6 lg:px-8 transition-colors duration-300`}
    >
      <div className="max-w-2xl lg:max-w-4xl mx-auto">

        {/* Main Card with Tabs */}
        <div className="bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl border border-gray-100 dark:border-slate-800 overflow-hidden flex flex-col lg:flex-row min-h-[600px] lg:min-h-[550px]">

          {/* Left Tab Panel - Sidebar */}
          <div className={`${
            sidebarOpen ? 'flex' : 'hidden'
          } lg:flex lg:w-52 w-full flex-shrink-0 border-b lg:border-b-0 lg:border-r border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 flex-col absolute lg:relative top-0 left-0 right-0 lg:top-auto lg:left-auto lg:right-auto z-40 lg:z-auto`}>

            {/* Close button - Mobile only */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 z-50"
            >
              <FaTimes size={20} />
            </button>

            {/* Avatar + Name Section */}
            <div className="flex flex-col items-center pt-8 sm:pt-10 pb-4 sm:pb-6 px-4 border-b border-gray-100 dark:border-slate-800">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-green-700 flex items-center justify-center text-white text-lg sm:text-xl font-black shadow-lg mb-2 sm:mb-3">
                {getInitials(user?.name)}
              </div>
              <p className="text-xs sm:text-sm font-black text-slate-800 dark:text-white text-center leading-tight line-clamp-2">{user?.name}</p>
              <p className="text-[10px] sm:text-[11px] text-gray-400 dark:text-gray-500 mt-1 text-center truncate w-full px-2">{user?.email}</p>
              <span className="mt-2 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                {user?.role || 'user'}
              </span>
            </div>

            {/* Tab Buttons */}
            <div className="flex flex-col pt-3 sm:pt-4">
              <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-600 px-4 sm:px-6 mb-2">
                Settings
              </p>
              <button
                onClick={() => handleTabChange('profile')}
                className={`flex items-center gap-3 px-4 sm:px-6 py-2.5 sm:py-3.5 text-xs sm:text-sm font-bold transition-all border-r-4 ${
                  activeTab === 'profile'
                    ? 'border-green-600 text-green-700 dark:text-green-400 bg-white dark:bg-slate-900'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                <FaUser size={12} className="flex-shrink-0" />
                <span className="hidden sm:inline">{t('changeProfile') || 'Change Profile'}</span>
                <span className="sm:hidden">{t('profile') || 'Profile'}</span>
              </button>
              <button
                onClick={() => handleTabChange('password')}
                className={`flex items-center gap-3 px-4 sm:px-6 py-2.5 sm:py-3.5 text-xs sm:text-sm font-bold transition-all border-r-4 ${
                  activeTab === 'password'
                    ? 'border-green-600 text-green-700 dark:text-green-400 bg-white dark:bg-slate-900'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                <FaLock size={12} className="flex-shrink-0" />
                <span className="hidden sm:inline">{t('changePassword') || 'Change Password'}</span>
                <span className="sm:hidden">{t('password') || 'Password'}</span>
              </button>
            </div>

            {/* Dashboard Button at bottom */}
            <div className="mt-auto p-3 sm:p-4">
              <button
                onClick={handleGoToDashboard}
                className="w-full bg-green-700 hover:bg-green-600 active:bg-green-800 text-white text-xs sm:text-sm font-bold py-2 sm:py-2.5 rounded-lg sm:rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <FaTachometerAlt size={11} className="flex-shrink-0" />
                <span className="hidden sm:inline">{t('dashboard') || 'Dashboard'}</span>
                <span className="sm:hidden">{t('home') || 'Home'}</span>
              </button>
            </div>
          </div>

          {/* Right Content Panel */}
          <div className="flex-1 flex flex-col">

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950"
            >
              <FaBars size={18} className="text-gray-700 dark:text-gray-300" />
              <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Settings</span>
            </button>

            {/* Right Header */}
            <div className="px-4 sm:px-6 md:px-8 pt-6 sm:pt-8 pb-4 sm:pb-6 border-b border-gray-100 dark:border-slate-800">
              <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">
                {activeTab === 'profile' ? (t('changeProfile') || 'Change Profile') : (t('changePassword') || 'Change Password')}
              </h1>
              <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-500 mt-1 sm:mt-2">
                {activeTab === 'profile'
                  ? (t('manageYourAccount') || 'Update your name and email address')
                  : (t('updatePassword') || 'Keep your account secure with a strong password')}
              </p>
            </div>

            <div className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">

              {/* Alert */}
              {message.text && (
                <div className={`mb-4 sm:mb-6 p-3 sm:p-4 rounded-lg sm:rounded-xl flex items-start sm:items-center gap-3 ${
                  message.type === 'success'
                    ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
                    : 'bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
                }`}>
                  <span className="flex-shrink-0 mt-0.5">
                    {message.type === 'success' ? <FaCheckCircle size={18} /> : <FaExclamationCircle size={18} />}
                  </span>
                  <p className="font-semibold text-xs sm:text-sm">{message.text}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                  <>
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                        <FaUser className="inline mr-2" size={11} />
                        {t('fullName') || 'Full Name'}
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl border-2 text-sm ${
                          errors.name ? 'border-red-500' : 'border-gray-200 dark:border-slate-700'
                        } dark:bg-slate-800 dark:text-white focus:border-green-600 focus:outline-none transition-all`}
                        placeholder={t('enterName') || 'Enter your name'}
                      />
                      {errors.name && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.name}</p>}
                    </div>

                    {/* Email — read only, cannot be changed */}
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                        <FaEnvelope className="inline mr-2" size={11} />
                        {t('emailAddress') || 'Email Address'}
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        readOnly
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl border-2 border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-gray-500 cursor-not-allowed focus:outline-none text-sm"
                      />
                      <p className="text-[10px] sm:text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                        Email address cannot be changed.
                      </p>
                    </div>
                  </>
                )}

                {/* Password Tab */}
                {activeTab === 'password' && (
                  <>
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                        {t('currentPassword') || 'Current Password'}
                      </label>
                      <input
                        type="password"
                        name="currentPassword"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl border-2 text-sm ${
                          errors.currentPassword ? 'border-red-500' : 'border-gray-200 dark:border-slate-700'
                        } dark:bg-slate-800 dark:text-white focus:border-green-600 focus:outline-none transition-all`}
                        placeholder="••••••••"
                      />
                      {errors.currentPassword && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.currentPassword}</p>}
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                        {t('newPassword') || 'New Password'}
                      </label>
                      <input
                        type="password"
                        name="newPassword"
                        value={formData.newPassword}
                        onChange={handleChange}
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl border-2 text-sm ${
                          errors.newPassword ? 'border-red-500' : 'border-gray-200 dark:border-slate-700'
                        } dark:bg-slate-800 dark:text-white focus:border-green-600 focus:outline-none transition-all`}
                        placeholder="••••••••"
                      />
                      {errors.newPassword && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.newPassword}</p>}
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2">
                        {t('confirmPassword') || 'Confirm New Password'}
                      </label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className={`w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl border-2 text-sm ${
                          errors.confirmPassword ? 'border-red-500' : 'border-gray-200 dark:border-slate-700'
                        } dark:bg-slate-800 dark:text-white focus:border-green-600 focus:outline-none transition-all`}
                        placeholder="••••••••"
                      />
                      {errors.confirmPassword && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.confirmPassword}</p>}
                    </div>
                  </>
                )}

                {/* Buttons */}
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 pt-2 sm:pt-4">
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="flex-1 bg-gray-200 dark:bg-slate-800 text-gray-700 dark:text-gray-300 font-bold py-2 sm:py-3 rounded-lg sm:rounded-xl hover:bg-gray-300 dark:hover:bg-slate-700 active:bg-gray-400 dark:active:bg-slate-600 transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <FaArrowLeft size={12} />
                    {t('cancel') || 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-green-600 hover:bg-green-700 active:bg-green-800 disabled:bg-gray-400 text-white font-bold py-2 sm:py-3 rounded-lg sm:rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg text-sm"
                  >
                    {loading ? (
                      <>
                        <FaSpinner className="animate-spin" size={12} />
                        <span className="hidden sm:inline">{t('saving') || 'Saving...'}</span>
                        <span className="sm:hidden">Saving</span>
                      </>
                    ) : (
                      <>
                        <FaSave size={12} />
                        {t('saveChanges') || 'Save Changes'}
                      </>
                    )}
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;