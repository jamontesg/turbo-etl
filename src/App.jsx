import React, { useState } from 'react';
import { Zap, Upload, Download, Github, SlidersHorizontal, Lock, Sun, Moon } from 'lucide-react';
import { useETLStore } from './store/useETLStore';

import DropZone, { FileInfoBar } from './components/Upload/DropZone';
import DataTable from './components/DataGrid/DataTable';
import AIPanel from './components/AIPanel/AIPanel';
import PipelineSidebar from './components/Pipeline/PipelineSidebar';
import ExportModal from './components/Export/ExportModal';
import ManualOps from './components/UI/ManualOps';
import ToastContainer from './components/UI/ToastContainer';
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  const { currentData, fileName, clearData, theme, toggleTheme } = useETLStore();
  const [showExport, setShowExport] = useState(false);
  const [showManual, setShowManual] = useState(false);

  // Apply theme class to body
  React.useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [theme]);

  const hasData = !!currentData;

  return (
    <ErrorBoundary>
      <>
        {/* ─── Header ─────────────────────────────────────────── */}
        <header className="app-header">
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'var(--cyan)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: 'var(--glow-cyan-sm)',
            }}>
              <Zap size={18} color="#ffffff" strokeWidth={2.5} />
            </div>
            <div>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', letterSpacing: '-0.01em' }}>
                Turbo<span style={{ color: 'var(--cyan)' }}>ETL</span>
              </span>
              <span style={{
                fontSize: '0.65rem', color: 'var(--text-muted)',
                display: 'block', lineHeight: 1, marginTop: '-1px',
              }}>
                AI · Local · Free
              </span>
            </div>
          </div>

          {/* Privacy badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.35rem',
            padding: '0.25rem 0.65rem',
            background: 'var(--green-dim)',
            border: '1px solid rgba(104, 211, 145, 0.2)',
            borderRadius: '99px',
            fontSize: '0.72rem',
            color: 'var(--green)',
            fontWeight: 600,
          }}>
            <Lock size={10} />
            100% local
          </div>

          <div style={{ flex: 1 }} />

          {/* Actions */}
          <button
            className="btn-icon"
            onClick={toggleTheme}
            title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            style={{ marginRight: '0.5rem' }}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          {hasData && (
            <>
              <button
                className="btn btn-ghost"
                onClick={() => setShowManual(true)}
                title="Manual operations"
              >
                <SlidersHorizontal size={14} />
                Manual
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setShowExport(true)}
                title="Export data"
              >
                <Download size={14} />
                Export
              </button>
            </>
          )}
        </header>

        {/* ─── Body ───────────────────────────────────────────── */}
        <div className="app-body">
          {/* Left: Pipeline sidebar */}
          <PipelineSidebar />

          {/* Center: Main content */}
          <main className="main-content">
            {!hasData ? (
              /* Welcome / upload screen */
              <div style={{
                flex: 1, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                padding: '3rem 2rem', gap: '2rem',
              }}>
                <div style={{ textAlign: 'center', maxWidth: 440 }}>
                  <h1 style={{ marginBottom: '0.5rem' }}>
                    ETL with <span style={{ color: 'var(--cyan)' }}>local AI</span>
                  </h1>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Clean and transform your data with an AI model that runs
                    entirely on your machine. No cloud, no cost, no limits.
                  </p>
                </div>
                <div style={{ width: '100%', maxWidth: 560 }}>
                  <DropZone />
                </div>
                {/* Feature pills */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  {[
                    '🔒 100% local data',
                    '🤖 AI with Ollama',
                    '📊 CSV · Excel · JSON',
                    '⚡ Instant transforms',
                    '📥 Export any format',
                  ].map((f) => (
                    <span key={f} className="badge badge-gray" style={{ fontSize: '0.78rem', padding: '0.3rem 0.75rem' }}>
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              /* Data table view */
              <>
                <FileInfoBar onClear={clearData} />
                <DataTable />
              </>
            )}
          </main>

          {/* Right: AI panel */}
          <AIPanel />
        </div>

        {/* ─── Modals ──────────────────────────────────────────── */}
        {showExport && <ExportModal onClose={() => setShowExport(false)} />}
        {showManual && hasData && <ManualOps onClose={() => setShowManual(false)} />}

        {/* ─── Toasts ──────────────────────────────────────────── */}
        <ToastContainer />
      </>
    </ErrorBoundary>
  );
}
