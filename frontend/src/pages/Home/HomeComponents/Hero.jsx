import React, { useContext, useState } from 'react';
import { AppContext } from '../../../context/AppContext';
import { useAuth } from '../../../context/authContext';
import { useNavigate } from 'react-router-dom';
import heroImg from '../../../assets/Cover.png';
import PublicScanCrop from '../../../components/User/PublicScanCrop';
import RegisterModal from '../../../context/RegisterModel';
import AuthModal from '../../../context/AuthModel';

const Hero = () => {
  const { t } = useContext(AppContext);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showPublicScan, setShowPublicScan] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  const handleScanClick = () => {
    if (user && user.role?.toLowerCase() === 'user') {
      navigate('/user-dashboard/scan');
    } else {
      setShowPublicScan(true);
    }
  };

  return (
    <>
      <section id="home" className="flex-grow bg-green-50/30 dark:bg-slate-950 py-10 sm:py-14 lg:py-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-14 md:gap-20 items-stretch">

          {/* Text + Button */}
          <div className="flex flex-col items-center text-center md:items-start md:text-start justify-center">
            <h1 className="text-3xl sm:text-4xl lg:text-6xl font-extrabold text-green-950 dark:text-white leading-tight mb-4 sm:mb-6">
              {t('heroTitle')} <br />
              <span className="text-green-700 dark:text-green-400">{t('heroSub')}</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 mb-7 sm:mb-10 max-w-lg leading-relaxed">
              {t('description')}
            </p>
            <div className="w-full flex justify-center md:justify-start">
              <button
                onClick={handleScanClick}
                className="group relative flex items-center gap-3 bg-green-600 text-white px-7 sm:px-10 py-4 sm:py-5 rounded-2xl font-bold text-base sm:text-xl overflow-hidden shadow-xl transition-all"
              >
                <span className="absolute inset-0 w-full h-0 bg-green-900 transition-all duration-300 ease-out group-hover:h-full"></span>
                <span className="relative z-10 flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 sm:h-7 sm:w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>{t('scanBtn')}</span>
                </span>
              </button>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative w-full min-h-[220px] sm:min-h-[300px] md:min-h-[380px]">
            <div className="absolute -inset-2 bg-green-200/50 dark:bg-green-900/20 rounded-3xl blur-xl transition-all"></div>
            <div className="relative h-full w-full bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-green-100 dark:border-slate-700 overflow-hidden">
              <img
                src={heroImg}
                alt="Detecting Disease of Leaf"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

        </div>
      </section>

      {/* Public Scan Modal */}
      {showPublicScan && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 w-full max-w-5xl rounded-2xl sm:rounded-3xl shadow-2xl p-5 sm:p-8 relative my-4">
            <button
              onClick={() => setShowPublicScan(false)}
              className="absolute top-3 right-3 sm:top-5 sm:right-5 text-gray-400 hover:text-gray-700 dark:hover:text-white z-10 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <PublicScanCrop
              onOpenRegister={() => {
                setShowPublicScan(false);
                setShowRegister(true);
              }}
            />
          </div>
        </div>
      )}

      <AuthModal
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
        openRegister={() => { setShowLogin(false); setShowRegister(true); }}
      />
      <RegisterModal
        isOpen={showRegister}
        onClose={() => setShowRegister(false)}
        openLogin={() => { setShowRegister(false); setShowLogin(true); }}
      />
    </>
  );
};

export default Hero;