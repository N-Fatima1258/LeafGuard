import React, { useState, useRef, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AppContext } from '../../context/AppContext';
import {
  FaCamera, FaUpload, FaTimes, FaLeaf, FaRedo,
  FaMicrochip, FaChevronDown, FaSpinner, FaCheckCircle,
  FaExclamationTriangle,
  FaCloudSun, FaUserMd, FaUserPlus, FaHistory, FaBug
} from 'react-icons/fa';
import { diseaseName } from '../../utils/diseaseNames';

const formatLabel = (raw) => {
  const clean = raw.replace(/__+/g, ' ').replace(/_/g, ' ').trim();
  const words = clean.split(' ').filter(Boolean).map(w => w.charAt(0).toUpperCase() + w.slice(1));
  if (words.length <= 1) return words.join(' ');
  return `${words[0]}\n${words.slice(1).join(' ')}`;
};

/* ─── Confidence Bar ─────────────────────────────────────────────────────────── */
const ConfidenceBar = ({ value, color = 'bg-green-500' }) => (
  <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2 overflow-hidden">
    <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${value}%` }} />
  </div>
);

/* ─── Promo Card ─────────────────────────────────────────────────────────────── */
const PromoCard = ({ icon, title, desc, color }) => (
  <div className={`flex items-start gap-3 sm:gap-4 p-3 sm:p-5 rounded-lg sm:rounded-2xl border-2 ${color}`}>
    <div className="flex-shrink-0 mt-0.5 text-lg sm:text-2xl">{icon}</div>
    <div className="min-w-0">
      <p className="font-black text-slate-800 text-xs sm:text-sm mb-0.5 sm:mb-1">{title}</p>
      <p className="text-[10px] sm:text-xs text-gray-500 leading-relaxed">{desc}</p>
    </div>
  </div>
);

/* ─── Horizontal Bar Chart ───────────────────────────────────────────────────── */
const TopPredictionsBar = ({ predictions, isHealthy, isUrdu }) => (
  <div className="space-y-2 sm:space-y-3">
    {predictions.map((p, i) => {
      const label = diseaseName(p.raw_class, isUrdu, p.display || formatLabel(p.raw_class));
      const lines = label.split('\n');
      const barColor = i === 0
        ? (isHealthy ? '#16a34a' : '#dc2626')
        : i === 1 ? '#86efac' : '#d1d5db';
      return (
        <div key={i} className="flex items-center gap-2 sm:gap-3">
          <div className="w-24 sm:w-32 flex-shrink-0 text-right">
            {lines.map((l, j) => (
              <p key={j} className={`leading-tight text-[10px] sm:text-xs ${i === 0 ? 'text-slate-800 font-bold' : 'text-gray-400'}`}>{l}</p>
            ))}
          </div>
          <div className="flex-1 bg-gray-100 rounded-full h-4 sm:h-6 overflow-hidden relative border border-gray-200">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${Math.max(p.confidence, 2)}%`, backgroundColor: barColor }}
            />
            <span className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 text-[9px] sm:text-[10px] font-bold text-slate-700">
              {p.confidence}%
            </span>
          </div>
        </div>
      );
    })}
  </div>
);

/* ─── Result Block ───────────────────────────────────────────────────────────── */
const ResultBlock = ({ result, t, onGetTreatment, isUrdu }) => {
  const {
    is_healthy, confidence, disease_info, model_used,
    top_predictions, original_image, gradcam_image, prediction
  } = result;

  const displayName = diseaseName(prediction, isUrdu, disease_info?.display || formatLabel(prediction).replace('\n', ' — '));
  const sev = disease_info?.severity || 'N/A';

  const severityBadge = {
    None:   'bg-green-100 text-green-700 border-green-300',
    Medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    High:   'bg-red-100 text-red-700 border-red-300',
    'N/A':  'bg-gray-100 text-gray-500 border-gray-300',
  };

  const severityLabel = {
    None:   t('scan_severity_none')   || 'Healthy',
    Medium: t('scan_severity_medium') || 'Medium Risk',
    High:   t('scan_severity_high')   || 'High Risk',
    'N/A':  t('scan_severity_na')     || 'N/A',
  };

  const inputLeafLabel  = t('scan_result_input_leaf')          || 'Input Leaf';
  const gradcamLabel    = t('scan_result_gradcam')             || 'Grad-CAM';
  const gradcamUnavail  = t('scan_result_gradcam_unavailable') || 'Grad-CAM unavailable';
  const topPredLabel    = t('scan_result_top_predictions')     || 'Top Predictions';
  const confPctLabel    = t('scan_result_confidence_pct')      || 'Confidence %';
  const primaryLabel    = t('scan_result_primary')             || 'Primary Detection';
  const confidenceLabel = t('scan_result_confidence')          || 'Confidence';
  const modelLabel      = t('scan_result_model')               || 'Model';
  const noDisease       = t('scan_result_no_disease')          || 'No Disease Detected';
  const diseaseDetected = t('scan_result_disease_detected')    || 'Disease Detected';
  const healthyCrop     = t('scan_result_healthy_crop')        || 'Healthy Crop';

  return (
    <div className="space-y-3 sm:space-y-4">

      {/* ── Header card ── */}
      <div className={`rounded-2xl sm:rounded-3xl border-2 bg-white shadow-sm overflow-hidden ${is_healthy ? 'border-green-200' : 'border-red-200'}`}>
        <div className={`px-3 sm:px-5 py-3 sm:py-4 ${is_healthy ? 'bg-gradient-to-r from-green-50 to-emerald-50' : 'bg-gradient-to-r from-red-50 to-rose-50'}`}>
          <div className="flex items-start justify-between gap-2 sm:gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5 sm:mb-1">
                LeafGuard AI · {modelLabel}: {model_used}
              </p>
              <h2 className="text-base sm:text-lg font-black text-slate-800 leading-tight mb-1 sm:mb-2 line-clamp-2">{displayName}</h2>
              <div className="flex items-center gap-2 sm:gap-3 mt-1 sm:mt-2 flex-wrap">
                <span className={`text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border ${severityBadge[sev] || severityBadge['N/A']}`}>
                  {severityLabel[sev] || sev}
                </span>
                {is_healthy
                  ? <span className="flex items-center gap-1 text-green-600 text-[10px] sm:text-xs font-bold"><FaCheckCircle size={9} className="sm:w-3 sm:h-3" /> {noDisease}</span>
                  : <span className="flex items-center gap-1 text-red-500 text-[10px] sm:text-xs font-bold"><FaBug size={9} className="sm:w-3 sm:h-3" /> {diseaseDetected}</span>
                }
              </div>
            </div>

            {/* ✅ FIXED: Confidence badge — smaller on mobile */}
            <div className={`flex-shrink-0 w-14 h-10 sm:w-20 sm:h-16 px-1 rounded-lg sm:rounded-2xl flex flex-col items-center justify-center border-2 bg-white ${is_healthy ? 'border-green-200' : 'border-red-200'}`}>
              <span className={`text-[10px] sm:text-base font-black leading-none whitespace-nowrap ${is_healthy ? 'text-green-600' : 'text-red-500'}`}>{confidence}%</span>
              <span className="text-[7px] sm:text-[9px] text-gray-400 font-bold uppercase tracking-wide">conf.</span>
            </div>
          </div>
        </div>

        <div className="space-y-1 sm:space-y-1.5 px-3 sm:px-5 py-2 sm:py-3 border-t border-gray-100">
          <div className="flex justify-between text-xs sm:text-sm font-bold">
            <span className="text-gray-500">{confidenceLabel}</span>
            <span className={is_healthy ? 'text-green-600' : 'text-red-600'}>{confidence}%</span>
          </div>
          <ConfidenceBar value={confidence} color={is_healthy ? 'bg-green-500' : 'bg-red-500'} />
        </div>
      </div>

      {/* ── Images + bar chart ── */}
      {(original_image || gradcam_image || (top_predictions && top_predictions.length > 0)) && (
        <div className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden border border-gray-200 shadow-sm">

          <div className="px-3 sm:px-5 pt-3 sm:pt-4 pb-1.5 sm:pb-2">
            <p className="text-[9px] sm:text-xs font-black text-slate-600 uppercase tracking-widest">
              LeafGuard v3 &nbsp;|&nbsp; {displayName}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3 px-2 sm:px-4 pb-2 sm:pb-3">
            <div>
              <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1 sm:mb-1.5 text-center">{inputLeafLabel}</p>
              {original_image
                ? <img src={original_image} alt={inputLeafLabel} className="w-full aspect-square object-cover rounded-lg sm:rounded-xl border border-gray-100"/>
                : <div className="w-full aspect-square bg-gray-100 rounded-lg sm:rounded-xl flex items-center justify-center"><FaLeaf className="text-gray-300 w-6 h-6 sm:w-8 sm:h-8" /></div>
              }
            </div>
            <div>
              <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1 sm:mb-1.5 text-center">{gradcamLabel}</p>
              {gradcam_image
                ? <img src={gradcam_image} alt={gradcamLabel} className="w-full aspect-square object-cover rounded-lg sm:rounded-xl border border-gray-100"/>
                : <div className="w-full aspect-square bg-gray-100 rounded-lg sm:rounded-xl flex items-center justify-center">
                    <p className="text-gray-400 text-[9px] sm:text-xs text-center px-2 sm:px-4">{gradcamUnavail}</p>
                  </div>
              }
            </div>
          </div>

          <div className="px-2 sm:px-4 py-1.5 sm:py-2 bg-gray-50 border-t border-gray-100 flex items-center justify-center">
            <span className={`text-[9px] sm:text-xs font-black uppercase tracking-widest px-3 sm:px-5 py-1 sm:py-1.5 rounded-full border ${
              is_healthy
                ? 'bg-green-50 text-green-700 border-green-200'
                : 'bg-red-50 text-red-600 border-red-200'
            }`}>
              {is_healthy ? `✓ ${healthyCrop}` : `⚠ ${diseaseDetected}`}
            </span>
          </div>

          {top_predictions && top_predictions.length > 0 && (
            <div className="px-3 sm:px-5 py-3 sm:py-5 border-t border-gray-100">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-widest">{topPredLabel}</p>
                <p className="text-[9px] sm:text-[10px] text-gray-400">{confPctLabel}</p>
              </div>
              <TopPredictionsBar predictions={top_predictions} isHealthy={is_healthy} isUrdu={isUrdu} />
            </div>
          )}

          {/* Primary detection summary */}
          <div className="px-3 sm:px-5 pb-3 sm:pb-5">
            <div className={`rounded-lg sm:rounded-2xl p-3 sm:p-4 border ${is_healthy ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs text-gray-400 mb-0.5 sm:mb-1">{primaryLabel}</p>
                  <p className="text-xs sm:text-sm font-black text-slate-800 line-clamp-2">{displayName}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-[10px] sm:text-xs text-gray-400 mb-0.5 sm:mb-1">{confidenceLabel}</p>
                  <p className={`text-xl sm:text-2xl font-black ${is_healthy ? 'text-green-600' : 'text-red-500'}`}>
                    {confidence}%
                  </p>
                </div>
              </div>
              <div className="mt-2 sm:mt-3 w-full bg-white rounded-full h-1.5 sm:h-2 overflow-hidden border border-gray-100">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${is_healthy ? 'bg-green-500' : 'bg-red-500'}`}
                  style={{ width: `${confidence}%` }}
                />
              </div>
            </div>
          </div>

          {!is_healthy && (
            <div className="px-3 sm:px-5 pb-3 sm:pb-5 -mt-1">
              <button
                onClick={() => onGetTreatment(prediction)}
                className="w-full h-11 sm:h-12 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 active:from-green-800 active:to-green-900 text-white rounded-lg sm:rounded-xl font-bold text-sm sm:text-base transition-all shadow-md"
              >
                {t('scan_get_treatment') || 'Get Treatment'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Main Component ─────────────────────────────────────────────────────────── */
const PublicScanCrop = ({ onOpenRegister }) => {
  const { t, language } = useContext(AppContext);
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedModel, setSelectedModel] = useState('Advance');

  const fileInputRef    = useRef(null);
  const cameraInputRef  = useRef(null);
  const resultRef       = useRef(null);
  const containerRef    = useRef(null);

  const models = [
    { id: 'Basic',   name: 'Basic' },
    { id: 'Medium',  name: 'Medium' },
    { id: 'Advance', name: 'Advance' },
    { id: 'Expert',  name: 'Expert' },
  ];

  useEffect(() => {
    if (result && resultRef.current) {
      setTimeout(() => resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }
  }, [result]);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedImage(file);
    setResult(null);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleScan = async () => {
    if (!selectedImage) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append('file', selectedImage);
      formData.append('model_name', selectedModel);
      const res = await axios.post('/api/predict/detect-disease', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      if (res.data.status === 'error') {
        setError(res.data.message || t('scan_predict_failed'));
      } else {
        setResult(res.data);
      }
    } catch (err) {
      setError(
        err.code === 'ECONNREFUSED' || err.message?.includes('Network')
          ? t('scan_ai_offline')
          : err.response?.data?.message || t('scan_error_occurred')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <div
      ref={containerRef}
      dir={language === 'ur' ? 'rtl' : 'ltr'}
      className="space-y-6 sm:space-y-8 max-h-[85vh] overflow-y-auto overscroll-contain pr-1 px-3 sm:px-4 md:px-0"
      style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-2 sm:p-3 bg-green-100 rounded-lg sm:rounded-2xl flex-shrink-0">
            <FaLeaf className="text-green-600 w-6 h-6 sm:w-8 sm:h-8" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800">{t('pub_scan_title')}</h1>
            <p className="text-xs sm:text-sm text-gray-500">{t('pub_scan_desc')}</p>
          </div>
        </div>
        {(selectedImage || result) && (
          <button onClick={handleReset} className="flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 text-slate-700 rounded-lg sm:rounded-xl hover:bg-gray-200 active:bg-gray-300 transition-all font-semibold border border-gray-200 text-xs sm:text-sm flex-shrink-0">
            <FaRedo size={14} className="sm:w-4 sm:h-4" /> {t('new_scan')}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8 items-start">

        {/* LEFT: Upload */}
        <div className="space-y-4 sm:space-y-6 lg:sticky lg:top-0 lg:self-start">
          {!imagePreview ? (
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              <div onClick={() => cameraInputRef.current?.click()} className="relative group cursor-pointer h-40 sm:h-64">
                <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-green-500 rounded-lg sm:rounded-2xl blur-lg opacity-10 group-hover:opacity-20 transition-opacity" />
                <div className="relative bg-white border-2 border-dashed border-green-300 rounded-lg sm:rounded-2xl p-4 sm:p-8 hover:border-green-500 transition-all flex flex-col items-center justify-center gap-2 sm:gap-4 h-full shadow-sm">
                  <FaCamera className="text-green-600 w-6 h-6 sm:w-9 sm:h-9" />
                  <h3 className="text-xs sm:text-base font-bold text-slate-800 text-center">{t('take_photo')}</h3>
                </div>
                <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileSelect} className="hidden" />
              </div>
              <div onClick={() => fileInputRef.current?.click()} className="relative group cursor-pointer h-40 sm:h-64">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-500 rounded-lg sm:rounded-2xl blur-lg opacity-10 group-hover:opacity-20 transition-opacity" />
                <div className="relative bg-white border-2 border-dashed border-blue-300 rounded-lg sm:rounded-2xl p-4 sm:p-8 hover:border-blue-500 transition-all flex flex-col items-center justify-center gap-2 sm:gap-4 h-full shadow-sm">
                  <FaUpload className="text-blue-600 w-6 h-6 sm:w-9 sm:h-9" />
                  <h3 className="text-xs sm:text-base font-bold text-slate-800 text-center">{t('upload_image')}</h3>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
              </div>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              <div className="relative bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 shadow-sm border border-gray-200">
                <img src={imagePreview} alt="Preview" className="w-full h-48 sm:h-72 object-contain rounded-lg sm:rounded-2xl" />
                <button onClick={handleReset} className="absolute top-4 sm:top-6 right-4 sm:right-6 p-1.5 sm:p-2 bg-red-500 text-white rounded-full hover:bg-red-600 active:bg-red-700 shadow-lg transition-all">
                  <FaTimes size={14} className="sm:w-4 sm:h-4" />
                </button>
              </div>
              <div className="flex flex-col gap-2 sm:gap-3">
                <div className="relative flex-1 group">
                  <div className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-blue-500 z-10"><FaMicrochip size={16} className="sm:w-4.5 sm:h-4.5" /></div>
                  <select value={selectedModel} onChange={e => setSelectedModel(e.target.value)}
                    className="w-full h-12 sm:h-14 pl-10 sm:pl-12 pr-8 sm:pr-10 bg-white border-2 border-gray-200 rounded-lg sm:rounded-2xl appearance-none focus:border-blue-500 outline-none font-bold text-slate-700 cursor-pointer text-sm sm:text-base">
                    {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  <div className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"><FaChevronDown size={12} className="sm:w-3.5 sm:h-3.5" /></div>
                </div>
                <button onClick={handleScan} disabled={loading}
                  className="w-full h-12 sm:h-14 bg-gradient-to-r from-green-500 to-green-600 disabled:from-gray-300 disabled:to-gray-400 text-white rounded-lg sm:rounded-2xl font-black text-sm sm:text-lg hover:from-green-600 hover:to-green-700 active:from-green-700 active:to-green-800 transition-all shadow-md flex items-center justify-center gap-2">
                  {loading ? <><FaSpinner className="animate-spin w-4 h-4" /> <span className="hidden sm:inline">{t('analyzing')}</span></> : <><FaLeaf size={16} className="sm:w-5 sm:h-5" /> {t('analyze_now')}</>}
                </button>
              </div>
              {error && (
                <div className="bg-red-50 border-2 border-red-200 rounded-lg sm:rounded-2xl p-3 sm:p-4 flex items-start gap-2 sm:gap-3">
                  <FaExclamationTriangle className="text-red-500 mt-0.5 flex-shrink-0 w-4 h-4" />
                  <p className="text-red-700 text-xs sm:text-sm font-semibold">{error}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT: Results */}
        <div className="h-full" ref={resultRef}>
          {!result ? (
            <div className="bg-gray-50 rounded-2xl sm:rounded-3xl p-6 sm:p-12 text-center border border-gray-200 min-h-[300px] sm:min-h-[400px] flex flex-col items-center justify-center">
              {loading ? (
                <>
                  <FaSpinner className="text-green-500 animate-spin mb-3 sm:mb-4 w-8 h-8 sm:w-12 sm:h-12" />
                  <h3 className="text-lg sm:text-xl font-bold text-slate-700 mb-1 sm:mb-2">{t('analyzing')}</h3>
                  <p className="text-xs sm:text-sm text-gray-400">{t('analyzing_desc')}</p>
                </>
              ) : (
                <>
                  <div className="p-4 sm:p-6 bg-gray-200 rounded-full mb-4 sm:mb-6">
                    <FaLeaf className="text-gray-400 w-8 h-8 sm:w-14 sm:h-14" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-400 mb-1 sm:mb-2">{t('no_results')}</h3>
                  <p className="text-xs sm:text-sm text-gray-400">{t('upload_analyze')}</p>
                </>
              )}
            </div>
          ) : (
            <ResultBlock result={result} t={t} onGetTreatment={(diseaseClass) => navigate(`/treatment/${diseaseClass}`)} isUrdu={language === 'ur'} />
          )}
        </div>
      </div>

      {/* Promotional Section */}
      {result && (
        <div className="mt-6 sm:mt-8 space-y-4 sm:space-y-6 pb-4 sm:pb-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-green-100 text-green-700 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold mb-3 sm:mb-4">
              <FaLeaf size={12} className="sm:w-3.5 sm:h-3.5" /> {t('pub_scan_promo_badge')}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 mb-1 sm:mb-2">{t('pub_scan_promo_title')}</h2>
            <p className="text-xs sm:text-sm text-gray-500 max-w-xl mx-auto px-2">{t('pub_scan_promo_desc')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            <PromoCard
              icon={<FaHistory className="text-purple-600" />}
              title={t('pub_scan_promo_history_title')}
              desc={t('pub_scan_promo_history_desc')}
              color="bg-purple-50 border-purple-200"
            />
            <PromoCard
              icon={<FaCloudSun className="text-blue-600" />}
              title={t('pub_scan_promo_weather_title')}
              desc={t('pub_scan_promo_weather_desc')}
              color="bg-blue-50 border-blue-200"
            />
            <PromoCard
              icon={<FaUserMd className="text-green-600" />}
              title={t('pub_scan_promo_expert_title')}
              desc={t('pub_scan_promo_expert_desc')}
              color="bg-green-50 border-green-200"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center pt-1 sm:pt-2 pb-2 sm:pb-4">
            <button onClick={onOpenRegister}
              className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-black px-6 sm:px-10 py-3 sm:py-4 rounded-lg sm:rounded-2xl shadow-md transition-all active:scale-95 text-sm sm:text-lg">
              <FaUserPlus size={16} className="sm:w-4.5 sm:h-4.5" /> {t('pub_scan_create_account')}
            </button>
            <p className="self-center text-xs sm:text-sm text-gray-400 text-center">{t('pub_scan_no_card')}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicScanCrop;