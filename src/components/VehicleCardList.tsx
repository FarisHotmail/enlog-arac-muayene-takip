import React from 'react';
import {
  Phone,
  MessageCircle,
  Edit2,
  Trash2,
  StickyNote,
  Calendar,
  Clock,
  FileText,
  User,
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

interface VehicleCardListProps {
  vehicles: Vehicle[];
  onEditVehicle: (vehicle: Vehicle) => void;
  onEditNote: (vehicle: Vehicle) => void;
  onDeleteVehicle: (vehicle: Vehicle) => void;
}

export const VehicleCardList: React.FC<VehicleCardListProps> = ({
  vehicles,
  onEditVehicle,
  onEditNote,
  onDeleteVehicle,
}) => {
  if (vehicles.length === 0) {
    return (
      <div className="bg-white rounded-[4px] border border-slate-200 p-8 text-center shadow-xs">
        <div className="w-10 h-10 rounded-[3px] bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h3 className="text-base font-semibold text-slate-800 mb-1">Eşleşen araç bulunamadı</h3>
        <p className="text-sm text-slate-500">
          Arama kriterlerinize veya seçili filtreye uygun kayıt yok.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {vehicles.map((v) => {
        const remainingDays = calculateRemainingDays(v.inspectionDate);
        const badge = getRemainingDaysBadgeInfo(remainingDays);
        const cleanPhone = getCleanPhoneForLink(v.phone);
        const isDriverZero = !v.driver || v.driver === '0' || v.driver.trim() === '';

        return (
          <div
            key={v.id}
            className={`bg-white rounded-[4px] border p-3.5 shadow-2xs transition-all duration-150 hover:shadow-xs ${
              badge.isUrgent
                ? 'border-amber-300 ring-1 ring-amber-500/20'
                : 'border-slate-200/90'
            }`}
          >
            {/* Header: Plate + Days Badge */}
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <TurkishPlate plate={v.plate} size="md" />
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[3px] text-xs font-mono shadow-2xs ${badge.badgeClass}`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{badge.label}</span>
              </span>
            </div>

            {/* Details Grid */}
            <div className="space-y-1.5 text-xs border-y border-slate-100 py-2.5 my-2 text-slate-600">
              {/* Driver */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <User className="w-3.5 h-3.5" />
                  Sürücü:
                </span>
                <span className="font-semibold text-slate-800 text-right">
                  {isDriverZero ? <span className="italic text-slate-400">Atanmadı (0)</span> : v.driver}
                </span>
              </div>

              {/* Phone */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Phone className="w-3.5 h-3.5" />
                  GSM:
                </span>
                {cleanPhone ? (
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`tel:+${cleanPhone}`}
                      className="font-mono font-medium text-slate-700 hover:text-indigo-600"
                    >
                      {formatPhoneNumber(v.phone)}
                    </a>
                    <a
                      href={`tel:+${cleanPhone}`}
                      className="p-1 bg-indigo-50 text-indigo-600 rounded-[2px]"
                      title="Ara"
                    >
                      <Phone className="w-3 h-3" />
                    </a>
                    <a
                      href={`https://wa.me/${cleanPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 bg-emerald-50 text-emerald-600 rounded-[2px]"
                      title="WhatsApp"
                    >
                      <MessageCircle className="w-3 h-3" />
                    </a>
                  </div>
                ) : (
                  <span className="text-slate-400 italic">{v.phone || 'Bulunamadı'}</span>
                )}
              </div>

              {/* Inspection Date */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  Muayene Tarihi:
                </span>
                <span className="font-medium text-slate-800">
                  {formatInspectionDate(v.inspectionDate, v.inspectionDayName)}
                </span>
              </div>

              {/* Serial No */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <FileText className="w-3.5 h-3.5" />
                  Ruhsat Seri No:
                </span>
                <CopyableSerialNo serialNo={v.serialNo} size="xs" />
              </div>
            </div>

            {/* Note Section */}
            {v.note ? (
              <div
                onClick={() => onEditNote(v)}
                className="mt-2 p-2 bg-purple-50/70 border border-purple-100 rounded-[3px] cursor-pointer hover:bg-purple-100/60 transition-colors flex items-start gap-1.5"
              >
                <StickyNote className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                <span className="text-xs text-purple-950 font-medium line-clamp-2">
                  {v.note}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onEditNote(v)}
                className="mt-1.5 text-xs text-slate-400 hover:text-purple-600 flex items-center gap-1 cursor-pointer"
              >
                <StickyNote className="w-3 h-3" />
                <span>+ Randevu / Not ekle</span>
              </button>
            )}

            {/* Actions Footer */}
            <div className="flex items-center justify-end gap-2 mt-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onEditVehicle(v)}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-[3px] transition-colors cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Düzenle</span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteVehicle(v)}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-rose-600 bg-rose-50/80 hover:bg-rose-100 rounded-[3px] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Sil</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
