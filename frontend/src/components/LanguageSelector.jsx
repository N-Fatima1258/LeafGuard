import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { FaGlobe } from 'react-icons/fa';

const languages = [
  { code: 'en', label: 'English' },
  { code: 'ur', label: 'اردو' },
];

const LanguageSelector = () => {
  const { language, setLanguage } = useContext(AppContext);

  return (
    <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-800 px-3 py-2 rounded-xl border border-green-100 dark:border-slate-700">
      <FaGlobe className="text-green-600 dark:text-green-400" size={14} />
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="bg-transparent text-sm font-bold focus:outline-none dark:text-white cursor-pointer"
      >
        {languages.map((lng) => (
          <option key={lng.code} value={lng.code} className="text-black">
            {lng.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;