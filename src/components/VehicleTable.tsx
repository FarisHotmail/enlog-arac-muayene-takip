import React from 'react';
import {
  Phone,
  MessageCircle,
  Edit2,
  Trash2,
  StickyNote,
  Clock,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Vehicle } from '../types';
import { TurkishPlate } from './TurkishPlate';
import { CopyableSerialNo } from './CopyableSerialNo';
import {
  calculateRemainingDays,
  formatInspectionDate,
  formatPhoneNumber,
  getCleanPhoneForLink,
  getRemainingDaysBadgeInfo
} from '../utils';

interface VehicleTableProps {
  vehicles: Vehicle[];
  onEditVehicle: (vehicle: Vehicle) => void;
  onEditNote: (vehicle: Vehicle) => void;
  onDeleteVehicle: (vehicle: Vehicle) => void;
}

export const VehicleTable: React.FC<VehicleTableProps> = ({
  vehicles,
  onEditVehicle,
  onEditNote,
  onDeleteVehicle,
}) => {
  if (vehicles.length === 0) {
    return (
      <div className="bg-white rounded-[4px] border border-slate-200 p-8 text-center shadow-xs">
        <div className="w-8 h-8 rounded-[3px] bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-2">
          <AlertCircle className="w-4 h-4" />
        </div>
        <h3 className="text-sm font-semibold text-slate-800 mb-0.5">Eşleşen araç bulunamadı</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Arama kriterlerinize veya seçili filtreye uygun kayıt yok. Filtreleri temizlemeyi deneyin.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[4px] border border-slate-200/90 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            {/* Header with rich classic maroon/purple tone inspired by original table */}
            <tr className="bg-[#782459] text-white text-[11px] font-semibold uppercase tracking-wider select-none">
              <th className="py-2 px-2.5 border-r border-[#8d326c] font-mono whitespace-nowrap w-[115px]">
                Ruhsat Seri No
              </th>
              <th className="py-2 px-2.5 border-r border-[#8d326c] whitespace-nowrap w-[125px]">
                Plaka
              </th>
              <th className="py-2 px-3 border-r border-[#8d326c] whitespace-nowrap min-w-[140px]">
                Sürücü
              </th>
              <th className="py-2 px-2.5 border-r border-[#8d326c] whitespace-nowrap w-[140px]">
                GSM
              </th>
              <th className="py-2 px-2.5 border-r border-[#8d326c] whitespace-nowrap w-[160px]">
                Muayne Tar.
              </th>
              <th className="py-2 px-2.5 border-r border-[#8d326c] whitespace-nowrap w-[120px]">
                Kalan Gün
              </th>
              <th className="py-2 px-3 border-r border-[#8d326c]">
                NOT
              </th>
              <th className="py-2 px-1 text-center whitespace-nowrap w-[70px] print:hidden">
                İşlem
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-sans">
            {vehicles.map((v, index) => {
              const remainingDays = calculateRemainingDays(v.inspectionDate);
              const badge = getRemainingDaysBadgeInfo(remainingDays);
              const cleanPhone = getCleanPhoneForLink(v.phone);
              const isDriverZero = !v.driver || v.driver === '0' || v.driver.trim() === '';

              return (
                <tr
                  key={v.id || index}
                  className={`group transition-colors duration-100 hover:bg-slate-50/90 ${
                    index % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'
                  } ${badge.isUrgent ? 'border-l-3 border-l-amber-500' : 'border-l-3 border-l-transparent'}`}
                >
                  {/* Ruhsat Seri No (Tıklanabilir Kopyalanabilir) */}
                  <td className="py-1.5 px-2.5 border-r border-slate-100 whitespace-nowrap">
                    <CopyableSerialNo serialNo={v.serialNo} size="xs" />
                  </td>

                  {/* Plaka with Turkish Plate Badge (Tıklanabilir Kopyalanabilir) */}
                  <td className="py-1.5 px-2.5 border-r border-slate-100 whitespace-nowrap">
                    <TurkishPlate plate={v.plate} size="sm" />
                  </td>

                  {/* Sürücü */}
                  <td className="py-1.5 px-3 border-r border-slate-100 font-medium truncate max-w-[170px]">
                    {isDriverZero ? (
                      <span className="inline-flex items-center text-[11px] text-slate-400 italic">
                        Atanmadı (0)
                      </span>
                    ) : (
                      <span className="text-slate-800 font-semibold tracking-tight text-xs">
                        {v.driver}
                      </span>
                    )}
                  </td>

                  {/* GSM with Call & WhatsApp links */}
                  <td className="py-1.5 px-2.5 border-r border-slate-100 whitespace-nowrap">
                    {cleanPhone ? (
                      <div className="flex items-center gap-1">
                        <a
                          href={`tel:+${cleanPhone}`}
                          className="font-mono text-xs text-slate-700 hover:text-indigo-600 font-medium transition-colors"
                          title="Aramak için tıkla"
                        >
                          {formatPhoneNumber(v.phone)}
                        </a>
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <a
                            href={`tel:+${cleanPhone}`}
                            className="p-0.5 text-slate-400 hover:text-indigo-600 rounded-[2px] hover:bg-indigo-50 transition-colors"
                            title="Telefonla Ara"
                          >
                            <Phone className="w-3 h-3" />
                          </a>
                          <a
                            href={`https://wa.me/${cleanPhone}?text=Sayın%20${encodeURIComponent(
                              isDriverZero ? 'Sürücü' : v.driver
                            )}%2C%20${v.plate}%20plakalı%20aracınızın%20muayene%20tarihi%20(${formatInspectionDate(
                              v.inspectionDate,
                              v.inspectionDayName
                            )})%20yaklaşmaktadır.`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-0.5 text-slate-400 hover:text-emerald-600 rounded-[2px] hover:bg-emerald-50 transition-colors"
                            title="WhatsApp Mesajı Gönder"
                          >
                            <MessageCircle className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">
                        {v.phone || 'Bulunamadı'}
                      </span>
                    )}
                  </td>

                  {/* Muayene Tarihi */}
                  <td className="py-1.5 px-2.5 border-r border-slate-100 whitespace-nowrap">
                    <div className="flex items-center gap-1 text-[11px] text-slate-700 font-medium">
                      <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{formatInspectionDate(v.inspectionDate, v.inspectionDayName)}</span>
                    </div>
                  </td>

                  {/* Kalan Gün */}
                  <td className="py-1.5 px-2.5 border-r border-slate-100 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-[11px] font-mono shadow-2xs ${badge.badgeClass}`}
                    >
                      <Clock className="w-2.5 h-2.5" />
                      <span>{badge.label}</span>
                    </span>
                  </td>

                  {/* NOT */}
                  <td className="py-1.5 px-3 border-r border-slate-100 max-w-[240px]">
                    {v.note ? (
                      <div
                        onClick={() => onEditNote(v)}
                        className="cursor-pointer group/note flex items-start gap-1 p-0.5 rounded-[2px] hover:bg-purple-50/70 transition-colors"
                        title="Notu düzenlemek için tıkla"
                      >
                        <StickyNote className="w-3 h-3 text-purple-600 shrink-0 mt-0.5" />
                        <span className="text-[11px] font-medium text-purple-950 leading-tight line-clamp-1">
                          {v.note}
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEditNote(v)}
                        className="text-[11px] text-slate-300 hover:text-purple-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Not Ekle"
                      >
                        <StickyNote className="w-2.5 h-2.5" />
                        <span>Not ekle</span>
                      </button>
                    )}
                  </td>

                  {/* İşlemler (Actions) */}
                  <td className="py-1.5 px-1 text-center whitespace-nowrap print:hidden">
                    <div className="inline-flex items-center justify-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onEditVehicle(v)}
                        title="Aracı Düzenle"
                        className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-[2px] transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteVehicle(v)}
                        title="Aracı Sil"
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-[2px] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Table Footer info */}
      <div className="py-1.5 px-3 bg-slate-50/80 border-t border-slate-200 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-1.5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-[1px] bg-amber-500 inline-block"></span>
          <span>Sarı sol kenar: Muayenesine 10 gün ve daha az kalan acil araçlar</span>
        </div>
        <div className="text-slate-400">
          Toplam {vehicles.length} kayıt listeleniyor
        </div>
      </div>
    </div>
  );
};
