/**
 * Pure JS ETL transform functions.
 * Each function takes { headers, rows } and returns a new { headers, rows }.
 */

import { Parser } from 'expr-eval';

export function renameColumn(data, col, newName) {
  if (!data.headers.includes(col)) throw new Error(`Column "${col}" not found`);
  if (data.headers.includes(newName)) throw new Error(`Column "${newName}" already exists`);
  return {
    headers: data.headers.map((h) => (h === col ? newName : h)),
    rows: data.rows.map((row) => {
      const r = { ...row };
      r[newName] = r[col];
      delete r[col];
      return r;
    }),
  };
}

export function dropColumn(data, col) {
  return {
    headers: data.headers.filter((h) => h !== col),
    rows: data.rows.map((row) => {
      const r = { ...row };
      delete r[col];
      return r;
    }),
  };
}

export function filterRows(data, col, op, value) {
  const ops = {
    '==': (a, b) => String(a) === String(b),
    '!=': (a, b) => String(a) !== String(b),
    '>': (a, b) => Number(a) > Number(b),
    '<': (a, b) => Number(a) < Number(b),
    '>=': (a, b) => Number(a) >= Number(b),
    '<=': (a, b) => Number(a) <= Number(b),
    contains: (a, b) => String(a).toLowerCase().includes(String(b).toLowerCase()),
    'not-contains': (a, b) => !String(a).toLowerCase().includes(String(b).toLowerCase()),
    'is-null': (a) => a === null || a === undefined || a === '',
    'not-null': (a) => a !== null && a !== undefined && a !== '',
  };
  const fn = ops[op];
  if (!fn) throw new Error(`Unknown operator: ${op}`);
  return {
    headers: data.headers,
    rows: data.rows.filter((row) => fn(row[col], value)),
  };
}

export function fillNulls(data, col, strategy, constantValue = '') {
  let fillValue;
  const colValues = data.rows
    .map((r) => r[col])
    .filter((v) => v !== null && v !== undefined && v !== '');

  if (strategy === 'constant') {
    fillValue = constantValue;
  } else if (strategy === 'mean') {
    const nums = colValues.map(Number).filter((n) => !isNaN(n));
    fillValue = nums.length > 0 ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
  } else if (strategy === 'median') {
    const sorted = colValues.map(Number).filter((n) => !isNaN(n)).sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    fillValue = sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : (sorted[mid] ?? 0);
  } else if (strategy === 'mode') {
    const freq = {};
    for (const v of colValues) freq[v] = (freq[v] || 0) + 1;
    fillValue = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
  } else if (strategy === 'forward-fill') {
    let last = null;
    return {
      headers: data.headers,
      rows: data.rows.map((row) => {
        const v = row[col];
        if (v !== null && v !== undefined && v !== '') last = v;
        return { ...row, [col]: (v === null || v === undefined || v === '') ? last : v };
      }),
    };
  } else {
    throw new Error(`Unknown fill strategy: ${strategy}`);
  }

  return {
    headers: data.headers,
    rows: data.rows.map((row) => {
      const v = row[col];
      return {
        ...row,
        [col]: v === null || v === undefined || v === '' ? fillValue : v,
      };
    }),
  };
}

export function castType(data, col, type) {
  const casters = {
    string: (v) => (v === null || v === undefined ? null : String(v)),
    number: (v) => {
      const n = Number(v);
      return isNaN(n) ? null : n;
    },
    boolean: (v) => {
      if (v === null || v === undefined || v === '') return null;
      const s = String(v).toLowerCase();
      if (['true', '1', 'yes', 'y', 'si', 'sí'].includes(s)) return true;
      if (['false', '0', 'no', 'n'].includes(s)) return false;
      return Boolean(v);
    },
    date: (v) => {
      if (!v) return null;
      const d = new Date(v);
      return isNaN(d.getTime()) ? v : d.toISOString().split('T')[0];
    },
  };
  const cast = casters[type];
  if (!cast) throw new Error(`Unknown type: ${type}`);
  return {
    headers: data.headers,
    rows: data.rows.map((row) => ({ ...row, [col]: cast(row[col]) })),
  };
}

export function deduplicateRows(data, cols) {
  const seen = new Set();
  return {
    headers: data.headers,
    rows: data.rows.filter((row) => {
      const key = JSON.stringify(cols.map((c) => row[c]));
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }),
  };
}

export function sortRows(data, col, direction = 'asc') {
  const sorted = [...data.rows].sort((a, b) => {
    const va = a[col], vb = b[col];
    if (va === null || va === undefined) return 1;
    if (vb === null || vb === undefined) return -1;
    if (typeof va === 'number' && typeof vb === 'number') {
      return direction === 'asc' ? va - vb : vb - va;
    }
    return direction === 'asc'
      ? String(va).localeCompare(String(vb))
      : String(vb).localeCompare(String(va));
  });
  return { headers: data.headers, rows: sorted };
}

export function trimStrings(data, col) {
  return {
    headers: data.headers,
    rows: data.rows.map((row) => ({
      ...row,
      [col]: typeof row[col] === 'string' ? row[col].trim() : row[col],
    })),
  };
}

export function replaceValue(data, col, find, replaceWith) {
  return {
    headers: data.headers,
    rows: data.rows.map((row) => ({
      ...row,
      [col]: String(row[col] ?? '') === String(find) ? replaceWith : row[col],
    })),
  };
}

export function addColumn(data, name, expression) {
  // Safe expression evaluator using expr-eval
  const headers = [...data.headers, name];
  const rows = data.rows.map((row) => {
    try {
      const parser = new Parser();
      // Build context from row data
      const context = {};
      for (const h of data.headers) {
        context[h] = row[h];
      }
      // Parse and evaluate the expression safely
      const result = parser.parse(expression).evaluate(context);
      return { ...row, [name]: result };
    } catch {
      return { ...row, [name]: null };
    }
  });
  return { headers, rows };
}

export function uppercaseColumn(data, col) {
  return {
    headers: data.headers,
    rows: data.rows.map((row) => ({
      ...row,
      [col]: typeof row[col] === 'string' ? row[col].toUpperCase() : row[col],
    })),
  };
}

export function lowercaseColumn(data, col) {
  return {
    headers: data.headers,
    rows: data.rows.map((row) => ({
      ...row,
      [col]: typeof row[col] === 'string' ? row[col].toLowerCase() : row[col],
    })),
  };
}
