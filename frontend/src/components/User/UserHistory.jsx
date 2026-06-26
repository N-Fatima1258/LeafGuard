import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import LoadingSpinner from '../shared/LoadingSpinner';
import { AppContext } from '../../context/AppContext';
import {
  FaHistory, FaLeaf, FaCheckCircle, FaExclamationTriangle,
  FaSearch, FaCalendarAlt, FaMicrochip, FaChevronDown,
  FaTimes, FaTrash, FaFlask,
  FaSpinner, FaSortAmountDown
} from 'react-icons/fa';

// ── Confidence bar ────────────────────────────────────────────────────────────
const ConfidenceBar = ({ value, color = 'bg-green-500' }) => (
  <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
    <div
      className={`h-1.5 rounded-full transition-all duration-700 ${color}`}
      style={{ width: `${value}%` }}
    />
  </div>
);

// ── Severity badge ────────────────────────────────────────────────────────────
const SeverityBadge = ({ severity, t }) => {
  const map = {
    None:    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    Medium:  'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    High:    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    'N/A':   'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-gray-300',
    Unknown: 'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-gray-300',
  };
  
  // Translation mapping for severity levels if they exist in your JSON
  const severityLabel = t(`severity_${severity?.toLowerCase()}`) || severity;

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${map[severity] || map['N/A']}`}>
      {severityLabel}
    </span>
  );
};

// ── Detail modal ──────────────────────────────────────────────────────────────
const DetailModal = ({ item, onClose, onDelete, t }) => {
  if (!item) return null;
  const isHealthy = item.is_healthy;

  return (
    <div
      className="fixed inset-0 z-[500] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-slate-800 max-h-[92vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-4 sm:p-6 flex items-center justify-between ${isHealthy ? 'bg-gradient-to-r from-green-700 to-green-600' : 'bg-gradient-to-r from-red-700 to-red-600'}`}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              {isHealthy
                ? <FaCheckCircle className="text-white" size={16} />
                : <FaExclamationTriangle className="text-white" size={16} />}
            </div>
            <div className="min-w-0 mx-2">
              <h2 className="text-base sm:text-lg font-black text-white">{t('scan_details') || 'Scan Details'}</h2>
              <p className="text-white/70 text-xs truncate">{new Date(item.createdAt).toLocaleString()}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white ml-3 flex-shrink-0">
            <FaTimes size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
          {/* Main result */}
          <div className={`rounded-2xl p-4 sm:p-5 border-2 ${isHealthy
            ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700'
            : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700'}`}>
            <div className="flex items-start justify-between gap-2 mb-3">
              <h3 className="font-black text-slate-800 dark:text-white text-sm sm:text-base leading-snug">
                {item.disease_info?.display || item.prediction?.replace(/_/g, ' ')}
              </h3>
              <SeverityBadge severity={item.disease_info?.severity || 'N/A'} t={t} />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm font-bold">
                <span className="text-gray-500">{t('confidence') || 'Confidence'}</span>
                <span className={isHealthy ? 'text-green-600' : 'text-red-600'}>{item.confidence}%</span>
              </div>
              <ConfidenceBar
                value={item.confidence}
                color={isHealthy ? 'bg-green-500' : 'bg-red-500'}
              />
            </div>
            <p className="text-xs text-gray-400 mt-2">{t('model_used') || 'Model'}: <span className="font-bold">{item.model_used}</span></p>
          </div>

          {/* Scanned image */}
          {item.imageUrl && (
            <div className="bg-gray-50 dark:bg-slate-800 rounded-2xl p-3">
              <p className="text-xs font-bold uppercase text-gray-400 mb-2">{t('scanned_image') || 'Scanned Image'}</p>
              <img
                src={item.imageUrl}
                alt="Scanned leaf"
                className="w-full h-36 sm:h-40 object-contain rounded-xl"
              />
            </div>
          )}

          {/* Top 3 predictions */}
          {item.top3_predictions?.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 sm:p-4 border dark:border-slate-700">
              <h4 className="font-black text-slate-800 dark:text-white text-sm mb-3 flex items-center gap-2">
                <FaFlask className="text-purple-500" size={13} /> {t('top_predictions') || 'Top Predictions'}
              </h4>
              <div className="space-y-2.5">
                {item.top3_predictions.map((p, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className={`font-semibold truncate mx-2 ${i === 0 ? 'text-slate-800 dark:text-white' : 'text-gray-500'}`}>
                        {i + 1}. {p.disease}
                      </span>
                      <span className="font-bold text-gray-500 flex-shrink-0">{p.confidence}%</span>
                    </div>
                    <ConfidenceBar
                      value={p.confidence}
                      color={i === 0 ? 'bg-blue-500' : i === 1 ? 'bg-purple-400' : 'bg-gray-400'}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Delete */}
          <button
            onClick={() => { onDelete(item._id); onClose(); }}
            className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 text-red-600 py-3 rounded-xl text-sm font-bold transition-all border border-red-200 dark:border-red-800"
          >
            <FaTrash size={13} /> {t('delete_record') || 'Delete This Record'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Scan history card ─────────────────────────────────────────────────────────
const HistoryCard = ({ item, onClick, t }) => {
  const isHealthy = item.is_healthy;
  const cropName = item.disease_info?.display || item.prediction?.replace(/_/g, ' ') || 'Unknown';

  return (
    <div
      onClick={onClick}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 hover:border-green-300 dark:hover:border-green-700 hover:shadow-md transition-all cursor-pointer overflow-hidden group"
    >
      <div className={`h-1.5 ${isHealthy ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-red-400 to-orange-500'}`} />

      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex-shrink-0 flex items-center justify-center ${isHealthy ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
              {isHealthy
                ? <FaCheckCircle className="text-green-600" size={16} />
                : <FaExclamationTriangle className="text-red-500" size={16} />}
            </div>
            <div className="min-w-0 mx-1">
              <p className="font-black text-slate-800 dark:text-white text-xs sm:text-sm truncate">{cropName}</p>
              <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                <FaMicrochip size={9} /> <span className="truncate">{item.model_used}</span>
              </p>
            </div>
          </div>
          <SeverityBadge severity={item.disease_info?.severity || 'N/A'} t={t} />
        </div>

        <div className="space-y-1 mb-3">
          <div className="flex justify-between text-xs">
            <span className="text-gray-400 font-semibold">{t('confidence') || 'Confidence'}</span>
            <span className={`font-black ${isHealthy ? 'text-green-600' : 'text-red-500'}`}>{item.confidence}%</span>
          </div>
          <ConfidenceBar value={item.confidence} color={isHealthy ? 'bg-green-500' : 'bg-red-500'} />
        </div>

        {item.imageUrl && (
          <div className="mb-3 rounded-xl overflow-hidden h-20 sm:h-24 bg-gray-50 dark:bg-slate-800">
            <img
              src={item.imageUrl}
              alt="Scan thumbnail"
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <FaCalendarAlt size={10} />
            {new Date(item.createdAt).toLocaleDateString(t('locale') || 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
          <span className="text-xs text-green-600 dark:text-green-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity hidden sm:inline">
            {t('view_details') || 'View Details'} →
          </span>
        </div>
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const UserHistory = () => {
  const { t, language } = useContext(AppContext);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [, setDeleting] = useState(null);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:3000/api/scans/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setHistory(res.data.scans);
      }
    } catch (err) {
      console.error('Error fetching scan history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm(t('delete_confirm') || 'Delete this scan record permanently?')) return;
    setDeleting(id);
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:3000/api/scans/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(prev => prev.filter(s => s._id !== id));
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setDeleting(null);
    }
  };

  const totalScans    = history.length;
  const healthyCount  = history.filter(s => s.is_healthy).length;
  const diseasedCount = history.filter(s => !s.is_healthy && s.prediction !== 'not_a_leaf').length;
  const notALeafCount = history.filter(s => s.prediction === 'not_a_leaf').length;

  const filtered = history
    .filter(s => {
      if (filter === 'healthy')    return s.is_healthy;
      if (filter === 'diseased')   return !s.is_healthy && s.prediction !== 'not_a_leaf';
      if (filter === 'not_a_leaf') return s.prediction === 'not_a_leaf';
      return true;
    })
    .filter(s => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        (s.prediction || '').toLowerCase().includes(q) ||
        (s.disease_info?.display || '').toLowerCase().includes(q) ||
        (s.model_used || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'oldest')     return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'confidence') return b.confidence - a.confidence;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  if (loading) return <LoadingSpinner inline message={t('analyzing') || 'Loading history...'} />;

  return (
    <div dir={language === 'ur' ? 'rtl' : 'ltr'} className="space-y-5 sm:space-y-8 px-2 sm:px-0">

      {/* Header */}
      <div className="bg-gradient-to-r from-slate-700 to-slate-900 rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white">
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
          <div className="p-2.5 sm:p-3 bg-white/10 rounded-xl sm:rounded-2xl flex-shrink-0">
            <FaHistory size={22} className="text-white sm:hidden" />
            <FaHistory size={28} className="text-white hidden sm:block" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl sm:text-3xl font-black">{t('userNav_history') || 'Scan History'}</h1>
            <p className="text-slate-300 text-xs sm:text-sm">{t('ugh_wea_s1_desc') || 'All your past AI crop disease scans'}</p>
          </div>
          <div className="bg-white/10 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap">
            {totalScans} {t('total_scans') || 'Total Scans'}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: t('total_scans') || 'Total Scans', value: totalScans,    color: 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800',             textColor: 'text-slate-800 dark:text-white' },
          { label: t('healthy') || 'Healthy',     value: healthyCount,  color: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',       textColor: 'text-green-700 dark:text-green-400' },
          { label: t('diseased') || 'Diseased',    value: diseasedCount, color: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',               textColor: 'text-red-700 dark:text-red-400' },
          { label: t('not_a_leaf') || 'Not a Leaf',  value: notALeafCount, color: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800',   textColor: 'text-orange-700 dark:text-orange-400' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl sm:rounded-2xl p-3 sm:p-5 border-2 ${s.color}`}>
            <p className="text-xs font-bold opacity-60 mb-1 uppercase">{s.label}</p>
            <p className={`text-2xl sm:text-3xl font-black ${s.textColor}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <FaSearch className={`absolute ${language === 'ur' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400`} size={13} />
          <input
            type="text"
            placeholder={t('search_placeholder') || "Search by crop name or model..."}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={`w-full ${language === 'ur' ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 rounded-xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none text-sm`}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 flex-1">
            {[
              { key: 'all',        label: t('all') || 'All' },
              { key: 'healthy',    label: t('healthy') || 'Healthy' },
              { key: 'diseased',   label: t('diseased') || 'Diseased' },
              { key: 'not_a_leaf', label: t('not_a_leaf') || 'Not a Leaf' },
            ].map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap flex-shrink-0 ${
                  filter === f.key
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative flex-shrink-0">
            <FaSortAmountDown className={`absolute ${language === 'ur' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400`} size={13} />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className={`w-full sm:w-auto ${language === 'ur' ? 'pr-9 pl-8' : 'pl-9 pr-8'} py-2.5 rounded-xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-white focus:border-green-600 focus:outline-none text-sm font-semibold appearance-none cursor-pointer`}
            >
              <option value="newest">{t('newest_first') || 'Newest First'}</option>
              <option value="oldest">{t('oldest_first') || 'Oldest First'}</option>
              <option value="confidence">{t('by_confidence') || 'By Confidence'}</option>
            </select>
            <FaChevronDown className={`absolute ${language === 'ur' ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none`} size={11} />
          </div>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-800 dark:to-slate-900 rounded-2xl sm:rounded-3xl p-10 sm:p-16 text-center border border-gray-200 dark:border-slate-700">
          <FaHistory className="text-gray-300 dark:text-gray-600 mx-auto mb-4" size={48} />
          <p className="text-gray-500 dark:text-gray-400 font-black text-base sm:text-lg mb-2">
            {totalScans === 0 ? (t('no_scans_yet') || 'No Scans Yet') : (t('no_results_found') || 'No Results Found')}
          </p>
          <p className="text-gray-400 dark:text-gray-500 text-xs sm:text-sm">
            {totalScans === 0
              ? (t('no_history_desc') || 'Your scan history will appear here once you start scanning crops.')
              : (t('adjust_filters') || 'Try adjusting your search or filter.')}
          </p>
        </div>
      ) : (
        <>
          <p className="text-xs sm:text-sm text-gray-400 font-semibold">
            {t('showing') || 'Showing'} {filtered.length} {t('of') || 'of'} {totalScans} {t('scans') || 'scans'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {filtered.map(item => (
              <HistoryCard
                key={item._id}
                item={item}
                onClick={() => setSelected(item)}
                t={t}
              />
            ))}
          </div>
        </>
      )}

      {selected && (
        <DetailModal
          item={selected}
          onClose={() => setSelected(null)}
          onDelete={(id) => {
            handleDelete(id);
            setSelected(null);
          }}
          t={t}
        />
      )}
    </div>
  );
};

export default UserHistory;