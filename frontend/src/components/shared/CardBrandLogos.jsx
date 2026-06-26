import React from 'react';

// ── Inline SVG card brand badges (no external image dependency) ────────────
const VisaLogo = ({ className = '' }) => (
  <svg viewBox="0 0 48 16" className={className} xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="16" rx="2" fill="#1A1F71" />
    <text x="24" y="11.5" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontStyle="italic" fontSize="8" fill="#FFFFFF">VISA</text>
  </svg>
);

const MastercardLogo = ({ className = '' }) => (
  <svg viewBox="0 0 48 16" className={className} xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="16" rx="2" fill="#F7F7F7" stroke="#E0E0E0" strokeWidth="0.5" />
    <circle cx="20" cy="8" r="5.5" fill="#EB001B" />
    <circle cx="28" cy="8" r="5.5" fill="#F79E1B" fillOpacity="0.9" />
    <circle cx="24" cy="8" r="5.5" fill="#FF5F00" fillOpacity="0.85" />
  </svg>
);

// ── Row of accepted card brands ─────────────────────────────────────────────
export const CardBrandRow = ({ className = '', size = 'normal' }) => {
  const dims = size === 'small' ? 'w-8 h-3' : 'w-12 h-4';
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <VisaLogo className={dims} />
      <MastercardLogo className={dims} />
    </div>
  );
};

export default CardBrandRow;