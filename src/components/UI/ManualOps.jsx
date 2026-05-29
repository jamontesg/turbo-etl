import React, { useState } from 'react';
import {
  X, ChevronDown, SlidersHorizontal
} from 'lucide-react';
import { useETLStore } from '../../store/useETLStore';
import * as Transforms from '../../engine/transforms';

const STEP_ICONS = {
  renameColumn: '✏️', dropColumn: '🗑️', filterRows: '🔍',
  fillNulls: '🔧', castType: '🔄', deduplicateRows: '✨',
  sortRows: '↕️', trimStrings: '✂️', replaceValue: '🔀',
  addColumn: '➕', uppercaseColumn: '▲', lowercaseColumn: '▼',
};

export default function ManualOps({ onClose }) {
  const { currentData, applyStep, showToast } = useETLStore();
  const headers = currentData?.headers ?? [];

  const [op, setOp] = useState('renameColumn');
  const [col, setCol] = useState(headers[0] ?? '');
  const [param1, setParam1] = useState('');
  const [param2, setParam2] = useState('');

  const OPS = [
    { id: 'renameColumn', label: 'Renombrar columna' },
    { id: 'dropColumn', label: 'Eliminar columna' },
    { id: 'filterRows', label: 'Filtrar filas' },
    { id: 'fillNulls', label: 'Llenar nulos' },
    { id: 'castType', label: 'Convertir tipo' },
    { id: 'deduplicateRows', label: 'Deduplicar' },
    { id: 'sortRows', label: 'Ordenar' },
    { id: 'trimStrings', label: 'Recortar espacios' },
    { id: 'replaceValue', label: 'Reemplazar valor' },
    { id: 'uppercaseColumn', label: 'Mayúsculas' },
    { id: 'lowercaseColumn', label: 'Minúsculas' },
  ];

  const buildParams = () => {
    switch (op) {
      case 'renameColumn': return [col, param1];
      case 'dropColumn': return [col];
      case 'filterRows': return [col, param1, param2];
      case 'fillNulls': return [col, param1, param2];
      case 'castType': return [col, param1];
      case 'deduplicateRows': return [[col]];
      case 'sortRows': return [col, param1 || 'asc'];
      case 'trimStrings': return [col];
      case 'replaceValue': return [col, param1, param2];
      case 'addColumn': return [param1, param2];
      case 'uppercaseColumn': return [col];
      case 'lowercaseColumn': return [col];
      default: return [];
    }
  };

  const apply = () => {
    try {
      const fn = Transforms[op];
      if (!fn) return;
      const params = buildParams();
      const transform = (data) => fn(data, ...params);
      const opDef = OPS.find((o) => o.id === op);
      applyStep({
        id: Date.now(),
        label: `${opDef?.label ?? op} · ${col || param1}`,
        icon: STEP_ICONS[op] ?? '⚡',
        operation: op,
        params: { col, param1, param2 },
        _transform: transform,
      });
      showToast(`✓ ${opDef?.label ?? op} aplicado`, 'success');
      onClose();
    } catch (err) {
      showToast(`Error: ${err.message}`, 'error');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: 36, height: 36, borderRadius: 'var(--radius)',
              background: 'var(--purple-dim)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <SlidersHorizontal size={18} color="var(--purple)" />
            </div>
            <h2>Operación manual</h2>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={16} /></button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {/* Op selector */}
          <div>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
              OPERACIÓN
            </label>
            <select className="input" value={op} onChange={(e) => { setOp(e.target.value); setParam1(''); setParam2(''); }}>
              {OPS.map((o) => <option key={o.id} value={o.id}>{STEP_ICONS[o.id]} {o.label}</option>)}
            </select>
          </div>

          {/* Column selector */}
          {op !== 'addColumn' && (
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                COLUMNA
              </label>
              <select className="input" value={col} onChange={(e) => setCol(e.target.value)}>
                {headers.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
          )}

          {/* Op-specific params */}
          {op === 'renameColumn' && (
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                NUEVO NOMBRE
              </label>
              <input className="input" value={param1} onChange={(e) => setParam1(e.target.value)} placeholder="nuevo_nombre" />
            </div>
          )}

          {op === 'filterRows' && (
            <>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                  OPERADOR
                </label>
                <select className="input" value={param1} onChange={(e) => setParam1(e.target.value)}>
                  {['==', '!=', '>', '<', '>=', '<=', 'contains', 'not-contains', 'is-null', 'not-null'].map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
              {!['is-null', 'not-null'].includes(param1) && (
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    VALOR
                  </label>
                  <input className="input" value={param2} onChange={(e) => setParam2(e.target.value)} placeholder="valor de comparación" />
                </div>
              )}
            </>
          )}

          {op === 'fillNulls' && (
            <>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                  ESTRATEGIA
                </label>
                <select className="input" value={param1} onChange={(e) => setParam1(e.target.value)}>
                  {['constant', 'mean', 'median', 'mode', 'forward-fill'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              {param1 === 'constant' && (
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                    VALOR CONSTANTE
                  </label>
                  <input className="input" value={param2} onChange={(e) => setParam2(e.target.value)} placeholder="0" />
                </div>
              )}
            </>
          )}

          {op === 'castType' && (
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                TIPO DESTINO
              </label>
              <select className="input" value={param1} onChange={(e) => setParam1(e.target.value)}>
                {['string', 'number', 'boolean', 'date'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          )}

          {op === 'sortRows' && (
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                DIRECCIÓN
              </label>
              <select className="input" value={param1 || 'asc'} onChange={(e) => setParam1(e.target.value)}>
                <option value="asc">Ascendente</option>
                <option value="desc">Descendente</option>
              </select>
            </div>
          )}

          {op === 'replaceValue' && (
            <>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                  BUSCAR
                </label>
                <input className="input" value={param1} onChange={(e) => setParam1(e.target.value)} placeholder="valor a buscar" />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                  REEMPLAZAR CON
                </label>
                <input className="input" value={param2} onChange={(e) => setParam2(e.target.value)} placeholder="nuevo valor" />
              </div>
            </>
          )}

          {op === 'addColumn' && (
            <>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                  NOMBRE DE COLUMNA
                </label>
                <input className="input" value={param1} onChange={(e) => setParam1(e.target.value)} placeholder="nueva_columna" />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                  EXPRESIÓN (usa {'{col}'})
                </label>
                <input className="input" value={param2} onChange={(e) => setParam2(e.target.value)} placeholder="{precio} * {cantidad}" />
              </div>
            </>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" style={{ flex: 2 }} onClick={apply}>
            Aplicar operación
          </button>
        </div>
      </div>
    </div>
  );
}
