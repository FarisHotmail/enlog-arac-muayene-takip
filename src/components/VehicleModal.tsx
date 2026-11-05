import React, { useState, useEffect } from 'react';
import { X, Save, Car, Calendar, Phone, User, FileText, StickyNote, AlertCircle } from 'lucide-react';
import { Vehicle } from '../types';
import { getDayNameForDate, calculateRemainingDays, getRemainingDaysBadgeInfo } from '../utils';

interface VehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (vehicle: Omit<Vehicle, 'id'>, id?: string) => Promise<void>;
  initialVehicle?: Vehicle | null;
}

export const VehicleModal: React.FC<VehicleModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialVehicle,
}) => {
  const [plate, setPlate] = useState('');
  const [serialNo, setSerialNo] = useState('');
  const [driver, setDriver] = useState('');
  const [phone, setPhone] = useState('');
  const [inspectionDate, setInspectionDate] = useState('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialVehicle) {
      setPlate(initialVehicle.plate || '');
      setSerialNo(initialVehicle.serialNo || '');
      setDriver(initialVehicle.driver || '');
      setPhone(initialVehicle.phone || '');
      setInspectionDate(initialVehicle.inspectionDate || '');
      setNote(initialVehicle.note || '');
    } else {
      setPlate('');
      setSerialNo('');
      setDriver('');
      setPhone('');
      setInspectionDate('');
      setNote('');
    }
    setError(null);
  }, [initialVehicle, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPlate = plate.trim().toUpperCase();
    if (!cleanPlate) {
      setError('Lütfen araç plakasını giriniz.');
      return;
    }
    if (!inspectionDate) {
      setError('Lütfen muayene tarihini seçiniz.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      const dayName = getDayNameForDate(inspectionDate);
      await onSave(
        {
          plate: cleanPlate,
          serialNo: serialNo.trim().toUpperCase(),
          driver: driver.trim() || '0',
          phone: phone.trim() || 'Bulunamadı',
          inspectionDate,
          inspectionDayName: dayName,
          note: note.trim(),
          updatedAt: new Date().toISOString(),
        },
        initialVehicle?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kaydedilirken bir hata oluştu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewRemaining = inspectionDate ? calculateRemainingDays(inspectionDate) : null;
  const badgeInfo = previewRemaining !== null ? getRemainingDaysBadgeInfo(previewRemaining) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-2xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-white rounded-[4px] shadow-lg border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-[3px] bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Car className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {initialVehicle ? 'Araç Bilgilerini Düzenle' : 'Yeni Araç Ekle'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {initialVehicle ? `${initialVehicle.plate} plakalı aracı güncelliyorsunuz` : 'Filoya yeni bir araç kaydedin'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-[2px] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {error && (
            <div className="p-2.5 text-xs bg-rose-50 text-rose-700 border border-rose-200 rounded-[3px] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Plaka */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Plaka <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="35BAB828"
                value={plate}
                onChange={(e) => setPlate(e.target.value.toUpperCase())}
                className="w-full px-3 py-1.5 text-sm font-mono font-bold uppercase bg-slate-50 border border-slate-300 rounded-[3px] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Ruhsat Seri No */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ruhsat Seri No
              </label>
              <div className="relative">
                <FileText className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="HL222587"
                  value={serialNo}
                  onChange={(e) => setSerialNo(e.target.value.toUpperCase())}
                  className="w-full pl-8 pr-3 py-1.5 text-sm font-mono bg-slate-50 border border-slate-300 rounded-[3px] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Sürücü */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sürücü Adı Soyadı
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Örn: ABDULLAH EKİNCİ"
                  value={driver}
                  onChange={(e) => setDriver(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-300 rounded-[3px] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* GSM */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                GSM Telefon No
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="5510421047"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-sm font-mono bg-slate-50 border border-slate-300 rounded-[3px] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Muayene Tarihi */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                Muayene Tarihi <span className="text-rose-500">*</span>
              </label>
              {badgeInfo && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-[2px] font-mono ${badgeInfo.badgeClass}`}>
                  {badgeInfo.label}
                </span>
              )}
            </div>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                required
                value={inspectionDate}
                onChange={(e) => setInspectionDate(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-300 rounded-[3px] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
              />
            </div>
            {inspectionDate && (
              <p className="mt-1 text-xs text-slate-500">
                Seçilen gün: <strong className="text-slate-700">{getDayNameForDate(inspectionDate)}</strong>
              </p>
            )}
          </div>

          {/* NOT */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Muayene Randevusu / Özel Not
            </label>
            <div className="relative">
              <StickyNote className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              <textarea
                rows={2}
                placeholder="Örn: 16.10.2026 tarihine randevu alındı."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-300 rounded-[3px] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-[3px] transition-colors cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#782459] hover:bg-[#621c48] rounded-[3px] shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Kaydediliyor...' : 'Kaydet'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
