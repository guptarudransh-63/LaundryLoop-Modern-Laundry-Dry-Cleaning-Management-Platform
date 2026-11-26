import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  Save
} from 'lucide-react';

const CustomerProfile = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredService, setPreferredService] = useState('Wash and Fold');
  const [detergentPreference, setDetergentPreference] = useState('Standard Hypoallergenic');
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Add Address Modal
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    street: '',
    landmark: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
    isDefault: false,
  });

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get('/auth/me');
      const cust = res.data.user.customer;
      setCustomer(cust);
      if (cust) {
        setName(cust.name || '');
        setPhone(cust.phone || '');
        setPreferredService(cust.preferredService || 'Wash and Fold');
        setDetergentPreference(cust.detergentPreference || 'Standard Hypoallergenic');
        setSpecialInstructions(cust.specialInstructions || '');
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!customer) return;
    setSaving(true);
    try {
      await api.put(`/customers/${customer._id}`, {
        name,
        phone,
        preferredService,
        detergentPreference,
        specialInstructions,
      });
      showToast('Profile & garment preferences updated!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!customer) return;

    try {
      await api.post(`/customers/${customer._id}/addresses`, newAddr);
      showToast('New address saved to address book!');
      setAddressModalOpen(false);
      fetchProfile();
    } catch (err) {
      showToast('Error adding address', 'error');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await api.delete(`/customers/addresses/${addressId}`);
      showToast('Address removed');
      fetchProfile();
    } catch (err) {
      showToast('Error removing address', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Account & Garment Preferences</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Customize detergent formulas, handling notes & manage multiple delivery addresses.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Details Form */}
        <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
          <h3 className="text-sm font-bold text-slate-900">Personal & Care Preferences</h3>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Default Detergent Preference</label>
                <select
                  value={detergentPreference}
                  onChange={(e) => setDetergentPreference(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  <option value="Standard Hypoallergenic">Standard Hypoallergenic</option>
                  <option value="Fragrance-Free / Sensitive">Fragrance-Free / Sensitive</option>
                  <option value="Organic Eco-Friendly">Organic Eco-Friendly</option>
                  <option value="Heavy Duty Stain Removal">Heavy Duty Stain Removal</option>
                  <option value="Lavender Fresh">Lavender Fresh</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Wash Service</label>
                <select
                  value={preferredService}
                  onChange={(e) => setPreferredService(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  <option value="Wash and Fold">Wash and Fold</option>
                  <option value="Dry Cleaning">Dry Cleaning</option>
                  <option value="Wash & Iron">Wash & Iron</option>
                  <option value="Premium Garment Care">Premium Garment Care</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Permanent Special Instructions</label>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Please use low heat for all cotton shirts, extra starch on formal cuffs..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs h-24"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30 transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </form>
        </div>

        {/* Address Book */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Saved Addresses</h3>
            <button
              onClick={() => setAddressModalOpen(true)}
              className="p-1.5 text-brand-600 hover:bg-brand-50 rounded-lg text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>

          <div className="space-y-3">
            {(customer?.addresses || []).length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No saved addresses yet.</p>
            ) : (
              customer.addresses.map((addr) => (
                <div key={addr._id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs relative group">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{addr.label}</span>
                    <button
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-slate-600 mt-1">{addr.street}</p>
                  <p className="text-[11px] text-slate-400">{addr.city}, {addr.state} - {addr.postalCode}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      <Modal isOpen={addressModalOpen} onClose={() => setAddressModalOpen(false)} title="Add Address" maxWidth="max-w-md">
        <form onSubmit={handleAddAddress} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Label</label>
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
              placeholder="Flat / Villa number, street name"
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
              onClick={() => setAddressModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold"
            >
              Save Address
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CustomerProfile;
