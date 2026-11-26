import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { useNotification } from '../../context/NotificationContext';
import {
  Users,
  Plus,
  Search,
  Eye,
  MapPin,
  Sparkles,
  Award,
  Phone,
  Mail,
  ShoppingBag,
  IndianRupee,
  PlusCircle
} from 'lucide-react';

const Customers = () => {
  const { showToast } = useNotification();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('spent_desc');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [newAddressModalOpen, setNewAddressModalOpen] = useState(false);

  // New Customer Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    preferredService: 'Wash and Fold',
    detergentPreference: 'Standard Hypoallergenic',
    specialInstructions: '',
    street: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
  });

  // New Address State
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    street: '',
    landmark: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
    isDefault: false,
  });

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (status !== 'all') params.append('status', status);
      if (sort) params.append('sort', sort);

      const res = await api.get(`/customers?${params.toString()}`);
      setCustomers(res.data.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, status, sort]);

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customers', formData);
      showToast('Customer registered successfully!');
      setCreateModalOpen(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        preferredService: 'Wash and Fold',
        detergentPreference: 'Standard Hypoallergenic',
        specialInstructions: '',
        street: '',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
      });
      fetchCustomers();
    } catch (error) {
      showToast(error.response?.data?.message || 'Error registering customer', 'error');
    }
  };

  const handleViewCustomer = async (customer) => {
    try {
      const res = await api.get(`/customers/${customer._id}`);
      setSelectedCustomer(res.data.data);
      setCustomerOrders(res.data.orders);
    } catch (error) {
      showToast('Error loading customer profile', 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    try {
      await api.post(`/customers/${selectedCustomer._id}/addresses`, newAddr);
      showToast('Address added to customer profile');
      setNewAddressModalOpen(false);
      handleViewCustomer(selectedCustomer);
      fetchCustomers();
    } catch (error) {
      showToast('Error adding address', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-brand-600" />
            Customer Relationship Management (CRM)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Maintain client preferences, laundry care notes, multi-address books & lifetime value.
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-600/30 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, phone, email, or CUST-ID..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="all">All Clients</option>
            <option value="frequent">Frequent Clients</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="spent_desc">Highest Spend</option>
            <option value="orders_desc">Most Orders</option>
            <option value="name_asc">Name A-Z</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400 bg-white rounded-2xl border border-slate-100">
          Loading customers...
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers found"
          description="Click 'Add Customer' to register a new client into the CRM."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-5">Customer ID</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Preferred Service</th>
                  <th className="py-3 px-4">Orders</th>
                  <th className="py-3 px-4">Total Spent</th>
                  <th className="py-3 px-4">Balance Due</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-900">
                      <span className="text-brand-600 block">{c.customerId}</span>
                      {c.isFrequent && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 mt-1">
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          Frequent
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-800 block">{c.name}</span>
                      <span className="text-[11px] text-slate-400">
                        {c.addresses?.[0]?.city || 'Metro City'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 space-y-0.5">
                      <div className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {c.phone}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 truncate max-w-xs">
                        <Mail className="w-3 h-3 text-slate-400" />
                        {c.email}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700">
                      {c.preferredService}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-800">
                      {c.orderCount} orders
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      ₹{c.totalSpent.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-xs">
                      {c.outstandingBalance > 0 ? (
                        <span className="text-rose-600">₹{c.outstandingBalance}</span>
                      ) : (
                        <span className="text-emerald-600">₹0</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => handleViewCustomer(c)}
                        className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                        title="View Full Profile & Order History"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Full Detail Modal */}
      {selectedCustomer && (
        <Modal
          isOpen={Boolean(selectedCustomer)}
          onClose={() => setSelectedCustomer(null)}
          title={`Client Profile: ${selectedCustomer.name} (${selectedCustomer.customerId})`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-6">
            {/* Top KPI row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 text-xs block">Lifetime Spending</span>
                <span className="font-extrabold text-slate-900 text-base block mt-0.5">₹{selectedCustomer.totalSpent}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 text-xs block">Total Orders</span>
                <span className="font-extrabold text-slate-900 text-base block mt-0.5">{selectedCustomer.orderCount} orders</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 text-xs block">Loyalty Points</span>
                <span className="font-extrabold text-brand-600 text-base block mt-0.5">{selectedCustomer.loyaltyPoints} pts</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 text-xs block">Balance Due</span>
                <span className="font-extrabold text-rose-600 text-base block mt-0.5">₹{selectedCustomer.outstandingBalance}</span>
              </div>
            </div>

            {/* Preferences */}
            <div className="p-4 bg-brand-50/60 rounded-2xl border border-brand-100 text-xs space-y-1">
              <span className="font-bold text-brand-900 block uppercase tracking-wider">Garment Care Preferences:</span>
              <p className="text-brand-800"><strong>Detergent:</strong> {selectedCustomer.detergentPreference}</p>
              {selectedCustomer.specialInstructions && (
                <p className="text-brand-800"><strong>Special Note:</strong> {selectedCustomer.specialInstructions}</p>
              )}
            </div>

            {/* Saved Addresses */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Saved Addresses</h4>
                <button
                  onClick={() => setNewAddressModalOpen(true)}
                  className="text-xs text-brand-600 hover:text-brand-800 font-bold flex items-center gap-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Add Address
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(selectedCustomer.addresses || []).map((addr) => (
                  <div key={addr._id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <span className="font-bold text-slate-800 block">{addr.label}</span>
                    <p className="text-slate-600">{addr.street}</p>
                    <p className="text-slate-400 text-[11px]">{addr.city}, {addr.state} - {addr.postalCode}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Order History */}
            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Order History</h4>
              <div className="max-h-56 overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-100">
                {customerOrders.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">No orders placed yet.</div>
                ) : (
                  customerOrders.map(o => (
                    <div key={o._id} className="p-3 hover:bg-slate-50 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-brand-600 block">{o.orderNumber}</span>
                        <span className="text-[11px] text-slate-400">{new Date(o.createdAt).toLocaleDateString()} • {o.orderType}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={o.status} size="xs">{o.status}</Badge>
                        <span className="font-bold text-slate-900">₹{o.totalAmount}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Customer Modal */}
      <Modal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Register New Customer" maxWidth="max-w-xl">
        <form onSubmit={handleCreateCustomer} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Ramesh Chandra"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="client@example.com"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Service</label>
              <select
                value={formData.preferredService}
                onChange={(e) => setFormData({ ...formData, preferredService: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="Wash and Fold">Wash and Fold</option>
                <option value="Dry Cleaning">Dry Cleaning</option>
                <option value="Wash & Iron">Wash & Iron</option>
                <option value="Premium Garment Care">Premium Garment Care</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Detergent Preference</label>
              <select
                value={formData.detergentPreference}
                onChange={(e) => setFormData({ ...formData, detergentPreference: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="Standard Hypoallergenic">Standard Hypoallergenic</option>
                <option value="Fragrance-Free / Sensitive">Fragrance-Free / Sensitive</option>
                <option value="Organic Eco-Friendly">Organic Eco-Friendly</option>
                <option value="Heavy Duty Stain Removal">Heavy Duty Stain Removal</option>
                <option value="Lavender Fresh">Lavender Fresh</option>
              </select>
            </div>
          </div>

          {/* Initial Address */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
            <input
              type="text"
              value={formData.street}
              onChange={(e) => setFormData({ ...formData, street: e.target.value })}
              placeholder="e.g. Flat 301, Palm Grove Apartments"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Postal Code</label>
              <input
                type="text"
                value={formData.postalCode}
                onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30"
            >
              Save Customer
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Additional Address Modal */}
      <Modal isOpen={newAddressModalOpen} onClose={() => setNewAddressModalOpen(false)} title="Add Address to Customer Profile" maxWidth="max-w-md">
        <form onSubmit={handleAddAddress} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Address Label</label>
            <select
              value={newAddr.label}
              onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            >
              <option value="Home">Home</option>
              <option value="Office">Office</option>
              <option value="Apartment">Apartment</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
            <input
              type="text"
              value={newAddr.street}
              onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
              placeholder="Building name, flat number, street"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Postal Code</label>
              <input
                type="text"
                value={newAddr.postalCode}
                onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewAddressModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold"
            >
              Add Address
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Customers;
