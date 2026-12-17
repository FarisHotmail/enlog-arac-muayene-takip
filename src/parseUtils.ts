import * as XLSX from 'xlsx';
import { Vehicle } from './types';
import { getDayNameForDate } from './utils';

export interface ParsedVehicleRow {
  serialNo: string;
  plate: string;
  driver: string;
  phone: string;
  inspectionDate: string; // YYYY-MM-DD
  inspectionDayName: string;
  note: string;
  isValid: boolean;
  validationError?: string;
}

/**
 * Normalizes different date formats (Excel serial number, DD.MM.YYYY, DD/MM/YYYY, YYYY-MM-DD)
 * to YYYY-MM-DD string.
 */
export function normalizeDate(input: unknown): string {
  if (!input) return '';

  // If input is an Excel serial number (e.g. 45217 or "45217")
  const numericVal = typeof input === 'number' ? input : (/^\d{5}(\.\d+)?$/.test(String(input).trim()) ? Number(String(input).trim()) : NaN);
  if (!isNaN(numericVal) && numericVal > 20000 && numericVal < 80000) {
    // Excel base date is 1899-12-30
    const date = new Date(Math.round((numericVal - 25569) * 86400 * 1000));
    if (!isNaN(date.getTime())) {
      const y = date.getUTCFullYear();
      const m = String(date.getUTCMonth() + 1).padStart(2, '0');
      const d = String(date.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
  }

  const str = String(input).trim();
  if (!str) return '';

  // Case: "17.10.2026 - Cumartesi" or "17.10.2026"
  const dateOnlyPart = str.split(' ')[0].replace(/,/g, '');

  // Case: DD.MM.YYYY or DD/MM/YYYY
  const dmyMatch = dateOnlyPart.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, '0');
    const month = dmyMatch[2].padStart(2, '0');
    const year = dmyMatch[3];
    return `${year}-${month}-${day}`;
  }

  // Case: YYYY-MM-DD or YYYY.MM.DD
  const ymdMatch = dateOnlyPart.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/);
  if (ymdMatch) {
    const year = ymdMatch[1];
    const month = ymdMatch[2].padStart(2, '0');
    const day = ymdMatch[3].padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Fallback Date parse
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  return '';
}

/**
 * Normalizes a plate string (e.g. "35 bab 828" -> "35BAB828")
 */
export function normalizePlate(plateStr: unknown): string {
  if (!plateStr) return '';
  return String(plateStr)
    .toUpperCase()
    .replace(/\s+/g, '')
    .trim();
}

/**
 * Detects columns by analyzing header names or sample data
 */
function mapRowToVehicle(row: Record<string, unknown> | unknown[]): ParsedVehicleRow {
  let serialNo = '';
  let plate = '';
  let driver = '';
  let phone = '';
  let rawDate = '';
  let note = '';

  if (Array.isArray(row)) {
    // Array format from CSV or TSV
    // Expected order: Ruhsat Seri No, Plaka, Sürücü, GSM, Muayene Tarihi, Kalan Gün (optional), NOT
    const cells = row.map(c => (c !== null && c !== undefined ? String(c).trim() : ''));
    
    // Check if cell 0 looks like plate or serial
    if (cells.length >= 2) {
      serialNo = cells[0] || '';
      plate = cells[1] || '';
      driver = cells[2] || '';
      phone = cells[3] || '';
      rawDate = cells[4] || '';
      
      // If cells[5] is remaining days like "3 gün kaldı", then note is at cells[6]
      if (cells.length >= 7) {
        note = cells[6] || '';
      } else if (cells.length === 6) {
        note = cells[5] || '';
      }
    }
  } else if (typeof row === 'object' && row !== null) {
    // Key-value format from Excel worksheet
    const keys = Object.keys(row);

    for (const key of keys) {
      const lowerKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
      const val = row[key];

      if (lowerKey.includes('ruhsat') || lowerKey.includes('seri') || lowerKey === 'no') {
        serialNo = String(val ?? '');
      } else if (lowerKey.includes('plaka') || lowerKey === 'plate') {
        plate = String(val ?? '');
      } else if (lowerKey.includes('sürücü') || lowerKey.includes('surucu') || lowerKey.includes('sofor') || lowerKey.includes('driver')) {
        driver = String(val ?? '');
      } else if (lowerKey.includes('gsm') || lowerKey.includes('tel') || lowerKey.includes('telefon') || lowerKey.includes('phone')) {
        phone = String(val ?? '');
      } else if (lowerKey.includes('muayene') || lowerKey.includes('muayne') || lowerKey.includes('tarih') || lowerKey.includes('date')) {
        rawDate = String(val ?? '');
      } else if (lowerKey.includes('not') || lowerKey.includes('aciklama') || lowerKey.includes('açıklama') || lowerKey.includes('note')) {
        note = String(val ?? '');
      }
    }

    // Fallback: If named keys were not matched, use values in index order
    if (!plate) {
      const vals = Object.values(row).map(v => (v !== null && v !== undefined ? String(v).trim() : ''));
      if (vals.length >= 2) {
        serialNo = serialNo || vals[0] || '';
        plate = plate || vals[1] || '';
        driver = driver || vals[2] || '';
        phone = phone || vals[3] || '';
        rawDate = rawDate || vals[4] || '';
        note = note || (vals.length >= 7 ? vals[6] : (vals[5] || ''));
      }
    }
  }

  const cleanPlate = normalizePlate(plate);
  const isoDate = normalizeDate(rawDate);
  const dayName = isoDate ? getDayNameForDate(isoDate) : '';

  let isValid = true;
  let validationError = '';

  if (!cleanPlate) {
    isValid = false;
    validationError = 'Plaka eksik veya algılanamadı.';
  } else if (!isoDate) {
    isValid = false;
    validationError = 'Muayene tarihi geçerli değil (örn: 17.10.2026 olmalı).';
  }

  return {
    serialNo: serialNo.trim().toUpperCase(),
    plate: cleanPlate,
    driver: driver.trim() || '0',
    phone: phone.trim() || 'Bulunamadı',
    inspectionDate: isoDate,
    inspectionDayName: dayName,
    note: note.trim(),
    isValid,
    validationError
  };
}

/**
 * Parses raw text copied and pasted from Excel / Google Sheets
 */
export function parsePastedText(text: string): ParsedVehicleRow[] {
  if (!text || !text.trim()) return [];

  const lines = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const results: ParsedVehicleRow[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Skip likely header lines
    const lowerLine = line.toLowerCase();
    if (
      (lowerLine.includes('plaka') && lowerLine.includes('ruhsat')) ||
      (lowerLine.includes('sürücü') && lowerLine.includes('muayne'))
    ) {
      continue;
    }

    // Split by tab (standard for Excel copy-paste) or semicolon / comma
    let delimiter = '\t';
    if (!line.includes('\t')) {
      if (line.includes(';')) delimiter = ';';
      else if (line.includes(',')) delimiter = ',';
    }

    const cells = line.split(delimiter).map(c => c.trim().replace(/^["']|["']$/g, ''));
    if (cells.length >= 2) {
      const parsed = mapRowToVehicle(cells);
      results.push(parsed);
    }
  }

  return results;
}

/**
 * Parses an Excel (.xlsx / .xls) or CSV File buffer
 */
export async function parseExcelFile(file: File): Promise<ParsedVehicleRow[]> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: false });

  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];

  // Parse as raw 2D array
  const rawRows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
    header: 1,
    defval: ''
  });

  const results: ParsedVehicleRow[] = [];

  for (let i = 0; i < rawRows.length; i++) {
    const row = rawRows[i];
    if (!Array.isArray(row) || row.length < 2) continue;

    // Check if header row
    const rowStr = row.join(' ').toLowerCase();
    if (
      (rowStr.includes('plaka') && rowStr.includes('ruhsat')) ||
      (rowStr.includes('sürücü') && rowStr.includes('muayene'))
    ) {
      continue;
    }

    // Check if empty row
    if (row.every(cell => String(cell).trim() === '')) continue;

    const parsed = mapRowToVehicle(row);
    results.push(parsed);
  }

  return results;
}

/**
 * Generates and downloads a pre-formatted Excel template (.xlsx)
 */
export function downloadSampleExcelTemplate() {
  const sampleData = [
    {
      'Ruhsat Seri No': 'HL222587',
      'Plaka': '35BAB828',
      'Sürücü': 'ABDULLAH EKİNCİ',
      'GSM': '5510421047',
      'Muayene Tarihi': '17.10.2026',
      'NOT': '16.10.2026 tarihine randevu alındı.'
    },
    {
      'Ruhsat Seri No': 'HN244298',
      'Plaka': '35BIU360',
      'Sürücü': 'AHMET TAŞKIN',
      'GSM': '5385561909',
      'Muayene Tarihi': '28.10.2026',
      'NOT': ''
    },
    {
      'Ruhsat Seri No': 'HM366973',
      'Plaka': '34FUH567',
      'Sürücü': 'İSA DERİN',
      'GSM': '5303057493',
      'Muayene Tarihi': '06.11.2026',
      'NOT': ''
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleData);
  
  // Column width formatting
  worksheet['!cols'] = [
    { wch: 18 }, // Ruhsat Seri No
    { wch: 14 }, // Plaka
    { wch: 25 }, // Sürücü
    { wch: 16 }, // GSM
    { wch: 16 }, // Muayene Tarihi
    { wch: 35 }, // NOT
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Arac_Listesi');

  XLSX.writeFile(workbook, 'ENLOG_Arac_Muayene_Sablonu.xlsx');
}
