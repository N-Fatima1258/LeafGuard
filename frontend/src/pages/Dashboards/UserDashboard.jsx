import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import UserSidebar from '../../components/DashboardLayouts/UserSidebar';
import DashboardNavbar from '../../components/DashboardLayouts/DashboardNavbar';
import UserAnalysis from '../../components/User/UserAnalysis';
import UserHistory from '../../components/User/UserHistory';
import UserGuideHelp from '../../components/User/UserGuideHelp';
import ScanCrop from '../../components/User/ScanCrop';
import WeatherAlert from '../../components/User/WeatherAlert';
import ContactExpert from '../../components/User/ContactExpert';

const UserDashboard = () => {
  const { language } = useContext(AppContext);
  const isRTL = language === 'ur';

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="flex min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300"
    >
      <UserSidebar />

      <div className={`
        flex-1 flex flex-col min-w-0 max-w-full
        pt-[56px] lg:pt-0
        ${isRTL
          ? 'lg:pr-[220px] xl:pr-[240px]'
          : 'lg:pl-[220px] xl:pl-[240px]'}
      `}>
        <DashboardNavbar />

        <main className="p-4 sm:p-6 md:p-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-[2rem] p-5 sm:p-7 md:p-10 shadow-xl shadow-green-900/5 border border-gray-100 dark:border-slate-800 min-h-[70vh]">
            <Routes>
              <Route index element={<Navigate to="analysis" replace />} />
              <Route path="analysis" element={<UserAnalysis />} />
              <Route path="history"  element={<UserHistory />} />
              <Route path="scan"     element={<ScanCrop />} />
              <Route path="weather"  element={<WeatherAlert />} />
              <Route path="experts"  element={<ContactExpert />} />
              <Route path="help"     element={<UserGuideHelp />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;