import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import InvoiceModal from '../../components/common/InvoiceModal';
import EmptyState from '../../components/common/EmptyState';
import { useNotification } from '../../context/NotificationContext';
import {
  ShoppingBag,
  Plus,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  User,
  Truck,
  FileText,
  AlertCircle,
  XCircle,
  QrCode,
  Tag
} from 'lucide-react';

const Orders = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useNotification();

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [orderTypeFilter, setOrderTypeFilter] = useState('all');

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(searchParams.get('action') === 'new');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  // New Order Form State
  const [newOrder, setNewOrder] = useState({
    customerId: '',
    orderType: 'Regular Laundry',
    priority: 'Standard',
    pickupTimeSlot: '10:00 AM - 12:00 PM',
    couponCode: '',
    specialInstructions: '',
    items: [],
  });

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (priorityFilter !== 'all') params.append('priority', priorityFilter);
      if (orderTypeFilter !== 'all') params.append('orderType', orderTypeFilter);

      const res = await api.get(`/orders?${params.toString()}`);
      setOrders(res.data.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [custRes, srvRes, staffRes] = await Promise.all([
        api.get('/customers?limit=100'),
        api.get('/services?activeOnly=true'),
        api.get('/staff')
      ]);
      setCustomers(custRes.data.data);
      setServices(srvRes.data.data);
      setStaffList(staffRes.data.data);

      if (custRes.data.data.length > 0) {
        setNewOrder(prev => ({ ...prev, customerId: custRes.data.data[0]._id }));
      }
    } catch (error) {
      console.error('Error loading metadata:', error);
    }
  };

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [searchTerm, statusFilter, priorityFilter, orderTypeFilter]);

  // Handle adding an item in Create Order form
  const handleAddItem = (serviceId) => {
    const srv = services.find(s => s._id === serviceId);
    if (!srv) return;

    setNewOrder(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          service: srv._id,
          serviceName: srv.name,
          garmentCategory: srv.category,
          itemName: srv.name,
          unitPrice: srv.unitPrice,
          quantity: 1,
          weightKg: srv.pricingModel === 'per_kg' ? 3 : 0,
        }
      ]
    }));
  };

  const handleRemoveItem = (index) => {
    setNewOrder(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleItemChange = (index, field, value) => {
    setNewOrder(prev => {
      const updated = [...prev.items];
      updated[index][field] = Number(value) || 0;
      return { ...prev, items: updated };
    });
  };

  // Order Calculation helpers
  const subtotal = newOrder.items.reduce((sum, item) => {
    return sum + (item.weightKg > 0 ? item.unitPrice * item.weightKg : item.unitPrice * item.quantity);
  }, 0);
  const expressSurcharge = newOrder.priority === 'Express' ? Math.round(subtotal * 0.25) : (newOrder.priority === 'Urgent' ? Math.round(subtotal * 0.5) : 0);
  const taxAmount = Math.round(((subtotal + expressSurcharge) * 18) / 100);
  const deliveryFee = subtotal > 500 ? 0 : 50;
  const totalAmount = subtotal + expressSurcharge + taxAmount + deliveryFee;

  const handleCreateOrderSubmit = async (e) => {
    e.preventDefault();
    if (newOrder.items.length === 0) {
      showToast('Please add at least one garment or service item', 'error');
      return;
    }

    try {
      const res = await api.post('/orders', newOrder);
      showToast(`Order #${res.data.data.orderNumber} created successfully!`);
      setIsCreateOpen(false);
      setNewOrder({
        customerId: customers[0]?._id || '',
        orderType: 'Regular Laundry',
        priority: 'Standard',
        pickupTimeSlot: '10:00 AM - 12:00 PM',
        couponCode: '',
        specialInstructions: '',
        items: [],
      });
      fetchOrders();
    } catch (error) {
      showToast(error.response?.data?.message || 'Error creating order', 'error');
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      showToast(`Status updated to ${newStatus}`);
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(res.data.data);
      }
      fetchOrders();
    } catch (error) {
      showToast(error.response?.data?.message || 'Status update failed', 'error');
    }
  };

  const handleAssignPersonnel = async (orderId, field, staffId) => {
    try {
      const payload = {};
      if (field === 'staff') payload.staffId = staffId;
      if (field === 'delivery') payload.deliveryPersonId = staffId;
      const res = await api.put(`/orders/${orderId}/assign`, payload);
      showToast('Assignment updated successfully');
      setSelectedOrder(res.data.data);
      fetchOrders();
    } catch (error) {
      showToast('Failed to assign staff', 'error');
    }
  };

  const handleViewInvoice = async (orderId) => {
    try {
      const res = await api.get(`/orders/${orderId}`);
      if (res.data.invoice) {
        setSelectedInvoice(res.data.invoice);
        setIsInvoiceOpen(true);
      } else {
        showToast('Invoice is generating for this order', 'info');
      }
    } catch (error) {
      showToast('Error loading invoice', 'error');
    }
  };

  const allStatuses = [
    'Order Placed', 'Pickup Scheduled', 'Picked Up', 'Received at Facility',
    'Sorting', 'Washing', 'Drying', 'Ironing', 'Quality Check',
    'Ready for Delivery', 'Out for Delivery', 'Delivered', 'Cancelled'
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Order Management</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track, assign, and advance laundry batches through all 13 operational stages.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-600/30 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create Order
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by order #, address, instructions..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="all">All Statuses ({orders.length})</option>
            {allStatuses.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="all">All Priorities</option>
            <option value="Standard">Standard</option>
            <option value="Express">Express</option>
            <option value="Urgent">Urgent</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400 bg-white rounded-2xl border border-slate-100">
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders found"
          description="Try adjusting your status filter or search keywords."
          action={
            <button
              onClick={() => { setSearchTerm(''); setStatusFilter('all'); }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-5">Order #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Items / Qty</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-900">
                      <span className="text-brand-600 block">{ord.orderNumber}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 block">
                        {ord.customer?.name || 'Customer'}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {ord.customer?.phone}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-600">
                      {ord.orderType}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={ord.priority} size="xs">{ord.priority}</Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={ord.status} size="xs">{ord.status}</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {ord.totalGarmentsCount} pcs
                      {ord.totalWeightKg > 0 && ` (${ord.totalWeightKg} kg)`}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      ₹{ord.totalAmount}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={ord.paymentStatus} size="xs">{ord.paymentStatus}</Badge>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedOrder(ord)}
                          className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                          title="View Order Details & Timeline"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleViewInvoice(ord._id)}
                          className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="View / Download Invoice"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Order Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Laundry Order" maxWidth="max-w-3xl">
        <form onSubmit={handleCreateOrderSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Customer</label>
              <select
                value={newOrder.customerId}
                onChange={(e) => setNewOrder({ ...newOrder, customerId: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                required
              >
                {customers.map(c => (
                  <option key={c._id} value={c._id}>{c.name} ({c.customerId})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Service Type</label>
              <select
                value={newOrder.orderType}
                onChange={(e) => setNewOrder({ ...newOrder, orderType: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              >
                <option value="Regular Laundry">Regular Laundry</option>
                <option value="Dry Cleaning">Dry Cleaning</option>
                <option value="Wash and Fold">Wash and Fold</option>
                <option value="Ironing Only">Ironing Only</option>
                <option value="Premium Garment Care">Premium Garment Care</option>
                <option value="Express Service">Express Service</option>
                <option value="Bulk Laundry">Bulk Laundry</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Speed Priority</label>
              <select
                value={newOrder.priority}
                onChange={(e) => setNewOrder({ ...newOrder, priority: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              >
                <option value="Standard">Standard (48 hrs)</option>
                <option value="Express">Express (+25%, 24 hrs)</option>
                <option value="Urgent">Urgent (+50%, 12 hrs)</option>
              </select>
            </div>
          </div>

          {/* Service Items Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">Garments & Items</label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Add Service Item:</span>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleAddItem(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="px-2 py-1 bg-brand-50 text-brand-700 border border-brand-200 rounded-lg text-xs font-bold"
                >
                  <option value="">+ Choose Service</option>
                  {services.map(s => (
                    <option key={s._id} value={s._id}>{s.name} (₹{s.unitPrice}/{s.pricingModel === 'per_kg' ? 'kg' : 'pc'})</option>
                  ))}
                </select>
              </div>
            </div>

            {newOrder.items.length === 0 ? (
              <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-400 border border-dashed border-slate-200">
                No items added yet. Click "+ Choose Service" above to add garments or laundry weight.
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {newOrder.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                    <div className="flex-1">
                      <span className="font-bold text-slate-900 block">{item.itemName}</span>
                      <span className="text-slate-400">Rate: ₹{item.unitPrice}</span>
                    </div>

                    {item.weightKg > 0 ? (
                      <div className="flex items-center gap-1.5">
                        <label className="text-slate-500">Weight (kg):</label>
                        <input
                          type="number"
                          min="1"
                          step="0.5"
                          value={item.weightKg}
                          onChange={(e) => handleItemChange(idx, 'weightKg', e.target.value)}
                          className="w-16 px-2 py-1 bg-white border border-slate-200 rounded-lg text-center"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <label className="text-slate-500">Qty:</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                          className="w-14 px-2 py-1 bg-white border border-slate-200 rounded-lg text-center"
                        />
                      </div>
                    )}

                    <div className="w-20 text-right font-bold text-slate-900">
                      ₹{item.weightKg > 0 ? Math.round(item.unitPrice * item.weightKg) : item.unitPrice * item.quantity}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pricing Totals Box */}
          <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal:</span>
              <span>₹{subtotal}</span>
            </div>
            {expressSurcharge > 0 && (
              <div className="flex justify-between text-amber-400">
                <span>Express Surcharge ({newOrder.priority}):</span>
                <span>₹{expressSurcharge}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-400">
              <span>GST (18%):</span>
              <span>₹{taxAmount}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Delivery Fee:</span>
              <span>₹{deliveryFee}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-slate-800">
              <span>Total Payable:</span>
              <span className="text-brand-400">₹{totalAmount}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30"
            >
              Generate Order & Invoice
            </button>
          </div>
        </form>
      </Modal>

      {/* Selected Order Detail Slide-Over / Modal */}
      {selectedOrder && (
        <Modal
          isOpen={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          title={`Order: ${selectedOrder.orderNumber}`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-6">
            {/* Top Overview Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block">Current Stage</span>
                <div className="mt-1">
                  <Badge variant={selectedOrder.status}>{selectedOrder.status}</Badge>
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block">Customer</span>
                <span className="font-bold text-slate-800 block mt-1">{selectedOrder.customer?.name}</span>
                <span className="text-[11px] text-slate-500">{selectedOrder.customer?.phone}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block">Total Amount</span>
                <span className="font-bold text-brand-600 text-sm block mt-1">₹{selectedOrder.totalAmount}</span>
                <span className="text-[11px] text-slate-500">Paid: ₹{selectedOrder.paidAmount || 0}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block">Priority / Type</span>
                <span className="font-bold text-slate-800 block mt-1">{selectedOrder.priority}</span>
                <span className="text-[11px] text-slate-500">{selectedOrder.orderType}</span>
              </div>
            </div>

            {/* Quick Advance Stage Control */}
            <div className="p-4 bg-brand-50/60 rounded-2xl border border-brand-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-brand-900 block">Update Order Processing Stage</span>
                <span className="text-[11px] text-brand-700">Advances the loop and notifies the customer in real-time</span>
              </div>
              <select
                value={selectedOrder.status}
                onChange={(e) => handleUpdateStatus(selectedOrder._id, e.target.value)}
                className="px-3 py-1.5 bg-white border border-brand-200 rounded-xl text-xs font-bold text-brand-800 focus:outline-none"
              >
                {allStatuses.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Staff & Logistics Assignment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="text-xs font-semibold text-slate-700 block mb-1">Assigned Processing Staff:</label>
                <select
                  value={selectedOrder.assignedStaff?._id || ''}
                  onChange={(e) => handleAssignPersonnel(selectedOrder._id, 'staff', e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                >
                  <option value="">-- Assign Laundry Operator --</option>
                  {staffList.filter(s => s.role === 'staff').map(s => (
                    <option key={s._id} value={s._id}>{s.name} ({s.department})</option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="text-xs font-semibold text-slate-700 block mb-1">Assigned Delivery Rider:</label>
                <select
                  value={selectedOrder.assignedDeliveryPerson?._id || ''}
                  onChange={(e) => handleAssignPersonnel(selectedOrder._id, 'delivery', e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                >
                  <option value="">-- Assign Delivery Rider --</option>
                  {staffList.filter(s => s.role === 'delivery').map(s => (
                    <option key={s._id} value={s._id}>{s.name} ({s.phone})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Timeline Log */}
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">Order Activity Timeline</h4>
              <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {(selectedOrder.timeline || []).map((t, idx) => (
                  <div key={idx} className="relative">
                    <span className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-brand-500 ring-4 ring-white" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">{t.status}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(t.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{t.note}</p>
                      <span className="text-[10px] text-slate-400 block">Updated by: {t.updatedBy}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Invoice Viewer Modal */}
      <InvoiceModal
        isOpen={isInvoiceOpen}
        onClose={() => setIsInvoiceOpen(false)}
        invoice={selectedInvoice}
      />
    </div>
  );
};

export default Orders;
