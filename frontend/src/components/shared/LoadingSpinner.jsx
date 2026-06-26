import React from 'react';
import LogoDark from '../../assets/logo.png';
import LogoWhite from '../../assets/logowhite.png';
import { useContext } from 'react';
import { AppContext } from '../../context/AppContext';

const LoadingSpinner = ({ message = 'Loading...', inline = false }) => {
  const { darkMode } = useContext(AppContext);

  // Responsive container for inline loading (e.g., inside a section or card)
  if (inline) {
    return (
      <div className="w-full flex flex-col items-center justify-center py-8 sm:py-12 md:py-16 lg:py-20 px-3 sm:px-4 md:px-6 gap-3 sm:gap-4 md:gap-5 lg:gap-6 min-h-[280px] sm:min-h-[320px] md:min-h-[380px]">
        <SpinnerCore darkMode={darkMode} message={message} isSmall={true} />
      </div>
    );
  }

  // Fullscreen — used during app boot
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-white dark:bg-slate-950 relative p-3 sm:p-4 md:p-6 lg:p-8 overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 sm:w-64 sm:h-64 md:w-80 md:h-80 lg:w-96 lg:h-96 bg-green-500/10 rounded-full blur-3xl" />
      </div>
      <SpinnerCore darkMode={darkMode} message={message} />
    </div>
  );
};

const SpinnerCore = ({ darkMode, message, isSmall = false }) => {
  // Fluid scaling based on viewport with max size constraints
  const getSpinnerSize = () => {
    if (isSmall) {
      return {
        svgSize: 'w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 max-w-[144px]',
        svgViewBox: '0 0 120 120',
        logoSize: 'w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 max-w-[64px]',
        innerSvgSize: 'w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 max-w-[112px]',
        innerSvgViewBox: '0 0 100 100',
        scale: 'scale-100 sm:scale-105 md:scale-110',
        containerMaxWidth: 'max-w-sm',
      };
    }
    return {
      svgSize: 'w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 max-w-[160px]',
      svgViewBox: '0 0 120 120',
      logoSize: 'w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 max-w-[80px]',
      innerSvgSize: 'w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 max-w-[144px]',
      innerSvgViewBox: '0 0 100 100',
      scale: 'scale-100 sm:scale-110 md:scale-120',
      containerMaxWidth: 'max-w-md',
    };
  };

  const sizes = getSpinnerSize();

  return (
    <>
      <div className={`relative flex items-center justify-center ${sizes.scale}`}>
        {/* Outer dashed ring */}
        <svg
          className={`absolute ${sizes.svgSize}`}
          viewBox={sizes.svgViewBox}
          fill="none"
          style={{ animation: 'spin-slow 2s linear infinite' }}
        >
          <circle cx="60" cy="60" r="54" stroke="#166534" strokeWidth="2" strokeDasharray="6 6" opacity="0.3" />
        </svg>

        {/* Main gradient arc */}
        <svg
          className={`absolute ${sizes.svgSize}`}
          viewBox={sizes.svgViewBox}
          fill="none"
          style={{ animation: 'spin-fast 1.2s ease-in-out infinite' }}
        >
          <circle
            cx="60"
            cy="60"
            r="54"
            stroke="url(#greenGradient)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="200 140"
          />
          <defs>
            <linearGradient id="greenGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#4ade80" />
            </linearGradient>
          </defs>
        </svg>

        {/* Inner dotted ring */}
        <svg
          className={`absolute ${sizes.innerSvgSize}`}
          viewBox={sizes.innerSvgViewBox}
          fill="none"
          style={{ animation: 'spin-reverse 3s linear infinite' }}
        >
          <circle
            cx="50"
            cy="50"
            r="44"
            stroke="#22c55e"
            strokeWidth="1"
            strokeDasharray="3 9"
            opacity="0.4"
          />
        </svg>

        {/* Logo */}
        <div 
          className="relative rounded-full bg-white dark:bg-slate-900 shadow-lg sm:shadow-xl md:shadow-2xl flex items-center justify-center border border-green-100 dark:border-green-900/50 transition-all flex-shrink-0"
          style={{
            width: isSmall ? 'clamp(3rem, 8vw, 5rem)' : 'clamp(4rem, 8vw, 5.5rem)',
            height: isSmall ? 'clamp(3rem, 8vw, 5rem)' : 'clamp(4rem, 8vw, 5.5rem)',
          }}
        >
          <img
            src={darkMode ? LogoWhite : LogoDark}
            alt="LeafGuard"
            className={`object-contain flex-shrink-0 ${isSmall ? 'w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10' : 'w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12'}`}
            style={{ animation: 'pulse-logo 2s ease-in-out infinite' }}
          />
        </div>
      </div>

      {/* Text + dots */}
      <div className={`flex flex-col items-center gap-2 sm:gap-2.5 md:gap-3 mt-5 sm:mt-6 md:mt-8 ${sizes.containerMaxWidth} text-center px-3 sm:px-4`}>
        <p
          className="text-xs sm:text-sm md:text-base font-bold text-green-800 dark:text-green-400 tracking-[0.15em] sm:tracking-[0.2em] md:tracking-widest uppercase leading-tight"
          style={{ animation: 'fade-text 1.5s ease-in-out infinite' }}
        >
          {message}
        </p>
        <div className="flex gap-1 sm:gap-1.5 md:gap-2">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="rounded-full bg-green-600 dark:bg-green-500 shadow-sm shadow-green-500/40 flex-shrink-0"
              style={{
                width: isSmall ? 'clamp(0.25rem, 0.8vw, 0.375rem)' : 'clamp(0.375rem, 1vw, 0.5rem)',
                height: isSmall ? 'clamp(0.25rem, 0.8vw, 0.375rem)' : 'clamp(0.375rem, 1vw, 0.5rem)',
                animation: 'dot-bounce 1.2s ease-in-out infinite',
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes spin-fast    { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes spin-slow    { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes spin-reverse { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
        @keyframes pulse-logo   { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:.85; transform:scale(.92); } }
        @keyframes fade-text    { 0%,100% { opacity:1; } 50% { opacity:.4; } }
        @keyframes dot-bounce   { 0%,80%,100% { transform:translateY(0); opacity:.3; } 40% { transform:translateY(-6px); opacity:1; } }
        
        /* Smooth out animation performance on mobile */
        .relative svg, .relative div {
          will-change: transform, opacity;
          backface-visibility: hidden;
        }

        /* Fluid typography and spacing adjustments for ultra-small screens */
        @media (max-width: 320px) {
          [style*="tracking"] {
            letter-spacing: 0.1em;
          }
        }
      `}</style>
    </>
  );
};

export default LoadingSpinner;