import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/authContext';
import Navbar from './components/Navbar';
import Home from './pages/Home/Home';
import AboutUs from './pages/About/AboutUs';
import BlogSection from './pages/Blogs/BlogSection';
import BlogDetails from './pages/Blogs/BlogDetails';
import ContactUs from './pages/Contact/ContactUs';
import Footer from './components/Footer';
import AdminDashboard from './pages/Dashboards/AdminDashboard';
import UserDashboard from './pages/Dashboards/UserDashboard';
import ExpertDashboard from './pages/Dashboards/ExpertDashboard';
import TreatmentDetail from './components/User/TreatmentDetails';
import LoadingSpinner from './components/shared/LoadingSpinner';
import ProfileSettings from './components/shared/ProfileSettings';
import ProtectedRoute from './context/ProtectedRoute';
import PaymentResult from './pages/PaymentResult';

const AppRoutes = () => {
  const { loading: authLoading } = useAuth();
  const location = useLocation();

  const isDashboard =
    location.pathname.startsWith('/admin-dashboard') ||
    location.pathname.startsWith('/user-dashboard') ||
    location.pathname.startsWith('/expert-dashboard') ||
    location.pathname.startsWith('/redirecting');

  if (authLoading) {
    return <LoadingSpinner message="Loading LeafGuard..." />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      {!isDashboard && <Navbar />}

      <main className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/blogs" element={<BlogSection />} />
          <Route path="/blog/:id" element={<BlogDetails />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/treatment/:diseaseClass" element={<TreatmentDetail />} />
          <Route path="/payment-result" element={<PaymentResult />} />

          {/* Profile Settings - Protected */}
          <Route
            path="/profile-settings"
            element={
              <ProtectedRoute allowedRoles={['user', 'admin', 'expert']}>
                <ProfileSettings />
              </ProtectedRoute>
            }
          />

          {/* Admin Dashboard — all sub-routes handled inside AdminDashboard */}
          <Route
            path="/admin-dashboard/*"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* User Dashboard */}
          <Route
            path="/user-dashboard/*"
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <UserDashboard />
              </ProtectedRoute>
            }
          />

          {/* Expert Dashboard */}
          <Route
            path="/expert-dashboard/*"
            element={
              <ProtectedRoute allowedRoles={['expert']}>
                <ExpertDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback (must be last) */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isDashboard && <Footer />}
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;