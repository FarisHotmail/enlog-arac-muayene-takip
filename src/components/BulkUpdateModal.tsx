import React, { useState, useRef, useMemo } from 'react';
import {
  X,
  Upload,
  FileSpreadsheet,
  ClipboardPaste,
  Download,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  GitMerge,
  Trash2
} from 'lucide-react';
import {
  ParsedVehicleRow,
  parseExcelFile,
  parsePastedText,
  downloadSampleExcelTemplate,
  normalizePlate
} from '../parseUtils';
import { BulkUpdateMode, Vehicle } from '../types';
import { formatInspectionDate } from '../utils';

interface BulkUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmBulkUpdate: (vehicles: ParsedVehicleRow[], mode: BulkUpdateMode) => Promise<void>;
  existingVehicles: Vehicle[];
}

export const BulkUpdateModal: React.FC<BulkUpdateModalProps> = ({
  isOpen,
  onClose,
  onConfirmBulkUpdate,
  existingVehicles,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
  const [updateMode, setUpdateMode] = useState<BulkUpdateMode>('merge');
  const [pastedContent, setPastedContent] = useState('');
  const [parsedRows, setParsedRows] = useState<ParsedVehicleRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReplaceConfirm, setShowReplaceConfirm] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const existingPlateSet = useMemo(() => {
    const set = new Set<string>();
    for (const v of existingVehicles) {
      const normalized = normalizePlate(v.plate);
      if (normalized) set.add(normalized);
    }
    return set;
  }, [existingVehicles]);

  const summary = useMemo(() => {
    const validRows = parsedRows.filter((r) => r.isValid);
    const invalidCount = parsedRows.length - validRows.length;

    const uniqueValidPlates = new Set<string>();
    let toUpdateCount = 0;
    let toAddCount = 0;

    for (const r of validRows) {
      const plate = normalizePlate(r.plate);
      if (!plate || uniqueValidPlates.has(plate)) continue;
      uniqueValidPlates.add(plate);
      if (existingPlateSet.has(plate)) {
        toUpdateCount++;
      } else {
        toAddCount++;
      }
    }

    const untouchedCount = Math.max(0, existingPlateSet.size - toUpdateCount);

    return {
      validCount: validRows.length,
      uniqueValidCount: uniqueValidPlates.size,
      invalidCount,
      toUpdateCount,
      toAddCount,
      untouchedCount,
    };
  }, [parsedRows, existingPlateSet]);

  if (!isOpen) return null;

  const handleReset = () => {
    setPastedContent('');
    setParsedRows([]);
    setShowReplaceConfirm(false);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    handleReset();
    setUpdateMode('merge');
    onClose();
  };

  // File Upload Handlers
  const handleFile = async (file: File) => {
    setErrorMessage(null);
    setShowReplaceConfirm(false);
    setIsProcessing(true);
    try {
      const rows = await parseExcelFile(file);
      if (rows.length === 0) {
        setErrorMessage('Dosyada geçerli araç verisi bulunamadı. Lütfen örnek şablon formatını kontrol ediniz.');
      } else {
        setParsedRows(rows);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Dosya okunurken bir hata oluştu.');
    } finally {
      setIsProcessing(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const onDragLeave = () => {
    setDragActive(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // Paste Text Parse Handler
  const handleParsePastedText = () => {
    setErrorMessage(null);
    setShowReplaceConfirm(false);
    if (!pastedContent.trim()) {
      setErrorMessage('Lütfen kopyaladığınız Excel satırlarını metin alanına yapıştırınız.');
      return;
    }
    setIsProcessing(true);
    try {
      const rows = parsePastedText(pastedContent);
      if (rows.length === 0) {
        setErrorMessage('Yapıştırılan metinden araç satırı çıkarılamadı.');
      } else {
        setParsedRows(rows);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Metin ayrıştırılamadı.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Final Submission Handler
  const handleFinalSubmit = async () => {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      setErrorMessage('Aktarılacak geçerli araç kaydı bulunmuyor.');
      return;
    }

    if (updateMode === 'replace' && !showReplaceConfirm) {
      setShowReplaceConfirm(true);
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      await onConfirmBulkUpdate(validRows, updateMode);
      handleClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Veritabanı güncellenirken bir hata oluştu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-2xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl bg-white rounded-[4px] shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-slate-100 bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-[3px] bg-[#782459] text-white flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Toplu Araç Listesi Güncelleme
              </h3>
              <p className="text-[11px] text-slate-500">
                Excel (.xlsx, .csv) yükleyerek veya kopyala-yapıştır ile listeyi güncelleyin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={downloadSampleExcelTemplate}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#782459] bg-purple-50 hover:bg-purple-100/80 border border-purple-200 rounded-[3px] transition-colors cursor-pointer"
              title="Örnek Excel Şablonunu İndir"
            >
              <Download className="w-3 h-3" />
              <span className="hidden sm:inline">Şablon İndir (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-[2px] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3.5 flex-1 text-xs">
          {/* Error Message */}
          {errorMessage && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-[3px] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Step 1: Input (if preview not active yet) */}
          {parsedRows.length === 0 ? (
            <>
              {/* Tabs */}
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-[3px] border border-slate-200 w-fit">
                <button
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-[2px] transition-all cursor-pointer ${
                    activeTab === 'upload'
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5 text-slate-500" />
                  <span>Excel / CSV Dosyası Yükle</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('paste')}
                  className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-[2px] transition-all cursor-pointer ${
                    activeTab === 'paste'
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ClipboardPaste className="w-3.5 h-3.5 text-slate-500" />
                  <span>Kopyala - Yapıştır</span>
                </button>
              </div>

              {/* Tab 1: Upload */}
              {activeTab === 'upload' ? (
                <div
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-[4px] p-8 text-center cursor-pointer transition-all ${
                    dragActive
                      ? 'border-[#782459] bg-purple-50/40'
                      : 'border-slate-300 hover:border-[#782459]/60 hover:bg-slate-50/60 bg-white'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={onFileChange}
                    className="hidden"
                  />
                  <div className="w-10 h-10 rounded-[3px] bg-purple-50 text-[#782459] flex items-center justify-center mx-auto mb-2">
                    <Upload className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-semibold text-slate-800">
                    Excel (.xlsx, .xls) veya CSV dosyanızı buraya sürükleyin
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    veya dosya seçmek için tıklayın
                  </p>
                  <p className="text-[10px] text-slate-400 mt-3">
                    Sütunlar: Ruhsat Seri No, Plaka, Sürücü, GSM, Muayene Tarihi, NOT
                  </p>
                </div>
              ) : (
                /* Tab 2: Copy Paste */
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Excel'den kopyaladığınız tablo satırlarını buraya yapıştırın:
                  </label>
                  <textarea
                    rows={6}
                    value={pastedContent}
                    onChange={(e) => setPastedContent(e.target.value)}
                    placeholder="HL222587	35BAB828	ABDULLAH EKİNCİ	5510421047	17.10.2026	16.10.2026 randevu alındı..."
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-[3px] focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-[#782459] focus:border-[#782459] resize-none"
                  />
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Satırlar Tab (\t), noktalı virgül (;) veya virgülle ayrılabilir.</span>
                    <button
                      type="button"
                      onClick={handleParsePastedText}
                      disabled={isProcessing}
                      className="px-3 py-1 font-semibold text-white bg-[#782459] hover:bg-[#621c48] rounded-[3px] shadow-2xs transition-colors cursor-pointer"
                    >
                      {isProcessing ? 'Ayrıştırılıyor...' : 'Satırları Çözümle'}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Step 2: Live Preview Table + Update Mode Selection */
            <div className="space-y-3">
              {/* Summary Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-[3px]">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>
                      Tespit Edilen: <strong className="text-slate-900 font-mono">{parsedRows.length}</strong> satır
                    </span>
                  </div>
                  {summary.invalidCount > 0 && (
                    <div className="flex items-center gap-1 text-amber-700 font-medium text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>{summary.invalidCount} satırda eksik veri (aktarılmayacak)</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="text-[11px] text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  Farklı Dosya Seç / Yeniden Başla
                </button>
              </div>

              {/* 2 Güncelleme Seçeneği */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Güncelleme Yöntemi Seçin
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* Seçenek-1: Mevcut veriler kalsın, yenileri ekle / eşleşenleri güncelle */}
                  <button
                    type="button"
                    onClick={() => {
                      setUpdateMode('merge');
                      setShowReplaceConfirm(false);
                    }}
                    className={`text-left p-2.5 rounded-[4px] border transition-all cursor-pointer ${
                      updateMode === 'merge'
                        ? 'border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-500'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div
                        className={`mt-0.5 w-4 h-4 rounded-[2px] border flex items-center justify-center shrink-0 ${
                          updateMode === 'merge'
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        <GitMerge className="w-2.5 h-2.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900">
                          Seçenek 1: Mevcut Verilere Ekle / Güncelle
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                          Mevcut veriler korunur. Yeni veriler eklenir; plaka zaten mevcutsa o kayıt güncellenir.
                        </p>
                        <div className="mt-1.5 text-[10px] font-mono text-emerald-800 font-semibold">
                          {summary.toUpdateCount} güncelleme · {summary.toAddCount} yeni · {summary.untouchedCount} korunacak
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Seçenek-2: Mevcut tüm verileri sil, yenilerini yaz */}
                  <button
                    type="button"
                    onClick={() => {
                      setUpdateMode('replace');
                      setShowReplaceConfirm(false);
                    }}
                    className={`text-left p-2.5 rounded-[4px] border transition-all cursor-pointer ${
                      updateMode === 'replace'
                        ? 'border-rose-600 bg-rose-50/40 ring-1 ring-rose-500'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div
                        className={`mt-0.5 w-4 h-4 rounded-[2px] border flex items-center justify-center shrink-0 ${
                          updateMode === 'replace'
                            ? 'border-rose-600 bg-rose-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900">
                          Seçenek 2: Tümünü Sil ve Yeniden Yaz
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                          Mevcut verilerin tümü tamamen silinir ve sadece bu listedeki yeni veriler yazılır.
                        </p>
                        <div className="mt-1.5 text-[10px] font-mono text-rose-700 font-semibold">
                          {existingVehicles.length} kayıt silinecek · {summary.uniqueValidCount} kayıt yazılacak
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Preview Table Container */}
              <div className="border border-slate-200 rounded-[3px] overflow-hidden max-h-52 overflow-y-auto">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead className="sticky top-0 bg-[#782459] text-white select-none">
                    <tr>
                      <th className="py-1 px-2 border-r border-[#8d326c] font-mono w-[100px]">Ruhsat No</th>
                      <th className="py-1 px-2 border-r border-[#8d326c] w-[110px]">Plaka</th>
                      <th className="py-1 px-2 border-r border-[#8d326c]">Sürücü</th>
                      <th className="py-1 px-2 border-r border-[#8d326c] w-[110px]">GSM</th>
                      <th className="py-1 px-2 border-r border-[#8d326c] w-[130px]">Muayene Tarihi</th>
                      <th className="py-1 px-2 border-r border-[#8d326c]">NOT</th>
                      <th className="py-1 px-2 text-center w-[85px]">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-sans">
                    {parsedRows.map((row, idx) => {
                      const normalized = normalizePlate(row.plate);
                      const isExisting = normalized ? existingPlateSet.has(normalized) : false;

                      return (
                        <tr
                          key={idx}
                          className={row.isValid ? (idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50') : 'bg-rose-50/70'}
                        >
                          <td className="py-1 px-2 font-mono text-slate-600 border-r border-slate-100">
                            {row.serialNo || '-'}
                          </td>
                          <td className="py-1 px-2 border-r border-slate-100 font-mono font-bold text-slate-900">
                            {row.plate || <span className="text-rose-500 font-normal italic">Eksik</span>}
                          </td>
                          <td className="py-1 px-2 border-r border-slate-100 truncate max-w-[130px]">
                            {row.driver || '0'}
                          </td>
                          <td className="py-1 px-2 font-mono text-slate-600 border-r border-slate-100">
                            {row.phone || '-'}
                          </td>
                          <td className="py-1 px-2 border-r border-slate-100">
                            {row.inspectionDate ? (
                              formatInspectionDate(row.inspectionDate, row.inspectionDayName)
                            ) : (
                              <span className="text-rose-500 italic">Geçersiz Tarih</span>
                            )}
                          </td>
                          <td className="py-1 px-2 border-r border-slate-100 text-slate-600 truncate max-w-[140px]">
                            {row.note || '-'}
                          </td>
                          <td className="py-1 px-2 text-center whitespace-nowrap">
                            {!row.isValid ? (
                              <span className="text-rose-600 font-medium text-[10px]" title={row.validationError}>
                                Hata
                              </span>
                            ) : updateMode === 'merge' ? (
                              isExisting ? (
                                <span className="text-amber-700 font-semibold text-[10px]">
                                  Güncelle
                                </span>
                              ) : (
                                <span className="text-emerald-700 font-semibold text-[10px]">
                                  + Yeni Ekle
                                </span>
                              )
                            ) : (
                              <span className="text-slate-700 font-medium text-[10px]">
                                ✓ Yazılacak
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Confirmation Warning for Replace Mode */}
              {updateMode === 'replace' && showReplaceConfirm && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-[3px] text-amber-900 space-y-1 animate-in fade-in">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-amber-950">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Dikkat: Tüm mevcut filo veritabanı silinecektir!</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    Mevcut <strong>{existingVehicles.length} adet araç</strong> veritabanından tamamen silinecek ve yerine bu listedeki <strong>{summary.uniqueValidCount} adet araç</strong> yazılacaktır. Bu işlem geri alınamaz.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/60 shrink-0">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-[3px] transition-colors cursor-pointer"
          >
            Vazgeç
          </button>

          {parsedRows.length > 0 && (
            <div className="flex items-center gap-2">
              {updateMode === 'replace' && showReplaceConfirm ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowReplaceConfirm(false)}
                    disabled={isSubmitting}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-[3px] transition-colors cursor-pointer"
                  >
                    Geri Dön
                  </button>
                  <button
                    type="button"
                    onClick={handleFinalSubmit}
                    disabled={isSubmitting || summary.validCount === 0}
                    className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-[3px] shadow-2xs transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Aktarılıyor...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Evet, Tümünü Sil ve {summary.uniqueValidCount} Aracı Yaz</span>
                      </>
                    )}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleFinalSubmit}
                  disabled={isSubmitting || summary.validCount === 0}
                  className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white rounded-[3px] shadow-2xs transition-all cursor-pointer disabled:opacity-50 ${
                    updateMode === 'replace'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-[#782459] hover:bg-[#621c48]'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Güncelleniyor...</span>
                    </>
                  ) : updateMode === 'merge' ? (
                    <>
                      <GitMerge className="w-3.5 h-3.5" />
                      <span>Ekle ve Güncelle ({summary.uniqueValidCount} Araç)</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Tümünü Sil ve Yeniden Yaz ({summary.uniqueValidCount} Araç)</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
