import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import ExpertSidebar from '../../components/DashboardLayouts/ExpertSidebar';
import DashboardNavbar from '../../components/DashboardLayouts/DashboardNavbar';
import ExpertOverview from '../../components/Expert/ExpertOverview';
import ExpertQueries from '../../components/Expert/ExpertQueries';
import ExpertPayments from '../../components/Expert/ExpertPayment';
import ExpertGuideHelp from '../../components/Expert/ExpertGuideHelp';
import ExpertPaymentSetup from '../../components/Expert/ExpertPaymentSetup';

const ExpertDashboard = () => {
  const { language } = useContext(AppContext);
  const isRTL = language === 'ur';

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="flex min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300"
    >
      <ExpertSidebar />

      <div className={`
        flex-1 flex flex-col
        pt-[56px] lg:pt-0
        ${isRTL
          ? 'lg:pr-[220px] xl:pr-[240px]'
          : 'lg:pl-[220px] xl:pl-[240px]'}
      `}>
        <DashboardNavbar />

        <main className="p-4 sm:p-6 md:p-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-[2rem] p-5 sm:p-7 md:p-10 shadow-xl shadow-green-900/5 border border-gray-100 dark:border-slate-800 min-h-[70vh]">
            <Routes>
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview"      element={<ExpertOverview />} />
              <Route path="queries"       element={<ExpertQueries />} />
              <Route path="payments"      element={<ExpertPayments />} />
              <Route path="payment-setup" element={<ExpertPaymentSetup />} />
              <Route path="guide-help"    element={<ExpertGuideHelp />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ExpertDashboard;