import React, { useContext } from 'react';
import { AppContext } from '../../../context/AppContext';
import { FaBolt, FaShieldAlt, FaLeaf } from 'react-icons/fa';

const KeyFeatures = () => {
  const { t } = useContext(AppContext);

  const keys = [
    {
      icon: <FaBolt />,
      title: t('keyFeature1Title'),
      desc: t('keyFeature1Desc'),
      color: "text-amber-500",
      bg: "bg-amber-50 dark:bg-amber-900/20"
    },
    {
      icon: <FaShieldAlt />,
      title: t('keyFeature2Title'),
      desc: t('keyFeature2Desc'),
      color: "text-blue-500",
      bg: "bg-blue-50 dark:bg-blue-900/20"
    },
    {
      icon: <FaLeaf />,
      title: t('keyFeature3Title'),
      desc: t('keyFeature3Desc'),
      color: "text-green-500",
      bg: "bg-green-50 dark:bg-green-900/20"
    }
  ];

  return (
    <section className="py-10 sm:py-14 md:py-16 bg-gray-50 dark:bg-slate-900/50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 cursor-pointer">

        {/* Heading */}
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-8 sm:mb-10 md:mb-12">
          {t('keyFeaturesMainTitle')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-7 md:gap-10">
          {keys.map((item, index) => (
            <div
              key={index}
              className="flex flex-col items-center text-center p-6 sm:p-7 md:p-8 bg-white dark:bg-slate-800 rounded-2xl sm:rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 hover:scale-105 transition-all duration-300"
            >
              <div className={`text-3xl sm:text-4xl ${item.bg} ${item.color} p-4 sm:p-5 rounded-xl sm:rounded-2xl mb-4 sm:mb-6`}>
                {item.icon}
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
                {item.title}
              </h3>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default KeyFeatures;