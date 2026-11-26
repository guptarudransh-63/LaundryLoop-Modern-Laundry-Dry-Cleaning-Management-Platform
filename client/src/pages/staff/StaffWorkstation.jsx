import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import QRScannerModal from '../../components/common/QRScannerModal';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { useNotification } from '../../context/NotificationContext';
import {
  Shirt,
  Scan,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldCheck,
  PackageCheck
} from 'lucide-react';

const StaffWorkstation = () => {
  const { showToast } = useNotification();
  const [garments, setGarments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [stageFilter, setStageFilter] = useState('all');

  const fetchGarments = async () => {
    setLoading(true);
    try {
      const url = stageFilter === 'all' ? '/garments' : `/garments?stage=${stageFilter}`;
      const res = await api.get(url);
      setGarments(res.data.data);
    } catch (error) {
      console.error('Error loading garments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGarments();
  }, [stageFilter]);

  const handleAdvance = async (id, stage) => {
    try {
      await api.put(`/garments/${id}/stage`, { stage });
      showToast(`Garment advanced to ${stage}`);
      fetchGarments();
    } catch (error) {
      showToast('Stage update failed', 'error');
    }
  };

  const handlePassQC = async (id) => {
    try {
      await api.put(`/garments/${id}/quality-check`, {
        passed: true,
        qualityNotes: 'Quality certified at operator station.',
      });
      showToast('Quality verified! Garment moved to Packaging.');
      fetchGarments();
    } catch (error) {
      showToast('QC check failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Shirt className="w-6 h-6 text-brand-600" />
            Laundry Operator & QC Workstation
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Scan garment tags, execute washing/drying loops, and certify quality inspection gates.
          </p>
        </div>

        <button
          onClick={() => setIsScannerOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-600/30 transition-all self-start sm:self-auto"
        >
          <Scan className="w-4 h-4" />
          Scan Tag / Barcode
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-200 overflow-x-auto pb-1">
        {['all', 'Received', 'Sorting', 'Washing', 'Drying', 'Ironing', 'Quality Check', 'Packaging'].map((st) => (
          <button
            key={st}
            onClick={() => setStageFilter(st)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg capitalize whitespace-nowrap transition-colors ${
              stageFilter === st
                ? 'bg-brand-600 text-white'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Garments Table */}
      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400 bg-white rounded-2xl border border-slate-100">
          Loading assigned work queue...
        </div>
      ) : garments.length === 0 ? (
        <EmptyState
          icon={Shirt}
          title="Work queue clear"
          description="No garments are currently waiting in this processing stage."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {garments.map((g) => (
            <div
              key={g._id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-bold text-brand-600 block">{g.garmentId}</span>
                    <span className="text-sm font-extrabold text-slate-900">{g.category}</span>
                  </div>
                  <Badge variant={g.stage} size="xs">{g.stage}</Badge>
                </div>

                <div className="mt-2 text-xs text-slate-500 space-y-1">
                  <div>Color / Fabric: <strong className="text-slate-800">{g.color} ({g.fabric})</strong></div>
                  <div>Order #: <strong className="text-slate-800">{g.orderNumber}</strong></div>
                  {g.brand && <div>Brand: {g.brand}</div>}
                </div>

                {g.stains && g.stains.length > 0 && (
                  <div className="mt-3 p-2 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>Special Attention: {g.stains.map(s => `${s.type} stain on ${s.location}`).join(', ')}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                {g.stage === 'Quality Check' ? (
                  <button
                    onClick={() => handlePassQC(g._id)}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Certify QC Passed & Move to Pack
                  </button>
                ) : (
                  <div className="flex items-center gap-2 w-full justify-end">
                    {g.stage === 'Received' && (
                      <button
                        onClick={() => handleAdvance(g._id, 'Sorting')}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold"
                      >
                        Start Sorting →
                      </button>
                    )}
                    {g.stage === 'Sorting' && (
                      <button
                        onClick={() => handleAdvance(g._id, 'Washing')}
                        className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-lg text-xs font-bold"
                      >
                        Move to Washer →
                      </button>
                    )}
                    {g.stage === 'Washing' && (
                      <button
                        onClick={() => handleAdvance(g._id, 'Drying')}
                        className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 rounded-lg text-xs font-bold"
                      >
                        Move to Dryer →
                      </button>
                    )}
                    {g.stage === 'Drying' && (
                      <button
                        onClick={() => handleAdvance(g._id, 'Ironing')}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold"
                      >
                        Move to Steam Press →
                      </button>
                    )}
                    {g.stage === 'Ironing' && (
                      <button
                        onClick={() => handleAdvance(g._id, 'Quality Check')}
                        className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-xs font-bold"
                      >
                        Submit to QC Gate →
                      </button>
                    )}
                    {g.stage === 'Packaging' && (
                      <button
                        onClick={() => handleAdvance(g._id, 'Ready')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm"
                      >
                        Mark Ready for Dispatch ✓
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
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

export default StaffWorkstation;
