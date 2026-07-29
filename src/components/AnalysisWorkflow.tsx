import React, { useState } from 'react';

interface AnalysisResult {
  hubbleRate: number;
  dmRd: number;
  divergenceScore: number;
  sigma: number;
  pValue: number;
  conclusion: string;
  modelFit: { name: string; chi2: number; dof: number; color: string }[];
  baoPoints: { z: number; value: number; error: number }[];
}

const datasetOptions = [
  { id: 'desi2024', name: 'DESI 2024', points: '4.2M galaxies', zRange: '0.1 – 3.5' },
  { id: 'euclid-dr1', name: 'Euclid DR1', points: '1.8M galaxies', zRange: '0.5 – 2.0' },
  { id: 'lsst-y1', name: 'LSST Y1', points: '12M objects', zRange: '0.2 – 3.0' },
  { id: 'cmb-s4', name: 'CMB-S4 Mock', points: 'Simulated', zRange: '1100' },
];

const modelOptions = [
  { id: 'lcdm', name: 'ΛCDM', desc: 'Constant dark energy' },
  { id: 'wcdm', name: 'wCDM', desc: 'Constant w ≠ -1' },
  { id: 'cpl', name: 'CPL (w₀wₐ)', desc: 'Time-varying dark energy' },
];

function getMockResult(datasetId: string, modelId: string): AnalysisResult {
  if (datasetId === 'desi2024' && modelId === 'lcdm') {
    return {
      hubbleRate: 67.8,
      dmRd: 19.42,
      divergenceScore: 1.2,
      sigma: 1.2,
      pValue: 0.23,
      conclusion: 'Consistent with ΛCDM. No evidence for evolving dark energy.',
      modelFit: [
        { name: 'ΛCDM', chi2: 142.3, dof: 120, color: '#00D4AA' },
        { name: 'CPL', chi2: 138.1, dof: 118, color: '#38BDF8' },
      ],
      baoPoints: [
        { z: 0.3, value: 19.2, error: 0.4 },
        { z: 0.6, value: 19.5, error: 0.3 },
        { z: 1.0, value: 19.8, error: 0.35 },
        { z: 2.3, value: 20.1, error: 0.5 },
      ],
    };
  }
  if (datasetId === 'desi2024' && modelId === 'cpl') {
    return {
      hubbleRate: 68.4,
      dmRd: 19.38,
      divergenceScore: 3.9,
      sigma: 3.9,
      pValue: 0.0001,
      conclusion: 'Strong preference for time-varying dark energy (w₀ > -1, wₐ < 0).',
      modelFit: [
        { name: 'ΛCDM', chi2: 142.3, dof: 120, color: '#00D4AA' },
        { name: 'CPL', chi2: 124.5, dof: 118, color: '#38BDF8' },
      ],
      baoPoints: [
        { z: 0.3, value: 19.1, error: 0.4 },
        { z: 0.6, value: 19.4, error: 0.3 },
        { z: 1.0, value: 19.9, error: 0.35 },
        { z: 2.3, value: 20.3, error: 0.5 },
      ],
    };
  }
  return {
    hubbleRate: 68.1,
    dmRd: 19.40,
    divergenceScore: 2.1,
    sigma: 2.1,
    pValue: 0.036,
    conclusion: 'Marginal tension with ΛCDM. Consider extended models.',
    modelFit: [
      { name: 'ΛCDM', chi2: 150.0, dof: 120, color: '#00D4AA' },
      { name: 'CPL', chi2: 145.0, dof: 118, color: '#38BDF8' },
    ],
    baoPoints: [
      { z: 0.3, value: 19.3, error: 0.4 },
      { z: 0.6, value: 19.6, error: 0.3 },
      { z: 1.0, value: 19.7, error: 0.35 },
      { z: 2.3, value: 20.0, error: 0.5 },
    ],
  };
}

export default function AnalysisWorkflow() {
  const [dataset, setDataset] = useState('desi2024');
  const [model, setModel] = useState('lcdm');
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const runAnalysis = () => {
    setIsRunning(true);
    setProgress(0);
    setResult(null);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 4;
      });
    }, 80);
    setTimeout(() => {
      clearInterval(interval);
      setProgress(100);
      setResult(getMockResult(dataset, model));
      setIsRunning(false);
    }, 2200);
  };

  const selectedDataset = datasetOptions.find(d => d.id === dataset);
  const selectedModel = modelOptions.find(m => m.id === model);

  return (
    <section id="analysis-workflow" style={{ padding: '64px 24px', maxWidth: 1200, margin: '0 auto' }} className="section-padding">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
        <div style={{ backgroundColor: '#151B2E', borderRadius: 12, padding: 32, border: '1px solid #1F2937' }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00D4AA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Survey Input
          </h2>

          <div style={{ marginBottom: 20 }}>
            <label htmlFor="dataset" style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 8, color: '#94A3B8' }}>Dataset</label>
            <select
              id="dataset"
              value={dataset}
              onChange={(e) => setDataset(e.target.value)}
              style={{ width: '100%', padding: '12px 14px', borderRadius: 8, border: '1px solid #334155', backgroundColor: '#0B1021', color: '#F0F4F8', fontSize: 15 }}
            >
              {datasetOptions.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            {selectedDataset && (
              <div style={{ marginTop: 10, fontSize: 14, color: '#94A3B8', display: 'flex', gap: 16 }}>
                <span>{selectedDataset.points}</span>
                <span>z: {selectedDataset.zRange}</span>
              </div>
            )}
          </div>

          <div style={{ marginBottom: 20 }}>
            <label htmlFor="model" style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 8, color: '#94A3B8' }}>Cosmological Model</label>
            <select
              id="model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              style={{ width: '100%', padding: '12px 14px', borderRadius: 8, border: '1px solid #334155', backgroundColor: '#0B1021', color: '#F0F4F8', fontSize: 15 }}
            >
              {modelOptions.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
            {selectedModel && (
              <div style={{ marginTop: 10, fontSize: 14, color: '#94A3B8' }}>{selectedModel.desc}</div>
            )}
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 8, color: '#94A3B8' }}>Analysis Parameters</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ backgroundColor: '#0B1021', padding: 12, borderRadius: 8, border: '1px solid #334155' }}>
                <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>H₀ prior</div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>67.4 ± 0.5 km/s/Mpc</div>
              </div>
              <div style={{ backgroundColor: '#0B1021', padding: 12, borderRadius: 8, border: '1px solid #334155' }}>
                <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>Ωₘ prior</div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>0.315 ± 0.007</div>
              </div>
              <div style={{ backgroundColor: '#0B1021', padding: 12, borderRadius: 8, border: '1px solid #334155' }}>
                <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>r_d fiducial</div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>147.09 Mpc</div>
              </div>
              <div style={{ backgroundColor: '#0B1021', padding: 12, borderRadius: 8, border: '1px solid #334155' }}>
                <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>Blind analysis</div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Enabled</div>
              </div>
            </div>
          </div>

          <button
            onClick={runAnalysis}
            disabled={isRunning}
            style={{
              width: '100%',
              backgroundColor: isRunning ? '#065f46' : '#00D4AA',
              color: '#0B1021',
              border: 'none',
              borderRadius: 8,
              padding: '14px',
              fontSize: 16,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              opacity: isRunning ? 0.7 : 1,
            }}
          >
            {isRunning ? (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1s linear infinite' }}>
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Running Consistency Checks…
              </>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                Run Validation
              </>
            )}
          </button>

          {isRunning && (
            <div style={{ marginTop: 16 }}>
              <div style={{ height: 6, backgroundColor: '#1F2937', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ width: `${progress}%`, height: '100%', backgroundColor: '#00D4AA', borderRadius: 3, transition: 'width 0.1s linear' }} />
              </div>
              <div style={{ fontSize: 13, color: '#94A3B8', marginTop: 8, textAlign: 'center' }}>
                Computing Hubble rate and transverse comoving distance…
              </div>
            </div>
          )}
        </div>

        <div style={{ backgroundColor: '#151B2E', borderRadius: 12, padding: 32, border: '1px solid #1F2937', display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00D4AA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            Divergence Report
          </h2>

          {!result && !isRunning && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', textAlign: 'center', minHeight: 300 }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 16 }}>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <p style={{ fontSize: 16 }}>Configure inputs and run validation to generate divergence scores.</p>
            </div>
          )}

          {result && (
            <div style={{ animation: 'fadeIn 0.5s ease' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12, marginBottom: 24 }}>
                <StatBox label="Divergence" value={`${result.sigma}σ`} accent={result.sigma > 3 ? '#F87171' : result.sigma > 2 ? '#FBBF24' : '#00D4AA'} />
                <StatBox label="p-value" value={result.pValue < 0.001 ? '< 0.001' : result.pValue.toFixed(3)} accent="#38BDF8" />
                <StatBox label="H(z)" value={`${result.hubbleRate}`} accent="#A78BFA" unit="km/s/Mpc" />
                <StatBox label="D_M/r_d" value={`${result.dmRd}`} accent="#34D399" />
              </div>

              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#94A3B8', marginBottom: 12 }}>Model Comparison (χ²/dof)</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {result.modelFit.map((m) => (
                    <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 80, fontSize: 14, fontWeight: 600 }}>{m.name}</div>
                      <div style={{ flex: 1, height: 10, backgroundColor: '#1F2937', borderRadius: 5, overflow: 'hidden' }}>
                        <div style={{ width: `${Math.min((m.chi2 / m.dof) * 40, 100)}%`, height: '100%', backgroundColor: m.color, borderRadius: 5 }} />
                      </div>
                      <div style={{ width: 80, fontSize: 13, color: '#CBD5E1', textAlign: 'right' }}>{m.chi2.toFixed(1)} / {m.dof}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#94A3B8', marginBottom: 12 }}>BAO D_M(z) / r_d</div>
                <svg width="100%" height="160" viewBox="0 0 400 160" style={{ backgroundColor: '#0B1021', borderRadius: 8 }}>
                  <line x1="40" y1="130" x2="380" y2="130" stroke="#334155" strokeWidth="1" />
                  <line x1="40" y1="130" x2="40" y2="20" stroke="#334155" strokeWidth="1" />
                  <text x="200" y="155" fill="#64748B" fontSize="12" textAnchor="middle">Redshift z</text>
                  <text x="15" y="80" fill="#64748B" fontSize="12" textAnchor="middle" transform="rotate(-90 15 80)">D_M / r_d</text>
                  {result.baoPoints.map((pt, i) => {
                    const x = 40 + (pt.z / 3) * 340;
                    const y = 130 - ((pt.value - 18.5) / 2) * 110;
                    return (
                      <g key={i}>
                        <line x1={x} y1={y - (pt.error / 2) * 55} x2={x} y2={y + (pt.error / 2) * 55} stroke="#94A3B8" strokeWidth="1" />
                        <circle cx={x} cy={y} r="5" fill="#00D4AA" />
                        <text x={x} y={y - 10} fill="#F0F4F8" fontSize="10" textAnchor="middle">{pt.value}</text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div style={{ backgroundColor: '#0B1021', borderRadius: 8, padding: 16, borderLeft: `4px solid ${result.sigma > 3 ? '#F87171' : result.sigma > 2 ? '#FBBF24' : '#00D4AA'}` }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#94A3B8', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Conclusion</div>
                <div style={{ fontSize: 15, lineHeight: 1.5, color: '#F0F4F8' }}>{result.conclusion}</div>
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </section>
  );
}

function StatBox({ label, value, accent, unit }: { label: string; value: string; accent: string; unit?: string }) {
  return (
    <div style={{ backgroundColor: '#0B1021', borderRadius: 8, padding: 16, borderTop: `3px solid ${accent}` }}>
      <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 6, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: '#F0F4F8' }}>{value}</div>
      {unit && <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>{unit}</div>}
    </div>
  );
}