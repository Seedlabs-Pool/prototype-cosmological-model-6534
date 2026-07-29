import React from 'react';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid #1F2937', padding: '40px 24px', textAlign: 'center', color: '#94A3B8', fontSize: 14 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <p style={{ marginBottom: 8 }}>CosmoValidate — Built for astrophysics research teams.</p>
        <p>Compatible with DESI, Euclid, LSST, and CMB-S4 data releases.</p>
      </div>
    </footer>
  );
}