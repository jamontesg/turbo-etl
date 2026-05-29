import React from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { useETLStore } from '../../store/useETLStore';

export default function PipelineSidebar() {
  const { steps, undoStep, resetSteps, currentData, originalData } = useETLStore();

  const rowDiff = currentData && originalData
    ? currentData.rows.length - originalData.rows.length
    : 0;

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <span>Pipeline</span>
        {steps.length > 0 && (
          <span className="badge badge-cyan" style={{ marginLeft: 'auto' }}>
            {steps.length}
          </span>
        )}
      </div>

      <div className="sidebar-body">
        {steps.length === 0 ? (
          <div style={{
            padding: '2rem 1rem', textAlign: 'center',
            color: 'var(--text-muted)', fontSize: '0.8rem',
          }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⚡</div>
            <p>Transformations you apply will appear here.</p>
          </div>
        ) : (
          <>
            {/* Summary badges */}
            <div style={{ padding: '0.5rem 0.25rem', marginBottom: '0.25rem', display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {rowDiff !== 0 && (
                <span className={`badge ${rowDiff < 0 ? 'badge-amber' : 'badge-green'}`}>
                  {rowDiff > 0 ? '+' : ''}{rowDiff} rows
                </span>
              )}
              {currentData && originalData && currentData.headers.length !== originalData.headers.length && (
                <span className="badge badge-purple">
                  {currentData.headers.length - originalData.headers.length > 0 ? '+' : ''}
                  {currentData.headers.length - originalData.headers.length} cols
                </span>
              )}
            </div>

            {/* Steps list */}
            {steps.map((step, i) => (
              <div key={step.id || i} className="pipeline-step">
                <div className="step-icon" style={{ fontSize: '0.9rem' }}>
                  {step.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '0.78rem', fontWeight: 600,
                    color: 'var(--text-primary)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {step.label}
                  </div>
                  <div style={{
                    fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
                    marginTop: '0.1rem',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {step.operation}
                    {step.params && Object.values(step.params)[0] !== undefined
                      ? ` · ${Object.values(step.params)[0]}`
                      : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.1rem', flexShrink: 0 }}>
                  <span style={{
                    fontSize: '0.65rem', color: 'var(--text-muted)',
                    background: 'rgba(255,255,255,0.05)',
                    padding: '1px 5px', borderRadius: '99px',
                  }}>
                    {i + 1}
                  </span>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Actions */}
      {steps.length > 0 && (
        <div style={{
          padding: '0.75rem',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          gap: '0.5rem',
        }}>
          <button
            className="btn btn-ghost"
            style={{ flex: 1, fontSize: '0.78rem', padding: '0.4rem' }}
            onClick={undoStep}
            title="Undo last step"
          >
            <RotateCcw size={13} />
            Undo
          </button>
          <button
            className="btn btn-danger"
            style={{ flex: 1, fontSize: '0.78rem', padding: '0.4rem' }}
            onClick={resetSteps}
            title="Reset all steps"
          >
            <Trash2 size={13} />
            Reset
          </button>
        </div>
      )}
    </div>
  );
}
