import React, { useContext } from 'react';
import { AppContext } from '../../../context/AppContext';

const CTA = ({ onOpenRegister }) => {
  const { t } = useContext(AppContext);

  return (
    <section className="py-14 sm:py-20 md:py-24 bg-gradient-to-br from-green-300 via-white-800 to-green-300 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">

        {/* Heading */}
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-green leading-tight mb-4 sm:mb-6 tracking-tight">
          {t('ctaTitle')}
        </h2>

        {/* Sub-text */}
        <p className="text-base sm:text-lg md:text-xl text-green-800/100 mb-7 sm:mb-10 max-w-2xl mx-auto font-medium px-2">
          {t('ctaSub')}
        </p>

        {/* Button */}
        <div className="flex justify-center">
          <button
            onClick={onOpenRegister}
            className="group relative px-8 sm:px-12 py-3.5 sm:py-4 bg-green-800 text-white font-bold text-base sm:text-lg rounded-full transition-all duration-300 hover:bg-green-700 shadow-xl hover:shadow-green-500/20 active:scale-95 overflow-hidden"
          >
            <span className="relative z-10">{t('ctaBtn')}</span>
            <div className="absolute inset-0 bg-green-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>
        </div>

      </div>
    </section>
  );
};

export default CTA;