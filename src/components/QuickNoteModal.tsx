import React, { useState, useEffect } from 'react';
import { X, Save, StickyNote, AlertCircle } from 'lucide-react';
import { Vehicle } from '../types';
import { TurkishPlate } from './TurkishPlate';

interface QuickNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveNote: (vehicleId: string, newNote: string) => Promise<void>;
  vehicle: Vehicle | null;
}

export const QuickNoteModal: React.FC<QuickNoteModalProps> = ({
  isOpen,
  onClose,
  onSaveNote,
  vehicle,
}) => {
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (vehicle) {
      setNote(vehicle.note || '');
    }
    setError(null);
  }, [vehicle, isOpen]);

  if (!isOpen || !vehicle) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      setError(null);
      await onSaveNote(vehicle.id, note.trim());
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Not güncellenirken hata oluştu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-2xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-white rounded-[4px] shadow-lg border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-[3px] bg-purple-50 text-purple-600 flex items-center justify-center">
              <StickyNote className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Muayene / Randevu Notu</h3>
              <p className="text-[11px] text-slate-500">Hızlı not güncelleme</p>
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

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-[3px] border border-slate-200">
            <span className="text-xs text-slate-500 font-medium">Seçili Araç:</span>
            <TurkishPlate plate={vehicle.plate} size="sm" showCopy={false} />
          </div>

          {error && (
            <div className="p-2.5 text-xs bg-rose-50 text-rose-700 border border-rose-200 rounded-[3px] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Not / Randevu Bilgisi
            </label>
            <textarea
              rows={3}
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Örn: 16.10.2026 tarihine randevu alındı."
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-[3px] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-purple-500 focus:border-purple-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-[3px] transition-colors cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-[3px] shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Kaydediliyor...' : 'Notu Kaydet'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
