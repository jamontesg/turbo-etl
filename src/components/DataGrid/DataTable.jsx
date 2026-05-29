import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { detectColumnType, getNullPct } from '../../engine/parser';
import { useETLStore } from '../../store/useETLStore';

const PAGE_SIZE = 100;

const TYPE_BADGE = {
  number:  { label: '123', cls: 'badge-cyan' },
  string:  { label: 'Abc', cls: 'badge-gray' },
  boolean: { label: 'T/F', cls: 'badge-purple' },
  date:    { label: 'Dat', cls: 'badge-green' },
  null:    { label: '∅',   cls: 'badge-amber' },
};

export default function DataTable() {
  const { currentData } = useETLStore();
  const [page, setPage] = useState(0);
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const { headers, rows } = currentData ?? { headers: [], rows: [] };

  const columnMeta = useMemo(() => {
    if (!rows.length) return {};
    return Object.fromEntries(
      headers.map((h) => [h, {
        type: detectColumnType(rows, h),
        nullPct: getNullPct(rows, h),
      }])
    );
  }, [headers, rows]);

  const sortedRows = useMemo(() => {
    if (!sortCol) return rows;
    return [...rows].sort((a, b) => {
      const va = a[sortCol], vb = b[sortCol];
      if (va === null || va === undefined) return 1;
      if (vb === null || vb === undefined) return -1;
      const cmp = typeof va === 'number' && typeof vb === 'number'
        ? va - vb
        : String(va).localeCompare(String(vb));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, sortCol, sortDir]);

  const pageRows = sortedRows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / PAGE_SIZE));

  const toggleSort = (col) => {
    if (sortCol === col) {
      setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
    setPage(0);
  };

  if (!currentData) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th className="row-num" style={{ background: 'var(--bg-0)', cursor: 'default' }}>#</th>
              {headers.map((h) => {
                const meta = columnMeta[h];
                const badge = TYPE_BADGE[meta?.type] ?? TYPE_BADGE.string;
                const isSort = sortCol === h;
                return (
                  <th key={h} onClick={() => toggleSort(h)} title={`Ordenar por ${h}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span className={`badge ${badge.cls}`} style={{ flexShrink: 0 }}>
                        {badge.label}
                      </span>
                      <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{h}</span>
                      {meta?.nullPct > 0 && (
                        <span className="badge badge-amber" style={{ flexShrink: 0 }}>
                          {meta.nullPct}%∅
                        </span>
                      )}
                      {isSort
                        ? sortDir === 'asc'
                          ? <ArrowUp size={11} color="var(--cyan)" />
                          : <ArrowDown size={11} color="var(--cyan)" />
                        : <ArrowUpDown size={11} color="var(--text-disabled)" />
                      }
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, i) => (
              <tr key={page * PAGE_SIZE + i}>
                <td className="row-num">{page * PAGE_SIZE + i + 1}</td>
                {headers.map((h) => {
                  const v = row[h];
                  const isNull = v === null || v === undefined || v === '';
                  const isNum = !isNull && typeof v === 'number';
                  const isBool = !isNull && typeof v === 'boolean';
                  const display = isNull ? 'null' : String(v);
                  const truncated = display.length > 60 ? display.slice(0, 60) + '…' : display;
                  return (
                    <td
                      key={h}
                      className={isNull ? 'cell-null' : isNum ? 'cell-num' : isBool ? 'cell-bool' : ''}
                      title={display}
                    >
                      {truncated}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0.5rem 1rem',
          borderTop: '1px solid var(--border)',
          flexShrink: 0,
          fontSize: '0.78rem',
          color: 'var(--text-secondary)',
        }}>
          <span>
            Rows {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, sortedRows.length)} of {sortedRows.length.toLocaleString()}
          </span>
          <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
            <button
              className="btn-icon"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft size={14} />
            </button>
            <span style={{ fontWeight: 600 }}>Page {page + 1} / {totalPages}</span>
            <button
              className="btn-icon"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
