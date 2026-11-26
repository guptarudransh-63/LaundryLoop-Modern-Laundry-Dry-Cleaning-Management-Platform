import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { useNotification } from '../../context/NotificationContext';
import {
  CalendarClock,
  Plus,
  Truck,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Repeat,
  User
} from 'lucide-react';

const Pickups = () => {
  const { showToast } = useNotification();
  const [pickups, setPickups] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('all');
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Form State
  const [newPickup, setNewPickup] = useState({
    customerId: '',
    scheduledDate: new Date().toISOString().split('T')[0],
    timeSlot: '10:00 AM - 12:00 PM',
    serviceType: 'Wash and Fold',
    notes: '',
    estimatedItemsCount: 5,
    recurring: { isRecurring: false, frequency: 'Weekly' },
  });

  const fetchPickups = async () => {
    setLoading(true);
    try {
      const url = statusFilter === 'all' ? '/pickups' : `/pickups?status=${statusFilter}`;
      const res = await api.get(url);
      setPickups(res.data.data);
    } catch (error) {
      console.error('Error fetching pickups:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSlots = async (dateStr) => {
    try {
      const res = await api.get(`/pickups/slots?date=${dateStr}`);
      setSlots(res.data.slots);
    } catch (error) {
      console.error('Error fetching slots:', error);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [custRes, staffRes] = await Promise.all([
        api.get('/customers?limit=100'),
        api.get('/staff?role=delivery')
      ]);
      setCustomers(custRes.data.data);
      setDrivers(staffRes.data.data);
      if (custRes.data.data.length > 0) {
        setNewPickup(prev => ({ ...prev, customerId: custRes.data.data[0]._id }));
      }
    } catch (error) {
      console.error('Error loading metadata:', error);
    }
  };

  useEffect(() => {
    fetchMetadata();
    fetchSlots(selectedDate);
  }, []);

  useEffect(() => {
    fetchPickups();
  }, [statusFilter]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setNewPickup(prev => ({ ...prev, scheduledDate: date }));
    fetchSlots(date);
  };

  const handleCreatePickup = async (e) => {
    e.preventDefault();
    try {
      await api.post('/pickups', newPickup);
      showToast('Pickup successfully scheduled!');
      setIsScheduleOpen(false);
      fetchPickups();
      fetchSlots(selectedDate);
    } catch (error) {
      showToast(error.response?.data?.message || 'Error scheduling pickup', 'error');
    }
  };

  const handleAssignDriver = async (pickupId, driverId) => {
    try {
      await api.put(`/pickups/${pickupId}/assign`, { driverId });
      showToast('Delivery driver assigned');
      fetchPickups();
    } catch (error) {
      showToast('Driver assignment failed', 'error');
    }
  };

  const handleUpdateStatus = async (pickupId, status) => {
    try {
      await api.put(`/pickups/${pickupId}/status`, { status });
      showToast(`Pickup marked as ${status}`);
      fetchPickups();
    } catch (error) {
      showToast('Status update failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarClock className="w-6 h-6 text-brand-600" />
            Intelligent Pickup Scheduling
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Dynamic slot capacity management, recurring bookings & driver assignment.
          </p>
        </div>

        <button
          onClick={() => setIsScheduleOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-600/30 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Schedule Pickup
        </button>
      </div>

      {/* Dynamic Slot Availability Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-brand-600" />
            Live Slot Capacity ({selectedDate})
          </span>
          <span className="text-xs text-slate-400">Max 5 bookings per slot to prevent overbooking</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {slots.map((s) => (
            <div
              key={s.slot}
              className={`p-3 rounded-xl border text-center transition-all ${
                s.isAvailable
                  ? 'bg-slate-50 border-slate-200 text-slate-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800 opacity-60'
              }`}
            >
              <span className="text-[11px] font-bold block">{s.slot}</span>
              <span className={`text-[10px] font-semibold mt-1 inline-block px-2 py-0.5 rounded-full ${
                s.isAvailable ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-200 text-rose-900'
              }`}>
                {s.bookedCount} / {s.capacity} Booked
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-200 overflow-x-auto pb-1">
        {['all', 'Scheduled', 'Assigned', 'In Transit', 'Completed', 'Failed'].map((st) => (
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

      {/* Pickups Table */}
      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400 bg-white rounded-2xl border border-slate-100">
          Loading pickups...
        </div>
      ) : pickups.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No pickups in this stage"
          description="Schedule a pickup for home collection or change the filter tab."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-5">Pickup ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Date & Slot</th>
                  <th className="py-3 px-4">Address</th>
                  <th className="py-3 px-4">Driver</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pickups.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-900">
                      <span className="text-brand-600">{p.pickupId}</span>
                      {p.recurring?.isRecurring && (
                        <span className="flex items-center gap-1 text-[10px] text-purple-600 font-bold mt-0.5">
                          <Repeat className="w-3 h-3" />
                          {p.recurring.frequency}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 block">{p.customer?.name}</span>
                      <span className="text-[11px] text-slate-400">{p.customer?.phone}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700">
                      <span className="font-medium block">{new Date(p.scheduledDate).toLocaleDateString()}</span>
                      <span className="text-[11px] text-slate-400">{p.timeSlot}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs truncate">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        {p.address?.street || 'Standard Address'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {p.assignedTo ? (
                        <span className="font-semibold text-slate-800">{p.assignedTo.name}</span>
                      ) : (
                        <select
                          onChange={(e) => handleAssignDriver(p._id, e.target.value)}
                          className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                          defaultValue=""
                        >
                          <option value="" disabled>Assign Driver</option>
                          {drivers.map(d => (
                            <option key={d._id} value={d._id}>{d.name}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={p.status} size="xs">{p.status}</Badge>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {p.status !== 'Completed' && (
                        <button
                          onClick={() => handleUpdateStatus(p._id, 'Completed')}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold transition-colors"
                        >
                          Mark Picked Up
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Schedule Pickup Modal */}
      <Modal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} title="Schedule Laundry Pickup" maxWidth="max-w-lg">
        <form onSubmit={handleCreatePickup} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Customer</label>
            <select
              value={newPickup.customerId}
              onChange={(e) => setNewPickup({ ...newPickup, customerId: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              required
            >
              {customers.map(c => (
                <option key={c._id} value={c._id}>{c.name} ({c.customerId})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={newPickup.scheduledDate}
                onChange={(e) => handleDateChange(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Time Slot</label>
              <select
                value={newPickup.timeSlot}
                onChange={(e) => setNewPickup({ ...newPickup, timeSlot: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              >
                {slots.map(s => (
                  <option key={s.slot} value={s.slot} disabled={!s.isAvailable}>
                    {s.slot} {s.isAvailable ? '' : '(Full)'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Service Needed</label>
            <select
              value={newPickup.serviceType}
              onChange={(e) => setNewPickup({ ...newPickup, serviceType: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
            >
              <option value="Wash and Fold">Wash and Fold</option>
              <option value="Dry Cleaning">Dry Cleaning</option>
              <option value="Steam Ironing Only">Steam Ironing Only</option>
              <option value="Premium Garment Care">Premium Garment Care</option>
              <option value="Express Service">Express Service</option>
            </select>
          </div>

          {/* Recurring Options */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={newPickup.recurring.isRecurring}
                onChange={(e) => setNewPickup({
                  ...newPickup,
                  recurring: { ...newPickup.recurring, isRecurring: e.target.checked }
                })}
                className="rounded text-brand-600 focus:ring-brand-500"
              />
              Enable Recurring Scheduled Pickup
            </label>

            {newPickup.recurring.isRecurring && (
              <div className="pt-2 flex items-center gap-2">
                <span className="text-xs text-slate-500">Frequency:</span>
                {['Weekly', 'Bi-weekly', 'Monthly'].map(f => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setNewPickup({
                      ...newPickup,
                      recurring: { ...newPickup.recurring, frequency: f }
                    })}
                    className={`px-2.5 py-1 text-xs rounded-lg font-bold ${
                      newPickup.recurring.frequency === f
                        ? 'bg-purple-600 text-white'
                        : 'bg-white border text-slate-700'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes for Rider</label>
            <input
              type="text"
              value={newPickup.notes}
              onChange={(e) => setNewPickup({ ...newPickup, notes: e.target.value })}
              placeholder="e.g. Ring the bell twice, gate code 1234"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsScheduleOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30"
            >
              Confirm Pickup
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Pickups;
