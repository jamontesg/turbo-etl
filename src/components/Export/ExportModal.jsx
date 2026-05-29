import React, { useState } from 'react';
import { Download, X, FileDown } from 'lucide-react';
import { useETLStore } from '../../store/useETLStore';
import { exportCSV, exportJSON, exportExcel } from '../../engine/exporter';

const FORMATS = [
  { id: 'csv',  label: 'CSV',  icon: '📄', desc: 'Comma-separated values' },
  { id: 'json', label: 'JSON', icon: '📦', desc: 'JavaScript Object Notation' },
  { id: 'xlsx', label: 'Excel', icon: '📊', desc: 'Excel Workbook (.xlsx)' },
];

export default function ExportModal({ onClose }) {
  const { currentData, fileName } = useETLStore();
  const [format, setFormat] = useState('csv');

  const baseName = fileName ? fileName.replace(/\.[^.]+$/, '') : 'export';

  const handleExport = () => {
    if (!currentData) return;
    const outName = `${baseName}_transformed.${format === 'xlsx' ? 'xlsx' : format}`;
    if (format === 'csv')  exportCSV(currentData, outName);
    if (format === 'json') exportJSON(currentData, outName);
    if (format === 'xlsx') exportExcel(currentData, outName);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: 36, height: 36, borderRadius: 'var(--radius)',
              background: 'var(--cyan-dim)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <FileDown size={18} color="var(--cyan)" />
            </div>
            <div>
              <h2>Export Data</h2>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {currentData?.rows.toLocaleString?.() ?? currentData?.rows.length} rows · {currentData?.headers.length} columns
              </p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={16} /></button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {FORMATS.map((f) => (
            <label
              key={f.id}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius)',
                border: `1px solid ${format === f.id ? 'var(--cyan)' : 'var(--border)'}`,
                background: format === f.id ? 'var(--cyan-dim)' : 'transparent',
                cursor: 'pointer',
                transition: 'all 150ms ease',
              }}
            >
              <input
                type="radio"
                name="format"
                value={f.id}
                checked={format === f.id}
                onChange={() => setFormat(f.id)}
                style={{ display: 'none' }}
              />
              <span style={{ fontSize: '1.25rem' }}>{f.icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{f.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.desc}</div>
              </div>
              {format === f.id && (
                <span className="badge badge-cyan" style={{ marginLeft: 'auto' }}>✓</span>
              )}
            </label>
          ))}
        </div>

        <div style={{
          padding: '0.65rem 0.875rem',
          background: 'rgba(255,255,255,0.04)',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '1.25rem',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.78rem',
          color: 'var(--text-secondary)',
        }}>
          {baseName}_transformed.{format === 'xlsx' ? 'xlsx' : format}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleExport}>
            <Download size={14} />
            Download
          </button>
        </div>
      </div>
    </div>
  );
}
