import React, { useMemo, useState, useRef } from 'react';

type Survey = {
  id: string;
  name: string;
  tracer: string;
  objects: string;
  zRange: string;
  // preferred equation-of-state fit from mock inversion
  w0: number;
  wa: number;
  sigmaBase: number;
};

const SURVEYS: Survey[] = [
  { id: 'desi-dr1', name: 'DESI DR1 (BAO)', tracer: 'LRG + ELG + QSO', objects: '5.7M redshifts', zRange: '0.1 – 2.1', w0: -0.827, wa: -0.75, sigmaBase: 2.6 },
  { id: 'desi-cmb-sn', name: 'DESI + CMB + PantheonPlus', tracer: 'Combined probes', objects: '5.7M + Planck + 1550 SNe', zRange: '0.01 – 2.3', w0: -0.827, wa: -0.75, sigmaBase: 3.9 },
  { id: 'euclid-q1', name: 'Euclid Q1 (mock)', tracer: 'Weak lensing + clustering', objects: '26M galaxies', zRange: '0.2 – 1.8', w0: -0.95, wa: -0.28, sigmaBase: 1.8 },
  { id: 'sdss-legacy', name: 'SDSS-IV eBOSS legacy', tracer: 'LRG + QSO + Lyα', objects: '2.6M redshifts', zRange: '0.6 – 2.2', w0: -0.99, wa: -0.05, sigmaBase: 0.7 },
  { id: 'roman-sim', name: 'Roman HLS (simulation)', tracer: 'SN Ia + spectroscopy', objects: '1.9M SNe/gal', zRange: '0.1 – 3.0', w0: -0.90, wa: -0.40, sigmaBase: 2.1 },
];

const COLORS = {
  bg: '#0b1020',
  panel: '#141b33',
  panel2: '#1c2545',
  accent: '#6ea8fe',
  accent2: '#7ee0c9',
  warn: '#ffb454',
  danger: '#ff6b81',
  text: '#eef2ff',
  sub: '#b8c2e0',
  line: '#2a355c',
};

function Logo() {
  return (
    <svg width="38" height="38" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={COLORS.accent} />
          <stop offset="1" stopColor={COLORS.accent2} />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="21" fill="none" stroke="url(#g1)" strokeWidth="2.5" />
      <ellipse cx="24" cy="24" rx="21" ry="8" fill="none" stroke="url(#g1)" strokeWidth="1.6" opacity="0.6" transform="rotate(28 24 24)" />
      <circle cx="24" cy="24" r="4.5" fill="url(#g1)" />
      <circle cx="38" cy="14" r="2" fill={COLORS.accent2} />
      <circle cx="11" cy="33" r="1.6" fill={COLORS.accent} />
    </svg>
  );
}

function IconRun() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 4l14 8-14 8V4z" fill="currentColor" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconAlert() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3l10 18H2L12 3z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 10v5M12 18h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// ---- toy cosmology helpers (illustrative, not research-grade) ----
// E(z) for w0-wa CPL parametrization
function Ez(z: number, om: number, w0: number, wa: number) {
  const ode = 1 - om;
  const a = 1 / (1 + z);
  const deTerm = Math.pow(1 + z, 3 * (1 + w0 + wa)) * Math.exp(-3 * wa * (1 - a));
  return Math.sqrt(om * Math.pow(1 + z, 3) + ode * deTerm);
}

export default function App() {
  const [surveyId, setSurveyId] = useState<string>('desi-cmb-sn');
  const [w0, setW0] = useState<number>(-0.827);
  const [wa, setWa] = useState<number>(-0.75);
  const [om, setOm] = useState<number>(0.315);
  const [ran, setRan] = useState<boolean>(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const survey = SURVEYS.find((s) => s.id === surveyId)!;

  const applyFit = () => {
    setW0(survey.w0);
    setWa(survey.wa);
    setOm(0.315);
  };

  const analysis = useMemo(() => {
    // Divergence from LCDM (w0=-1, wa=0) in the (w0,wa) plane, scaled to a mock sigma.
    const dw0 = w0 - -1;
    const dwa = wa - 0;
    // simple weighted distance
    const dist = Math.sqrt(dw0 * dw0 * 6.2 + dwa * dwa * 1.1 + dw0 * dwa * 1.4);
    const sigma = Math.min(5.2, dist * 5.0 + Math.abs(om - 0.315) * 4);
    // divergence score 0-100
    const score = Math.min(100, Math.round(sigma / 5 * 100));
    let verdict: string;
    let tone: 'ok' | 'watch' | 'alert';
    if (sigma < 2) {
      verdict = 'Consistent with ΛCDM';
      tone = 'ok';
    } else if (sigma < 3) {
      verdict = 'Mild tension — monitor systematics';
      tone = 'watch';
    } else {
      verdict = 'Preference for evolving dark energy';
      tone = 'alert';
    }
    return { sigma, score, verdict, tone, dw0, dwa };
  }, [w0, wa, om]);

  // build curve data for H(z)/rd style ratio: model vs LCDM
  const chart = useMemo(() => {
    const zs = Array.from({ length: 41 }, (_, i) => i * 0.06);
    const model = zs.map((z) => Ez(z, om, w0, wa));
    const lcdm = zs.map((z) => Ez(z, 0.315, -1, 0));
    return { zs, model, lcdm };
  }, [w0, wa, om]);

  const runAnalysis = () => {
    setRan(true);
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const toneColor = analysis.tone === 'ok' ? COLORS.accent2 : analysis.tone === 'watch' ? COLORS.warn : COLORS.danger;

  // svg chart geometry
  const W = 560, H = 260, padL = 46, padB = 34, padT = 16, padR = 14;
  const zMax = 2.4;
  const allVals = [...chart.model, ...chart.lcdm];
  const yMin = Math.min(...allVals) * 0.98;
  const yMax = Math.max(...allVals) * 1.02;
  const xOf = (z: number) => padL + (z / zMax) * (W - padL - padR);
  const yOf = (v: number) => padT + (1 - (v - yMin) / (yMax - yMin)) * (H - padT - padB);
  const pathFor = (arr: number[]) =>
    chart.zs.map((z, i) => `${i === 0 ? 'M' : 'L'}${xOf(z).toFixed(1)},${yOf(arr[i]).toFixed(1)}`).join(' ');

  return (
    <div style={{ background: COLORS.bg, color: COLORS.text, minHeight: '100vh', fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        input[type=range] { accent-color: ${COLORS.accent}; width: 100%; }
        button:focus-visible, select:focus-visible, input:focus-visible { outline: 2px solid ${COLORS.accent}; outline-offset: 2px; }
        .card { background: ${COLORS.panel}; border: 1px solid ${COLORS.line}; border-radius: 16px; }
      `}</style>

      {/* Header */}
      <header style={{ borderBottom: `1px solid ${COLORS.line}`, background: 'rgba(11,16,32,0.9)', position: 'sticky', top: 0, zIndex: 10, backdropFilter: 'blur(6px)' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Logo />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 0.2 }}>ConcordSuite</span>
            <span style={{ fontSize: 13, color: COLORS.sub }}>Cosmological model validation for survey data</span>
          </div>
          <nav style={{ marginLeft: 'auto', display: 'flex', gap: 18, fontSize: 14, color: COLORS.sub }}>
            <a href="#workbench" style={{ color: COLORS.sub, textDecoration: 'none' }}>Workbench</a>
            <a href="#how" style={{ color: COLORS.sub, textDecoration: 'none' }}>How it works</a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section style={{ maxWidth: 1080, margin: '0 auto', padding: '56px 20px 28px' }}>
        <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: '1 1 340px', minWidth: 300 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: COLORS.panel2, border: `1px solid ${COLORS.line}`, padding: '6px 12px', borderRadius: 999, fontSize: 13, color: COLORS.accent2, marginBottom: 20 }}>
              <span style={{ width: 8, height: 8, borderRadius: 999, background: COLORS.accent2, display: 'inline-block' }} />
              Blind-analysis ready · ΛCDM vs. w₀wₐCDM
            </div>
            <h1 style={{ fontSize: 'clamp(30px, 5vw, 46px)', lineHeight: 1.08, margin: '0 0 16px' }}>
              Test new survey data against the standard model in minutes.
            </h1>
            <p style={{ fontSize: 17, color: COLORS.sub, lineHeight: 1.6, maxWidth: 520, margin: '0 0 26px' }}>
              Upload galaxy or quasar redshifts and ConcordSuite computes H(z) and transverse comoving distance relative to the sound horizon — returning a single divergence score that flags a preference for time-varying dark energy.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a href="#workbench" data-cta="run-validation" onClick={runAnalysis}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: COLORS.accent, color: '#08122b', fontWeight: 700, fontSize: 16, padding: '13px 22px', borderRadius: 12, textDecoration: 'none' }}>
                <IconRun /> Run a validation demo
              </a>
              <a href="#how" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'transparent', color: COLORS.text, border: `1px solid ${COLORS.line}`, fontWeight: 600, fontSize: 16, padding: '13px 22px', borderRadius: 12, textDecoration: 'none' }}>
                See methodology
              </a>
            </div>
          </div>
          <div className="card" style={{ flex: '1 1 320px', minWidth: 280, padding: 22 }}>
            <div style={{ fontSize: 13, color: COLORS.sub, marginBottom: 12 }}>Latest community benchmarks</div>
            {[
              { k: 'DESI DR1 + CMB + SNe', v: '3.9σ', c: COLORS.danger },
              { k: 'DESI DR1 (BAO only)', v: '2.6σ', c: COLORS.warn },
              { k: 'eBOSS legacy', v: '0.7σ', c: COLORS.accent2 },
            ].map((r) => (
              <div key={r.k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: `1px solid ${COLORS.line}` }}>
                <span style={{ fontSize: 14, color: COLORS.sub }}>{r.k}</span>
                <span style={{ fontWeight: 700, color: r.c }}>{r.v}</span>
              </div>
            ))}
            <div style={{ fontSize: 12, color: COLORS.sub, marginTop: 12, lineHeight: 1.5 }}>
              Preference for evolving w(a) grows when independent probes are combined. Your data slots into the same pipeline.
            </div>
          </div>
        </div>
      </section>

      {/* Workbench */}
      <section id="workbench" style={{ maxWidth: 1080, margin: '0 auto', padding: '20px 20px 10px' }}>
        <h2 style={{ fontSize: 26, margin: '0 0 6px' }}>Validation workbench</h2>
        <p style={{ color: COLORS.sub, margin: '0 0 22px', fontSize: 15 }}>Pick a dataset, adjust the dark-energy equation of state, and run the consistency check.</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
          {/* Controls */}
          <div className="card" style={{ padding: 22 }}>
            <label htmlFor="survey" style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Survey dataset</label>
            <select id="survey" value={surveyId} onChange={(e) => setSurveyId(e.target.value)}
              style={{ width: '100%', background: COLORS.panel2, color: COLORS.text, border: `1px solid ${COLORS.line}`, borderRadius: 10, padding: '11px 12px', fontSize: 15 }}>
              {SURVEYS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, margin: '16px 0 20px' }}>
              <Meta label="Tracer" value={survey.tracer} />
              <Meta label="Objects" value={survey.objects} />
              <Meta label="Redshift z" value={survey.zRange} />
              <Meta label="Best-fit σ" value={survey.sigmaBase.toFixed(1) + 'σ'} />
            </div>

            <SliderRow label="w₀ (present EoS)" value={w0} min={-1.4} max={-0.4} step={0.001} onChange={setW0} format={(v) => v.toFixed(3)} />
            <SliderRow label="wₐ (evolution)" value={wa} min={-2} max={1} step={0.01} onChange={setWa} format={(v) => v.toFixed(2)} />
            <SliderRow label="Ωₘ (matter density)" value={om} min={0.25} max={0.38} step={0.001} onChange={setOm} format={(v) => v.toFixed(3)} />

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
              <button onClick={applyFit} style={{ background: COLORS.panel2, color: COLORS.text, border: `1px solid ${COLORS.line}`, borderRadius: 10, padding: '10px 14px', fontSize: 14, cursor: 'pointer', fontWeight: 600 }}>
                Load survey best-fit
              </button>
              <button onClick={() => { setW0(-1); setWa(0); setOm(0.315); }} style={{ background: COLORS.panel2, color: COLORS.text, border: `1px solid ${COLORS.line}`, borderRadius: 10, padding: '10px 14px', fontSize: 14, cursor: 'pointer', fontWeight: 600 }}>
                Reset to ΛCDM
              </button>
              <button onClick={runAnalysis} style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 8, background: COLORS.accent, color: '#08122b', border: 'none', borderRadius: 10, padding: '10px 18px', fontSize: 15, cursor: 'pointer', fontWeight: 700 }}>
                <IconRun /> Run check
              </button>
            </div>
          </div>

          {/* Result */}
          <div ref={resultRef} className="card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div style={{ fontSize: 13, color: COLORS.sub }}>Divergence score</div>
                <div style={{ fontSize: 48, fontWeight: 800, color: toneColor, lineHeight: 1 }}>{analysis.score}<span style={{ fontSize: 20, color: COLORS.sub }}>/100</span></div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 13, color: COLORS.sub }}>Significance</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: toneColor }}>{analysis.sigma.toFixed(1)}σ</div>
              </div>
            </div>

            <div style={{ height: 10, background: COLORS.panel2, borderRadius: 999, overflow: 'hidden', margin: '16px 0 14px' }}>
              <div style={{ width: `${analysis.score}%`, height: '100%', background: `linear-gradient(90deg, ${COLORS.accent2}, ${COLORS.warn}, ${COLORS.danger})`, transition: 'width .4s' }} />
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: COLORS.panel2, border: `1px solid ${toneColor}`, color: toneColor, borderRadius: 10, padding: '9px 14px', fontSize: 14, fontWeight: 700 }}>
              {analysis.tone === 'ok' ? <IconCheck /> : <IconAlert />} {analysis.verdict}
            </div>

            <p style={{ fontSize: 14, color: COLORS.sub, lineHeight: 1.6, marginTop: 16 }}>
              Offset from ΛCDM: Δw₀ = {analysis.dw0.toFixed(3)}, Δwₐ = {analysis.dwa.toFixed(2)}.
              {analysis.tone === 'alert'
                ? ' The reconstructed w(a) crosses the phantom divide, matching the DESI-style w₀ > -1, wₐ < 0 signature.'
                : analysis.tone === 'watch'
                ? ' Tension is below discovery threshold — check for correlated systematics before claiming new physics.'
                : ' Data is statistically indistinguishable from a cosmological constant.'}
            </p>
          </div>
        </div>
      </section>

      {/* Chart */}
      <section style={{ maxWidth: 1080, margin: '0 auto', padding: '20px' }}>
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>Expansion rate E(z) = H(z)/H₀</h3>
            <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
              <Legend color={COLORS.accent} label="Your model (w₀wₐ)" />
              <Legend color={COLORS.sub} label="ΛCDM reference" dashed />
            </div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ minWidth: 420, maxWidth: 720 }} role="img" aria-label="Expansion rate versus redshift comparison">
              {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                const y = padT + f * (H - padT - padB);
                const val = (yMax - f * (yMax - yMin)).toFixed(2);
                return (
                  <g key={f}>
                    <line x1={padL} y1={y} x2={W - padR} y2={y} stroke={COLORS.line} strokeWidth={1} />
                    <text x={padL - 6} y={y + 4} textAnchor="end" fontSize={11} fill={COLORS.sub}>{val}</text>
                  </g>
                );
              })}
              {[0, 0.6, 1.2, 1.8, 2.4].map((z) => (
                <text key={z} x={xOf(z)} y={H - 10} textAnchor="middle" fontSize={11} fill={COLORS.sub}>{z.toFixed(1)}</text>
              ))}
              <text x={(W) / 2} y={H - 24} textAnchor="middle" fontSize={11} fill={COLORS.sub} opacity={0}>z</text>
              <path d={pathFor(chart.lcdm)} fill="none" stroke={COLORS.sub} strokeWidth={2} strokeDasharray="5 5" />
              <path d={pathFor(chart.model)} fill="none" stroke={COLORS.accent} strokeWidth={2.6} />
            </svg>
          </div>
          <div style={{ fontSize: 12, color: COLORS.sub, textAlign: 'center' }}>Redshift z →</div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" style={{ maxWidth: 1080, margin: '0 auto', padding: '20px 20px 40px' }}>
        <h2 style={{ fontSize: 26, margin: '0 0 18px' }}>How the pipeline works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
          {[
            { t: 'Ingest & blind', d: 'Upload redshift catalogs (FITS/HDF5). Cosmological parameters are hidden from the analyst during fitting to prevent confirmation bias.' },
            { t: 'Reconstruct distances', d: 'Compute H(z) and transverse comoving distance D_M(z) relative to the sound horizon r_d across every redshift bin.' },
            { t: 'Compare models', d: 'Run nested MCMC on ΛCDM and the CPL w₀wₐ model, then compare evidence and posterior offsets.' },
            { t: 'Score & report', d: 'Return a single divergence score, a significance in σ, and an auditable report ready for peer review.' },
          ].map((c, i) => (
            <div key={c.t} className="card" style={{ padding: 20 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: COLORS.panel2, color: COLORS.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, marginBottom: 12 }}>{i + 1}</div>
              <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 16 }}>{c.t}</div>
              <div style={{ fontSize: 14, color: COLORS.sub, lineHeight: 1.6 }}>{c.d}</div>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 26, marginTop: 26, textAlign: 'center', background: `linear-gradient(180deg, ${COLORS.panel}, ${COLORS.panel2})` }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 22 }}>Bring your survey to the standard model</h3>
          <p style={{ color: COLORS.sub, fontSize: 15, maxWidth: 520, margin: '0 auto 18px', lineHeight: 1.6 }}>
            Used by cosmology groups to standardize consistency tests across DESI, Euclid, and Roman-scale datasets.
          </p>
          <a href="#workbench" data-cta="start-trial" onClick={runAnalysis}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: COLORS.accent, color: '#08122b', fontWeight: 700, fontSize: 16, padding: '13px 24px', borderRadius: 12, textDecoration: 'none' }}>
            <IconRun /> Launch the workbench
          </a>
        </div>
      </section>

      <footer style={{ borderTop: `1px solid ${COLORS.line}`, padding: '20px', textAlign: 'center', color: COLORS.sub, fontSize: 13 }}>
        ConcordSuite — interactive prototype. Physics is illustrative and not research-grade. {ran ? 'Analysis session active.' : ''}
      </footer>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: COLORS.panel2, borderRadius: 10, padding: '9px 11px' }}>
      <div style={{ fontSize: 11, color: COLORS.sub, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</div>
      <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 2 }}>{value}</div>
    </div>
  );
}

function SliderRow({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; format: (v: number) => string; }) {
  const id = 'sl-' + label.replace(/[^a-z]/gi, '');
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <label htmlFor={id} style={{ fontSize: 14, fontWeight: 600 }}>{label}</label>
        <span style={{ fontSize: 14, color: COLORS.accent2, fontVariantNumeric: 'tabular-nums' }}>{format(value)}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} />
    </div>
  );
}

function Legend({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: COLORS.sub }}>
      <svg width="20" height="8" aria-hidden="true"><line x1="0" y1="4" x2="20" y2="4" stroke={color} strokeWidth={2.5} strokeDasharray={dashed ? '4 3' : undefined} /></svg>
      {label}
    </span>
  );
}
