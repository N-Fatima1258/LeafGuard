import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaArrowLeft, FaLeaf, FaSeedling, FaFlask, FaShieldAlt, FaExclamationTriangle } from 'react-icons/fa';
import LoadingSpinner from '../shared/LoadingSpinner';
import { AppContext } from '../../context/AppContext';

const Section = ({ icon, title, content, accent }) => (
  <div className={`group relative bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 overflow-hidden`}>
    <div className={`absolute left-0 top-0 h-full w-1.5 ${accent.bar}`} />
    <div className="p-5 sm:p-6 pl-6 sm:pl-7">
      <div className="flex items-center gap-3 mb-3">
        <span className={`flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${accent.bg} ${accent.text} flex-shrink-0`}>
          {icon}
        </span>
        <h3 className="font-black text-slate-800 dark:text-white text-sm sm:text-base">{title}</h3>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{content}</p>
    </div>
  </div>
);

const TreatmentDetail = () => {
  const { diseaseClass } = useParams();
  const navigate = useNavigate();
  const { language } = useContext(AppContext);
  const isUrdu = language === 'ur';
  const [treatment, setTreatment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Picks the Urdu field when language is 'ur' and it exists, otherwise falls back to English
  const field = (key) => {
    if (!treatment) return '';
    if (isUrdu && treatment[`${key}_ur`]?.trim()) return treatment[`${key}_ur`];
    return treatment[key] || '';
  };

  useEffect(() => {
    const fetchTreatment = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/treatments/by-class/${diseaseClass}`);
        if (res.data.success && res.data.treatment) {
          setTreatment(res.data.treatment);
        } else {
          setError('not_found');
        }
      } catch (err) {
        setError(err.response?.data?.error || 'not_found');
      } finally { setLoading(false); }
    };
    fetchTreatment();
  }, [diseaseClass]);

  if (loading) return <LoadingSpinner inline message="Loading treatment information..." />;

  return (
    <div dir={isUrdu ? 'rtl' : 'ltr'} className="min-h-[60vh] bg-gradient-to-b from-green-50/60 via-transparent to-transparent dark:from-slate-950/40 px-3 sm:px-4 py-6 sm:py-8">
      <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5">

        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-green-700 dark:text-green-400 font-semibold text-sm hover:gap-3 transition-all"
        >
          <FaArrowLeft /> Back
        </button>

        {error ? (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-200 dark:border-yellow-800 rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center gap-3">
            <div className="w-14 h-14 rounded-full bg-yellow-100 dark:bg-yellow-900/40 flex items-center justify-center">
              <FaExclamationTriangle className="text-yellow-600 w-6 h-6" />
            </div>
            <div>
              <p className="text-base text-yellow-700 dark:text-yellow-400 font-black mb-1">
                Treatment Unavailable
              </p>
              <p className="text-sm text-yellow-700/90 dark:text-yellow-400/90 max-w-sm mx-auto">
                We couldn't find treatment details for this result. Please try rescanning the leaf, or contact an expert for help.
              </p>
            </div>
            <button
              onClick={() => navigate(-1)}
              className="mt-2 bg-yellow-600 hover:bg-yellow-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-md transition-all active:scale-95"
            >
              Rescan
            </button>
          </div>
        ) : (
          <>
            {/* Hero */}
            <div className="relative rounded-3xl overflow-hidden shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-br from-green-600 via-green-700 to-emerald-800" />
              <div className="absolute -right-6 -top-6 opacity-15">
                <FaLeaf size={140} className="text-white" />
              </div>
              <div className="relative p-6 sm:p-8 text-white">
                <p className="text-green-100 text-[11px] uppercase tracking-[0.2em] font-bold mb-2">
                  🌿 Treatment Guide
                </p>
                <h1 className="text-2xl sm:text-3xl font-black leading-tight">{field('diseaseName')}</h1>
              </div>
            </div>

            {/* Sections */}
            <div className="grid gap-3 sm:gap-4">
              <Section
                icon={<FaLeaf size={16} />}
                accent={{ bar: 'bg-green-500', bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600' }}
                title={isUrdu ? 'پتے کی حالت اور شناخت' : 'Leaf Condition & Identification'}
                content={field('leafCondition')}
              />
              <Section
                icon={<FaSeedling size={16} />}
                accent={{ bar: 'bg-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600' }}
                title={isUrdu ? 'نامیاتی علاج' : 'Organic Treatment'}
                content={field('organicTreatment')}
              />
              <Section
                icon={<FaShieldAlt size={16} />}
                accent={{ bar: 'bg-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600' }}
                title={isUrdu ? 'ثقافتی کنٹرول' : 'Cultural Control'}
                content={field('culturalControl')}
              />
              <Section
                icon={<FaFlask size={16} />}
                accent={{ bar: 'bg-red-500', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-500' }}
                title={isUrdu ? 'کیمیائی علاج' : 'Chemical Treatment'}
                content={field('chemicalTreatment')}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TreatmentDetail;