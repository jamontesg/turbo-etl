import Papa from 'papaparse';
import * as XLSX from 'xlsx';

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

/**
 * Parse any supported file into { headers: string[], rows: object[] }
 */
export async function parseFile(file) {
  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File too large (max ${Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB). Got ${Math.round(file.size / 1024 / 1024)}MB`);
  }

  const ext = file.name.split('.').pop().toLowerCase();

  if (ext === 'csv' || ext === 'tsv') {
    return parseDelimited(file, ext === 'tsv' ? '\t' : ',');
  }
  if (ext === 'json') {
    return parseJSON(file);
  }
  if (ext === 'xlsx' || ext === 'xls') {
    return parseExcel(file);
  }
  throw new Error(`Unsupported file type: .${ext}`);
}

function parseDelimited(file, delimiter) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      delimiter,
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (result) => {
        if (result.errors.length > 0 && result.data.length === 0) {
          reject(new Error(result.errors[0].message));
          return;
        }
        resolve({
          headers: result.meta.fields ?? [],
          rows: result.data,
        });
      },
      error: (err) => reject(err),
    });
  });
}

function parseJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        const arr = Array.isArray(json) ? json : [json];
        if (arr.length === 0) {
          resolve({ headers: [], rows: [] });
          return;
        }
        const headers = Object.keys(arr[0]);
        resolve({ headers, rows: arr });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

function parseExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const workbook = XLSX.read(e.target.result, { type: 'array', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: null });
        const headers = json.length > 0 ? Object.keys(json[0]) : [];
        resolve({ headers, rows: json });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Detect the dominant type of a column's values
 */
export function detectColumnType(rows, header) {
  let numCount = 0, nullCount = 0, boolCount = 0;
  const sample = rows.slice(0, 200);
  for (const row of sample) {
    const v = row[header];
    if (v === null || v === undefined || v === '') { nullCount++; continue; }
    if (typeof v === 'boolean') { boolCount++; continue; }
    if (typeof v === 'number') { numCount++; continue; }
  }
  const nonNull = sample.length - nullCount;
  if (nonNull === 0) return 'null';
  if (boolCount / nonNull > 0.8) return 'boolean';
  if (numCount / nonNull > 0.8) return 'number';
  return 'string';
}

export function getNullPct(rows, header) {
  if (rows.length === 0) return 0;
  const nulls = rows.filter(
    (r) => r[header] === null || r[header] === undefined || r[header] === ''
  ).length;
  return Math.round((nulls / rows.length) * 100);
}

/**
 * Generates a compressed statistical profile of the dataset for the AI.
 */
export function generateDataProfile(data) {
  if (!data || !data.rows || data.rows.length === 0) return 'Empty dataset';
  
  const totalRows = data.rows.length;
  const profile = {
    totalRows,
    columns: {}
  };

  data.headers.forEach(h => {
    let nullCount = 0;
    const type = detectColumnType(data.rows, h);
    
    // Check up to 1000 rows for unique values for performance
    const sampleSize = Math.min(totalRows, 1000);
    const uniqueVals = new Set();

    for (let i = 0; i < sampleSize; i++) {
      const val = data.rows[i][h];
      if (val === null || val === undefined || val === '') {
        nullCount++;
      } else {
        uniqueVals.add(val);
      }
    }

    const estimatedNulls = Math.round((nullCount / sampleSize) * totalRows);

    profile.columns[h] = {
      type,
      nullCount: estimatedNulls,
      uniqueCountEstimate: uniqueVals.size,
      exampleValues: Array.from(uniqueVals).slice(0, 3)
    };
  });

  return JSON.stringify(profile, null, 2);
}
