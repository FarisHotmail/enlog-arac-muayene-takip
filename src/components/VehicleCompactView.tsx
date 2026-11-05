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

interface VehicleCompactViewProps {
  vehicles: Vehicle[];
  onEditVehicle: (vehicle: Vehicle) => void;
  onEditNote: (vehicle: Vehicle) => void;
  onDeleteVehicle: (vehicle: Vehicle) => void;
}

export const VehicleCompactView: React.FC<VehicleCompactViewProps> = ({
  vehicles,
  onEditVehicle,
  onEditNote,
  onDeleteVehicle,
}) => {
  if (vehicles.length === 0) {
    return (
      <div className="bg-white rounded-[4px] border border-slate-200 p-6 text-center shadow-xs">
        <div className="w-7 h-7 rounded-[3px] bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-1.5">
          <AlertCircle className="w-3.5 h-3.5" />
        </div>
        <h3 className="text-xs font-semibold text-slate-800">Eşleşen araç bulunamadı</h3>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Filtre veya arama kriterini değiştiriniz.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[4px] border border-slate-200/90 shadow-2xs overflow-hidden">
      {/* 1. Mobile-Optimized Compact Streamlined Rows (Hidden on md+ screens) */}
      <div className="md:hidden divide-y divide-slate-100 font-sans">
        {vehicles.map((v, index) => {
          const remainingDays = calculateRemainingDays(v.inspectionDate);
          const badge = getRemainingDaysBadgeInfo(remainingDays);
          const cleanPhone = getCleanPhoneForLink(v.phone);
          const isDriverZero = !v.driver || v.driver === '0' || v.driver.trim() === '';

          return (
            <div
              key={v.id || index}
              className={`p-2 transition-colors duration-100 ${
                index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
              } ${badge.isUrgent ? 'border-l-3 border-l-amber-500' : 'border-l-3 border-l-transparent'}`}
            >
              {/* Row Top: Plate (tap to copy), Serial (tap to copy), and Days badge */}
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <TurkishPlate plate={v.plate} size="sm" />
                  <CopyableSerialNo serialNo={v.serialNo} size="xs" />
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono shrink-0 shadow-2xs ${badge.badgeClass}`}
                >
                  <Clock className="w-2.5 h-2.5" />
                  <span>{badge.label}</span>
                </span>
              </div>

              {/* Row Middle: Driver, Phone, Inspection Date */}
              <div className="flex items-center justify-between gap-1.5 mt-1 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5 truncate">
                  <span className="font-semibold text-slate-900 truncate max-w-[120px]">
                    {isDriverZero ? <span className="text-slate-400 italic font-normal">Atanmadı</span> : v.driver}
                  </span>

                  {cleanPhone && (
                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={`tel:+${cleanPhone}`}
                        className="text-slate-500 hover:text-indigo-600 font-mono text-[10px]"
                        title="Ara"
                      >
                        {formatPhoneNumber(v.phone)}
                      </a>
                      <a
                        href={`tel:+${cleanPhone}`}
                        className="p-0.5 bg-indigo-50 text-indigo-600 rounded-[2px]"
                      >
                        <Phone className="w-2.5 h-2.5" />
                      </a>
                      <a
                        href={`https://wa.me/${cleanPhone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-0.5 bg-emerald-50 text-emerald-600 rounded-[2px]"
                      >
                        <MessageCircle className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  )}
                </div>

                {/* Date */}
                <div className="flex items-center gap-1 text-[10px] text-slate-500 shrink-0">
                  <Calendar className="w-2.5 h-2.5 text-slate-400" />
                  <span>{formatInspectionDate(v.inspectionDate, v.inspectionDayName)}</span>
                </div>
              </div>

              {/* Row Bottom: Note & Actions */}
              <div className="flex items-center justify-between gap-2 mt-1 pt-1 border-t border-slate-100/70 text-[10px]">
                <div className="truncate flex-1">
                  {v.note ? (
                    <div
                      onClick={() => onEditNote(v)}
                      className="cursor-pointer text-purple-900 bg-purple-50/80 px-1.5 py-0.5 rounded-[2px] truncate inline-flex items-center gap-1 max-w-full"
                    >
                      <StickyNote className="w-2.5 h-2.5 text-purple-600 shrink-0" />
                      <span className="truncate">{v.note}</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onEditNote(v)}
                      className="text-slate-400 hover:text-purple-600 flex items-center gap-1 cursor-pointer"
                    >
                      <StickyNote className="w-2.5 h-2.5" />
                      <span>+ Not ekle</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditVehicle(v)}
                    className="p-1 text-slate-500 hover:text-indigo-600 bg-slate-100 hover:bg-indigo-50 rounded-[2px] transition-colors"
                    title="Düzenle"
                  >
                    <Edit2 className="w-2.5 h-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteVehicle(v)}
                    className="p-1 text-slate-500 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 rounded-[2px] transition-colors"
                    title="Sil"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Desktop High-Density Compact Table (Visible on md+ screens) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="bg-[#782459] text-white text-[10px] font-semibold uppercase tracking-wider select-none">
              <th className="py-1.5 px-2 border-r border-[#8d326c] font-mono whitespace-nowrap w-[105px]">
                Ruhsat Seri No
              </th>
              <th className="py-1.5 px-2 border-r border-[#8d326c] whitespace-nowrap w-[115px]">
                Plaka
              </th>
              <th className="py-1.5 px-2.5 border-r border-[#8d326c] whitespace-nowrap min-w-[130px]">
                Sürücü
              </th>
              <th className="py-1.5 px-2 border-r border-[#8d326c] whitespace-nowrap w-[130px]">
                GSM
              </th>
              <th className="py-1.5 px-2 border-r border-[#8d326c] whitespace-nowrap w-[150px]">
                Muayne Tar.
              </th>
              <th className="py-1.5 px-2 border-r border-[#8d326c] whitespace-nowrap w-[110px]">
                Kalan Gün
              </th>
              <th className="py-1.5 px-2.5 border-r border-[#8d326c]">
                NOT
              </th>
              <th className="py-1.5 px-1 text-center whitespace-nowrap w-[60px] print:hidden">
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
                  <td className="py-1 px-2 border-r border-slate-100 whitespace-nowrap">
                    <CopyableSerialNo serialNo={v.serialNo} size="xs" />
                  </td>

                  {/* Plaka (Tıklanabilir Kopyalanabilir) */}
                  <td className="py-1 px-2 border-r border-slate-100 whitespace-nowrap">
                    <TurkishPlate plate={v.plate} size="sm" />
                  </td>

                  {/* Sürücü */}
                  <td className="py-1 px-2.5 border-r border-slate-100 font-medium truncate max-w-[150px]">
                    {isDriverZero ? (
                      <span className="text-[10px] text-slate-400 italic">Atanmadı (0)</span>
                    ) : (
                      <span className="text-slate-800 font-semibold tracking-tight text-[11px]">
                        {v.driver}
                      </span>
                    )}
                  </td>

                  {/* GSM */}
                  <td className="py-1 px-2 border-r border-slate-100 whitespace-nowrap">
                    {cleanPhone ? (
                      <div className="flex items-center gap-1">
                        <a
                          href={`tel:+${cleanPhone}`}
                          className="font-mono text-[11px] text-slate-700 hover:text-indigo-600 transition-colors"
                          title="Aramak için tıkla"
                        >
                          {formatPhoneNumber(v.phone)}
                        </a>
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <a
                            href={`tel:+${cleanPhone}`}
                            className="p-0.5 text-slate-400 hover:text-indigo-600 rounded-[2px] hover:bg-indigo-50"
                            title="Ara"
                          >
                            <Phone className="w-2.5 h-2.5" />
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
                            className="p-0.5 text-slate-400 hover:text-emerald-600 rounded-[2px] hover:bg-emerald-50"
                            title="WhatsApp"
                          >
                            <MessageCircle className="w-2.5 h-2.5" />
                          </a>
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">{v.phone || 'Bulunamadı'}</span>
                    )}
                  </td>

                  {/* Muayene Tarihi */}
                  <td className="py-1 px-2 border-r border-slate-100 whitespace-nowrap">
                    <div className="flex items-center gap-1 text-[10px] text-slate-700 font-medium">
                      <Calendar className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                      <span>{formatInspectionDate(v.inspectionDate, v.inspectionDayName)}</span>
                    </div>
                  </td>

                  {/* Kalan Gün */}
                  <td className="py-1 px-2 border-r border-slate-100 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono shadow-2xs ${badge.badgeClass}`}
                    >
                      <Clock className="w-2 h-2" />
                      <span>{badge.label}</span>
                    </span>
                  </td>

                  {/* NOT */}
                  <td className="py-1 px-2.5 border-r border-slate-100 max-w-[200px]">
                    {v.note ? (
                      <div
                        onClick={() => onEditNote(v)}
                        className="cursor-pointer group/note flex items-center gap-1 p-0.5 rounded-[2px] hover:bg-purple-50/70 transition-colors"
                        title="Notu düzenlemek için tıkla"
                      >
                        <StickyNote className="w-2.5 h-2.5 text-purple-600 shrink-0" />
                        <span className="text-[10px] font-medium text-purple-950 truncate">
                          {v.note}
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEditNote(v)}
                        className="text-[10px] text-slate-300 hover:text-purple-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Not Ekle"
                      >
                        <StickyNote className="w-2 h-2" />
                        <span>Not ekle</span>
                      </button>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-1 px-1 text-center whitespace-nowrap print:hidden">
                    <div className="inline-flex items-center justify-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onEditVehicle(v)}
                        title="Düzenle"
                        className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-[2px] transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteVehicle(v)}
                        title="Sil"
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-[2px] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="py-1 px-3 bg-slate-50/80 border-t border-slate-200 text-[10px] text-slate-500 flex items-center justify-between">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-[1px] bg-amber-500 inline-block"></span>
          Kompak Görünüm: {vehicles.length} kayıt
        </span>
        <span className="text-slate-400">Plaka ve Ruhsat No kopyalamak için tıklayınız</span>
      </div>
    </div>
  );
};
