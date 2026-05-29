import * as XLSX from 'xlsx';

/**
 * Download data as CSV
 */
export async function exportCSV(data, filename = 'export.csv') {
  const csvContent = [
    data.headers.map((h) => escapeCSV(String(h))).join(','),
    ...data.rows.map((row) =>
      data.headers
        .map((h) => {
          const val = row[h];
          if (val === null || val === undefined) return '';
          return escapeCSV(String(val));
        })
        .join(',')
    ),
  ].join('\n');

  downloadBlob(new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }), filename);
}

/**
 * Properly escape CSV values according to RFC 4180
 */
function escapeCSV(value) {
  // Always quote values that contain comma, quote, or newline
  if (value.includes(',') || value.includes('"') || value.includes('\n') || value.includes('\r')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  // Also quote if it looks like a formula (security)
  if (value.charAt(0) === '=' || value.charAt(0) === '+' || value.charAt(0) === '@') {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Download data as JSON
 */
export function exportJSON(data, filename = 'export.json') {
  const json = JSON.stringify(data.rows, null, 2);
  downloadBlob(new Blob([json], { type: 'application/json' }), filename);
}

/**
 * Download data as Excel (.xlsx)
 */
export function exportExcel(data, filename = 'export.xlsx') {
  const ws = XLSX.utils.json_to_sheet(data.rows, { header: data.headers });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  downloadBlob(
    new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    filename
  );
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}
