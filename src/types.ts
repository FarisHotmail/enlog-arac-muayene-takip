export interface Vehicle {
  id: string;
  serialNo: string;        // Ruhsat Seri No (örn: HL222587)
  plate: string;           // Plaka (örn: 35BAB828)
  driver: string;          // Sürücü (örn: ABDULLAH EKİNCİ veya 0)
  phone: string;           // GSM (örn: 5510421047 veya Bulunamadı)
  inspectionDate: string;  // YYYY-MM-DD (örn: 2026-10-17)
  inspectionDayName?: string; // Cumartesi, Çarşamba, vs.
  note?: string;           // NOT (örn: 16.10.2026 tarihine randevu alındı.)
  updatedAt?: string;      // ISO String
}

export type FilterType = 'all' | 'urgent' | 'normal' | 'overdue' | 'with_notes';
export type SortField = 'days' | 'plate' | 'driver' | 'date';
export type SortDirection = 'asc' | 'desc';
export type ViewMode = 'table' | 'cards' | 'compact';
export type BulkUpdateMode = 'merge' | 'replace';
