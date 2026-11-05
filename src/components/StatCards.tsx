import React from 'react';
import { Car, AlertTriangle, CheckCircle2, CalendarClock, MessageSquare } from 'lucide-react';
import { FilterType } from '../types';

interface StatCardsProps {
  totalCount: number;
  urgentCount: number;      // <= 10 days
  normalCount: number;      // > 10 days
  overdueCount: number;     // < 0 days
  notesCount: number;       // has appointment / note
  currentFilter: FilterType;
  onSelectFilter: (filter: FilterType) => void;
}

export const StatCards: React.FC<StatCardsProps> = ({
  totalCount,
  urgentCount,
  normalCount,
  overdueCount,
  notesCount,
  currentFilter,
  onSelectFilter,
}) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-3.5">
      {/* 1. Toplam Araç */}
      <button
        type="button"
        onClick={() => onSelectFilter('all')}
        className={`group text-left px-3 py-2 rounded-[4px] transition-all duration-150 border bg-white shadow-2xs hover:shadow-xs cursor-pointer ${
          currentFilter === 'all'
            ? 'border-indigo-600 ring-1 ring-indigo-500 bg-indigo-50/25'
            : 'border-slate-200/90 hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 group-hover:text-slate-700 truncate">
            Toplam Araç
          </span>
          <div className="w-6 h-6 rounded-[3px] bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Car className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-bold tracking-tight text-slate-900 font-mono">
            {totalCount}
          </span>
          <span className="text-[10px] text-slate-400 font-medium">araç</span>
        </div>
        <div className="text-[10px] text-slate-400 group-hover:text-indigo-600 font-medium truncate mt-0.5">
          {currentFilter === 'all' ? '• Seçili' : 'Tümünü göster →'}
        </div>
      </button>

      {/* 2. Muayenesine 10 Gün Kalan Araçlar */}
      <button
        type="button"
        onClick={() => onSelectFilter('urgent')}
        className={`group text-left px-3 py-2 rounded-[4px] transition-all duration-150 border bg-white shadow-2xs hover:shadow-xs cursor-pointer ${
          currentFilter === 'urgent'
            ? 'border-amber-600 ring-1 ring-amber-500 bg-amber-50/30'
            : 'border-slate-200/90 hover:border-amber-200'
        }`}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 group-hover:text-amber-800 truncate">
            Muayenesine ≤ 10 Gün
          </span>
          <div className="w-6 h-6 rounded-[3px] bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-bold tracking-tight text-amber-800 font-mono">
            {urgentCount}
          </span>
          <span className="text-[10px] text-amber-600 font-medium">acil</span>
        </div>
        <div className="text-[10px] text-amber-700 font-medium truncate mt-0.5">
          {urgentCount > 0 ? '⚠️ Yaklaşan muayene' : 'Acil araç yok'}
        </div>
      </button>

      {/* 3. Muayenesine 10'den Fazla Olan Araçlar */}
      <button
        type="button"
        onClick={() => onSelectFilter('normal')}
        className={`group text-left px-3 py-2 rounded-[4px] transition-all duration-150 border bg-white shadow-2xs hover:shadow-xs cursor-pointer ${
          currentFilter === 'normal'
            ? 'border-emerald-600 ring-1 ring-emerald-500 bg-emerald-50/30'
            : 'border-slate-200/90 hover:border-emerald-200'
        }`}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 group-hover:text-emerald-800 truncate">
            Muayenesine 10+ Gün
          </span>
          <div className="w-6 h-6 rounded-[3px] bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-bold tracking-tight text-emerald-800 font-mono">
            {normalCount}
          </span>
          <span className="text-[10px] text-emerald-600 font-medium">uygun</span>
        </div>
        <div className="text-[10px] text-emerald-700 font-medium truncate mt-0.5">
          ✓ Süresi yeterli
        </div>
      </button>

      {/* 4. Randevu Alınanlar / Notu Olanlar veya Süresi Geçenler */}
      <button
        type="button"
        onClick={() => onSelectFilter(overdueCount > 0 ? 'overdue' : 'with_notes')}
        className={`group text-left px-3 py-2 rounded-[4px] transition-all duration-150 border bg-white shadow-2xs hover:shadow-xs cursor-pointer ${
          currentFilter === 'with_notes' || currentFilter === 'overdue'
            ? 'border-purple-600 ring-1 ring-purple-500 bg-purple-50/20'
            : 'border-slate-200/90 hover:border-purple-200'
        }`}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-purple-700 group-hover:text-purple-800 truncate">
            {overdueCount > 0 ? 'Süresi Dolanlar' : 'Randevu / Not'}
          </span>
          <div className="w-6 h-6 rounded-[3px] bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            {overdueCount > 0 ? <CalendarClock className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-bold tracking-tight text-purple-800 font-mono">
            {overdueCount > 0 ? overdueCount : notesCount}
          </span>
          <span className="text-[10px] text-purple-600 font-medium">
            {overdueCount > 0 ? 'gecikmiş' : 'notlu'}
          </span>
        </div>
        <div className="text-[10px] text-purple-700 font-medium truncate mt-0.5">
          {overdueCount > 0 ? 'Randevu alın!' : 'Planlananlar →'}
        </div>
      </button>
    </div>
  );
};
