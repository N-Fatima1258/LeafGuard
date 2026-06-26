import React, { useState, useEffect, useCallback, useContext } from 'react';
import axios from 'axios';
import { AppContext } from '../../context/AppContext';
import { useAuth } from '../../context/authContext';
import { 
  FaUserMd, FaGraduationCap, FaBriefcase, FaComments, FaSpinner 
} from 'react-icons/fa';
import ChatInterface from './ChatInterface';
import LoadingSpinner from '../shared/LoadingSpinner';

const ExpertCard = ({ expert, onContactClick, t, hasUnread }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div 
      className="relative bg-white dark:bg-slate-900 rounded-xl sm:rounded-2xl border-2 border-gray-100 dark:border-slate-800 hover:border-green-500 dark:hover:border-green-600 transition-all overflow-hidden cursor-pointer active:border-green-600"
      onClick={() => setIsExpanded(!isExpanded)}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
      style={{ 
        transition: 'all 0.3s ease',
        minHeight: isExpanded ? 'auto' : 'auto'
      }}
    >
      {/* Default Row — profile pic + name always visible */}
      <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-3 sm:py-4">
        <div className="relative flex-shrink-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden border-2 border-green-200 dark:border-green-800">
            {expert.profilePic ? (
              <img src={expert.profilePic} alt={expert.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-black text-xs sm:text-sm">
                {expert.name?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          {hasUnread && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3" title="Unread message">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500 border-2 border-white dark:border-slate-900"></span>
            </span>
          )}
        </div>
        <span className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm truncate flex-1">{expert.name}</span>
        <FaComments className={`flex-shrink-0 w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''} ${hasUnread ? 'text-red-500' : 'text-gray-300 dark:text-gray-600'}`} />
      </div>

      {/* Hover Expanded Details */}
      {isExpanded && (
        <div className="transition-all duration-300 animate-in fade-in slide-in-from-top-2">
          {/* Divider + specialization */}
          <div className="px-3 sm:px-5 pb-2 sm:pb-3 border-t border-gray-100 dark:border-slate-800 pt-2 sm:pt-3">
            <p className="text-xs text-green-600 dark:text-green-400 font-semibold truncate">
              {expert.specialization || expert.expertise || '—'}
            </p>
          </div>

          {/* Details — one line each */}
          <div className="px-3 sm:px-5 py-2 sm:py-3 space-y-1.5 sm:space-y-2">
            {expert.education?.length > 0 && (
              <div className="flex items-start gap-2 text-[11px] sm:text-xs text-slate-700 dark:text-slate-300">
                <FaGraduationCap className="text-green-600 flex-shrink-0 mt-0.5 w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="truncate">
                  {expert.education[0].degree}{expert.education[0].institute ? ` · ${expert.education[0].institute}` : ''}
                </span>
              </div>
            )}

            {expert.experienceList?.filter(e => e.title || e.company).length > 0 && (
              <div className="flex items-start gap-2 text-[11px] sm:text-xs text-slate-700 dark:text-slate-300">
                <FaBriefcase className="text-green-600 flex-shrink-0 mt-0.5 w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="truncate">
                  {expert.experienceList[0].title}{expert.experienceList[0].company ? ` · ${expert.experienceList[0].company}` : ''}
                </span>
              </div>
            )}

            {expert.yearsExperience && (
              <div className="flex items-start gap-2 text-[11px] sm:text-xs text-slate-700 dark:text-slate-300">
                <FaUserMd className="text-green-600 flex-shrink-0 mt-0.5 w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>{expert.yearsExperience} {t('ce_yrs_experience')}</span>
              </div>
            )}
          </div>

          {/* Contact Button */}
          <div className="px-3 sm:px-5 pb-3 sm:pb-4 pt-1.5 sm:pt-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onContactClick(expert);
              }}
              className="w-full bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-bold py-2 sm:py-2.5 rounded-lg sm:rounded-xl flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm transition-all"
            >
              <FaComments size={12} className="sm:w-3.5 sm:h-3.5" />
              {t('ce_contact_btn')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const ContactExpert = () => {
  const { t, language, darkMode } = useContext(AppContext);
  const { user } = useAuth();
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExpert, setSelectedExpert] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [unread, setUnread] = useState({}); // { [expertId]: unreadCount }

  // How many unread expert messages exist, per expert.
  // useCallback keeps the reference stable so the effect runs once.
  const fetchUnread = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:3000/api/consultations/user/unread', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) setUnread(res.data.unread || {});
    } catch (err) {
      console.error('Error fetching unread counts:', err);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3000/api/consultations/experts/approved', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (isMounted && res.data.success) {
          setExperts(res.data.experts);
        }
      } catch (err) {
        if (isMounted) console.error('Error fetching experts:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
      // Initial unread load (runs after an await, so not synchronous in the effect body)
      if (isMounted) fetchUnread();
    })();

    // Poll so a new reply lights up the dot while the page is open
    const interval = setInterval(fetchUnread, 20000);

    return () => { isMounted = false; clearInterval(interval); };
  }, [fetchUnread]);

  const handleContactClick = (expert) => {
    setSelectedExpert(expert);
    setShowChat(true);
    // Optimistically clear this expert's dot (the chat marks them read on open)
    setUnread(prev => {
      const next = { ...prev };
      delete next[expert._id];
      return next;
    });
  };

  const handleCloseChat = () => {
    setShowChat(false);
    setSelectedExpert(null);
    // Re-sync after reading/replying
    fetchUnread();
  };

  if (loading) {
    return <LoadingSpinner inline message={t('ce_loading')} />;
  }

  return (
    <div dir={language === 'ur' ? 'rtl' : 'ltr'} className={`space-y-6 sm:space-y-8 px-3 sm:px-4 md:px-0 py-4 sm:py-6 md:py-0 ${darkMode ? 'dark' : ''}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <FaUserMd size={20} className="sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-black">{t('ce_title')}</h1>
            <p className="text-green-100 text-xs sm:text-sm mt-0.5 sm:mt-1">{t('ce_subtitle')}</p>
          </div>
        </div>
      </div>

      {/* Experts Grid */}
      {experts.length === 0 ? (
        <div className="text-center py-12 sm:py-20">
          <FaUserMd className="text-gray-300 dark:text-gray-600 mx-auto mb-3 sm:mb-4 w-12 h-12 sm:w-16 sm:h-16" />
          <p className="text-gray-500 dark:text-gray-400 text-base sm:text-lg font-semibold">
            {t('ce_no_experts')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {experts.map((expert) => (
            <ExpertCard 
              key={expert._id} 
              expert={expert} 
              onContactClick={handleContactClick}
              t={t}
              hasUnread={!!unread[expert._id]}
            />
          ))}
        </div>
      )}

      {/* Chat Interface Modal */}
      {showChat && selectedExpert && (
        <ChatInterface 
          expert={selectedExpert}
          onClose={handleCloseChat}
          userId={user?.id}
        />
      )}
    </div>
  );
};

export default ContactExpert;