import { Vehicle } from './types';

const TURKISH_DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

/**
 * Calculates remaining days from today until the inspection date.
 */
export function calculateRemainingDays(dateStr: string): number {
  if (!dateStr) return 0;
  const parts = dateStr.split('-');
  if (parts.length !== 3) return 0;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);

  const targetDate = new Date(year, month, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = targetDate.getTime() - today.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Formats YYYY-MM-DD into "DD.MM.YYYY - Gün"
 */
export function formatInspectionDate(dateStr: string, savedDayName?: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);

  const dateObj = new Date(year, month, day);
  const dayName = savedDayName || TURKISH_DAYS[dateObj.getDay()];
  
  const paddedDay = day < 10 ? `0${day}` : `${day}`;
  const paddedMonth = (month + 1) < 10 ? `0${month + 1}` : `${month + 1}`;

  return `${paddedDay}.${paddedMonth}.${year} - ${dayName}`;
}

export function getDayNameForDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return '';
  const dateObj = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  return TURKISH_DAYS[dateObj.getDay()] || '';
}

/**
 * Formats a Turkish GSM phone number cleanly (e.g. 5510421047 -> 0551 042 10 47)
 */
export function formatPhoneNumber(phone: string): string {
  if (!phone || phone.toLowerCase().includes('bulun') || phone === '0') {
    return 'Bulunamadı';
  }
  const clean = phone.replace(/\D/g, '');
  if (clean.length === 10) {
    return `0${clean.slice(0, 3)} ${clean.slice(3, 6)} ${clean.slice(6, 8)} ${clean.slice(8)}`;
  }
  if (clean.length === 11 && clean.startsWith('0')) {
    return `${clean.slice(0, 4)} ${clean.slice(4, 7)} ${clean.slice(7, 9)} ${clean.slice(9)}`;
  }
  return phone;
}

export function getCleanPhoneForLink(phone: string): string | null {
  if (!phone || phone.toLowerCase().includes('bulun') || phone === '0') {
    return null;
  }
  const clean = phone.replace(/\D/g, '');
  if (clean.length === 10) return `90${clean}`;
  if (clean.length === 11 && clean.startsWith('0')) return `9${clean}`;
  return clean.length >= 10 ? clean : null;
}

/**
 * Returns label and styles for remaining days badge
 */
export function getRemainingDaysBadgeInfo(days: number): {
  label: string;
  badgeClass: string;
  statusText: string;
  isUrgent: boolean;
} {
  if (days < 0) {
    return {
      label: `${Math.abs(days)} gün geçti`,
      badgeClass: 'bg-rose-50 text-rose-700 border border-rose-200 font-semibold',
      statusText: 'Muayene Süresi Geçti',
      isUrgent: true,
    };
  }
  if (days === 0) {
    return {
      label: 'Bugün son gün!',
      badgeClass: 'bg-red-50 text-red-700 border border-red-300 font-bold animate-pulse',
      statusText: 'Bugün Muayene',
      isUrgent: true,
    };
  }
  if (days <= 10) {
    return {
      label: `${days} gün kaldı`,
      badgeClass: 'bg-amber-50 text-amber-800 border border-amber-300 font-semibold',
      statusText: '10 Gün ve Daha Az',
      isUrgent: true,
    };
  }
  return {
    label: `${days} gün kaldı`,
    badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium',
    statusText: '10 Günden Fazla',
    isUrgent: false,
  };
}

/**
 * Export vehicles array to CSV with UTF-8 BOM so Excel opens it correctly with Turkish chars
 */
export function exportVehiclesToCSV(vehicles: Vehicle[]) {
  const headers = ['Ruhsat Seri No', 'Plaka', 'Sürücü', 'GSM', 'Muayene Tarihi', 'Kalan Gün', 'NOT'];
  const rows = vehicles.map(v => {
    const days = calculateRemainingDays(v.inspectionDate);
    const dateFormatted = formatInspectionDate(v.inspectionDate, v.inspectionDayName);
    const daysText = days < 0 ? `${Math.abs(days)} gün geçti` : `${days} gün kaldı`;
    return [
      `"${v.serialNo || ''}"`,
      `"${v.plate || ''}"`,
      `"${v.driver || ''}"`,
      `"${v.phone || ''}"`,
      `"${dateFormatted}"`,
      `"${daysText}"`,
      `"${(v.note || '').replace(/"/g, '""')}"`
    ].join(';');
  });

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `arac_muayene_listesi_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
