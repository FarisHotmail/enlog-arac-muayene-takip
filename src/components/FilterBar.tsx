import React from 'react';
import {
  Search,
  Plus,
  ArrowUpDown,
  LayoutList,
  LayoutGrid,
  Rows3,
  FileSpreadsheet,
  X
} from 'lucide-react';
import { FilterType, SortDirection, SortField, ViewMode } from '../types';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  currentFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  sortField: SortField;
  sortDirection: SortDirection;
  onSortChange: (field: SortField) => void;
  onAddNew: () => void;
  onBulkUpdate: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  totalResults: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchTerm,
  onSearchChange,
  currentFilter,
  onFilterChange,
  sortField,
  sortDirection,
  onSortChange,
  onAddNew,
  onBulkUpdate,
  viewMode,
  onViewModeChange,
  totalResults,
}) => {
  const filterTabs: { id: FilterType; label: string }[] = [
    { id: 'all', label: 'Tüm Araçlar' },
    { id: 'urgent', label: '≤ 10 Gün Kalanlar' },
    { id: 'normal', label: '10+ Gün Kalanlar' },
    { id: 'with_notes', label: 'Randevu / Notlu' },
    { id: 'overdue', label: 'Süresi Dolanlar' },
  ];

  return (
    <div className="bg-white rounded-[4px] border border-slate-200/90 shadow-2xs p-2.5 sm:p-3 mb-3.5 space-y-2.5">
      {/* Top row: Search, Sort, View mode, and New Vehicle */}
      <div className="flex flex-col md:flex-row gap-2 items-stretch md:items-center justify-between">
        {/* Search box */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Plaka, sürücü adı, ruhsat no, GSM veya not ara..."
            className="w-full pl-8 pr-7 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-[3px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-[2px]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 flex-wrap justify-between md:justify-end">
          {/* Sort Dropdown */}
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-[3px] px-2 py-1 text-xs text-slate-700">
            <ArrowUpDown className="w-3 h-3 text-slate-400" />
            <span className="text-slate-400 hidden lg:inline">Sırala:</span>
            <select
              value={`${sortField}-${sortDirection}`}
              onChange={(e) => {
                const [field] = e.target.value.split('-') as [SortField, SortDirection];
                onSortChange(field);
              }}
              className="bg-transparent border-none text-[11px] sm:text-xs font-medium text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="days-asc">Kalan Gün (En Yakın Önce)</option>
              <option value="days-desc">Kalan Gün (En Uzak Önce)</option>
              <option value="plate-asc">Plaka (A - Z)</option>
              <option value="driver-asc">Sürücü Adı (A - Z)</option>
              <option value="date-asc">Muayene Tarihi (Tarihsel)</option>
            </select>
          </div>

          {/* 3 View Mode Switcher: Tablo / Kompak / Kart (Visible on both mobile and desktop) */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-[3px] border border-slate-200" title="Görünüm Seçenekleri">
            <button
              type="button"
              onClick={() => onViewModeChange('compact')}
              title="Kompak Görünüm (Daraltılmış satırlar, hızlı mobil/masaüstü kontrol)"
              className={`flex items-center gap-1 px-2 py-1 rounded-[2px] text-[11px] font-medium transition-all cursor-pointer ${
                viewMode === 'compact'
                  ? 'bg-white text-indigo-700 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kompak</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('table')}
              title="Standart Tablo Görünümü"
              className={`flex items-center gap-1 px-2 py-1 rounded-[2px] text-[11px] font-medium transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-indigo-700 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tablo</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('cards')}
              title="Kart Görünümü"
              className={`flex items-center gap-1 px-2 py-1 rounded-[2px] text-[11px] font-medium transition-all cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-indigo-700 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kart</span>
            </button>
          </div>

          {/* Bulk Update Button */}
          <button
            type="button"
            onClick={onBulkUpdate}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#782459] bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-[3px] shadow-2xs transition-all cursor-pointer"
            title="Excel veya Kopyala-Yapıştır ile Toplu Güncelle"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Toplu Güncelle</span>
            <span className="sm:hidden">Toplu</span>
          </button>

          {/* Add New Vehicle Button */}
          <button
            type="button"
            onClick={onAddNew}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-[#782459] hover:bg-[#621c48] rounded-[3px] shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Yeni Araç Ekle</span>
            <span className="sm:hidden">Ekle</span>
          </button>
        </div>
      </div>

      {/* Bottom row: Filter Chips and Counter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pt-1 border-t border-slate-100">
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange(tab.id)}
              className={`px-2.5 py-0.5 text-[11px] font-medium rounded-[3px] transition-all whitespace-nowrap cursor-pointer ${
                currentFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-[11px] text-slate-500 font-medium self-end sm:self-auto">
          Gösterilen: <span className="font-bold text-slate-800 font-mono">{totalResults}</span> araç
        </div>
      </div>
    </div>
  );
};
