import React, { useContext } from 'react';
import { AppContext } from '../../../context/AppContext';
import { FaMicrochip, FaSearch, FaCheckCircle, FaArrowUp } from 'react-icons/fa';

const Working = () => {
  const { t } = useContext(AppContext);

  const steps = [
    { id: 'upload',   icon: <FaArrowUp />,     title: t('step1Title'), desc: t('step1Desc') },
    { id: 'process',  icon: <FaMicrochip />,   title: t('step2Title'), desc: t('step2Desc') },
    { id: 'result',   icon: <FaSearch />,      title: t('step3Title'), desc: t('step3Desc') },
    { id: 'solution', icon: <FaCheckCircle />, title: t('step4Title'), desc: t('step4Desc') },
  ];

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white dark:bg-slate-900 transition-colors">
      <style>{`
        @keyframes slideUpDown {
          0%   { transform: translateY(25px);  opacity: 0; }
          50%  { transform: translateY(0);     opacity: 1; }
          100% { transform: translateY(-25px); opacity: 0; }
        }
        .group:hover .animate-slide-loop {
          animation: slideUpDown 1.2s infinite linear;
        }
        @keyframes pinShake {
          0%, 100% { transform: translateX(0); }
          25%      { transform: translateX(-4px) rotate(-2deg); }
          75%      { transform: translateX(4px)  rotate(2deg);  }
        }
        .group:hover .animate-pin-shake {
          animation: pinShake 0.3s infinite ease-in-out;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-10 sm:mb-12 md:mb-16">
          {t('featuresTitle')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 md:gap-8">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="group flex flex-col items-center text-center p-6 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl bg-green-50 dark:bg-slate-800 border border-transparent hover:border-green-200 transition-all duration-300 cursor-pointer"
            >
              <div className="relative overflow-hidden text-3xl sm:text-4xl text-green-600 mb-4 sm:mb-6 p-3 sm:p-4 bg-white dark:bg-slate-700 rounded-xl sm:rounded-2xl shadow-sm w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
                <div className={`transition-all duration-500 ease-out
                  ${step.id === 'upload'   ? 'animate-slide-loop' : ''}
                  ${step.id === 'process'  ? 'animate-pin-shake'  : ''}
                  ${(step.id === 'result' || step.id === 'solution') ? 'group-hover:scale-125 group-hover:rotate-12 group-hover:translate-y-[-5px]' : ''}
                `}>
                  {step.icon}
                </div>
              </div>

              <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 dark:text-white group-hover:text-green-600 transition-colors">
                {step.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Working;