import React from 'react';

export default function Hero() {
  return (
    <section style={{ padding: '80px 24px 64px', maxWidth: 1200, margin: '0 auto', textAlign: 'center' }} className="section-padding">
      <h1 className="hero-title" style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1.1, marginBottom: 24, color: '#F0F4F8' }}>
        Validate the Universe. <span style={{ color: '#00D4AA' }}>Instantly.</span>
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.6, maxWidth: 680, margin: '0 auto 40px', color: '#CBD5E1' }}>
        Rapidly validate survey data against ΛCDM and evolving dark energy models with automated divergence scoring.
      </p>
      <button
        data-cta="primary-cta"
        onClick={() => {
          const el = document.getElementById('analysis-workflow');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        style={{
          backgroundColor: '#00D4AA',
          color: '#0B1021',
          border: 'none',
          borderRadius: 8,
          padding: '16px 32px',
          fontSize: 17,
          fontWeight: 700,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
        Launch Analysis
      </button>
    </section>
  );
}