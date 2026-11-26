import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import QRScannerModal from '../../components/common/QRScannerModal';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import { useNotification } from '../../context/NotificationContext';
import {
  KanbanSquare,
  Scan,
  Shirt,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Flag,
  Search,
  Filter
} from 'lucide-react';

const STAGES = [
  'Received',
  'Sorting',
  'Washing',
  'Drying',
  'Ironing',
  'Quality Check',
  'Packaging',
  'Ready'
];

const GarmentsKanban = () => {
  const { showToast } = useNotification();
  const [garments, setGarments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGarment, setSelectedGarment] = useState(null);
  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const [flagNotes, setFlagNotes] = useState('');
  const [isDamaged, setIsDamaged] = useState(false);
  const [isMissing, setIsMissing] = useState(false);

  const fetchGarments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/garments');
      setGarments(res.data.data);
    } catch (error) {
      console.error('Error fetching garments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGarments();
  }, []);

  const handleMoveStage = async (garmentId, newStage) => {
    try {
      const res = await api.put(`/garments/${garmentId}/stage`, { stage: newStage });
      showToast(`Garment moved to ${newStage}`);
      setGarments(prev => prev.map(g => g._id === garmentId ? res.data.data : g));
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to move garment', 'error');
    }
  };

  const handleQualityPass = async (garmentId) => {
    try {
      const res = await api.put(`/garments/${garmentId}/quality-check`, {
        passed: true,
        qualityNotes: 'Inspected and certified clean, wrinkle-free & stain-treated.',
      });
      showToast('Quality inspection passed! Moved to Packaging.');
      setGarments(prev => prev.map(g => g._id === garmentId ? res.data.data : g));
    } catch (error) {
      showToast('QC verification failed', 'error');
    }
  };

  const handleFlagSubmit = async (e) => {
    e.preventDefault();
    if (!selectedGarment) return;

    try {
      const res = await api.put(`/garments/${selectedGarment._id}/flag`, {
        isDamaged,
        damageNotes: flagNotes,
        isMissing,
      });
      showToast('Garment condition flag updated');
      setGarments(prev => prev.map(g => g._id === selectedGarment._id ? res.data.data : g));
      setFlagModalOpen(false);
    } catch (error) {
      showToast('Error flagging garment', 'error');
    }
  };

  const filteredGarments = garments.filter(g => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      g.garmentId?.toLowerCase().includes(term) ||
      g.orderNumber?.toLowerCase().includes(term) ||
      g.category?.toLowerCase().includes(term) ||
      g.color?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <KanbanSquare className="w-6 h-6 text-brand-600" />
            Garment Processing Kanban
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Visual pipeline tracking individual garments through 8 critical laundry stages.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md"
          >
            <Scan className="w-4 h-4 text-brand-400" />
            Scan Barcode / QR
          </button>
        </div>
      </div>

      {/* Search & Stats Bar */}
      <div className="flex items-center justify-between gap-4 bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Tag ID, Order #, category..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Tracking <strong className="text-slate-800">{filteredGarments.length}</strong> active garments
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="flex gap-4 overflow-x-auto pb-6 items-start min-h-[600px]">
        {STAGES.map((stage, stageIdx) => {
          const stageGarments = filteredGarments.filter(g => g.stage === stage);

          return (
            <div
              key={stage}
              className="w-72 shrink-0 bg-slate-100/70 rounded-2xl border border-slate-200/60 p-3 flex flex-col max-h-[75vh]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-200/80 px-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">{stage}</span>
                  <span className="px-2 py-0.5 bg-white border border-slate-200 text-slate-600 rounded-full text-[10px] font-bold">
                    {stageGarments.length}
                  </span>
                </div>
              </div>

              {/* Cards List */}
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {stageGarments.length === 0 ? (
                  <div className="p-4 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-xl">
                    No garments here
                  </div>
                ) : (
                  stageGarments.map((g) => (
                    <div
                      key={g._id}
                      className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-2"
                    >
                      {/* Card Top */}
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <span className="text-xs font-bold text-slate-900 block">{g.garmentId}</span>
                          <span className="text-[10px] font-semibold text-brand-600 block">{g.orderNumber}</span>
                        </div>
                        {g.isDamaged && (
                          <span className="px-1.5 py-0.5 bg-rose-50 text-rose-700 text-[10px] font-bold rounded-md border border-rose-200 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            Damaged
                          </span>
                        )}
                        {g.qualityPassed && (
                          <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md border border-emerald-200">
                            QC Approved
                          </span>
                        )}
                      </div>

                      {/* Garment Details */}
                      <div className="text-xs text-slate-600 space-y-0.5">
                        <div className="font-medium text-slate-800">{g.category}</div>
                        <div className="text-[11px] text-slate-500">{g.color} • {g.fabric}</div>
                      </div>

                      {/* Stains Alert */}
                      {g.stains && g.stains.length > 0 && (
                        <div className="p-1.5 bg-amber-50 rounded-lg border border-amber-200 text-[10px] text-amber-800 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                          <span className="truncate">Stain: {g.stains.map(s => s.type).join(', ')}</span>
                        </div>
                      )}

                      {/* Actions footer */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        {/* Flag button */}
                        <button
                          onClick={() => {
                            setSelectedGarment(g);
                            setIsDamaged(g.isDamaged);
                            setIsMissing(g.isMissing);
                            setFlagNotes(g.damageNotes || '');
                            setFlagModalOpen(true);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-md transition-colors"
                          title="Flag Garment Issues"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>

                        {/* Stage progression arrows */}
                        <div className="flex items-center gap-1">
                          {stageIdx > 0 && (
                            <button
                              onClick={() => handleMoveStage(g._id, STAGES[stageIdx - 1])}
                              className="p-1 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-md"
                              title={`Move back to ${STAGES[stageIdx - 1]}`}
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                          )}

                          {stage === 'Quality Check' && !g.qualityPassed ? (
                            <button
                              onClick={() => handleQualityPass(g._id)}
                              className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-md flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Pass QC
                            </button>
                          ) : stageIdx < STAGES.length - 1 ? (
                            <button
                              onClick={() => handleMoveStage(g._id, STAGES[stageIdx + 1])}
                              className="p-1 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-md"
                              title={`Advance to ${STAGES[stageIdx + 1]}`}
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Flag / Damage Modal */}
      {selectedGarment && (
        <Modal
          isOpen={flagModalOpen}
          onClose={() => setFlagModalOpen(false)}
          title={`Flag Issue: ${selectedGarment.garmentId}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleFlagSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDamaged}
                  onChange={(e) => setIsDamaged(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                Garment is damaged (torn fabric, missing buttons, color bleed)
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isMissing}
                  onChange={(e) => setIsMissing(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                Garment is reported missing from batch
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Inspection Notes:</label>
              <textarea
                value={flagNotes}
                onChange={(e) => setFlagNotes(e.target.value)}
                placeholder="Describe garment condition, tears, or missing item report..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 h-24"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFlagModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/30"
              >
                Save Condition Flag
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* QR Scanner */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onGarmentUpdated={() => fetchGarments()}
      />
    </div>
  );
};

export default GarmentsKanban;
