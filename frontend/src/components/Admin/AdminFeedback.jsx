import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AppContext } from '../../context/AppContext';
import {
  FaInbox, FaTrash, FaCheckCircle, FaEye, FaTimes,
  FaSpinner, FaEnvelope, FaUser, FaCalendarAlt, FaSearch
} from 'react-icons/fa';
import LoadingSpinner from '../shared/LoadingSpinner';

const StatusBadge = ({ status }) => {
  const map = {
    new:      'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    read:     'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    resolved: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${map[status]}`}>
      {status}
    </span>
  );
};

const DetailModal = ({ item, onClose, onStatusChange, onDelete, t }) => {
  if (!item) return null;
  return (
    <div
      className="fixed inset-0 z-[500] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-slate-800"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-green-700 to-green-600 p-4 sm:p-6 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <FaInbox className="text-white" size={16} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-white">{t('fb_message_details')}</h2>
              <p className="text-green-100 text-[10px] sm:text-xs truncate">{new Date(item.createdAt).toLocaleString()}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white flex-shrink-0 ml-2">
            <FaTimes size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
          {/* Sender Info */}
          <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
            <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-bold uppercase mb-1">
                <FaUser size={10} /> {t('fb_name')}
              </div>
              <p className="font-bold text-slate-800 dark:text-white text-sm">{item.name}</p>
            </div>
            <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3 sm:p-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-bold uppercase mb-1">
                <FaEnvelope size={10} /> {t('fb_email')}
              </div>
              <p className="font-bold text-slate-800 dark:text-white truncate text-sm">{item.email}</p>
            </div>
          </div>

          {/* Message */}
          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3 sm:p-4">
            <p className="text-xs font-bold uppercase text-gray-500 mb-2">{t('fb_message')}</p>
            <p className="text-slate-700 dark:text-gray-300 leading-relaxed text-sm whitespace-pre-wrap">{item.message}</p>
          </div>

          {/* Status + Actions */}
          <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-3">
            <StatusBadge status={item.status} />
            <div className="flex flex-wrap gap-2">
              {item.status !== 'resolved' && (
                <button
                  onClick={() => onStatusChange(item._id, 'resolved')}
                  className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <FaCheckCircle size={12} /> {t('fb_mark_resolved')}
                </button>
              )}
              {item.status === 'new' && (
                <button
                  onClick={() => onStatusChange(item._id, 'read')}
                  className="flex items-center gap-1.5 bg-yellow-500 hover:bg-yellow-600 text-white px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <FaEye size={12} /> {t('fb_mark_read')}
                </button>
              )}
              <button
                onClick={() => { onDelete(item._id); onClose(); }}
                className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 text-red-600 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all border border-red-200 dark:border-red-800 cursor-pointer"
              >
                <FaTrash size={12} /> {t('fb_delete')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* Mobile card view for a single feedback row */
const FeedbackCard = ({ item, onOpen, onStatusChange, onDelete, deleting, t }) => (
  <div
    className={`bg-white dark:bg-slate-900 rounded-2xl border dark:border-slate-800 p-4 space-y-3 cursor-pointer hover:shadow-md transition-shadow ${item.status === 'new' ? 'font-semibold' : ''}`}
    onClick={() => onOpen(item)}
  >
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
          {item.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="text-sm text-slate-800 dark:text-white font-bold truncate">{item.name}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{item.email}</p>
        </div>
        {item.status === 'new' && (
          <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
        )}
      </div>
      <StatusBadge status={item.status} />
    </div>

    <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{item.message}</p>

    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1 text-xs text-gray-500">
        <FaCalendarAlt size={10} />
        {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </div>
      <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
        <button
          onClick={() => onOpen(item)}
          className="text-blue-600 hover:text-blue-700 bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg transition-colors cursor-pointer"
          title={t('fb_view')}
        >
          <FaEye size={13} />
        </button>
        {item.status !== 'resolved' && (
          <button
            onClick={() => onStatusChange(item._id, 'resolved')}
            className="text-green-600 hover:text-green-700 bg-green-50 dark:bg-green-900/20 p-2 rounded-lg transition-colors cursor-pointer"
            title={t('fb_mark_resolved')}
          >
            <FaCheckCircle size={13} />
          </button>
        )}
        <button
          onClick={() => onDelete(item._id)}
          disabled={deleting === item._id}
          className="text-red-500 hover:text-red-700 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          title={t('fb_delete')}
        >
          {deleting === item._id
            ? <FaSpinner size={13} className="animate-spin" />
            : <FaTrash size={13} />}
        </button>
      </div>
    </div>
  </div>
);

const AdminFeedback = () => {
  const { language, t } = useContext(AppContext);
  const [feedbacks, setFeedbacks]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [selected, setSelected]     = useState(null);
  const [filter, setFilter]         = useState('all');
  const [search, setSearch]         = useState('');
  const [deleting, setDeleting]     = useState(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3000/api/feedback', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (isMounted && res.data.success) setFeedbacks(res.data.feedbacks);
      } catch (err) {
        if (isMounted) console.error('Error fetching feedback:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:3000/api/feedback/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFeedbacks(prev => prev.map(f => f._id === id ? { ...f, status } : f));
      if (selected?._id === id) setSelected(prev => ({ ...prev, status }));
    } catch (err) {
      console.error('Status update error:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('fb_delete_confirm'))) return;
    setDeleting(id);
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:3000/api/feedback/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFeedbacks(prev => prev.filter(f => f._id !== id));
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setDeleting(null);
    }
  };

  const handleOpen = async (item) => {
    setSelected(item);
    if (item.status === 'new') await handleStatusChange(item._id, 'read');
  };

  const filtered = feedbacks
    .filter(f => filter === 'all' || f.status === filter)
    .filter(f =>
      !search ||
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.email.toLowerCase().includes(search.toLowerCase()) ||
      f.message.toLowerCase().includes(search.toLowerCase())
    );

  const counts = {
    all:      feedbacks.length,
    new:      feedbacks.filter(f => f.status === 'new').length,
    read:     feedbacks.filter(f => f.status === 'read').length,
    resolved: feedbacks.filter(f => f.status === 'resolved').length,
  };

  if (loading) return <LoadingSpinner inline message={t('fb_loading')} />;

  return (
    <div dir={language === 'ur' ? 'rtl' : 'ltr'} className="space-y-4 sm:space-y-6">

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <FaInbox size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-black">{t('fb_title')}</h1>
            <p className="text-green-100 text-xs sm:text-sm">{t('fb_subtitle')}</p>
          </div>
          {counts.new > 0 && (
            <div className="sm:ml-auto bg-red-500 text-white font-black px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm">
              {counts.new} {t('fb_new')}
            </div>
          )}
        </div>
      </div>

      {/* Stats — 1 per row on mobile, 2 on sm, 4 on md+ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          { key: 'all',      label: t('fb_total'),    color: 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800' },
          { key: 'new',      label: t('fb_new'),      color: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400' },
          { key: 'read',     label: t('fb_read'),     color: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-400' },
          { key: 'resolved', label: t('fb_resolved'), color: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400' },
        ].map(s => (
          <div
            key={s.key}
            onClick={() => setFilter(s.key)}
            className={`rounded-xl sm:rounded-2xl p-4 sm:p-5 border-2 cursor-pointer select-none transition-all duration-200 hover:scale-105 hover:shadow-md ${s.color} ${
              filter === s.key ? 'ring-2 ring-green-500 ring-offset-2 dark:ring-offset-slate-900' : ''
            }`}
          >
            <p className="text-[10px] sm:text-xs font-bold opacity-70 mb-1 uppercase">{s.label}</p>
            <p className="text-2xl sm:text-3xl font-black">{counts[s.key]}</p>
            {filter === s.key && (
              <p className="text-[10px] font-bold mt-1 opacity-60 uppercase tracking-wider">{t('fb_active_filter')}</p>
            )}
          </div>
        ))}
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <input
            type="text"
            placeholder={t('fb_search_placeholder')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none text-sm"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {[
            { key: 'all',      label: t('fb_all') },
            { key: 'new',      label: t('fb_new') },
            { key: 'read',     label: t('fb_read') },
            { key: 'resolved', label: t('fb_resolved') },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer select-none ${
                filter === f.key
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
              }`}
            >
              {f.label} ({counts[f.key]})
            </button>
          ))}
        </div>
      </div>

      {/* Table — hidden on mobile, shown on md+ */}
      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-2xl border dark:border-slate-800 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <FaInbox className="text-gray-300 dark:text-gray-600 mx-auto mb-4" size={56} />
            <p className="text-gray-500 dark:text-gray-400 font-semibold">{t('fb_no_messages')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-800">
                <tr>
                  {[
                    t('fb_col_name'),
                    t('fb_col_email'),
                    t('fb_col_preview'),
                    t('fb_col_date'),
                    t('fb_col_status'),
                    t('fb_col_actions'),
                  ].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                {filtered.map(item => (
                  <tr
                    key={item._id}
                    className={`hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer ${item.status === 'new' ? 'font-semibold' : ''}`}
                    onClick={() => handleOpen(item)}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                          {item.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm text-slate-800 dark:text-white font-bold">{item.name}</span>
                        {item.status === 'new' && (
                          <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400 truncate max-w-[160px]">
                      {item.email}
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-600 dark:text-gray-300 truncate max-w-[220px]">
                        {item.message}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-500 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <FaCalendarAlt size={10} />
                        {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpen(item)}
                          className="text-blue-600 hover:text-blue-700 bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg transition-colors cursor-pointer"
                          title={t('fb_view')}
                        >
                          <FaEye size={13} />
                        </button>
                        {item.status !== 'resolved' && (
                          <button
                            onClick={() => handleStatusChange(item._id, 'resolved')}
                            className="text-green-600 hover:text-green-700 bg-green-50 dark:bg-green-900/20 p-2 rounded-lg transition-colors cursor-pointer"
                            title={t('fb_mark_resolved')}
                          >
                            <FaCheckCircle size={13} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(item._id)}
                          disabled={deleting === item._id}
                          className="text-red-500 hover:text-red-700 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                          title={t('fb_delete')}
                        >
                          {deleting === item._id
                            ? <FaSpinner size={13} className="animate-spin" />
                            : <FaTrash size={13} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Card list — shown on mobile, hidden on md+ */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <FaInbox className="text-gray-300 dark:text-gray-600 mx-auto mb-4" size={48} />
            <p className="text-gray-500 dark:text-gray-400 font-semibold">{t('fb_no_messages')}</p>
          </div>
        ) : (
          filtered.map(item => (
            <FeedbackCard
              key={item._id}
              item={item}
              onOpen={handleOpen}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
              deleting={deleting}
              t={t}
            />
          ))
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <DetailModal
          item={selected}
          onClose={() => setSelected(null)}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
          t={t}
        />
      )}
    </div>
  );
};

export default AdminFeedback;