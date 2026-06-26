import React, { useState } from 'react';
import Hero from './HomeComponents/Hero';
import KeyFeatures from './HomeComponents/KeyFeatures';
import Working from './HomeComponents/Working';
import Values from './HomeComponents/Values';
import CTA from './HomeComponents/CTA';
import AuthModal from '../../context/AuthModel';
import RegisterModal from '../../context/RegisterModel'; // ✅ correct import

const Home = () => {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const openRegister = () => {
    setIsLoginOpen(false);
    setIsRegisterOpen(true);
  };

  const openLogin = () => {
    setIsRegisterOpen(false);
    setIsLoginOpen(true);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Hero onOpenLogin={() => setIsLoginOpen(true)} />
      <KeyFeatures />
      <Working />
      <Values />
      <CTA onOpenRegister={() => setIsRegisterOpen(true)} />

      <AuthModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        openRegister={openRegister}
      />
      <RegisterModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        openLogin={openLogin}
      />
    </div>
  );
};

export default Home;