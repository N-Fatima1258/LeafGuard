import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardNavbar from '../../components/DashboardLayouts/DashboardNavbar';
import { AppContext } from '../../context/AppContext';
import AdminSidebar from '../../components/DashboardLayouts/AdminSidebar';
import AdminAnalysis from '../../components/Admin/DashboardAnalysis';
import ExpertApproval from '../../components/Admin/ExpertApproval';
import AddBlog from '../../components/Admin/BlogManagement';
import AdminGuideHelp from '../../components/Admin/GuideHelp';
import AdminPaymentSetup from '../../components/Admin/AdminPaymentSetup';
import AdminFeedback from '../../components/Admin/AdminFeedback';
import TreatmentManagement from '../../components/Admin/TreatmentManagement';
import AdminReceivedPayments from '../../components/Admin/AdminReceivedPayments';

const AdminDashboard = () => {
  const { language } = useContext(AppContext);
  const isRTL = language === 'ur';

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="flex min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors duration-300"
    >
      <AdminSidebar />

      {/* On mobile: no sidebar offset, add top padding for the mobile top bar.
          On lg+: offset by sidebar width */}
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
              <Route index element={<Navigate to="analysis" replace />} />
              <Route path="analysis"        element={<AdminAnalysis />} />
              <Route path="expert-approval" element={<ExpertApproval />} />
              <Route path="add-blogs"       element={<AddBlog />} />
              <Route path="payment-setup"   element={<AdminPaymentSetup />} />
              <Route path="received-payments" element={<AdminReceivedPayments />} />
              <Route path="feedback"        element={<AdminFeedback />} />
              <Route path="help"            element={<AdminGuideHelp />} />
              <Route path="treatments"      element={<TreatmentManagement />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;