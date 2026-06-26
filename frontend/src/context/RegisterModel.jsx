import React, { useState, useContext, useRef, useEffect } from 'react';
import axios from 'axios';
import { AppContext } from './AppContext';
import { useAuth } from '../context/authContext';
import login_image from '../assets/login image.avif';
import { FaPlus, FaTrash, FaCamera, FaFileAlt, FaCheckCircle } from 'react-icons/fa';

const emptyForm = {
  name: '', email: '', password: '', confirmPassword: '', cnic: '',
  expertise: '', yearsExperience: '', socialLink: '',
  education: [{ degree: '', institute: '', doc: null }],
  experienceList: [{ title: '', company: '', doc: null }]
};

const InputField = ({ label, name, type = 'text', placeholder, value, onChange, error, onFocus, onBlur, isActive, readOnly, prefillNote, fieldId }) => (
  <div className="transition-all duration-200">
    <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 transition-colors ${isActive ? 'text-green-600' : 'text-gray-500'}`}>
      {label}
    </label>
    <input
      id={fieldId ? `${name}-${fieldId}` : name}
      name={fieldId ? `${name}-${fieldId}` : name}
      type={type}
      value={value}
      placeholder={placeholder}
      autoComplete="off"
      readOnly={readOnly || false}
      onFocus={(e) => {
        if (!readOnly) e.target.removeAttribute('readonly');
        if (onFocus) onFocus(name);
      }}
      onBlur={() => { if (onBlur) onBlur(null); }}
      className={`w-full p-2.5 rounded-lg border-2 transition-all outline-none text-sm
        ${readOnly
          ? 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400 cursor-not-allowed border-gray-200 dark:border-slate-600'
          : isActive ? 'border-green-600 ring-2 ring-green-100' : 'border-gray-200 dark:border-slate-700'}
        ${error ? 'border-red-500' : ''} dark:bg-slate-800 dark:text-white`}
      onChange={onChange}
    />
    {readOnly && prefillNote && <p className="text-[10px] text-green-600 mt-0.5 font-medium"> {prefillNote}</p>}
    {error && <p className="text-red-500 text-[10px] mt-1 font-semibold">{error}</p>}
  </div>
);

const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const RegisterModal = ({ isOpen, onClose, openLogin }) => {
  const { t, language } = useContext(AppContext);
  const { user: loggedInUser } = useAuth();
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [activeField, setActiveField] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const profileInputRef = useRef(null);
  const [fieldId] = useState(() => Math.random().toString(36).slice(2));

  const [profilePicFile, setProfilePicFile] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState('');
  const [formData, setFormData] = useState(emptyForm);

  // Clear form every time modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData(emptyForm);
      setErrors({});
      setRole('user');
      setSubmitSuccess(false);
      setProfilePicFile(null);
      setProfilePicPreview('');
      setActiveField(null);
    }
  }, [isOpen]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Pre-fill name & email when switching to expert and user is logged in
  useEffect(() => {
    if (role === 'expert' && loggedInUser) {
      setFormData(prev => ({
        ...prev,
        name: loggedInUser.name || prev.name,
        email: loggedInUser.email || prev.email,
      }));
    }
  }, [role, loggedInUser]);

  if (!isOpen) return null;

  const isRtl = language === 'ur';
  const isUserLoggedIn = !!loggedInUser;

  const handleInputChange = (e) => {
    const { name: rawName, value } = e.target;
    const name = rawName.includes('-') ? rawName.split('-')[0] : rawName;
    if (name === 'cnic') {
      const digits = value.replace(/\D/g, '');
      let formatted = digits;
      if (digits.length > 5) formatted = digits.slice(0, 5) + '-' + digits.slice(5);
      if (digits.length > 12) formatted = digits.slice(0, 5) + '-' + digits.slice(5, 12) + '-' + digits.slice(12, 13);
      setFormData(prev => ({ ...prev, cnic: formatted }));
      if (errors.cnic) setErrors(prev => ({ ...prev, cnic: null }));
      return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const handleFileChange = (idx, type, file) => {
    const list = [...formData[type]];
    list[idx].doc = file;
    setFormData({ ...formData, [type]: list });
    const errKey = type === 'education' ? 'educationDoc' : 'experienceDoc';
    if (errors[errKey]) setErrors(prev => ({ ...prev, [errKey]: null }));
  };

  const handleNestedInputChange = (idx, type, field, value) => {
    const list = [...formData[type]];
    list[idx][field] = value;
    setFormData({ ...formData, [type]: list });
  };

  const handleProfilePic = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert(t('reg_photo_too_large')); return; }
    setProfilePicFile(file);
    setProfilePicPreview(URL.createObjectURL(file));
  };

  const addItem = (type) => {
    const newItem = type === 'education'
      ? { degree: '', institute: '', doc: null }
      : { title: '', company: '', doc: null };
    setFormData({ ...formData, [type]: [...formData[type], newItem] });
  };

  const removeItem = (type, idx) => {
    if (type === 'education' && formData.education.length === 1) return;
    if (type === 'experienceList' && formData.experienceList.length === 1) return;
    setFormData({ ...formData, [type]: formData[type].filter((_, i) => i !== idx) });
  };

  const validate = () => {
    let errs = {};
    if (!formData.name.trim()) errs.name = t('nameRequired');
    if (!formData.email.includes('@')) errs.email = t('invalidEmail');
    if (!isUserLoggedIn || role !== 'expert') {
      if (formData.password.length < 6) errs.password = t('minPassword');
      if (formData.password !== formData.confirmPassword) errs.confirmPassword = t('passwordMismatch');
    }
    if (role === 'expert') {
      if (!formData.cnic.trim()) {
        errs.cnic = t('reg_cnic_required');
      } else {
        const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
        if (!cnicRegex.test(formData.cnic)) errs.cnic = t('reg_cnic_format');
      }
      if (!formData.expertise.trim()) errs.expertise = t('specializationRequired');
      if (!formData.education[0].degree.trim() || !formData.education[0].institute.trim()) {
        errs.education = t('reg_edu_required');
      }
      const missingEduDocs = formData.education.filter(e => (e.degree.trim() || e.institute.trim()) && !e.doc);
      if (missingEduDocs.length > 0) errs.educationDoc = t('reg_edu_doc_error');
      const filledExp = formData.experienceList.filter(e => e.title.trim() || e.company.trim());
      if (filledExp.filter(e => !e.doc).length > 0) errs.experienceDoc = t('reg_exp_doc_error');
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      let profilePicBase64 = '';
      if (profilePicFile) profilePicBase64 = await fileToBase64(profilePicFile);

      const educationWithDocs = await Promise.all(
        formData.education.filter(e => e.degree || e.institute).map(async ({ degree, institute, doc }) => ({
          degree: degree.trim(), institute: institute.trim(),
          docBase64: doc ? await fileToBase64(doc) : '',
          docName: doc ? doc.name : '',
        }))
      );

      const experienceWithDocs = await Promise.all(
        formData.experienceList.filter(e => e.title || e.company).map(async ({ title, company, doc }) => ({
          title: title.trim(), company: company.trim(),
          docBase64: doc ? await fileToBase64(doc) : '',
          docName: doc ? doc.name : '',
        }))
      );

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: isUserLoggedIn && role === 'expert' ? 'EXISTING_USER_ACCOUNT' : formData.password,
        role,
        ...(role === 'expert' && {
          cnic: formData.cnic.trim(),
          expertise: formData.expertise.trim(),
          yearsExperience: formData.yearsExperience,
          socialLink: formData.socialLink.trim(),
          profilePic: profilePicBase64,
          education: educationWithDocs,
          experienceList: experienceWithDocs,
        }),
      };

      const res = await axios.post('http://localhost:3000/api/auth/register', payload, {
        headers: { 'Content-Type': 'application/json' },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      });

      if (res.data.success) setSubmitSuccess(true);
    } catch (err) {
      console.error('Register error:', err.response?.data || err.message);
      setErrors({ form: err.response?.data?.message || t('serverError') });
    } finally {
      setLoading(false);
    }
  };

  // ── Success screen ──
  if (submitSuccess) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 sm:p-12 max-w-md w-full text-center border border-gray-100 dark:border-slate-800 mx-3">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-5 sm:mb-6">
            <FaCheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white mb-3">
            {role === 'expert' ? t('reg_app_submitted') : t('reg_account_created')}
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-6 sm:mb-8">
            {role === 'expert' ? t('reg_app_submitted_msg') : t('reg_account_created_msg')}
          </p>
          <button
            onClick={() => { setSubmitSuccess(false); onClose(); openLogin(); }}
            className="w-full bg-green-800 text-white font-bold py-3 sm:py-3.5 rounded-xl hover:bg-green-700 transition-all active:scale-95"
          >
            {role === 'expert' ? t('reg_got_it') : t('reg_go_to_login')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-3 sm:p-4"
      onClick={onClose}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Modal: single-column on mobile, two-column on md+ */}
      <div
        className="bg-white dark:bg-slate-900 w-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative max-h-[96vh]"
        onClick={e => e.stopPropagation()}
      >

        {/* Close button — always visible */}
        <button
          onClick={onClose}
          className={`absolute top-3 ${isRtl ? 'left-3' : 'right-3'} z-50 w-8 h-8 flex items-center justify-center rounded-full bg-white/80 dark:bg-slate-800/80 text-gray-400 hover:text-gray-700 dark:hover:text-white shadow-sm transition-colors`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* ── FORM PANEL ── */}
        {/* Mobile: full width, scrollable. Desktop: half width. */}
        <div className="w-full md:w-1/2 p-5 sm:p-6 lg:p-10 overflow-y-auto">

          {/* Header */}
          <header className="mb-5 sm:mb-8 mt-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tight">
              {t('Register')}
            </h2>
            <p className="text-gray-500 text-sm">{t('selectRole')}</p>
          </header>

          {/* Role toggle */}
          <div className="flex gap-3 mb-5 sm:mb-8">
            <button
              type="button"
              onClick={() => setRole('user')}
              className={`flex-1 py-2.5 sm:py-3 px-3 rounded-xl font-bold transition-all text-sm border-2 ${role === 'user' ? 'bg-gray-100 border-gray-200 text-slate-800 dark:bg-slate-700 dark:border-slate-600 dark:text-white' : 'bg-transparent border-transparent text-gray-400'}`}
            >
              {t('signupAsUser')}
            </button>
            <button
              type="button"
              onClick={() => setRole('expert')}
              className={`flex-1 py-2.5 sm:py-3 px-3 rounded-xl font-bold transition-all text-sm ${role === 'expert' ? 'bg-green-700 text-white shadow-lg' : 'bg-gray-100 dark:bg-slate-800 text-gray-400'}`}
            >
              {t('signupAsExpert')}
            </button>
          </div>

          {/* Existing-account banner */}
          {isUserLoggedIn && role === 'expert' && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3 mb-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                {(loggedInUser.name || 'U')[0].toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-bold text-green-800 dark:text-green-400">{t('reg_existing_account_banner')}</p>
                <p className="text-[10px] text-green-600">{t('reg_existing_account_sub')}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
            {errors.form && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 text-red-600 p-3 rounded-xl text-xs font-bold">
                {errors.form}
              </div>
            )}

            {/* Profile pic (expert only) */}
            {role === 'expert' && (
              <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-slate-800 rounded-xl border-2 border-dashed border-gray-200 dark:border-slate-700">
                <div
                  className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-gray-200 flex-shrink-0 overflow-hidden border-2 border-green-600 flex items-center justify-center cursor-pointer"
                  onClick={() => profileInputRef.current.click()}
                >
                  {profilePicPreview
                    ? <img src={profilePicPreview} className="w-full h-full object-cover" alt="preview" />
                    : <FaCamera className="text-gray-400" size={18} />}
                </div>
                <div>
                  <button type="button" onClick={() => profileInputRef.current.click()} className="text-xs font-bold text-green-700 uppercase hover:underline">
                    {profilePicPreview ? t('reg_change_picture') : t('reg_upload_profile')}
                  </button>
                  <p className="text-[10px] text-gray-400 mt-0.5">{t('reg_photo_optional')}</p>
                  {profilePicPreview && <p className="text-[10px] text-green-600 font-bold mt-0.5">✅ {t('reg_photo_selected')}</p>}
                  <input type="file" ref={profileInputRef} hidden accept="image/*" onChange={handleProfilePic} />
                </div>
              </div>
            )}

            <InputField label={t('fullName')} name="name" placeholder={t('reg_name_placeholder')} value={formData.name}
              onChange={handleInputChange} error={errors.name} onFocus={setActiveField} onBlur={setActiveField}
              isActive={activeField === 'name'} readOnly={isUserLoggedIn && role === 'expert'}
              prefillNote={isUserLoggedIn && role === 'expert' ? t('reg_prefilled') : ''}
              fieldId={fieldId} />

            <InputField label={t('emailAddress')} name="email" placeholder={t('reg_email_placeholder')} value={formData.email}
              onChange={handleInputChange} error={errors.email} onFocus={setActiveField} onBlur={setActiveField}
              isActive={activeField === 'email'} readOnly={isUserLoggedIn && role === 'expert'}
              prefillNote={isUserLoggedIn && role === 'expert' ? t('reg_prefilled') : ''}
              fieldId={fieldId} />

            {!(isUserLoggedIn && role === 'expert') && (
              /* Stack on mobile, side-by-side on sm+ */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField label={t('password')} name="password" type="password" placeholder="••••••••" value={formData.password}
                  onChange={handleInputChange} error={errors.password} onFocus={setActiveField} onBlur={setActiveField}
                  isActive={activeField === 'password'} fieldId={fieldId} />
                <InputField label={t('confirmPassword')} name="confirmPassword" type="password" placeholder="••••••••" value={formData.confirmPassword}
                  onChange={handleInputChange} error={errors.confirmPassword} onFocus={setActiveField} onBlur={setActiveField}
                  isActive={activeField === 'confirmPassword'} fieldId={fieldId} />
              </div>
            )}

            {/* Expert-only fields */}
            {role === 'expert' && (
              <div className="space-y-5">
                <InputField label={t('specialization')} name="expertise" placeholder={t('reg_specialization_placeholder')} value={formData.expertise}
                  onChange={handleInputChange} error={errors.expertise} onFocus={setActiveField} onBlur={setActiveField}
                  isActive={activeField === 'expertise'} fieldId={fieldId} />

                <div>
                  <InputField label={t('reg_cnic_label')} name="cnic" placeholder="12345-1234567-1" value={formData.cnic}
                    onChange={handleInputChange} error={errors.cnic} onFocus={setActiveField} onBlur={setActiveField}
                    isActive={activeField === 'cnic'} fieldId={fieldId} />
                  <p className="text-[10px] text-gray-400 mt-1">{t('reg_cnic_hint')}</p>
                </div>

                <InputField label={t('reg_years_exp')} name="yearsExperience" placeholder={t('reg_years_exp_placeholder')} value={formData.yearsExperience}
                  onChange={handleInputChange} onFocus={setActiveField} onBlur={setActiveField}
                  isActive={activeField === 'yearsExperience'} fieldId={fieldId} />

                {/* Education */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase">
                        {t('reg_education_title')} <span className="text-red-500">*</span>
                      </h4>
                      <p className="text-[10px] text-gray-400">{t('reg_education_hint')}</p>
                    </div>
                    <button type="button" onClick={() => addItem('education')} className="text-green-700 bg-green-50 dark:bg-green-900/20 p-1.5 rounded-full hover:bg-green-100">
                      <FaPlus size={12} />
                    </button>
                  </div>

                  {errors.educationDoc && (
                    <div className="bg-red-50 border border-red-200 text-red-600 p-2 rounded-lg text-[10px] font-bold">{errors.educationDoc}</div>
                  )}

                  {formData.education.map((edu, idx) => (
                    <div key={idx} className={`p-3 sm:p-4 rounded-xl border relative transition-colors ${
                      edu.doc ? 'bg-green-50 dark:bg-green-900/10 border-green-200'
                      : (edu.degree || edu.institute) ? 'bg-red-50 dark:bg-red-900/10 border-red-200'
                      : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700'}`}>
                      {idx > 0 && (
                        <button type="button" onClick={() => removeItem('education', idx)} className={`absolute top-2 ${isRtl ? 'left-2' : 'right-2'} text-red-400 hover:text-red-600`}>
                          <FaTrash size={12} />
                        </button>
                      )}
                      {/* Stack on mobile, side-by-side on sm+ */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                        <input
                          placeholder={t('reg_edu_university')} autoComplete="off" readOnly
                          onFocus={(e) => e.target.removeAttribute('readonly')}
                          className="bg-white dark:bg-slate-700 dark:text-white p-2 text-xs rounded border border-gray-200 dark:border-slate-600 outline-none focus:border-green-500 w-full"
                          value={edu.institute}
                          onChange={e => handleNestedInputChange(idx, 'education', 'institute', e.target.value)}
                        />
                        <input
                          placeholder={t('reg_edu_degree')} autoComplete="off" readOnly
                          onFocus={(e) => e.target.removeAttribute('readonly')}
                          className="bg-white dark:bg-slate-700 dark:text-white p-2 text-xs rounded border border-gray-200 dark:border-slate-600 outline-none focus:border-green-500 w-full"
                          value={edu.degree}
                          onChange={e => handleNestedInputChange(idx, 'education', 'degree', e.target.value)}
                        />
                      </div>
                      <label className={`flex items-center gap-2 cursor-pointer text-[10px] font-bold px-3 py-2 rounded-lg border-2 transition-all
                        ${edu.doc ? 'text-green-700 border-green-300 bg-green-50 dark:bg-green-900/20' : 'text-red-500 border-red-300 border-dashed bg-white dark:bg-slate-700'}`}>
                        <FaFileAlt size={11} />
                        <span className="truncate">{edu.doc ? edu.doc.name : `📎 ${t('reg_edu_doc_required')}`}</span>
                        <input type="file" hidden accept="image/*,.pdf" onChange={e => handleFileChange(idx, 'education', e.target.files[0])} />
                      </label>
                      {(edu.degree || edu.institute) && !edu.doc && (
                        <p className="text-red-500 text-[9px] font-bold mt-1">{t('reg_edu_doc_hint')}</p>
                      )}
                    </div>
                  ))}
                  {errors.education && <p className="text-red-500 text-[10px] font-bold">{errors.education}</p>}
                </div>

                {/* Experience */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-black text-slate-800 dark:text-white uppercase">
                        {t('reg_exp_title')} <span className="text-gray-400 font-normal normal-case text-[10px]">({t('reg_exp_subtitle')})</span>
                      </h4>
                    </div>
                    <button type="button" onClick={() => addItem('experienceList')} className="text-green-700 bg-green-50 dark:bg-green-900/20 p-1.5 rounded-full hover:bg-green-100">
                      <FaPlus size={12} />
                    </button>
                  </div>

                  {errors.experienceDoc && (
                    <div className="bg-red-50 border border-red-200 text-red-600 p-2 rounded-lg text-[10px] font-bold">❌ {errors.experienceDoc}</div>
                  )}

                  {formData.experienceList.map((exp, idx) => (
                    <div key={idx} className={`p-3 sm:p-4 rounded-xl border relative transition-colors ${
                      exp.doc ? 'bg-green-50 dark:bg-green-900/10 border-green-200'
                      : (exp.title || exp.company) ? 'bg-red-50 dark:bg-red-900/10 border-red-200'
                      : 'border border-dashed border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800'}`}>
                      {(formData.experienceList.length > 1 || idx > 0) && (
                        <button type="button" onClick={() => removeItem('experienceList', idx)} className={`absolute top-2 ${isRtl ? 'left-2' : 'right-2'} text-red-400 hover:text-red-600`}>
                          <FaTrash size={12} />
                        </button>
                      )}
                      {/* Stack on mobile, side-by-side on sm+ */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                        <input
                          placeholder={t('reg_exp_company')} autoComplete="off" readOnly
                          onFocus={(e) => e.target.removeAttribute('readonly')}
                          className="bg-white dark:bg-slate-700 dark:text-white p-2 text-xs rounded border border-gray-200 dark:border-slate-600 outline-none focus:border-green-500 w-full"
                          value={exp.company}
                          onChange={e => handleNestedInputChange(idx, 'experienceList', 'company', e.target.value)}
                        />
                        <input
                          placeholder={t('reg_exp_job')} autoComplete="off" readOnly
                          onFocus={(e) => e.target.removeAttribute('readonly')}
                          className="bg-white dark:bg-slate-700 dark:text-white p-2 text-xs rounded border border-gray-200 dark:border-slate-600 outline-none focus:border-green-500 w-full"
                          value={exp.title}
                          onChange={e => handleNestedInputChange(idx, 'experienceList', 'title', e.target.value)}
                        />
                      </div>
                      <label className={`flex items-center gap-2 cursor-pointer text-[10px] font-bold px-3 py-2 rounded-lg border-2 transition-all
                        ${exp.doc ? 'text-green-700 border-green-300 bg-green-50 dark:bg-green-900/20'
                        : (exp.title || exp.company) ? 'text-red-500 border-red-300 border-dashed bg-white dark:bg-slate-700'
                        : 'text-gray-400 border-gray-200 border-dashed bg-white dark:bg-slate-700'}`}>
                        <FaFileAlt size={11} />
                        <span className="truncate">
                          {exp.doc ? exp.doc.name
                            : (exp.title || exp.company) ? `📎 ${t('reg_exp_doc_required')}`
                            : `📎 ${t('reg_exp_doc_optional')}`}
                        </span>
                        <input type="file" hidden accept="image/*,.pdf" onChange={e => handleFileChange(idx, 'experienceList', e.target.files[0])} />
                      </label>
                      {(exp.title || exp.company) && !exp.doc && (
                        <p className="text-red-500 text-[9px] font-bold mt-1">⚠️ {t('reg_edu_doc_hint')}</p>
                      )}
                    </div>
                  ))}
                </div>

                <InputField label={t('reg_linkedin')} name="socialLink" placeholder={t('reg_linkedin_placeholder')} value={formData.socialLink}
                  onChange={handleInputChange} onFocus={setActiveField} onBlur={setActiveField}
                  isActive={activeField === 'socialLink'} fieldId={fieldId} />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-800 text-white font-bold py-3.5 sm:py-4 rounded-xl hover:bg-green-700 transition-all shadow-xl active:scale-[0.98] disabled:opacity-50 mt-2"
            >
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    {t('authProgress')}
                  </span>
                : role === 'expert' ? t('reg_submit_application') : t('ctaBtn')
              }
            </button>

            <p className="text-center text-sm text-gray-500 pb-2">
              {t('alreadyHaveAccount')}{' '}
              <button type="button" onClick={openLogin} className="text-green-700 font-bold hover:underline">
                {t('Login')}
              </button>
            </p>
          </form>
        </div>

        {/* ── RIGHT IMAGE PANEL (desktop only) ── */}
        <div className="hidden md:flex md:w-1/2 bg-slate-900 relative p-12 flex-col justify-center overflow-hidden">
          <div className="absolute inset-0">
            <img src={login_image} className="w-full h-full object-cover opacity-20" alt="Farming" />
            <div className="absolute inset-0 bg-gradient-to-br from-green-950/90 to-slate-900" />
          </div>
          <div className="relative z-10">
            <h3 className="text-5xl font-black text-white leading-tight">
              LeafGuard<br />
              <span className="text-green-500">{role === 'expert' ? t('expertGuidanceTitle') : t('heroSub')}</span>
            </h3>
            <div className="h-1.5 w-20 bg-green-500 my-6" />
            <p className="text-gray-300 text-lg max-w-md leading-relaxed">
              {role === 'expert' ? t('expertGuidanceText') : t('description')}
            </p>
          </div>
        </div>

        {/* ── MOBILE brand strip ── */}
        <div className="md:hidden flex items-center justify-center gap-2 py-2.5 bg-green-950 flex-shrink-0">
          <span className="text-green-400 font-black text-sm tracking-wide">LeafGuard</span>
          <span className="text-white/40 text-xs">·</span>
          <span className="text-white/50 text-xs">{role === 'expert' ? t('expertGuidanceTitle') : t('heroSub')}</span>
        </div>
      </div>
    </div>
  );
};

export default RegisterModal;