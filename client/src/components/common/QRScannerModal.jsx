import React, { useState } from 'react';
import Modal from './Modal';
import api from '../../services/api';
import { useNotification } from '../../context/NotificationContext';
import { QrCode, Scan, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import Badge from './Badge';

const QRScannerModal = ({ isOpen, onClose, onGarmentUpdated }) => {
  const { showToast } = useNotification();
  const [scannedCode, setScannedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [scannedData, setScannedData] = useState(null);
  const [targetStage, setTargetStage] = useState('');

  const sampleCodes = [
    'GRM-2001-01',
    'GRM-2002-01',
    'GRM-2003-01',
    'GRM-2004-01',
  ];

  const handleScan = async (codeToScan) => {
    const code = codeToScan || scannedCode;
    if (!code) {
      showToast('Please enter or select a barcode / QR code', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/garments/scan', { code });
      setScannedData(res.data.data);
      setTargetStage('');
      showToast('Garment identified successfully!');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to scan garment', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAdvanceStage = async (stage) => {
    if (!scannedData) return;
    setLoading(true);
    try {
      const res = await api.put(`/garments/${scannedData._id}/stage`, { stage });
      setScannedData(res.data.data);
      showToast(`Garment advanced to ${stage}`);
      if (onGarmentUpdated) onGarmentUpdated(res.data.data);
    } catch (error) {
      showToast(error.response?.data?.message || 'Error updating stage', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePassQC = async () => {
    if (!scannedData) return;
    setLoading(true);
    try {
      const res = await api.put(`/garments/${scannedData._id}/quality-check`, {
        passed: true,
        qualityNotes: 'Quality verified via scanning station. Press & cleanliness approved.',
      });
      setScannedData(res.data.data);
      showToast('Quality check passed! Garment moved to Packaging.');
      if (onGarmentUpdated) onGarmentUpdated(res.data.data);
    } catch (error) {
      showToast(error.response?.data?.message || 'QC verification failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const stages = ['Received', 'Sorting', 'Washing', 'Drying', 'Ironing', 'Quality Check', 'Packaging', 'Ready'];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Smart QR / Barcode Garment Scanner" maxWidth="max-w-xl">
      <div className="space-y-6">
        {/* Scanner Simulation Window */}
        <div className="relative bg-slate-900 rounded-2xl p-6 text-center text-white overflow-hidden border border-slate-700 shadow-inner">
          <div className="absolute inset-0 bg-gradient-to-b from-brand-500/10 via-transparent to-brand-500/10 pointer-events-none" />
          
          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative w-24 h-24 border-2 border-brand-400 rounded-xl flex items-center justify-center mb-3">
              <Scan className="w-12 h-12 text-brand-400 animate-pulse" />
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-white" />
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-white" />
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-white" />
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-white" />
            </div>
            <p className="text-sm font-medium text-slate-300">Point scanner at Garment Tag or enter Tracking ID</p>
          </div>

          {/* Quick Click Samples */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400">Quick Test Tags:</span>
            {sampleCodes.map((code) => (
              <button
                key={code}
                onClick={() => {
                  setScannedCode(code);
                  handleScan(code);
                }}
                className="text-xs bg-slate-800 hover:bg-brand-600 px-2.5 py-1 rounded-md text-brand-300 hover:text-white transition-colors"
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={scannedCode}
              onChange={(e) => setScannedCode(e.target.value)}
              placeholder="Enter Tag ID e.g. GRM-2001-01"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <QrCode className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
          </div>
          <button
            onClick={() => handleScan()}
            disabled={loading}
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
          >
            {loading ? 'Scanning...' : 'Scan / Lookup'}
          </button>
        </div>

        {/* Scanned Result Details */}
        {scannedData && (
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-brand-600 uppercase tracking-wider">Garment Tag</span>
                <h4 className="text-lg font-bold text-slate-900">{scannedData.garmentId}</h4>
              </div>
              <Badge variant={scannedData.stage}>{scannedData.stage}</Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <span className="text-xs text-slate-400 block">Category</span>
                <span className="font-semibold text-slate-800">{scannedData.category}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Color / Fabric</span>
                <span className="font-semibold text-slate-800">{scannedData.color} ({scannedData.fabric})</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Order</span>
                <span className="font-semibold text-brand-600">{scannedData.orderNumber}</span>
              </div>
            </div>

            {scannedData.stains && scannedData.stains.length > 0 && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Identified Stains:</strong> {scannedData.stains.map(s => `${s.type} on ${s.location}`).join(', ')}
                </div>
              </div>
            )}

            {/* Stage Transition Buttons */}
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-2">Advance Stage Workflow:</label>
              <div className="flex flex-wrap gap-1.5">
                {stages.map((stage) => {
                  const isCurrent = scannedData.stage === stage;
                  return (
                    <button
                      key={stage}
                      onClick={() => handleAdvanceStage(stage)}
                      disabled={isCurrent || loading}
                      className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                        isCurrent
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {stage}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quality Check Approval Action */}
            {scannedData.stage === 'Quality Check' && (
              <div className="pt-2 border-t border-slate-200 flex justify-end">
                <button
                  onClick={handlePassQC}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Pass Quality Inspection & Move to Packing
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default QRScannerModal;
