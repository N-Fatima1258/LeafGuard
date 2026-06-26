import React, { useContext } from 'react';
import { AppContext } from '../../../context/AppContext';

const Values = () => {
  const { t } = useContext(AppContext);

  const cardData = [
    {
      title: t('value1Title'),
      desc: t('value1Desc'),
      color: "bg-blue-100 text-blue-700",
      darkColor: "dark:bg-blue-900/40 dark:text-blue-300"
    },
    {
      title: t('value2Title'),
      desc: t('value2Desc'),
      color: "bg-teal-100 text-teal-700",
      darkColor: "dark:bg-teal-900/40 dark:text-teal-300"
    },
    {
      title: t('value3Title'),
      desc: t('value3Desc'),
      color: "bg-orange-100 text-orange-700",
      darkColor: "dark:bg-orange-900/40 dark:text-orange-300"
    },
    {
      title: t('value4Title'),
      desc: t('value4Desc'),
      color: "bg-pink-100 text-pink-700",
      darkColor: "dark:bg-pink-900/40 dark:text-pink-300"
    }
  ];

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white dark:bg-slate-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-10 sm:mb-12 md:mb-16 uppercase tracking-widest">
          {t('valuesTitle')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6 cursor-pointer">
          {cardData.map((item, index) => (
            <div
              key={index}
              className={`flex flex-col ${item.color} ${item.darkColor} rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm border border-transparent hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-default`}
            >
              <div className="p-6 sm:p-7 md:p-8 flex flex-col items-center text-center cursor-pointer">
                <h3 className="text-lg sm:text-xl font-extrabold uppercase leading-tight tracking-tighter mb-3 sm:mb-4">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm font-medium leading-relaxed opacity-90">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Values;