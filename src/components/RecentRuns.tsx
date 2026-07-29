import React from 'react';

const runs = [
  { id: 'CV-2024-0892', dataset: 'DESI 2024', model: 'CPL', sigma: '3.9σ', status: 'Completed', date: '2024-05-14' },
  { id: 'CV-2024-0891', dataset: 'Euclid DR1', model: 'ΛCDM', sigma: '0.8σ', status: 'Completed', date: '2024-05-12' },
  { id: 'CV-2024-0890', dataset: 'LSST Y1', model: 'wCDM', sigma: '2.4σ', status: 'Completed', date: '2024-05-10' },
  { id: 'CV-2024-0889', dataset: 'CMB-S4 Mock', model: 'ΛCDM', sigma: '1.1σ', status: 'Completed', date: '2024-05-09' },
  { id: 'CV-2024-0888', dataset: 'DESI 2024', model: 'ΛCDM', sigma: '1.2σ', status: 'Completed', date: '2024-05-08' },
];

export default function RecentRuns() {
  return (
    <section style={{ padding: '0 24px 80px', maxWidth: 1200, margin: '0 auto' }} className="section-padding">
      <div style={{ backgroundColor: '#151B2E', borderRadius: 12, padding: 32, border: '1px solid #1F2937' }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Recent Validation Runs</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155' }}>
                <th style={{ textAlign: 'left', padding: '12px 16px', color: '#94A3B8', fontWeight: 600 }}>Run ID</th>
                <th style={{ textAlign: 'left', padding: '12px 16px', color: '#94A3B8', fontWeight: 600 }}>Dataset</th>
                <th style={{ textAlign: 'left', padding: '12px 16px', color: '#94A3B8', fontWeight: 600 }}>Model</th>
                <th style={{ textAlign: 'left', padding: '12px 16px', color: '#94A3B8', fontWeight: 600 }}>Divergence</th>
                <th style={{ textAlign: 'left', padding: '12px 16px', color: '#94A3B8', fontWeight: 600 }}>Status</th>
                <th style={{ textAlign: 'left', padding: '12px 16px', color: '#94A3B8', fontWeight: 600 }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={run.id} style={{ borderBottom: '1px solid #1F2937' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#38BDF8' }}>{run.id}</td>
                  <td style={{ padding: '14px 16px', color: '#F0F4F8' }}>{run.dataset}</td>
                  <td style={{ padding: '14px 16px', color: '#F0F4F8' }}>{run.model}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 10px',
                      borderRadius: 20,
                      fontSize: 13,
                      fontWeight: 700,
                      backgroundColor: run.sigma === '3.9σ' ? 'rgba(248, 113, 113, 0.15)' : run.sigma === '2.4σ' ? 'rgba(251, 191, 36, 0.15)' : 'rgba(0, 212, 170, 0.15)',
                      color: run.sigma === '3.9σ' ? '#F87171' : run.sigma === '2.4σ' ? '#FBBF24' : '#00D4AA',
                    }}>
                      {run.sigma}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#00D4AA', fontWeight: 600 }}>{run.status}</td>
                  <td style={{ padding: '14px 16px', color: '#94A3B8' }}>{run.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}