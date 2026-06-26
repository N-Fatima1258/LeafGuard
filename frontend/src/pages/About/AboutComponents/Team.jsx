import React, { useContext } from 'react';
import { AppContext } from '../../../context/AppContext';
import Isha from '../../../assets/isha.jpeg';
import Shairbano from '../../../assets/Shairbano.jpg';
import Noor from '../../../assets/noor.jpeg';

const Team = () => {
  const { t } = useContext(AppContext);

  const teamMembers = [
    { name: "Isha Batool", img: Isha },
    { name: "Noor Fatima", img: Noor },
    { name: "Shairbano", img: Shairbano }
  ];

  return (
    <section className="py-14 sm:py-20 md:py-24 bg-white dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Heading */}
        <div className="text-center mb-12 sm:mb-16 md:mb-20">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
            {t('meetTeam')}
          </h2>
          <div className="w-20 h-1.5 bg-green-500 mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Team Grid */}
        <div className="flex justify-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 sm:gap-12 md:gap-16 max-w-5xl w-full">
            {teamMembers.map((member, idx) => (
              <div key={idx} className="group flex flex-col items-center">

                {/* Image Container */}
                <div className="relative mb-5 sm:mb-6 md:mb-8 cursor-pointer">
                  {/* Decorative background circle */}
                  <div className="absolute inset-0 bg-green-100 dark:bg-green-900/20 rounded-full scale-0 group-hover:scale-110 transition-transform duration-500 ease-out"></div>

                  <div className="relative w-36 h-36 sm:w-44 sm:h-44 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-transparent group-hover:border-green-500 transition-all duration-500 shadow-xl">
                    <img
                      src={member.img}
                      className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700 ease-in-out"
                      alt={member.name}
                    />
                  </div>
                </div>

                {/* Name */}
                <h4 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white transition-colors duration-300 group-hover:text-green-600 text-center">
                  {member.name}
                </h4>

              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default Team;