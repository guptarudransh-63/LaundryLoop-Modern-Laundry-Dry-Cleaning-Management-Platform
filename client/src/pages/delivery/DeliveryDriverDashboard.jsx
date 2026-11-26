import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { useNotification } from '../../context/NotificationContext';
import {
  Truck,
  Phone,
  MapPin,
  CheckCircle2,
  KeyRound,
  IndianRupee,
  Calendar,
  Navigation,
  RefreshCw
} from 'lucide-react';

const DeliveryDriverDashboard = () => {
  const { showToast } = useNotification();
  const [activeTab, setActiveTab] = useState('deliveries');
  const [deliveries, setDeliveries] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  // OTP Modal
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [otpValue, setOtpValue] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [codCollected, setCodCollected] = useState(false);
  const [codPaymentMode, setCodPaymentMode] = useState('Cash');

  const fetchDriverTasks = async () => {
    setLoading(true);
    try {
      const [delivRes, pickRes] = await Promise.all([
        api.get('/deliveries'),
        api.get('/pickups')
      ]);
      setDeliveries(delivRes.data.data);
      setPickups(pickRes.data.data);
    } catch (error) {
      console.error('Error fetching driver tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDriverTasks();
  }, []);

  const handleStartPickup = async (id) => {
    try {
      await api.put(`/pickups/${id}/status`, { status: 'In Transit' });
      showToast('Pickup marked in transit');
      fetchDriverTasks();
    } catch (error) {
      showToast('Status update failed', 'error');
    }
  };

  const handleCompletePickup = async (id) => {
    try {
      await api.put(`/pickups/${id}/status`, { status: 'Completed' });
      showToast('Pickup completed successfully!');
      fetchDriverTasks();
    } catch (error) {
      showToast('Failed to complete pickup', 'error');
    }
  };

  const handleConfirmDelivery = async (e) => {
    e.preventDefault();
    if (!selectedDelivery) return;

    try {
      await api.post(`/deliveries/${selectedDelivery._id}/confirm-otp`, {
        otp: otpValue,
        recipientName: recipientName || selectedDelivery.customer?.name,
        codCollected: selectedDelivery.codAmount > 0 ? codCollected : false,
        codPaymentMode,
      });

      showToast('Delivery completed & OTP verified!');
      setOtpModalOpen(false);
      setOtpValue('');
      fetchDriverTasks();
    } catch (error) {
      showToast(error.response?.data?.message || 'Invalid OTP code', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Driver Header */}
      <div className="bg-gradient-to-r from-navy-900 to-slate-900 text-white p-6 rounded-3xl shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-brand-400 uppercase tracking-widest block">Logistics Partner Portal</span>
          <h1 className="text-2xl font-black tracking-tight mt-1 flex items-center gap-2">
            <Truck className="w-6 h-6 text-brand-400" />
            Today's Route & Runs
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Tap call button or open map navigations to fulfill assigned customer runs.
          </p>
        </div>

        <button
          onClick={fetchDriverTasks}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold border border-slate-700 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Route
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-white p-1 rounded-2xl border border-slate-200 text-xs font-bold shadow-xs">
        <button
          onClick={() => setActiveTab('deliveries')}
          className={`flex-1 py-2.5 rounded-xl transition-all ${
            activeTab === 'deliveries'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Deliveries ({deliveries.filter(d => d.status !== 'Delivered').length} Pending)
        </button>
        <button
          onClick={() => setActiveTab('pickups')}
          className={`flex-1 py-2.5 rounded-xl transition-all ${
            activeTab === 'pickups'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Pickups ({pickups.filter(p => p.status !== 'Completed').length} Pending)
        </button>
      </div>

      {/* Task Cards */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-100">
          Loading assigned runs...
        </div>
      ) : activeTab === 'deliveries' ? (
        <div className="space-y-3.5">
          {deliveries.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-100">
              No delivery runs assigned today.
            </div>
          ) : (
            deliveries.map((del) => (
              <div
                key={del._id}
                className={`bg-white p-5 rounded-2xl border transition-all ${
                  del.status === 'Delivered' ? 'border-slate-200 opacity-60 bg-slate-50/50' : 'border-slate-200 shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="text-xs font-extrabold text-brand-600 block">{del.deliveryId}</span>
                    <h3 className="text-base font-extrabold text-slate-900 mt-0.5">{del.customer?.name}</h3>
                  </div>
                  <Badge variant={del.status} size="xs">{del.status}</Badge>
                </div>

                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{del.address?.street}, {del.address?.city}</span>
                  </div>

                  <div className="flex items-center gap-4 text-slate-500 text-[11px]">
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Slot: {del.timeSlot}
                    </span>
                    {del.codAmount > 0 && (
                      <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                        Collect Cash: ₹{del.codAmount}
                      </span>
                    )}
                  </div>
                </div>

                {/* Driver Action Buttons */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <a
                    href={`tel:${del.customer?.phone}`}
                    className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-600" />
                    Call Client
                  </a>

                  {del.status !== 'Delivered' && (
                    <button
                      onClick={() => {
                        setSelectedDelivery(del);
                        setOtpValue(del.deliveryOtp); // Auto-filled for convenient demo testing
                        setRecipientName(del.customer?.name || '');
                        setCodCollected(del.codAmount > 0);
                        setOtpModalOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Verify OTP & Deliver
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Pickups Tab */
        <div className="space-y-3.5">
          {pickups.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-100">
              No pickup runs assigned today.
            </div>
          ) : (
            pickups.map((pick) => (
              <div
                key={pick._id}
                className={`bg-white p-5 rounded-2xl border transition-all ${
                  pick.status === 'Completed' ? 'border-slate-200 opacity-60 bg-slate-50/50' : 'border-slate-200 shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="text-xs font-extrabold text-purple-600 block">{pick.pickupId}</span>
                    <h3 className="text-base font-extrabold text-slate-900 mt-0.5">{pick.customer?.name}</h3>
                  </div>
                  <Badge variant={pick.status} size="xs">{pick.status}</Badge>
                </div>

                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{pick.address?.street}, {pick.address?.city}</span>
                  </div>

                  <div className="flex items-center gap-4 text-slate-500 text-[11px]">
                    <span className="font-semibold text-slate-700">Slot: {pick.timeSlot}</span>
                    <span>Service: {pick.serviceType}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <a
                    href={`tel:${pick.customer?.phone}`}
                    className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-600" />
                    Call Client
                  </a>

                  {pick.status !== 'Completed' && (
                    <button
                      onClick={() => handleCompletePickup(pick._id)}
                      className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Bags Picked Up
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* OTP Delivery Confirmation Modal */}
      {selectedDelivery && (
        <Modal
          isOpen={otpModalOpen}
          onClose={() => setOtpModalOpen(false)}
          title={`Delivery Confirmation: ${selectedDelivery.deliveryId}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleConfirmDelivery} className="space-y-4">
            <div className="p-3 bg-brand-50 rounded-xl border border-brand-200 text-xs text-brand-900">
              <span className="font-bold block">{selectedDelivery.customer?.name} ({selectedDelivery.customer?.phone})</span>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-brand-200">
                <span className="text-[11px] text-slate-500">Customer OTP Code:</span>
                <span className="px-2 py-0.5 bg-white font-mono font-black text-brand-700 border border-brand-300 rounded text-xs tracking-widest">
                  {selectedDelivery.deliveryOtp}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Enter 4-Digit OTP</label>
              <input
                type="text"
                maxLength={4}
                value={otpValue}
                onChange={(e) => setOtpValue(e.target.value)}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-center text-lg font-mono font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              />
            </div>

            {selectedDelivery.codAmount > 0 && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold text-amber-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={codCollected}
                    onChange={(e) => setCodCollected(e.target.checked)}
                    className="rounded text-brand-600 focus:ring-brand-500"
                    required
                  />
                  I collected ₹{selectedDelivery.codAmount} Cash on Delivery
                </label>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOtpModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30"
              >
                Confirm Drop-off
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default DeliveryDriverDashboard;
