import React, { useContext, useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import {
  FaCamera, FaUpload, FaTimes, FaLeaf, FaRedo,
  FaMicrochip, FaChevronDown, FaSpinner,
  FaCheckCircle, FaExclamationTriangle, FaBug,
} from 'react-icons/fa';
import { diseaseName } from '../../utils/diseaseNames';

const formatLabel = (raw) => {
  const clean = raw.replace(/__+/g, ' ').replace(/_/g, ' ').trim();
  const words = clean.split(' ').filter(Boolean).map(w => w.charAt(0).toUpperCase() + w.slice(1));
  if (words.length <= 1) return words.join(' ');
  return `${words[0]}\n${words.slice(1).join(' ')}`;
};

/* ─── Bar Chart ─────────────────────────────────────────────────────────────── */
const BarChart = ({ predictions, isHealthy, isUrdu }) => (
  <div className="space-y-1.5 sm:space-y-3">
    {predictions.map((p, i) => {
      const label = diseaseName(p.raw_class, isUrdu, p.display || formatLabel(p.raw_class));
      const lines = label.split('\n');
      const barColor = i === 0
        ? (isHealthy ? '#16a34a' : '#dc2626')
        : i === 1 ? '#86efac' : '#d1d5db';
      return (
        <div key={i} className="flex items-center gap-1.5 sm:gap-3">
          <div className="w-16 sm:w-32 flex-shrink-0 text-right">
            {lines.map((l, j) => (
              <p key={j} className={`leading-tight text-[9px] sm:text-xs ${i === 0 ? 'text-slate-800 font-bold' : 'text-gray-400'}`}>{l}</p>
            ))}
          </div>
          <div className="flex-1 bg-gray-100 rounded-full h-3 sm:h-6 overflow-hidden relative border border-gray-200">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${Math.max(p.confidence, 2)}%`, backgroundColor: barColor }}
            />
            <span className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 text-[8px] sm:text-[10px] font-bold text-slate-700">
              {p.confidence}%
            </span>
          </div>
        </div>
      );
    })}
  </div>
);

/* ─── Result Panel ──────────────────────────────────────────────────────────── */
const ResultPanel = ({ result, t, navigate, isUrdu }) => {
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
    <div className="bg-white rounded-xl sm:rounded-3xl overflow-hidden border border-gray-200 shadow-sm">

      {/* Title bar */}
      <div className={`px-2.5 sm:px-5 py-2 sm:py-4 border-b border-gray-100 ${is_healthy ? 'bg-gradient-to-r from-green-50 to-emerald-50' : 'bg-gradient-to-r from-red-50 to-rose-50'}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-[8px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">
              LeafGuard AI · {modelLabel}: {model_used}
            </p>
            <h2 className="text-xs sm:text-base font-black text-slate-800 leading-tight mb-1 line-clamp-2">{displayName}</h2>
            <div className="flex items-center gap-1.5 sm:gap-3 flex-wrap">
              <span className={`text-[9px] sm:text-xs font-bold px-1.5 sm:px-3 py-0.5 rounded-full border ${severityBadge[sev] || severityBadge['N/A']}`}>
                {severityLabel[sev] || sev}
              </span>
              {is_healthy
                ? <span className="flex items-center gap-0.5 text-green-600 text-[9px] sm:text-xs font-bold"><FaCheckCircle size={8} /> {noDisease}</span>
                : <span className="flex items-center gap-0.5 text-red-500 text-[9px] sm:text-xs font-bold"><FaBug size={8} /> {diseaseDetected}</span>
              }
            </div>
          </div>
          {/* Confidence badge pill */}
          <div className={`flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 rounded-lg sm:rounded-2xl flex flex-col items-center justify-center border-2 bg-white px-1 ${is_healthy ? 'border-green-200' : 'border-red-200'}`}>
            <span className={`text-sm sm:text-xl font-black leading-none whitespace-nowrap tabular-nums ${is_healthy ? 'text-green-600' : 'text-red-500'}`}>{Math.round(confidence)}%</span>
            <span className="text-[7px] sm:text-[9px] text-gray-400 font-bold uppercase tracking-wide">conf.</span>
          </div>
        </div>
      </div>

      {/* Images */}
      <div className="grid grid-cols-2 gap-1.5 sm:gap-3 p-1.5 sm:p-4">
        <div>
          <p className="text-[8px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1 text-center">{inputLeafLabel}</p>
          {original_image
            ? <img src={original_image} alt={inputLeafLabel} className="w-full aspect-square object-cover rounded-lg sm:rounded-xl border border-gray-100"/>
            : <div className="w-full aspect-square bg-gray-100 rounded-lg sm:rounded-xl flex items-center justify-center"><FaLeaf className="text-gray-300 w-5 h-5 sm:w-10 sm:h-10" /></div>
          }
        </div>
        <div>
          <p className="text-[8px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1 text-center">{gradcamLabel}</p>
          {gradcam_image
            ? <img src={gradcam_image} alt={gradcamLabel} className="w-full aspect-square object-cover rounded-lg sm:rounded-xl border border-gray-100"/>
            : <div className="w-full aspect-square bg-gray-100 rounded-lg sm:rounded-xl flex items-center justify-center">
                <p className="text-gray-400 text-[8px] sm:text-xs text-center px-1 sm:px-4">{gradcamUnavail}</p>
              </div>
          }
        </div>
      </div>

      {/* Status badge */}
      <div className="px-2 sm:px-4 py-1 sm:py-2 bg-gray-50 border-t border-gray-100 flex items-center justify-center">
        <span className={`text-[8px] sm:text-xs font-black uppercase tracking-widest px-2.5 sm:px-5 py-0.5 sm:py-1.5 rounded-full border ${
          is_healthy
            ? 'bg-green-50 text-green-700 border-green-200'
            : 'bg-red-50 text-red-600 border-red-200'
        }`}>
          {is_healthy ? `✓ ${healthyCrop}` : `⚠ ${diseaseDetected}`}
        </span>
      </div>

      {/* Bar chart */}
      {top_predictions && top_predictions.length > 0 && (
        <div className="px-2.5 sm:px-5 py-2.5 sm:py-5 border-t border-gray-100">
          <div className="flex items-center justify-between mb-1.5 sm:mb-4">
            <p className="text-[8px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-widest">{topPredLabel}</p>
            <p className="text-[8px] sm:text-[10px] text-gray-400">{confPctLabel}</p>
          </div>
          <BarChart predictions={top_predictions} isHealthy={is_healthy} isUrdu={isUrdu} />
        </div>
      )}

      {/* Confidence summary */}
      <div className="px-2.5 sm:px-5 pb-2.5 sm:pb-5">
        <div className={`rounded-lg sm:rounded-2xl p-2.5 sm:p-4 border ${is_healthy ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[8px] sm:text-xs text-gray-400 mb-0.5">{primaryLabel}</p>
              <p className="text-[10px] sm:text-sm font-black text-slate-800 line-clamp-2">{displayName}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-[8px] sm:text-xs text-gray-400 mb-0.5">{confidenceLabel}</p>
              <p className={`text-base sm:text-2xl font-black whitespace-nowrap tabular-nums ${is_healthy ? 'text-green-600' : 'text-red-500'}`}>
                {confidence}%
              </p>
            </div>
          </div>
          {/* Progress bar */}
          <div className="mt-1.5 sm:mt-3 w-full bg-white rounded-full h-1.5 sm:h-2 overflow-hidden border border-gray-100">
            <div
              className={`h-full rounded-full transition-all duration-700 ${is_healthy ? 'bg-green-500' : 'bg-red-500'}`}
              style={{ width: `${confidence}%` }}
            />
          </div>
        </div>
      </div>

      {/* Treatment / care button — hidden only for non-leaf images */}
      {prediction !== 'not_a_leaf' && (
        <div className="px-2.5 sm:px-5 pb-2.5 sm:pb-5">
          <button
            onClick={() => navigate(`/treatment/${prediction}`)}
            className={`w-full text-white font-bold py-2.5 sm:py-3 rounded-lg sm:rounded-xl transition-all text-xs sm:text-sm ${
              is_healthy
                ? 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700'
                : 'bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700'
            }`}
          >
            {is_healthy
              ? (t('scan_view_care') || 'View Care Tips')
              : (t('scan_get_treatment') || 'Get Treatment')}
          </button>
        </div>
      )}
    </div>
  );
};

/* ─── Main ScanCrop Component ───────────────────────────────────────────────── */
const ScanCrop = () => {
  const { t, language } = useContext(AppContext);
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview]   = useState(null);
  const [result, setResult]               = useState(null);
  const [loading, setLoading]             = useState(false);
  const [error, setError]                 = useState(null);
  const [selectedModel, setSelectedModel] = useState('Advance');

  const fileInputRef   = useRef(null);
  const cameraInputRef = useRef(null);
  const resultRef      = useRef(null);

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
      const res = await axios.post('/ai/predict', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      if (res.data.status === 'error') {
        setError(res.data.message || t('scan_predict_failed'));
      } else {
        setResult(res.data);
        try {
          const token = localStorage.getItem('token');
          if (token) {
            const top3 = (res.data.top_predictions || []).slice(0, 3).map(p => ({
              disease:    p.display || p.raw_class?.replace(/_/g, ' '),
              confidence: p.confidence,
            }));
            await axios.post(
              'http://localhost:3000/api/scans/save',
              {
                prediction:       res.data.prediction,
                confidence:       res.data.confidence,
                is_healthy:       res.data.is_healthy,
                model_used:       res.data.model_used,
                disease_info:     res.data.disease_info,
                top3_predictions: top3,
                imageUrl:         res.data.original_image || null,
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );
          }
        } catch (saveErr) {
          console.warn('Scan history save failed:', saveErr.message);
        }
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
    setSelectedModel('Advance');
  };

  return (
    <div dir={language === 'ur' ? 'rtl' : 'ltr'} className="space-y-6 sm:space-y-8 px-3 sm:px-4 md:px-0">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-2 sm:p-3 bg-green-100 rounded-lg sm:rounded-2xl flex-shrink-0">
            <FaLeaf className="text-green-600 w-6 h-6 sm:w-8 sm:h-8" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800">{t('userNav_scan')}</h1>
            <p className="text-xs sm:text-sm text-gray-500">{t('scan_desc')}</p>
          </div>
        </div>
        {(selectedImage || result) && (
          <button onClick={handleReset}
            className="flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gray-100 text-slate-700 rounded-lg sm:rounded-xl hover:bg-gray-200 active:bg-gray-300 transition-all font-semibold border border-gray-200 text-xs sm:text-sm flex-shrink-0">
            <FaRedo size={14} className="sm:w-4 sm:h-4" /> {t('new_scan')}
          </button>
        )}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8 items-start">

        {/* LEFT — Upload */}
        <div className="space-y-4 sm:space-y-6 lg:sticky lg:top-4 lg:self-start">
          {!imagePreview ? (
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              <div onClick={() => cameraInputRef.current?.click()} className="relative group cursor-pointer h-40 sm:h-64">
                <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-green-500 rounded-lg sm:rounded-2xl blur-lg opacity-10 group-hover:opacity-20 transition-opacity" />
                <div className="relative bg-white border-2 border-dashed border-green-300 rounded-lg sm:rounded-2xl p-3 sm:p-8 hover:border-green-500 transition-all flex flex-col items-center justify-center gap-2 sm:gap-4 h-full shadow-sm">
                  <FaCamera className="text-green-600 w-6 h-6 sm:w-9 sm:h-9" />
                  <h3 className="text-xs sm:text-base font-bold text-slate-800 text-center">{t('take_photo')}</h3>
                  <p className="text-[9px] sm:text-xs text-gray-400 text-center hidden sm:block">{t('camera_desc')}</p>
                </div>
                <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileSelect} className="hidden" />
              </div>
              <div onClick={() => fileInputRef.current?.click()} className="relative group cursor-pointer h-40 sm:h-64">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-500 rounded-lg sm:rounded-2xl blur-lg opacity-10 group-hover:opacity-20 transition-opacity" />
                <div className="relative bg-white border-2 border-dashed border-blue-300 rounded-lg sm:rounded-2xl p-3 sm:p-8 hover:border-blue-500 transition-all flex flex-col items-center justify-center gap-2 sm:gap-4 h-full shadow-sm">
                  <FaUpload className="text-blue-600 w-6 h-6 sm:w-9 sm:h-9" />
                  <h3 className="text-xs sm:text-base font-bold text-slate-800 text-center">{t('upload_image')}</h3>
                  <p className="text-[9px] sm:text-xs text-gray-400 text-center hidden sm:block">{t('upload_desc')}</p>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
              </div>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              <div className="relative bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 shadow-sm border border-gray-200">
                <img src={imagePreview} alt="Preview" className="w-full h-40 sm:h-72 object-contain rounded-lg sm:rounded-2xl" />
                <button onClick={handleReset} className="absolute top-3 sm:top-6 right-3 sm:right-6 p-1.5 sm:p-2 bg-red-500 text-white rounded-full hover:bg-red-600 active:bg-red-700 transition-all shadow-lg">
                  <FaTimes size={12} className="sm:w-4 sm:h-4" />
                </button>
              </div>
              <div className="flex flex-col gap-2 sm:gap-3">
                <div className="relative flex-1">
                  <div className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-blue-500 z-10"><FaMicrochip size={16} className="sm:w-4.5 sm:h-4.5" /></div>
                  <select value={selectedModel} onChange={e => setSelectedModel(e.target.value)}
                    className="w-full h-11 sm:h-14 pl-9 sm:pl-12 pr-8 sm:pr-10 bg-white border-2 border-gray-200 rounded-lg sm:rounded-2xl appearance-none focus:border-green-500 outline-none font-bold text-slate-700 cursor-pointer text-sm sm:text-base">
                    {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  <div className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"><FaChevronDown size={12} className="sm:w-3.5 sm:h-3.5" /></div>
                </div>
                <button onClick={handleScan} disabled={loading}
                  className="w-full h-11 sm:h-14 bg-gradient-to-r from-green-500 to-green-600 disabled:from-gray-300 disabled:to-gray-400 text-white rounded-lg sm:rounded-2xl font-black text-xs sm:text-base hover:from-green-600 hover:to-green-700 active:from-green-700 active:to-green-800 transition-all shadow-md flex items-center justify-center gap-2 active:scale-95">
                  {loading
                    ? <><FaSpinner className="animate-spin w-4 h-4" /> <span className="hidden sm:inline">{t('analyzing')}</span></>
                    : <><FaLeaf size={14} className="sm:w-4.5 sm:h-4.5" /> {t('analyze_now')}</>
                  }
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

        {/* RIGHT — Results */}
        <div ref={resultRef}>
          {loading ? (
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 shadow-sm min-h-[300px] sm:min-h-[400px] flex flex-col items-center justify-center gap-3 sm:gap-4 p-6">
              <div className="relative">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-green-100 border-t-green-500 animate-spin" />
                <FaLeaf className="absolute inset-0 m-auto text-green-500 w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <div className="text-center">
                <p className="text-slate-800 font-bold text-base sm:text-lg">{t('analyzing')}</p>
                <p className="text-gray-400 text-xs sm:text-sm mt-1">{t('analyzing_desc')}</p>
              </div>
            </div>
          ) : result ? (
            <ResultPanel result={result} t={t} navigate={navigate} isUrdu={language === 'ur'} />
          ) : (
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 shadow-sm min-h-[300px] sm:min-h-[400px] flex flex-col items-center justify-center gap-3 sm:gap-4 p-4 sm:p-8">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                <FaLeaf className="text-gray-300 w-8 h-8 sm:w-10 sm:h-10" />
              </div>
              <div className="text-center">
                <h3 className="text-slate-700 font-bold text-base sm:text-lg mb-1 sm:mb-2">{t('no_results')}</h3>
                <p className="text-gray-400 text-xs sm:text-sm max-w-xs">{t('upload_analyze')}</p>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2 w-full max-w-xs mt-2 opacity-30">
                {[
                  t('scan_result_input_leaf')     || 'Input Leaf',
                  t('scan_result_gradcam')         || 'Grad-CAM',
                  t('scan_result_top_predictions') || 'Top Predictions',
                  t('scan_result_confidence')      || 'Confidence',
                ].map(lbl => (
                  <div key={lbl} className="bg-gray-100 rounded-lg sm:rounded-xl h-12 sm:h-16 flex items-center justify-center">
                    <p className="text-gray-400 text-[9px] sm:text-[10px] font-bold text-center px-1.5 sm:px-2">{lbl}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScanCrop;