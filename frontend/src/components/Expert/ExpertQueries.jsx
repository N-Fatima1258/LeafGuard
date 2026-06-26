import React, { useState, useEffect, useRef, useCallback, useContext } from 'react';
import axios from 'axios';
import {
  FaComments, FaSpinner, FaPaperPlane, FaTimes,
  FaCheckCircle, FaSearch, FaCircle
} from 'react-icons/fa';
import LoadingSpinner from '../shared/LoadingSpinner';
import { AppContext } from '../../context/AppContext';

const ChatModal = ({ consultation: initialConsultation, expertUserId, onClose, t, language }) => {
  const [consultation, setConsultation] = useState(initialConsultation);
  const [messages, setMessages] = useState(initialConsultation.messages || []);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const poll = setInterval(async () => {
      try {
        const res = await axios.get(
          'http://localhost:3000/api/consultations/expert/consultations',
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.success) {
          const updated = res.data.consultations.find(c => c._id === consultation._id);
          if (updated) { setMessages(updated.messages || []); setConsultation(updated); }
        }
      } catch (err) { console.log(err); }
    }, 3000);
    return () => clearInterval(poll);
  }, [consultation._id]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    axios.put(
      `http://localhost:3000/api/consultations/consultation/${consultation._id}/read`,
      {}, { headers: { Authorization: `Bearer ${token}` } }
    ).catch(() => {});
  }, [consultation._id]);

  const handleSend = async () => {
    if (!newMessage.trim() || sending) return;
    setSending(true);
    const optimistic = { senderId: expertUserId, senderType: 'expert', content: newMessage.trim(), timestamp: new Date(), isRead: false };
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
      if (res.data.success) setMessages(res.data.consultation.messages || []);
    } catch (err) {
      setMessages(prev => prev.filter(m => m !== optimistic));
      alert(err.response?.data?.error || t('eq_send_failed'));
    } finally {
      setSending(false);
    }
  };

  const user = consultation.userId;

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-3xl h-full sm:h-[85vh] sm:rounded-3xl flex flex-col shadow-2xl overflow-hidden transition-all">

        {/* Chat header */}
        <div className="bg-gradient-to-r from-green-700 to-green-600 p-4 sm:p-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-white/30 flex-shrink-0">
              {user?.profilePic ? (
                <img src={user.profilePic} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-white/20 flex items-center justify-center text-white font-black text-base sm:text-lg">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="truncate">
              <h3 className="text-sm sm:text-lg font-black text-white truncate">{user?.name}</h3>
              <p className="text-green-100 text-[10px] sm:text-xs truncate">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {consultation.isPaid && (
              <div className="bg-white/20 px-2 py-1 sm:px-3 sm:py-1.5 rounded-full flex items-center gap-1 sm:gap-2">
                <FaCheckCircle className="text-green-200" size={10} />
                <p className="text-white text-[9px] sm:text-xs font-bold whitespace-nowrap">
                  {consultation.activePlan !== 'none' ? consultation.activePlan : t('eq_paid')}
                </p>
              </div>
            )}
            <button onClick={onClose} className="text-white/80 hover:text-white p-1 transition-colors">
              <FaTimes size={20} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-gray-50 dark:bg-slate-950 scrollbar-hide">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-400 text-sm">{t('eq_no_messages')}</p>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isExpert = msg.senderType === 'expert';
              const showTime = index === 0 || new Date(msg.timestamp).getTime() - new Date(messages[index - 1]?.timestamp).getTime() > 5 * 60 * 1000;
              return (
                <div key={index}>
                  {showTime && (
                    <p className="text-center text-[10px] text-gray-400 my-2 uppercase font-bold tracking-wider">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                  <div className={`flex ${isExpert ? 'justify-end' : 'justify-start'}`}>
                    {!isExpert && (
                      <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full overflow-hidden border border-gray-200 dark:border-slate-700 flex-shrink-0 mr-2 mt-1 hidden sm:block">
                        {user?.profilePic
                          ? <img src={user.profilePic} alt="" className="w-full h-full object-cover" />
                          : <div className="w-full h-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white text-[10px] font-bold">{user?.name?.charAt(0)}</div>}
                      </div>
                    )}
                    <div className={`max-w-[85%] sm:max-w-[72%] rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 shadow-sm ${
                      isExpert
                        ? 'bg-green-600 text-white rounded-br-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white border border-gray-100 dark:border-slate-700 rounded-bl-sm'
                    }`}>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      <p className={`text-[9px] mt-1 text-right opacity-70 ${isExpert ? 'text-green-50' : 'text-gray-500'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 sm:p-4 border-t dark:border-slate-800 bg-white dark:bg-slate-900 sm:rounded-b-3xl flex-shrink-0 pb-safe">
          <div className="flex gap-2 sm:gap-3 items-end max-w-4xl mx-auto w-full">
            <textarea
              rows={1}
              value={newMessage}
              onChange={e => {
                setNewMessage(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder={t('eq_reply_placeholder')}
              dir={language === 'ur' ? 'rtl' : 'ltr'}
              className="flex-1 px-4 py-2.5 sm:py-3 rounded-2xl border-2 border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none resize-none overflow-hidden leading-relaxed text-sm transition-all"
              style={{ minHeight: '44px' }}
            />
            <button
              onClick={handleSend}
              disabled={sending || !newMessage.trim()}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-200 dark:disabled:bg-slate-800 text-white w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all flex-shrink-0 shadow-lg shadow-green-600/20 active:scale-95"
            >
              {sending ? <FaSpinner className="animate-spin" size={16} /> : <FaPaperPlane size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ExpertQueries = () => {
  const { t, language } = useContext(AppContext);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [expertUserId, setExpertUserId] = useState(null);

  const fetchConsultations = useCallback(async (silent = false) => {
    try {
      const token = localStorage.getItem('token');
      if (!silent) setLoading(true);
      const res = await axios.get(
        'http://localhost:3000/api/consultations/expert/consultations',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setConsultations(res.data.consultations);
        if (res.data.expertUserId && !expertUserId) setExpertUserId(res.data.expertUserId);
      }
    } catch (err) {
      console.error('Error fetching consultations:', err);
    } finally {
      setLoading(false);
    }
  }, [expertUserId]);

  useEffect(() => {
    fetchConsultations();
    const interval = setInterval(() => fetchConsultations(true), 5000);
    return () => clearInterval(interval);
  }, [fetchConsultations]);

  useEffect(() => {
    if (selectedConsultation) {
      const fresh = consultations.find(c => c._id === selectedConsultation._id);
      if (fresh) setSelectedConsultation(fresh);
    }
  }, [consultations, selectedConsultation]);

  const getLastMessage = (messages) => {
    if (!messages?.length) return t('eq_no_messages');
    const last = messages[messages.length - 1];
    return last.content.length > 55 ? last.content.slice(0, 55) + '…' : last.content;
  };

  const getUnreadCount = (messages) => {
    if (!messages || !expertUserId) return 0;
    return messages.filter(m => m.senderId?.toString() !== expertUserId && !m.isRead).length;
  };

  const handleOpenChat = (c) => {
    setSelectedConsultation(c);
    const token = localStorage.getItem('token');
    axios.put(
      `http://localhost:3000/api/consultations/consultation/${c._id}/read`,
      {}, { headers: { Authorization: `Bearer ${token}` } }
    ).catch(() => {});
  };

  const filtered = consultations
    .filter(c => filter === 'all' || c.status === filter)
    .filter(c => !search || c.userId?.name?.toLowerCase().includes(search.toLowerCase()));

  const totalUnread = consultations.reduce((sum, c) => sum + getUnreadCount(c.messages), 0);

  if (loading) return <LoadingSpinner inline message={t('eq_loading')} />;

  return (
    <div dir={language === 'ur' ? 'rtl' : 'ltr'} className="space-y-4 sm:space-y-6 max-w-6xl mx-auto px-1">

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white shadow-lg shadow-green-900/20">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <FaComments size={20} className="sm:text-[22px]" />
            </div>
            <div>
              <h1 className="text-xl sm:text-3xl font-black tracking-tight">{t('eq_title')}</h1>
              <p className="text-green-100 text-[10px] sm:text-sm opacity-90">{t('eq_subtitle')}</p>
            </div>
          </div>
          {totalUnread > 0 && (
            <div className="sm:ml-auto bg-red-500 text-white font-black px-4 py-1.5 rounded-full flex items-center justify-center gap-2 text-xs sm:text-sm shadow-xl animate-bounce">
              <FaCircle size={6} className="animate-pulse" />
              {totalUnread} {t('eq_unread')}
            </div>
          )}
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <FaSearch className={`absolute ${language === 'ur' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400`} size={14} />
          <input
            type="text"
            placeholder={t('eq_search')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            dir={language === 'ur' ? 'rtl' : 'ltr'}
            className={`w-full ${language === 'ur' ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 sm:py-3 rounded-xl border-2 border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:border-green-600 focus:outline-none text-sm transition-all shadow-sm`}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
          {[
            { id: 'all',             label: `${t('eq_all')} (${consultations.length})` },
            { id: 'active',          label: `${t('eq_active')} (${consultations.filter(c => c.status === 'active').length})` },
            { id: 'pending_payment', label: `${t('eq_awaiting')} (${consultations.filter(c => c.status === 'pending_payment').length})` },
          ].map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className={`whitespace-nowrap px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all shrink-0 ${
                filter === f.id ? 'bg-green-600 text-white shadow-lg shadow-green-600/20' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700 border border-gray-100 dark:border-slate-700'
              }`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Consultation list */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-gray-100 dark:border-slate-800">
          <FaComments className="text-gray-200 dark:text-gray-800 mx-auto mb-4" size={64} />
          <p className="text-gray-500 dark:text-gray-400 font-bold">{t('eq_no_consultations')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {filtered.map(c => {
            const unread = getUnreadCount(c.messages);
            const lastMsg = c.messages?.[c.messages.length - 1];
            const lastSenderIsUser = lastMsg?.senderType === 'user';
            return (
              <div key={c._id} onClick={() => handleOpenChat(c)}
                className={`bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border-2 cursor-pointer transition-all group relative overflow-hidden
                  ${unread > 0 ? 'border-green-500 dark:border-green-500 shadow-lg scale-[1.01]' : 'border-gray-100 dark:border-slate-800 hover:border-green-400 dark:hover:border-green-600 shadow-sm'}`}>
                
                {unread > 0 && <div className="absolute top-0 left-0 w-1 h-full bg-green-500" />}

                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden border-2 border-gray-50 dark:border-slate-800 group-hover:scale-105 transition-transform">
                      {c.userId?.profilePic ? (
                        <img src={c.userId.profilePic} alt={c.userId.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-black text-xl">
                          {c.userId?.name?.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    {unread > 0 && (
                      <div className="absolute -top-1.5 -right-1.5 bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black border-2 border-white dark:border-slate-900 shadow-md">
                        {unread}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className={`font-black text-sm sm:text-base group-hover:text-green-600 transition-colors truncate ${unread > 0 ? 'text-green-700 dark:text-green-400' : 'text-slate-800 dark:text-white'}`}>
                        {c.userId?.name}
                      </h3>
                      <span className="text-[9px] sm:text-[10px] text-gray-400 whitespace-nowrap">
                        {new Date(c.lastMessageAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2">
                       <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold ${
                        c.status === 'active' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                        : c.status === 'pending_payment' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                        : 'bg-gray-100 dark:bg-slate-800 text-gray-500'}`}>
                        <FaCircle size={4} />
                        {c.status === 'pending_payment' ? t('eq_status_awaiting') : c.status.toUpperCase()}
                      </div>
                      {c.isPaid && (
                        <span className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider">
                          {c.activePlan !== 'none' ? c.activePlan : t('eq_paid')}
                        </span>
                      )}
                    </div>

                    <p className={`text-xs truncate ${unread > 0 && lastSenderIsUser ? 'text-slate-700 dark:text-slate-200 font-bold italic' : 'text-gray-400'}`}>
                      {lastSenderIsUser ? '' : <span className="opacity-60">{t('eq_you')}: </span>}{getLastMessage(c.messages)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedConsultation && (
        <ChatModal
          consultation={selectedConsultation}
          expertUserId={expertUserId}
          onClose={() => { setSelectedConsultation(null); fetchConsultations(true); }}
          t={t}
          language={language}
        />
      )}
    </div>
  );
};

export default ExpertQueries;