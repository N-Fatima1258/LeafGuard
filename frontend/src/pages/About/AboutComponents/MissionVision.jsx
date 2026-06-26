import React, { useContext } from 'react';
import { AppContext } from '../../../context/AppContext';

const MissionVision = () => {
  const { t } = useContext(AppContext);

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-12">

          {/* Mission Box */}
          <div className="p-6 sm:p-8 md:p-10 bg-green-100 rounded-2xl sm:rounded-[2.5rem] transition-all duration-500 transform hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(22,163,74,0.3)] group cursor-pointer">
            <h3 className="text-2xl sm:text-3xl font-black text-green-900 dark:text-green-400 uppercase mb-4 sm:mb-6 tracking-tight">
              {t('mission')}
            </h3>
            <p className="text-base sm:text-lg md:text-xl text-green-800 leading-relaxed font-medium opacity-90 group-hover:opacity-100 transition-opacity">
              {t('missionText')}
            </p>
          </div>

          {/* Vision Box */}
          <div className="p-6 sm:p-8 md:p-10 bg-green-100 dark:bg-green-900/30 rounded-2xl sm:rounded-[2.5rem] transition-all duration-500 transform hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] group cursor-pointer border border-green-200 dark:border-green-800">
            <h3 className="text-2xl sm:text-3xl font-black text-green-900 dark:text-green-400 uppercase mb-4 sm:mb-6 tracking-tight">
              {t('vision')}
            </h3>
            <p className="text-base sm:text-lg md:text-xl text-green-800 dark:text-green-100/80 leading-relaxed font-medium opacity-90 group-hover:opacity-100 transition-opacity">
              {t('visionText')}
            </p>
          </div>

        </div>
      </div>
    </section>
  );
};

export default MissionVision;