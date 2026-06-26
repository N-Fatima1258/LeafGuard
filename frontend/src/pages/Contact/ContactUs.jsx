import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import { FaPhoneAlt, FaEnvelope, FaWpforms, FaCheckCircle, FaSpinner } from 'react-icons/fa';
import axios from 'axios';

const ContactUs = () => {
  const { t } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState('form');
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setError('All fields are required.');
      return;
    }
    setSubmitting(true);
    try {
      await axios.post('http://localhost:3000/api/feedback', formData);
      setSubmitted(true);
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white dark:bg-slate-900 min-h-[80vh] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Icon Navigation */}
        <div className="flex justify-center gap-6 sm:gap-10 md:gap-16 mb-10 sm:mb-12 md:mb-16">
          {[
            { key: 'phone', icon: <FaPhoneAlt size={20} />, label: 'Phone' },
            { key: 'form',  icon: <FaWpforms  size={20} />, label: 'Form'  },
            { key: 'email', icon: <FaEnvelope  size={20} />, label: 'Email' },
          ].map(({ key, icon, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex flex-col items-center gap-2 sm:gap-3 transition-all ${
                activeTab === key ? 'text-green-600 scale-110' : 'text-gray-400 hover:text-green-500'
              }`}
            >
              <div className={`p-3 sm:p-4 md:p-5 rounded-full shadow-lg ${
                activeTab === key ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-slate-800'
              }`}>
                {icon}
              </div>
              <span className="font-bold text-xs sm:text-sm uppercase tracking-widest">{label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 md:gap-16 items-center">

          {/* Left: heading + tab info */}
          <div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-4 sm:mb-6 dark:text-white uppercase leading-tight">
              {t('contactTitle')} <br />
              <span className="text-green-600">{t('contactSub')}</span>
            </h2>

            <div className="min-h-[80px] sm:min-h-[100px]">
              {activeTab === 'phone' && (
                <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-green-50 dark:bg-slate-800 border-l-4 border-green-600">
                  <p className="text-xs sm:text-sm text-green-700 dark:text-green-400 font-bold uppercase mb-1">Call Us Directly</p>
                  <p className="text-xl sm:text-2xl font-black dark:text-white">+92 311 5128336</p>
                </div>
              )}
              {activeTab === 'email' && (
                <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-green-50 dark:bg-slate-800 border-l-4 border-green-600">
                  <p className="text-xs sm:text-sm text-green-700 dark:text-green-400 font-bold uppercase mb-1">Send an Email</p>
                  <p className="text-lg sm:text-2xl font-black dark:text-white break-all">support@leafguard.com</p>
                </div>
              )}
              {activeTab === 'form' && (
                <p className="text-gray-600 dark:text-gray-400 max-w-sm text-base sm:text-lg leading-relaxed">
                  Have questions about our AI diagnosis? Fill out the form and our team will respond within 24 hours.
                </p>
              )}
            </div>
          </div>

          {/* Right: Form */}
          <div className={`${activeTab !== 'form' ? 'opacity-40 grayscale-[0.5] pointer-events-none' : 'opacity-100'} transition-all duration-500`}>
            <form
              onSubmit={handleSubmit}
              className="bg-gray-50 dark:bg-slate-800 p-5 sm:p-7 md:p-8 rounded-3xl sm:rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-2xl"
            >
              {submitted && (
                <div className="mb-4 p-3 sm:p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-2xl flex items-center gap-3">
                  <FaCheckCircle className="text-green-600 flex-shrink-0" size={18} />
                  <p className="text-green-700 dark:text-green-400 font-semibold text-xs sm:text-sm">
                    Message sent! We'll get back to you within 24 hours.
                  </p>
                </div>
              )}
              {error && (
                <div className="mb-4 p-3 sm:p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-2xl">
                  <p className="text-red-600 dark:text-red-400 font-semibold text-xs sm:text-sm">{error}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Name"
                  className="p-3 sm:p-4 rounded-2xl dark:bg-slate-900 dark:text-white outline-none ring-1 ring-gray-200 dark:ring-slate-700 focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
                />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email"
                  className="p-3 sm:p-4 rounded-2xl dark:bg-slate-900 dark:text-white outline-none ring-1 ring-gray-200 dark:ring-slate-700 focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
                />
              </div>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Your Message"
                rows="5"
                className="w-full p-3 sm:p-4 rounded-2xl dark:bg-slate-900 dark:text-white outline-none ring-1 ring-gray-200 dark:ring-slate-700 focus:ring-2 focus:ring-green-500 mb-3 sm:mb-4 resize-none text-sm sm:text-base"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-green-700 text-white py-4 sm:py-5 rounded-2xl font-black hover:bg-green-600 transition-all shadow-lg active:scale-95 uppercase tracking-widest disabled:opacity-60 flex items-center justify-center gap-3 text-sm sm:text-base"
              >
                {submitting ? (
                  <><FaSpinner className="animate-spin" size={16} /> Sending...</>
                ) : (
                  t('sendBtn')
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactUs;