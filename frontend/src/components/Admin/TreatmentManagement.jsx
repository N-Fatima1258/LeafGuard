import React, { useState, useEffect, useCallback, useContext } from 'react';
import axios from 'axios';
import { FaPlus, FaTrash, FaEdit, FaTimes, FaSearch } from 'react-icons/fa';
import LoadingSpinner from '../shared/LoadingSpinner';
import { AppContext } from '../../context/AppContext';

const emptyForm = { diseaseClass: '', diseaseName: '', leafCondition: '', organicTreatment: '', culturalControl: '', chemicalTreatment: '' };
const FIELD_KEYS = ['diseaseName', 'leafCondition', 'organicTreatment', 'culturalControl', 'chemicalTreatment'];

// Fallback list — used if /api/predict/classes fails or returns empty,
// so the dropdown is never blank. Keep this in sync with ai_services/classes.json
const FALLBACK_CLASSES = [
  "Pepper__bell___Bacterial_spot",
  "Pepper__bell___healthy",
  "Potato___Early_blight",
  "Potato___Late_blight",
  "Potato___healthy",
  "Tomato_Bacterial_spot",
  "Tomato_Early_blight",
  "Tomato_Late_blight",
  "Tomato_Leaf_Mold",
  "Tomato_Septoria_leaf_spot",
  "Tomato_Spider_mites_Two_spotted_spider_mite",
  "Tomato__Target_Spot",
  "Tomato__Tomato_YellowLeaf__Curl_Virus",
  "Tomato__Tomato_mosaic_virus",
  "Tomato_healthy",
  "not_a_leaf"
];

const AutoField = ({ label, name, value, onChange }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [show, setShow] = useState(false);

  const fetchSuggestions = useCallback(async (q) => {
    if (!q.trim()) { setSuggestions([]); return; }
    try {
      const res = await axios.get('http://localhost:3000/api/treatments/suggest', { params: { field: name, q } });
      if (res.data.success) setSuggestions(res.data.suggestions);
    } catch { /* ignore */ }
  }, [name]);

  useEffect(() => {
    const timer = setTimeout(() => fetchSuggestions(value), 300);
    return () => clearTimeout(timer);
  }, [value, fetchSuggestions]);

  return (
    <div className="relative">
      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">{label} *</label>
      <textarea
        rows={name === 'diseaseName' ? 1 : 3}
        value={value}
        onChange={e => { onChange(e.target.value); setShow(true); }}
        onFocus={() => setShow(true)}
        onBlur={() => setTimeout(() => setShow(false), 150)}
        className="w-full px-3 py-2 rounded-lg border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white focus:border-green-600 outline-none text-sm resize-none"
      />
      {show && suggestions.length > 0 && (
        <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border-2 border-gray-200 dark:border-slate-700 rounded-lg shadow-xl max-h-40 overflow-y-auto">
          {suggestions.map((s, i) => (
            <button
              type="button"
              key={i}
              onMouseDown={() => { onChange(s); setShow(false); }}
              className="block w-full text-left px-3 py-2 text-xs hover:bg-green-50 dark:hover:bg-slate-800 border-b last:border-0 dark:border-slate-800"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const TreatmentManagement = () => {
  const { t, language } = useContext(AppContext);
  const isRTL = language === 'ur';

  const [treatments, setTreatments] = useState([]);
  const [classNamesList, setClassNamesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const usedClasses = treatments.map(tr => tr.diseaseClass);
  const availableClasses = classNamesList.filter(c => c !== 'not_a_leaf' && (editingId ? true : !usedClasses.includes(c)));

  const fetchTreatments = useCallback(async (q = '') => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:3000/api/treatments/all', { params: q ? { search: q } : {} });
      if (res.data.success) setTreatments(res.data.treatments);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    axios.get('http://localhost:3000/api/predict/classes')
      .then(res => {
        if (res.data.success && Array.isArray(res.data.classes) && res.data.classes.length > 0) {
          setClassNamesList(res.data.classes);
        } else {
          console.warn('Classes endpoint returned no classes, using fallback list.');
          setClassNamesList(FALLBACK_CLASSES);
        }
      })
      .catch(err => {
        console.error('Failed to load classes, using fallback list:', err.response?.status, err.response?.data || err.message);
        setClassNamesList(FALLBACK_CLASSES);
      });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchTreatments(search), search ? 350 : 0);
    return () => clearTimeout(timer);
  }, [search, fetchTreatments]);

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowModal(true); };
  const openEdit = (tr) => {
    setForm({ diseaseClass: tr.diseaseClass, diseaseName: tr.diseaseName, leafCondition: tr.leafCondition, organicTreatment: tr.organicTreatment, culturalControl: tr.culturalControl, chemicalTreatment: tr.chemicalTreatment });
    setEditingId(tr._id);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (FIELD_KEYS.some(k => !form[k].trim()) || (!editingId && !form.diseaseClass)) {
      alert(t('tm_all_fields_required'));
      return;
    }
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      if (editingId) {
        await axios.put(`http://localhost:3000/api/treatments/${editingId}`, form, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.post('http://localhost:3000/api/treatments/add', form, { headers: { Authorization: `Bearer ${token}` } });
      }
      setShowModal(false);
      fetchTreatments(search);
    } catch (err) {
      alert(err.response?.data?.error || t('tm_save_failed'));
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('tm_delete_confirm'))) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:3000/api/treatments/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchTreatments(search);
    } catch (err) { console.error(err); }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="p-3 sm:p-4 md:p-8 space-y-4 sm:space-y-6">
      <div className="flex justify-between items-center gap-3 flex-wrap">
        <h2 className="text-xl sm:text-2xl font-bold dark:text-white">{t('tm_title')}</h2>
        <button onClick={openAdd} className="flex items-center gap-2 bg-green-600 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold hover:bg-green-700 shadow-lg active:scale-95 transition-all text-sm">
          <FaPlus size={13} /> {t('tm_add_btn')}
        </button>
      </div>

      <div className="relative">
        <FaSearch className={`absolute ${isRTL ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400`} size={14} />
        <input
          type="text"
          placeholder={t('tm_search_placeholder')}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 rounded-xl border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 dark:text-white focus:border-green-600 outline-none text-sm`}
        />
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border dark:border-slate-800 shadow-sm">
        {loading && <LoadingSpinner message={t('tm_loading')} inline />}
        {!loading && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-sm">
                <tr>
                  <th className="p-4">{t('tm_col_disease')}</th>
                  <th className="p-4">{t('tm_col_leaf_condition')}</th>
                  <th className="p-4 text-center">{t('tm_col_actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                {treatments.map(tr => (
                  <tr key={tr._id} className="dark:text-white hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="p-4 font-medium">{isRTL && tr.diseaseName_ur ? tr.diseaseName_ur : tr.diseaseName}</td>
                    <td className="p-4 text-sm text-gray-500 dark:text-gray-400 max-w-md truncate">{isRTL && tr.leafCondition_ur ? tr.leafCondition_ur : tr.leafCondition}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(tr)} className="flex items-center gap-1.5 text-blue-500 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 px-3 py-2 rounded-lg text-sm font-medium">
                          <FaEdit size={13} /> {t('tm_edit_btn')}
                        </button>
                        <button onClick={() => handleDelete(tr._id)} className="flex items-center gap-1.5 text-red-500 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 px-3 py-2 rounded-lg text-sm font-medium">
                          <FaTrash size={13} /> {t('tm_delete_btn')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {treatments.length === 0 && <p className="text-center text-gray-400 py-16">{t('tm_no_records')}</p>}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="bg-gradient-to-r from-green-700 to-green-600 p-4 sm:p-6 flex items-center justify-between sticky top-0 z-10">
              <h2 className="text-lg sm:text-xl font-black text-white">{editingId ? t('tm_modal_edit_title') : t('tm_modal_add_title')}</h2>
              <button onClick={() => setShowModal(false)} className="text-white/70 hover:text-white"><FaTimes size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">{t('tm_field_disease_class')} *</label>
                <select
                  value={form.diseaseClass}
                  disabled={!!editingId}
                  onChange={e => setForm({ ...form, diseaseClass: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white text-sm disabled:opacity-60"
                >
                  <option value="">{t('tm_select_class_placeholder')}</option>
                  {availableClasses.map(c => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              {FIELD_KEYS.map(key => (
                <AutoField
                  key={key}
                  name={key}
                  label={t(`tm_field_${key}`)}
                  value={form[key]}
                  onChange={(v) => setForm(f => ({ ...f, [key]: v }))}
                />
              ))}
              <button type="submit" disabled={saving} className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-xl transition-all">
                {saving ? t('saving') : editingId ? t('tm_update_btn') : t('tm_add_btn')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TreatmentManagement;