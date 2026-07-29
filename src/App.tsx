import React from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import AnalysisWorkflow from './components/AnalysisWorkflow';
import RecentRuns from './components/RecentRuns';
import Footer from './components/Footer';

export default function App() {
  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', backgroundColor: '#0B1021', color: '#F0F4F8', minHeight: '100vh' }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { min-height: 100%; }
        button { font-family: inherit; cursor: pointer; }
        ::selection { background: #00D4AA; color: #0B1021; }
        @media (max-width: 640px) {
          .hero-title { font-size: 1.75rem !important; }
          .section-padding { padding-left: 16px !important; padding-right: 16px !important; }
        }
      `}</style>
      <Header />
      <main>
        <Hero />
        <AnalysisWorkflow />
        <RecentRuns />
      </main>
      <Footer />
    </div>
  );
}