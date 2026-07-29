import React from 'react';

export default function Header() {
  return (
    <header style={{ borderBottom: '1px solid #1F2937', backgroundColor: '#0B1021', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="CosmoValidate logo">
          <circle cx="16" cy="16" r="14" stroke="#00D4AA" strokeWidth="2" />
          <circle cx="16" cy="16" r="6" fill="#00D4AA" />
          <path d="M16 2V6M16 26V30M2 16H6M26 16H30" stroke="#00D4AA" strokeWidth="2" strokeLinecap="round" />
          <path d="M6.5 6.5L9 9M23 23L25.5 25.5M6.5 25.5L9 23M23 9L25.5 6.5" stroke="#00D4AA" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.5px', lineHeight: 1.2 }}>CosmoValidate</div>
          <div style={{ fontSize: 13, color: '#94A3B8', lineHeight: 1.2 }}>Blind-analysis-ready cosmological model validation</div>
        </div>
      </div>
    </header>
  );
}