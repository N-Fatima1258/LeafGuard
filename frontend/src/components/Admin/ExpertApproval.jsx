import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AppContext } from '../../context/AppContext';
import {
  FaUserCheck, FaUserTimes, FaClock, FaUsers,
  FaEye, FaTimes, FaCheckCircle, FaTimesCircle,
  FaEnvelope, FaIdCard, FaGraduationCap, FaBriefcase,
  FaLinkedin, FaSpinner, FaFileAlt, FaKey, FaTrash
} from 'react-icons/fa';
import LoadingSpinner from '../shared/LoadingSpinner';

const StatCard = ({ label, count, icon, color, active, onClick }) => (
  <button onClick={onClick}
    className={`w-full rounded-2xl p-4 sm:p-5 border-2 transition-all text-left
      ${active
        ? `${color.bg} ${color.border} shadow-lg scale-[1.02]`
        : 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800 hover:border-gray-300 dark:hover:border-slate-600'}`}>
    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center mb-2 sm:mb-3 ${active ? color.iconBg : 'bg-gray-100 dark:bg-slate-800'}`}>
      <span className={active ? color.iconColor : 'text-gray-400'}>{icon}</span>
    </div>
    <p className={`text-2xl sm:text-3xl font-black mb-1 ${active ? color.text : 'text-slate-800 dark:text-white'}`}>{count}</p>
    <p className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider ${active ? color.subtext : 'text-gray-400'}`}>{label}</p>
  </button>
);

const StatusBadge = ({ status }) => {
  const map = {
    pending:  'bg-yellow-100 text-yellow-700 border-yellow-200',
    approved: 'bg-green-100 text-green-700 border-green-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold border uppercase tracking-wider ${map[status] || map.pending}`}>
      {status}
    </span>
  );
};

const InfoRow = ({ icon, label, value }) => (
  <div className="flex items-start gap-2">
    <span className="text-gray-400 mt-0.5 flex-shrink-0 text-xs">{icon}</span>
    <div className="min-w-0">
      <p className="text-[10px] font-bold text-gray-400 uppercase">{label}</p>
      <div className="text-sm text-slate-700 dark:text-slate-300 font-medium break-words">{value || '—'}</div>
    </div>
  </div>
);

const ExpertDetailModal = ({ expert, onClose, onApprove, onReject, actionLoading, t, isRejected }) => {
  if (!expert) return null;
  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-slate-800 max-h-[92vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className={`p-4 sm:p-6 flex items-center justify-between flex-shrink-0 ${isRejected ? 'bg-gradient-to-r from-red-700 to-red-600' : 'bg-gradient-to-r from-green-800 to-green-600'}`}>
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl overflow-hidden border-2 border-white/30 flex-shrink-0">
              {expert.profilePic ? (
                <img src={expert.profilePic} alt={expert.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-white/20 flex items-center justify-center text-xl sm:text-2xl font-black text-white">
                  {(expert.name || 'E')[0].toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-black text-white truncate">{expert.name || '—'}</h2>
              <p className="text-green-200 text-xs sm:text-sm truncate">{expert.specialization || expert.expertise || '—'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 ml-2">
            {isRejected ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider bg-red-100 text-red-700 border-red-200">Rejected</span>
            ) : (
              <StatusBadge status={expert.status} />
            )}
            <button onClick={onClose} className="text-white/60 hover:text-white"><FaTimes size={18} /></button>
          </div>
        </div>

        {/* Modal body */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-5 sm:space-y-6">
          <section>
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3">{t('ea_basic_info')}</h3>
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
              <InfoRow icon={<FaEnvelope />} label={t('ea_email')} value={expert.email} />
              <InfoRow icon={<FaIdCard />} label={t('ea_cnic')} value={expert.cnic} />
              <InfoRow icon={<FaUsers />} label={t('ea_specialization')} value={expert.specialization || expert.expertise} />
              <InfoRow icon={<FaClock />} label={t('ea_experience')} value={expert.yearsExperience ? `${expert.yearsExperience} ${t('ea_years')}` : '—'} />
              {expert.socialLink && (
                <InfoRow icon={<FaLinkedin />} label={t('ea_linkedin')} value={
                  <a href={expert.socialLink} target="_blank" rel="noreferrer" className="text-green-600 hover:underline truncate block">{expert.socialLink}</a>
                } />
              )}
              {expert.bio && (
                <div className="col-span-1 xs:col-span-2 bg-gray-50 dark:bg-slate-800 rounded-xl p-3">
                  <p className="text-xs font-bold text-gray-400 mb-1">{t('ea_bio')}</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{expert.bio}</p>
                </div>
              )}
            </div>
          </section>

          {expert.education?.length > 0 && (
            <section>
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
                <FaGraduationCap /> {t('ea_education')}
              </h3>
              <div className="space-y-2">
                {expert.education.map((edu, i) => (
                  <div key={i} className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                      <FaGraduationCap className="text-green-600" size={12} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-800 dark:text-white">{edu.degree || '—'}</p>
                      <p className="text-xs text-gray-500 mb-2">{edu.institute || '—'}</p>
                      {edu.docBase64 ? (
                        <a href={edu.docBase64} download={edu.docName || 'degree-document'} className="inline-flex items-center gap-1.5 text-[10px] font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg">
                          <FaFileAlt size={10} /> {edu.docName || 'document'}
                        </a>
                      ) : <span className="text-[10px] text-gray-400">{t('ea_no_doc')}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!isRejected && expert.status === 'approved' && (
            <section>
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
                <FaKey className="text-green-600" /> {t('ea_assigned_credentials')}
              </h3>
              <div className="bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 rounded-xl p-4 space-y-3">
                <InfoRow icon={<FaKey />} label="Expert ID" value={
                  <code className="bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300 px-2 py-0.5 rounded font-mono text-xs">
                    {expert.expertId || '—'}
                  </code>
                } />
              </div>
            </section>
          )}

          {isRejected && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
              <p className="text-sm text-red-700 dark:text-red-400 font-medium">
                This application was rejected on {expert.rejectedAt ? new Date(expert.rejectedAt).toLocaleDateString() : '—'}. The applicant can reapply with the same CNIC.
              </p>
            </div>
          )}
        </div>

        {/* Modal footer */}
        {!isRejected && expert.status === 'pending' && (
          <div className="flex-shrink-0 p-4 sm:p-6 border-t dark:border-slate-800 flex gap-2 sm:gap-3">
            <button onClick={() => onReject(expert._id)} disabled={actionLoading}
              className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 border-2 border-red-200 hover:bg-red-100 dark:bg-red-900/20 dark:border-red-800 font-bold py-2.5 sm:py-3 rounded-xl transition-all disabled:opacity-50 text-sm">
              {actionLoading === 'reject' ? <FaSpinner className="animate-spin" /> : <FaTimesCircle />}
              {t('ea_reject_btn')}
            </button>
            <button onClick={() => onApprove(expert._id)} disabled={actionLoading}
              className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 sm:py-3 rounded-xl transition-all disabled:opacity-50 shadow-lg text-sm">
              {actionLoading === 'approve' ? <FaSpinner className="animate-spin" /> : <FaCheckCircle />}
              {t('ea_approve_btn')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* Mobile card for a single expert row */
const ExpertCard = ({ expert, activeTab, isRTL, t, onView }) => (
  <div className="p-3 border-b dark:border-slate-800 last:border-0 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
        {expert.profilePic ? (
          <img src={expert.profilePic} alt={expert.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-black text-sm">
            {(expert.name || 'E')[0].toUpperCase()}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-slate-800 dark:text-white text-sm truncate">{expert.name || '—'}</p>
        <p className="text-xs text-gray-400 truncate">{expert.email || '—'}</p>
        <p className="text-xs text-gray-500 mt-0.5">{expert.specialization || expert.expertise || '—'}</p>
      </div>
      <div className="flex flex-col items-end gap-2 flex-shrink-0">
        {activeTab === 'rejected'
          ? <span className="font-mono text-[10px] text-gray-500">{expert.cnic || '—'}</span>
          : <StatusBadge status={expert.status} />}
        <button
          onClick={() => onView(expert)}
          className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-colors"
        >
          <FaEye size={10} /> {t('ea_view_details')}
        </button>
      </div>
    </div>
    <p className="text-[10px] text-gray-400 mt-1.5 ml-13">
      {new Date(activeTab === 'rejected' ? expert.rejectedAt : expert.createdAt)
        .toLocaleDateString(isRTL ? 'ur-PK' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
    </p>
  </div>
);

const ExpertApproval = () => {
  const { language, t } = useContext(AppContext);
  const isRTL = language === 'ur';

  const [experts, setExperts] = useState([]);
  const [rejectedExperts, setRejectedExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('active');
  const [selectedExpert, setSelectedExpert] = useState(null);
  const [isViewingRejected, setIsViewingRejected] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchExperts = async () => {
    setLoading(true);
    try {
      const [activeRes, rejectedRes] = await Promise.all([
        axios.get('http://localhost:3000/api/experts/all'),
        axios.get('http://localhost:3000/api/experts/rejected'),
      ]);
      return {
        active: activeRes.data.experts || [],
        rejected: rejectedRes.data.experts || [],
      };
    } catch (err) {
      console.error('Failed to fetch experts:', err);
      return { active: [], rejected: [] };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperts().then(data => {
      setExperts(data.active);
      setRejectedExperts(data.rejected);
    });
  }, []);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleApprove = async (id) => {
    setActionLoading('approve');
    try {
      await axios.post(`http://localhost:3000/api/experts/${id}/approve`);
      showToast(t('ea_approved_toast'), 'success');
      const data = await fetchExperts();
      setExperts(data.active);
      setRejectedExperts(data.rejected);
      const updated = data.active.find(e => e._id === id);
      if (updated) setSelectedExpert(updated);
    } catch (err) {
      showToast(err.response?.data?.error || t('ea_approval_failed'), 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    setActionLoading('reject');
    try {
      await axios.post(`http://localhost:3000/api/experts/${id}/reject`);
      showToast(t('ea_rejected_toast'), 'error');
      const data = await fetchExperts();
      setExperts(data.active);
      setRejectedExperts(data.rejected);
      setSelectedExpert(null);
    } catch (err) {
      showToast(err.response?.data?.error || t('ea_rejection_failed'), 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const counts = {
    all:      experts.length,
    pending:  experts.filter(e => e.status === 'pending').length,
    approved: experts.filter(e => e.status === 'approved').length,
  };

  const filtered = activeFilter === 'all' ? experts : experts.filter(e => e.status === activeFilter);
  const displayList = activeTab === 'rejected' ? rejectedExperts : filtered;

  const handleView = (expert) => {
    setSelectedExpert(expert);
    setIsViewingRejected(activeTab === 'rejected');
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="p-3 sm:p-4 md:p-8 space-y-4 sm:space-y-6">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-[400] flex items-center gap-3 px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl shadow-2xl font-semibold text-sm
          ${toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-500 text-white'}`}>
          {toast.type === 'success' ? <FaCheckCircle /> : <FaTimesCircle />}
          {toast.msg}
        </div>
      )}

      {/* Page header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black dark:text-white">{t('expert_approval_title')}</h2>
        <p className="text-gray-400 text-xs sm:text-sm mt-1">{t('expert_approval_subtitle')}</p>
      </div>

      {/* Tab selector */}
      <div className="flex gap-1.5 sm:gap-2 bg-gray-100 dark:bg-slate-800 p-1 sm:p-1.5 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-3 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${activeTab === 'active' ? 'bg-white dark:bg-slate-900 text-green-700 dark:text-green-400 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Active Applications
        </button>
        <button
          onClick={() => setActiveTab('rejected')}
          className={`px-3 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${activeTab === 'rejected' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <FaTrash size={11} /> Rejected ({rejectedExperts.length})
        </button>
      </div>

      {/* ✅ FIXED: Stat cards — 1 per row on mobile, 3 in a row on sm+ */}
      {activeTab === 'active' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
          <StatCard label={t('ea_all')} count={counts.all} icon={<FaUsers size={16} />}
            color={{ bg: 'bg-slate-800', border: 'border-slate-700', text: 'text-white', subtext: 'text-slate-400', iconBg: 'bg-white/10', iconColor: 'text-white' }}
            active={activeFilter === 'all'} onClick={() => setActiveFilter('all')} />
          <StatCard label={t('ea_pending')} count={counts.pending} icon={<FaClock size={16} />}
            color={{ bg: 'bg-yellow-50', border: 'border-yellow-300', text: 'text-yellow-700', subtext: 'text-yellow-500', iconBg: 'bg-yellow-100', iconColor: 'text-yellow-600' }}
            active={activeFilter === 'pending'} onClick={() => setActiveFilter('pending')} />
          <StatCard label={t('ea_approved')} count={counts.approved} icon={<FaUserCheck size={16} />}
            color={{ bg: 'bg-green-50', border: 'border-green-300', text: 'text-green-700', subtext: 'text-green-500', iconBg: 'bg-green-100', iconColor: 'text-green-600' }}
            active={activeFilter === 'approved'} onClick={() => setActiveFilter('approved')} />
        </div>
      )}

      {activeTab === 'rejected' && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-3 sm:p-4">
          <p className="text-xs sm:text-sm text-red-700 dark:text-red-400 font-medium">
            These experts were rejected. They can reapply — their CNIC will be accepted again in the registration form.
          </p>
        </div>
      )}

      {/* List panel */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border dark:border-slate-800 shadow-sm overflow-hidden">
        {loading && <LoadingSpinner message={t('ea_loading')} inline />}

        {!loading && displayList.length === 0 && (
          <div className="py-16 sm:py-20 text-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gray-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <FaUsers size={22} className="text-gray-300" />
            </div>
            <p className="text-gray-400 font-medium text-sm">
              {activeTab === 'rejected' ? 'No rejected applications.' : t('ea_no_applications')}
            </p>
          </div>
        )}

        {/* Desktop table */}
        {!loading && displayList.length > 0 && (
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-4">{t('ea_applicant')}</th>
                  <th className="p-4">{t('ea_specialization')}</th>
                  <th className="p-4">{activeTab === 'rejected' ? 'Rejected On' : t('ea_applied_on')}</th>
                  <th className="p-4 text-center">{activeTab === 'rejected' ? 'CNIC' : t('ea_status')}</th>
                  <th className="p-4 text-center">{t('ea_action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                {displayList.map((expert) => (
                  <tr key={expert._id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
                          {expert.profilePic ? (
                            <img src={expert.profilePic} alt={expert.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-black text-sm">
                              {(expert.name || 'E')[0].toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-white text-sm">{expert.name || '—'}</p>
                          <p className="text-xs text-gray-400 truncate max-w-[160px]">{expert.email || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300 font-medium">
                      {expert.specialization || expert.expertise || '—'}
                      {expert.yearsExperience && <p className="text-xs text-gray-400">{expert.yearsExperience} {t('ea_yrs_exp')}</p>}
                    </td>
                    <td className="p-4 text-sm text-gray-400">
                      {new Date(activeTab === 'rejected' ? expert.rejectedAt : expert.createdAt)
                        .toLocaleDateString(isRTL ? 'ur-PK' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="p-4 text-center">
                      {activeTab === 'rejected'
                        ? <span className="font-mono text-xs text-gray-600 dark:text-gray-400">{expert.cnic || '—'}</span>
                        : <StatusBadge status={expert.status} />}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleView(expert)}
                        className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                      >
                        <FaEye size={11} /> {t('ea_view_details')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Mobile card list */}
        {!loading && displayList.length > 0 && (
          <div className="sm:hidden">
            {displayList.map((expert) => (
              <ExpertCard
                key={expert._id}
                expert={expert}
                activeTab={activeTab}
                isRTL={isRTL}
                t={t}
                onView={handleView}
              />
            ))}
          </div>
        )}
      </div>

      {selectedExpert && (
        <ExpertDetailModal
          expert={selectedExpert}
          onClose={() => { setSelectedExpert(null); setIsViewingRejected(false); }}
          onApprove={handleApprove}
          onReject={handleReject}
          actionLoading={actionLoading}
          t={t}
          isRejected={isViewingRejected}
        />
      )}
    </div>
  );
};

export default ExpertApproval;