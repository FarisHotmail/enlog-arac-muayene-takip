import React, { useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { Vehicle } from '../types';
import { TurkishPlate } from './TurkishPlate';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  vehicle: Vehicle | null;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  vehicle,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen || !vehicle) return null;

  const handleConfirm = async () => {
    try {
      setIsDeleting(true);
      await onConfirm();
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-2xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-sm bg-white rounded-[4px] shadow-lg border border-slate-200 overflow-hidden p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-[3px] bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Aracı Sil</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Bu aracı filodan ve veritabanından kalıcı olarak silmek istediğinize emin misiniz?
            </p>
          </div>
        </div>

        <div className="my-3 p-2.5 bg-slate-50 rounded-[3px] border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-400 block">Silinecek Plaka:</span>
            <span className="text-xs font-semibold text-slate-700">{vehicle.driver}</span>
          </div>
          <TurkishPlate plate={vehicle.plate} size="sm" showCopy={false} />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-[3px] transition-colors cursor-pointer"
          >
            Vazgeç
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-[3px] shadow-2xs transition-all cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isDeleting ? 'Siliniyor...' : 'Evet, Sil'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
