import React, { useContext } from 'react';
import { AppContext } from '../../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import AboutImg from '../../../assets/About.png';

const AboutHero = () => {
  const { t } = useContext(AppContext);
  const navigate = useNavigate();

  return (
    <section className="bg-white dark:bg-slate-950 transition-colors">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 py-6 sm:py-8">

        {/* Heading */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tight px-2">
            {t('aboutMainHeading')}
          </h1>
          <div className="w-20 h-1 bg-green-500 mx-auto mt-4"></div>
        </div>

        {/* Hero Card */}
        <div className="relative min-h-[420px] sm:min-h-[500px] rounded-2xl sm:rounded-[2rem] overflow-hidden shadow-2xl flex items-end sm:items-center bg-slate-100 dark:bg-slate-900">

          {/* 1. Clear background image — hidden on mobile, shown sm+ */}
          <div
            className="absolute inset-0 z-0 hidden sm:block"
            style={{
              backgroundImage: `url(${AboutImg})`,
              backgroundPosition: 'right bottom',
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
            }}
          />

          {/* Mobile-only: full cover image */}
          <div
            className="absolute inset-0 z-0 block sm:hidden"
            style={{
              backgroundImage: `url(${AboutImg})`,
              backgroundPosition: 'center top',
              backgroundSize: 'cover',
              backgroundRepeat: 'no-repeat',
            }}
          />

          {/* 2. Blur layer */}
          <div
            className="absolute inset-0 z-10 w-full h-full"
            style={{
              backgroundImage: `url(${AboutImg})`,
              backgroundPosition: 'center',
              backgroundSize: 'cover',
              filter: 'blur(20px)',
              WebkitMaskImage: 'linear-gradient(to right, black 40%, transparent 80%)',
              maskImage: 'linear-gradient(to right, black 40%, transparent 80%)',
            }}
          />

          {/* 3. Gradient overlay — stronger on mobile for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/20 sm:bg-gradient-to-r sm:from-black/50 sm:via-black/10 sm:to-transparent z-20" />

          {/* 4. Text content */}
          <div className="relative z-30 w-full sm:max-w-2xl px-6 sm:px-12 py-8 sm:py-10 text-left text-white">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold mb-4 sm:mb-6 leading-tight drop-shadow-lg">
              {t('aboutSectionTitle')}
            </h2>

            <div className="space-y-3 sm:space-y-4 text-sm sm:text-base md:text-lg font-medium leading-relaxed drop-shadow-md">
              <p className="opacity-95">
                {t('aboutDetailedText')}
              </p>
              <p className="opacity-90">
                {t('expertGuidanceText')}
              </p>
            </div>

            <div className="mt-6 sm:mt-8">
              <button
                onClick={() => navigate('/contact')}
                className="w-full sm:w-auto px-8 sm:px-10 py-3 sm:py-4 bg-green-600 hover:bg-green-500 text-white font-black rounded-xl transition-all shadow-xl active:scale-95 uppercase tracking-widest text-xs"
              >
                {t('aboutContactBtn')}
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default AboutHero;