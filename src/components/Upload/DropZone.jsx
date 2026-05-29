import React, { useRef, useState, useCallback } from 'react';
import { Upload, FileText, Table, X } from 'lucide-react';
import { parseFile } from '../../engine/parser';
import { useETLStore } from '../../store/useETLStore';

const ACCEPTED = '.csv,.tsv,.json,.xlsx,.xls';

export default function DropZone() {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const { loadData, showToast, fileName } = useETLStore();

  const handleFile = useCallback(async (file) => {
    if (!file) return;
    setLoading(true);
    try {
      const data = await parseFile(file);
      if (data.rows.length === 0) {
        showToast('The file is empty or has no rows.', 'error');
        return;
      }
      loadData(file.name, data);
      showToast(`✓ "${file.name}" loaded — ${data.rows.length.toLocaleString()} rows, ${data.headers.length} columns`, 'success');
    } catch (err) {
      showToast(`Error reading file: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [loadData, showToast]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);
  const onInputChange = (e) => { if (e.target.files[0]) handleFile(e.target.files[0]); };

  return (
    <div
      className={`drop-zone ${dragging ? 'drag-over' : ''}`}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onClick={() => !loading && inputRef.current?.click()}
      style={{ cursor: loading ? 'wait' : 'pointer' }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        style={{ display: 'none' }}
        onChange={onInputChange}
      />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
        {loading ? (
          <>
            <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
            <p style={{ color: 'var(--text-secondary)' }}>Processing file…</p>
          </>
        ) : (
          <>
            <div style={{
              width: 64, height: 64, borderRadius: 'var(--radius-lg)',
              background: 'var(--cyan-dim)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              boxShadow: 'var(--glow-cyan)',
            }}>
              <Upload size={28} color="var(--cyan)" strokeWidth={1.5} />
            </div>

            <div>
              <p style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)' }}>
                Drop your file here
              </p>
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem', fontSize: '0.85rem' }}>
                or click to browse
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              {['CSV', 'TSV', 'JSON', 'XLSX', 'XLS'].map((ext) => (
                <span key={ext} className="badge badge-gray">{ext}</span>
              ))}
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
              🔒 Your data never leaves your machine
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export function FileInfoBar({ onClear }) {
  const { fileName, currentData } = useETLStore();
  if (!fileName || !currentData) return null;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '0.75rem',
      padding: '0.6rem 1rem',
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      flexShrink: 0,
    }}>
      <FileText size={16} color="var(--cyan)" />
      <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
        {fileName}
      </span>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <span className="badge badge-cyan">
          <Table size={10} />
          {currentData.rows.length.toLocaleString()} rows
        </span>
        <span className="badge badge-purple">
          {currentData.headers.length} columns
        </span>
      </div>
      <div style={{ marginLeft: 'auto' }}>
        <button className="btn-icon" onClick={onClear} title="Close file">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
