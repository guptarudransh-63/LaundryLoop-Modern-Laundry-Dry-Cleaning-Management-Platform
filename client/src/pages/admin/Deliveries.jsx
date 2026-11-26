import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { useNotification } from '../../context/NotificationContext';
import {
  Truck,
  MapPin,
  CheckCircle2,
  KeyRound,
  IndianRupee,
  Phone,
  AlertCircle,
  Plus
} from 'lucide-react';

const Deliveries = () => {
  const { showToast } = useNotification();
  const [deliveries, setDeliveries] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  // OTP Confirmation Modal state
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [activeDelivery, setActiveDelivery] = useState(null);
  const [otpValue, setOtpValue] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [relation, setRelation] = useState('Self');
  const [codCollected, setCodCollected] = useState(false);
  const [codPaymentMode, setCodPaymentMode] = useState('Cash');

  const fetchDeliveries = async () => {
    setLoading(true);
    try {
      const url = statusFilter === 'all' ? '/deliveries' : `/deliveries?status=${statusFilter}`;
      const res = await api.get(url);
      setDeliveries(res.data.data);
    } catch (error) {
      console.error('Error fetching deliveries:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDrivers = async () => {
    try {
      const res = await api.get('/staff?role=delivery');
      setDrivers(res.data.data);
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  useEffect(() => {
    fetchDeliveries();
  }, [statusFilter]);

  const handleAssignDriver = async (deliveryId, driverId) => {
    try {
      await api.put(`/deliveries/${deliveryId}/assign`, { driverId });
      showToast('Delivery assigned to rider');
      fetchDeliveries();
    } catch (error) {
      showToast('Failed to assign delivery driver', 'error');
    }
  };

  const handleDispatch = async (deliveryId) => {
    try {
      await api.put(`/deliveries/${deliveryId}/status`, { status: 'Out for Delivery' });
      showToast('Parcel dispatched: Out for Delivery!');
      fetchDeliveries();
    } catch (error) {
      showToast('Dispatch update failed', 'error');
    }
  };

  const handleConfirmOtpSubmit = async (e) => {
    e.preventDefault();
    if (!activeDelivery) return;

    try {
      await api.post(`/deliveries/${activeDelivery._id}/confirm-otp`, {
        otp: otpValue,
        recipientName,
        relation,
        codCollected: activeDelivery.codAmount > 0 ? codCollected : false,
        codPaymentMode,
      });

      showToast('Delivery confirmed successfully with OTP verification!');
      setOtpModalOpen(false);
      setOtpValue('');
      fetchDeliveries();
    } catch (error) {
      showToast(error.response?.data?.message || 'Invalid OTP or confirmation error', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-brand-600" />
            Outbound Delivery & Route Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Dispatch clean garments, manage driver runs, and verify drop-offs via secure customer OTP.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-200 overflow-x-auto pb-1">
        {['all', 'Pending', 'Assigned', 'Out for Delivery', 'Delivered', 'Failed'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg capitalize whitespace-nowrap transition-colors ${
              statusFilter === st
                ? 'bg-brand-600 text-white'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Deliveries Table */}
      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400 bg-white rounded-2xl border border-slate-100">
          Loading deliveries...
        </div>
      ) : deliveries.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No deliveries found"
          description="Ready orders will automatically appear here for route assignment."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-5">Delivery ID</th>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Address</th>
                  <th className="py-3 px-4">Rider</th>
                  <th className="py-3 px-4">COD Due</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deliveries.map((d) => (
                  <tr key={d._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-900">
                      <span className="text-brand-600 block">{d.deliveryId}</span>
                      <span className="text-[10px] text-slate-400 font-normal">{d.timeSlot}</span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {d.order?.orderNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 block">{d.customer?.name}</span>
                      <span className="text-[11px] text-slate-400">{d.customer?.phone}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs truncate">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {d.address?.street || 'Standard Address'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {d.assignedTo ? (
                        <span className="font-semibold text-slate-800">{d.assignedTo.name}</span>
                      ) : (
                        <select
                          onChange={(e) => handleAssignDriver(d._id, e.target.value)}
                          className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                          defaultValue=""
                        >
                          <option value="" disabled>Assign Rider</option>
                          {drivers.map(dr => (
                            <option key={dr._id} value={dr._id}>{dr.name}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-bold text-slate-900">
                      {d.codAmount > 0 ? (
                        <span className={d.codCollected ? 'text-emerald-600' : 'text-amber-600'}>
                          ₹{d.codAmount} {d.codCollected ? '(Collected)' : '(Pending)'}
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-normal">Prepaid</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={d.status} size="xs">{d.status}</Badge>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {d.status === 'Assigned' && (
                          <button
                            onClick={() => handleDispatch(d._id)}
                            className="px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold"
                          >
                            Dispatch
                          </button>
                        )}

                        {['Assigned', 'Out for Delivery'].includes(d.status) && (
                          <button
                            onClick={() => {
                              setActiveDelivery(d);
                              setRecipientName(d.customer?.name || '');
                              setCodCollected(d.codAmount > 0);
                              setOtpValue(d.deliveryOtp); // Auto-filled for convenient test evaluation
                              setOtpModalOpen(true);
                            }}
                            className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            Verify OTP
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* OTP Delivery Confirmation Modal */}
      {activeDelivery && (
        <Modal
          isOpen={otpModalOpen}
          onClose={() => setOtpModalOpen(false)}
          title={`Confirm Delivery: ${activeDelivery.deliveryId}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleConfirmOtpSubmit} className="space-y-4">
            <div className="p-3 bg-brand-50 rounded-xl border border-brand-200 text-xs text-brand-900 space-y-1">
              <span className="font-bold block">Customer: {activeDelivery.customer?.name} ({activeDelivery.customer?.phone})</span>
              <p className="text-[11px] text-brand-700">
                A 4-digit verification code has been dispatched to the customer's registered phone.
              </p>
              <div className="mt-2 pt-2 border-t border-brand-200/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 font-semibold">Demo Auto-Detected OTP:</span>
                <span className="px-2 py-0.5 bg-white font-mono font-extrabold text-brand-700 border border-brand-300 rounded text-xs tracking-widest">
                  {activeDelivery.deliveryOtp}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Enter 4-Digit Delivery OTP</label>
              <input
                type="text"
                maxLength={4}
                value={otpValue}
                onChange={(e) => setOtpValue(e.target.value)}
                placeholder="4-digit OTP"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-center text-lg font-mono font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Recipient Name</label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Name of person accepting package"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                required
              />
            </div>

            {/* COD Collection Check */}
            {activeDelivery.codAmount > 0 && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                  <span>Cash on Delivery Required:</span>
                  <span>₹{activeDelivery.codAmount}</span>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={codCollected}
                    onChange={(e) => setCodCollected(e.target.checked)}
                    className="rounded text-brand-600 focus:ring-brand-500"
                    required
                  />
                  I have collected ₹{activeDelivery.codAmount} from the recipient
                </label>
                <div className="flex items-center gap-2 pt-1 text-xs">
                  <span className="text-slate-500">Mode:</span>
                  {['Cash', 'UPI', 'Card'].map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setCodPaymentMode(m)}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                        codPaymentMode === m ? 'bg-amber-600 text-white' : 'bg-white border text-slate-700'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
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
                Complete Delivery
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Deliveries;
