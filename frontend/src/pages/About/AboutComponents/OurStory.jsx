import React, { useContext } from 'react';
import { AppContext } from '../../../context/AppContext';

const OurStory = () => {
  const { t } = useContext(AppContext);

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* The Rounded Light Green Box */}
        <div className="bg-green-50 dark:bg-green-900/10 rounded-2xl sm:rounded-3xl md:rounded-[3rem] p-6 sm:p-12 md:p-20 shadow-sm border border-green-100 dark:border-green-800/30">

          <div className="max-w-4xl mx-auto text-center">

            {/* Heading */}
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white uppercase mb-6 sm:mb-8 md:mb-10 tracking-tight">
              {t('ourStoryTitle')}
            </h2>

            {/* Content */}
            <div className="space-y-5 sm:space-y-6 md:space-y-8 text-slate-700 dark:text-gray-300 text-base sm:text-lg md:text-xl leading-relaxed font-medium">
              <p>
                {t('storyMainText')}
              </p>
              <p>
                {t('storySecondaryText')}
              </p>
            </div>

            {/* Decorative divider */}
            <div className="mt-8 sm:mt-10 md:mt-12 flex justify-center">
              <div className="w-16 h-1 bg-green-500 rounded-full opacity-50"></div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default OurStory;