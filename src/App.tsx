import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  collection,
  onSnapshot,
  getDocs,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import {
  Car,
  RefreshCw,
  Plus,
  CheckCircle,
  AlertCircle,
  Database,
  FileSpreadsheet
} from 'lucide-react';
import { db, testConnection, handleFirestoreError, OperationType } from './firebase';
import { Vehicle, FilterType, SortDirection, SortField, ViewMode, BulkUpdateMode } from './types';
import { INITIAL_VEHICLES } from './initialData';
import { calculateRemainingDays } from './utils';
import { StatCards } from './components/StatCards';
import { FilterBar } from './components/FilterBar';
import { VehicleTable } from './components/VehicleTable';
import { VehicleCompactView } from './components/VehicleCompactView';
import { VehicleCardList } from './components/VehicleCardList';
import { VehicleModal } from './components/VehicleModal';
import { QuickNoteModal } from './components/QuickNoteModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { BulkUpdateModal } from './components/BulkUpdateModal';
import { ParsedVehicleRow, normalizePlate } from './parseUtils';

export default function App() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [dbConnected, setDbConnected] = useState<boolean>(false);

  // Filters & Sorting state
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [sortField, setSortField] = useState<SortField>('days');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [viewMode, setViewMode] = useState<ViewMode>('compact');

  // Modal states
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [noteVehicle, setNoteVehicle] = useState<Vehicle | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null);

  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  // Guards against re-seeding INITIAL_VEHICLES during bulk replace or manual deletion
  const hasInitializedRef = useRef(false);
  const isBulkUpdatingRef = useRef(false);

  // Toast notification
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Seed initial vehicles helper
  const seedInitialData = async () => {
    try {
      const batch = writeBatch(db);
      const vehiclesCollection = collection(db, 'vehicles');

      for (const item of INITIAL_VEHICLES) {
        const newDocRef = doc(vehiclesCollection);
        batch.set(newDocRef, {
          ...item,
          updatedAt: new Date().toISOString()
        });
      }

      await batch.commit();
      showToast('Orijinal 30 araçlık liste veritabanına başarıyla yüklendi.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'vehicles');
    }
  };

  // Subscribe to Firestore collection
  useEffect(() => {
    testConnection().then(() => setDbConnected(true));

    const vehiclesCollection = collection(db, 'vehicles');
    const unsubscribe = onSnapshot(
      vehiclesCollection,
      async (snapshot) => {
        setDbConnected(true);
        if (snapshot.empty) {
          // Only seed initial demo data once on a genuinely fresh database at initial startup
          if (!hasInitializedRef.current && !isBulkUpdatingRef.current) {
            hasInitializedRef.current = true;
            await seedInitialData();
          } else {
            setVehicles([]);
          }
          setIsLoading(false);
        } else {
          hasInitializedRef.current = true;
          const loaded: Vehicle[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Vehicle, 'id'>)
          }));
          setVehicles(loaded);
          setIsLoading(false);
        }
      },
      (error) => {
        setDbConnected(false);
        setIsLoading(false);
        console.error('Firestore subscription error:', error);
        handleFirestoreError(error, OperationType.LIST, 'vehicles');
      }
    );

    return () => unsubscribe();
  }, []);

  // Handler: Add or update vehicle
  const handleSaveVehicle = async (vehicleData: Omit<Vehicle, 'id'>, id?: string) => {
    try {
      if (id) {
        const vehicleDocRef = doc(db, 'vehicles', id);
        await updateDoc(vehicleDocRef, {
          ...vehicleData,
          updatedAt: new Date().toISOString()
        });
        showToast(`${vehicleData.plate} plakalı araç güncellendi.`);
      } else {
        await addDoc(collection(db, 'vehicles'), {
          ...vehicleData,
          updatedAt: new Date().toISOString()
        });
        showToast(`${vehicleData.plate} plakalı yeni araç eklendi.`);
      }
    } catch (error) {
      handleFirestoreError(error, id ? OperationType.UPDATE : OperationType.CREATE, `vehicles/${id || ''}`);
    }
  };

  // Handler: Quick update note
  const handleSaveNote = async (vehicleId: string, newNote: string) => {
    try {
      const vehicleDocRef = doc(db, 'vehicles', vehicleId);
      await updateDoc(vehicleDocRef, {
        note: newNote,
        updatedAt: new Date().toISOString()
      });
      showToast('Randevu / muayene notu kaydedildi.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `vehicles/${vehicleId}`);
    }
  };

  // Handler: Delete vehicle
  const handleConfirmDelete = async () => {
    if (!deletingVehicle) return;
    try {
      const vehicleDocRef = doc(db, 'vehicles', deletingVehicle.id);
      await deleteDoc(vehicleDocRef);
      showToast(`${deletingVehicle.plate} plakalı araç silindi.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `vehicles/${deletingVehicle.id}`);
    }
  };

  // Handler: Bulk Update (Seçenek-1: Merge/Upsert OR Seçenek-2: Full Replace)
  const handleBulkUpdate = async (newVehicles: ParsedVehicleRow[], mode: BulkUpdateMode) => {
    isBulkUpdatingRef.current = true;
    hasInitializedRef.current = true;
    try {
      const vehiclesCollection = collection(db, 'vehicles');
      const nowIso = new Date().toISOString();

      // Deduplicate incoming rows by normalized plate (later row wins)
      const uniqueIncomingMap = new Map<string, ParsedVehicleRow>();
      for (const item of newVehicles) {
        const plate = normalizePlate(item.plate);
        if (plate) {
          uniqueIncomingMap.set(plate, item);
        }
      }
      const uniqueIncoming = Array.from(uniqueIncomingMap.values());

      const buildPayload = (item: ParsedVehicleRow) => ({
        serialNo: (item.serialNo || '').slice(0, 30),
        plate: normalizePlate(item.plate).slice(0, 20),
        driver: (item.driver || '0').slice(0, 100),
        phone: (item.phone || 'Bulunamadı').slice(0, 30),
        inspectionDate: (item.inspectionDate || '').slice(0, 20),
        inspectionDayName: (item.inspectionDayName || '').slice(0, 30),
        note: (item.note || '').slice(0, 500),
        updatedAt: nowIso.slice(0, 40)
      });

      if (mode === 'replace') {
        // Seçenek-2: Mevcut verilerin tümünü sil, sadece yeni verileri yaz
        const existingSnapshot = await getDocs(vehiclesCollection);
        const existingDocs = existingSnapshot.docs;

        if (existingDocs.length + uniqueIncoming.length <= 450) {
          // Tek atomik batch ile tüm eski kayıtları sil ve yeni kayıtları yaz (koleksiyon asla boş kalmaz)
          const batch = writeBatch(db);
          for (const existingDoc of existingDocs) {
            batch.delete(existingDoc.ref);
          }
          for (const item of uniqueIncoming) {
            batch.set(doc(vehiclesCollection), buildPayload(item));
          }
          await batch.commit();
        } else {
          // Çok büyük listelerde önce yeni kayıtları yeni doküman ID'leriyle yaz, sonra tüm eski kayıtları sil
          for (let i = 0; i < uniqueIncoming.length; i += 400) {
            const batch = writeBatch(db);
            const chunk = uniqueIncoming.slice(i, i + 400);
            for (const item of chunk) {
              batch.set(doc(vehiclesCollection), buildPayload(item));
            }
            await batch.commit();
          }
          for (let i = 0; i < existingDocs.length; i += 400) {
            const batch = writeBatch(db);
            const chunk = existingDocs.slice(i, i + 400);
            for (const existingDoc of chunk) {
              batch.delete(existingDoc.ref);
            }
            await batch.commit();
          }
        }

        setCurrentFilter('all');
        setSearchTerm('');
        showToast(`Mevcut ${existingDocs.length} kayıt silindi ve ${uniqueIncoming.length} yeni araç kaydedildi.`);
      } else {
        // Seçenek-1: Mevcut veriler kalsın, yeni veriler eklensin; zaten varsa mevcut güncellensin
        const existingSnapshot = await getDocs(vehiclesCollection);
        const existingByPlate = new Map<string, string[]>();
        for (const existingDoc of existingSnapshot.docs) {
          const data = existingDoc.data() as Partial<Vehicle>;
          const plate = normalizePlate(data.plate || '');
          if (plate) {
            const list = existingByPlate.get(plate) || [];
            list.push(existingDoc.id);
            existingByPlate.set(plate, list);
          }
        }

        type BatchOp =
          | { type: 'update'; id: string; data: ReturnType<typeof buildPayload> }
          | { type: 'create'; data: ReturnType<typeof buildPayload> };

        const ops: BatchOp[] = [];
        let updatedCount = 0;
        let addedCount = 0;

        for (const item of uniqueIncoming) {
          const plate = normalizePlate(item.plate);
          const matchingIds = existingByPlate.get(plate);
          const payload = buildPayload(item);

          if (matchingIds && matchingIds.length > 0) {
            for (const docId of matchingIds) {
              ops.push({ type: 'update', id: docId, data: payload });
            }
            updatedCount++;
          } else {
            ops.push({ type: 'create', data: payload });
            addedCount++;
          }
        }

        for (let i = 0; i < ops.length; i += 400) {
          const batch = writeBatch(db);
          const chunk = ops.slice(i, i + 400);
          for (const op of chunk) {
            if (op.type === 'update') {
              batch.update(doc(db, 'vehicles', op.id), op.data);
            } else {
              batch.set(doc(vehiclesCollection), op.data);
            }
          }
          await batch.commit();
        }

        showToast(`${addedCount} yeni araç eklendi, ${updatedCount} mevcut araç güncellendi.`);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'vehicles');
    } finally {
      isBulkUpdatingRef.current = false;
    }
  };

  // Sort toggle handler
  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Compute Statistics
  const statistics = useMemo(() => {
    let urgent = 0;   // 0 <= days <= 10
    let normal = 0;   // days > 10
    let overdue = 0;  // days < 0
    let withNotes = 0;

    for (const v of vehicles) {
      const days = calculateRemainingDays(v.inspectionDate);
      if (days < 0) {
        overdue++;
      } else if (days <= 10) {
        urgent++;
      } else {
        normal++;
      }
      if (v.note && v.note.trim().length > 0) {
        withNotes++;
      }
    }

    return {
      total: vehicles.length,
      urgent,
      normal,
      overdue,
      withNotes
    };
  }, [vehicles]);

  // Filter & Sort vehicles
  const filteredVehicles = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return vehicles
      .filter((v) => {
        const days = calculateRemainingDays(v.inspectionDate);

        // Filter tabs
        if (currentFilter === 'urgent') {
          if (days > 10 || days < 0) return false;
        } else if (currentFilter === 'normal') {
          if (days <= 10) return false;
        } else if (currentFilter === 'overdue') {
          if (days >= 0) return false;
        } else if (currentFilter === 'with_notes') {
          if (!v.note || v.note.trim().length === 0) return false;
        }

        // Search text
        if (term) {
          const matchPlate = v.plate?.toLowerCase().includes(term);
          const matchDriver = v.driver?.toLowerCase().includes(term);
          const matchSerial = v.serialNo?.toLowerCase().includes(term);
          const matchPhone = v.phone?.toLowerCase().includes(term);
          const matchNote = v.note?.toLowerCase().includes(term);
          const matchDay = v.inspectionDayName?.toLowerCase().includes(term);
          return matchPlate || matchDriver || matchSerial || matchPhone || matchNote || matchDay;
        }

        return true;
      })
      .sort((a, b) => {
        let comp = 0;
        if (sortField === 'days') {
          comp = calculateRemainingDays(a.inspectionDate) - calculateRemainingDays(b.inspectionDate);
        } else if (sortField === 'plate') {
          comp = (a.plate || '').localeCompare(b.plate || '');
        } else if (sortField === 'driver') {
          comp = (a.driver || '').localeCompare(b.driver || '');
        } else if (sortField === 'date') {
          comp = (a.inspectionDate || '').localeCompare(b.inspectionDate || '');
        }
        return sortDirection === 'asc' ? comp : -comp;
      });
  }, [vehicles, searchTerm, currentFilter, sortField, sortDirection]);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16 text-slate-900">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-5 fade-in duration-200">
          <div
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-[3px] shadow-md border text-xs font-semibold ${
              toast.type === 'success'
                ? 'bg-slate-900 text-white border-slate-800'
                : 'bg-rose-600 text-white border-rose-700'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-200 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between">
          {/* Logo & Title: ENLOG Araç Muayene Takip */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[3px] bg-gradient-to-br from-[#782459] to-[#51163b] text-white flex items-center justify-center shadow-2xs">
              <Car className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                  ENLOG Araç Muayene Takip
                </h1>
                <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-[2px] text-[10px] font-semibold bg-purple-100 text-purple-800">
                  TÜVTÜRK Takvimi
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Düzenlenebilir Firebase Firestore veritabanı ile gerçek zamanlı filo muayene yönetimi
              </p>
            </div>
          </div>

          {/* Right Header Status Badges & Quick Action */}
          <div className="flex items-center gap-2">
            {/* Live Firebase DB status */}
            <div
              className={`hidden md:flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] text-xs font-medium border ${
                dbConnected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
              title={dbConnected ? 'Firebase Firestore Bağlantısı Aktif' : 'Bağlantı kuruluyor...'}
            >
              <span
                className={`w-1.5 h-1.5 rounded-[1px] ${
                  dbConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              ></span>
              <Database className="w-3 h-3 text-emerald-600" />
              <span>{dbConnected ? 'Firebase Canlı' : 'Bağlanıyor'}</span>
            </div>

            {/* Toplu Güncelle Button */}
            <button
              type="button"
              onClick={() => setIsBulkModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#782459] bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-[3px] shadow-2xs transition-all cursor-pointer"
              title="Excel veya Kopyala-Yapıştır ile Toplu Güncelle"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Toplu Güncelle</span>
              <span className="sm:hidden">Toplu</span>
            </button>

            {/* Quick Add Button */}
            <button
              type="button"
              onClick={() => {
                setSelectedVehicle(null);
                setIsVehicleModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#782459] hover:bg-[#621c48] rounded-[3px] shadow-2xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Yeni Araç Ekle</span>
              <span className="sm:hidden">Ekle</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5">
        {/* 1. Statistics Cards (At the very top of the list) */}
        <StatCards
          totalCount={statistics.total}
          urgentCount={statistics.urgent}
          normalCount={statistics.normal}
          overdueCount={statistics.overdue}
          notesCount={statistics.withNotes}
          currentFilter={currentFilter}
          onSelectFilter={(filter) => setCurrentFilter(filter)}
        />

        {/* 2. Filter & Controls Bar (Excel/CSV, Yazdır, Verileri Sıfırla buttons removed) */}
        <FilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          currentFilter={currentFilter}
          onFilterChange={setCurrentFilter}
          sortField={sortField}
          sortDirection={sortDirection}
          onSortChange={handleSortChange}
          onAddNew={() => {
            setSelectedVehicle(null);
            setIsVehicleModalOpen(true);
          }}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          totalResults={filteredVehicles.length}
        />

        {/* 3. Main Data Content: Compact, Table or Cards */}
        {isLoading ? (
          <div className="bg-white rounded-[4px] border border-slate-200 p-8 text-center shadow-xs">
            <RefreshCw className="w-6 h-6 text-indigo-600 animate-spin mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-800">Veritabanından araç kayıtları yükleniyor...</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Firebase Firestore ile senkronize ediliyor</p>
          </div>
        ) : viewMode === 'compact' ? (
          <VehicleCompactView
            vehicles={filteredVehicles}
            onEditVehicle={(v) => {
              setSelectedVehicle(v);
              setIsVehicleModalOpen(true);
            }}
            onEditNote={(v) => {
              setNoteVehicle(v);
              setIsNoteModalOpen(true);
            }}
            onDeleteVehicle={(v) => {
              setDeletingVehicle(v);
              setIsDeleteModalOpen(true);
            }}
          />
        ) : viewMode === 'cards' ? (
          <VehicleCardList
            vehicles={filteredVehicles}
            onEditVehicle={(v) => {
              setSelectedVehicle(v);
              setIsVehicleModalOpen(true);
            }}
            onEditNote={(v) => {
              setNoteVehicle(v);
              setIsNoteModalOpen(true);
            }}
            onDeleteVehicle={(v) => {
              setDeletingVehicle(v);
              setIsDeleteModalOpen(true);
            }}
          />
        ) : (
          <VehicleTable
            vehicles={filteredVehicles}
            onEditVehicle={(v) => {
              setSelectedVehicle(v);
              setIsVehicleModalOpen(true);
            }}
            onEditNote={(v) => {
              setNoteVehicle(v);
              setIsNoteModalOpen(true);
            }}
            onDeleteVehicle={(v) => {
              setDeletingVehicle(v);
              setIsDeleteModalOpen(true);
            }}
          />
        )}
      </main>

      {/* Modals */}
      <VehicleModal
        isOpen={isVehicleModalOpen}
        onClose={() => {
          setIsVehicleModalOpen(false);
          setSelectedVehicle(null);
        }}
        onSave={handleSaveVehicle}
        initialVehicle={selectedVehicle}
      />

      <QuickNoteModal
        isOpen={isNoteModalOpen}
        onClose={() => {
          setIsNoteModalOpen(false);
          setNoteVehicle(null);
        }}
        onSaveNote={handleSaveNote}
        vehicle={noteVehicle}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingVehicle(null);
        }}
        onConfirm={handleConfirmDelete}
        vehicle={deletingVehicle}
      />

      <BulkUpdateModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onConfirmBulkUpdate={handleBulkUpdate}
        existingVehicles={vehicles}
      />
    </div>
  );
}
