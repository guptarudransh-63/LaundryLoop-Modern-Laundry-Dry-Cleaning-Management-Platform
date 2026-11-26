import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import { useNotification } from '../../context/NotificationContext';
import {
  Tags,
  Plus,
  Edit2,
  Trash2,
  Clock,
  Sparkles,
  Zap,
  CheckCircle,
  XCircle,
  Shirt
} from 'lucide-react';

const ServicesPricing = () => {
  const { showToast } = useNotification();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Wash & Fold',
    description: '',
    pricingModel: 'per_item',
    unitPrice: 50,
    minQuantity: 1,
    minWeight: 0,
    turnaroundHours: 48,
    expressSurchargePercent: 25,
    taxRate: 18,
    isActive: true,
  });

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await api.get('/services?activeOnly=false');
      setServices(res.data.data);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleOpenCreate = () => {
    setEditingService(null);
    setFormData({
      name: '',
      category: 'Wash & Fold',
      description: '',
      pricingModel: 'per_item',
      unitPrice: 50,
      minQuantity: 1,
      minWeight: 0,
      turnaroundHours: 48,
      expressSurchargePercent: 25,
      taxRate: 18,
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (srv) => {
    setEditingService(srv);
    setFormData({
      name: srv.name,
      category: srv.category,
      description: srv.description,
      pricingModel: srv.pricingModel,
      unitPrice: srv.unitPrice,
      minQuantity: srv.minQuantity || 1,
      minWeight: srv.minWeight || 0,
      turnaroundHours: srv.turnaroundHours || 48,
      expressSurchargePercent: srv.expressSurchargePercent || 25,
      taxRate: srv.taxRate || 18,
      isActive: srv.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingService) {
        await api.put(`/services/${editingService._id}`, formData);
        showToast('Service updated successfully!');
      } else {
        await api.post('/services', formData);
        showToast('Service added to catalog!');
      }
      setModalOpen(false);
      fetchServices();
    } catch (error) {
      showToast(error.response?.data?.message || 'Error saving service', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this service?')) return;
    try {
      await api.delete(`/services/${id}`);
      showToast('Service removed');
      fetchServices();
    } catch (error) {
      showToast('Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Tags className="w-6 h-6 text-brand-600" />
            Services & Dynamic Pricing Engine
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure garment categories, per-kg/per-item pricing, express surcharges & turnaround SLAs.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-600/30 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Service
        </button>
      </div>

      {/* Services Grid */}
      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400 bg-white rounded-2xl border border-slate-100">
          Loading catalog...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((srv) => (
            <div
              key={srv._id}
              className={`bg-white rounded-2xl p-5 border transition-all hover:shadow-md flex flex-col justify-between ${
                srv.isActive ? 'border-slate-200' : 'border-slate-200/50 opacity-60 bg-slate-50'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md">
                    {srv.category}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(srv)}
                      className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(srv._id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 mb-1">{srv.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 mb-4">{srv.description}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100 text-xs">
                <div className="flex items-baseline justify-between">
                  <span className="text-slate-400">Rate:</span>
                  <div className="text-right">
                    <span className="text-lg font-extrabold text-slate-900">₹{srv.unitPrice}</span>
                    <span className="text-slate-400 text-[11px]"> / {srv.pricingModel === 'per_kg' ? 'kg' : 'item'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {srv.turnaroundHours}h SLA
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-500" />
                    +{srv.expressSurchargePercent}% Express
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Service Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingService ? 'Edit Service Details' : 'Add New Laundry Service'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Service Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Silk Saree Care"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              >
                <option value="Wash & Fold">Wash & Fold</option>
                <option value="Dry Cleaning">Dry Cleaning</option>
                <option value="Wash & Iron">Wash & Iron</option>
                <option value="Ironing Only">Ironing Only</option>
                <option value="Premium Garment Care">Premium Garment Care</option>
                <option value="Express Service">Express Service</option>
                <option value="Household & Linens">Household & Linens</option>
                <option value="Shoe & Bag Spa">Shoe & Bag Spa</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Pricing Model</label>
              <select
                value={formData.pricingModel}
                onChange={(e) => setFormData({ ...formData, pricingModel: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              >
                <option value="per_item">Per Item / Garment</option>
                <option value="per_kg">Per Kilogram (Kg)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed treatment description..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs h-20"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Unit Price (₹)</label>
              <input
                type="number"
                min="1"
                value={formData.unitPrice}
                onChange={(e) => setFormData({ ...formData, unitPrice: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Turnaround (Hours)</label>
              <input
                type="number"
                min="1"
                value={formData.turnaroundHours}
                onChange={(e) => setFormData({ ...formData, turnaroundHours: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Express Surcharge %</label>
              <input
                type="number"
                min="0"
                value={formData.expressSurchargePercent}
                onChange={(e) => setFormData({ ...formData, expressSurchargePercent: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                required
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="rounded text-brand-600 focus:ring-brand-500"
            />
            Service is Active in Online Booking Catalog
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30"
            >
              Save Service
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ServicesPricing;
