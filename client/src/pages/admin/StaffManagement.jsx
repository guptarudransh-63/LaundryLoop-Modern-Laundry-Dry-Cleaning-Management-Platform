import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import { useNotification } from '../../context/NotificationContext';
import {
  Briefcase,
  Plus,
  Edit2,
  Clock,
  Phone,
  Mail,
  ShieldCheck,
  Star,
  CheckCircle,
  Truck,
  Shirt
} from 'lucide-react';

const StaffManagement = () => {
  const { showToast } = useNotification();
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'staff',
    department: 'Washing & Processing',
    shift: 'General (9 AM - 6 PM)',
  });

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await api.get('/staff');
      setStaffList(res.data.data);
    } catch (error) {
      console.error('Error fetching staff:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleOpenCreate = () => {
    setEditingStaff(null);
    setFormData({
      name: '',
      email: '',
      password: 'Staff@123456',
      phone: '',
      role: 'staff',
      department: 'Washing & Processing',
      shift: 'General (9 AM - 6 PM)',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (staff) => {
    setEditingStaff(staff);
    setFormData({
      name: staff.name,
      email: staff.email,
      phone: staff.phone,
      role: staff.role,
      department: staff.department,
      shift: staff.shift,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingStaff) {
        await api.put(`/staff/${editingStaff._id}`, formData);
        showToast('Staff member updated successfully!');
      } else {
        await api.post('/staff', formData);
        showToast('Employee registered with portal login!');
      }
      setModalOpen(false);
      fetchStaff();
    } catch (error) {
      showToast(error.response?.data?.message || 'Error saving staff record', 'error');
    }
  };

  const getRoleIcon = (role) => {
    if (role === 'admin') return ShieldCheck;
    if (role === 'receptionist') return CheckCircle;
    if (role === 'delivery') return Truck;
    return Shirt;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-brand-600" />
            Staff & Operations Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage laundry operators, quality inspectors, front desk & delivery logistics personnel.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-600/30 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Register Employee
        </button>
      </div>

      {/* Staff Grid */}
      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400 bg-white rounded-2xl border border-slate-100">
          Loading staff profiles...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {staffList.map((staff) => {
            const Icon = getRoleIcon(staff.role);

            return (
              <div
                key={staff._id}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{staff.name}</h3>
                        <span className="text-[11px] font-semibold text-brand-600 block">{staff.staffId}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleOpenEdit(staff)}
                      className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded-lg"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Department:</span>
                      <span className="font-semibold text-slate-800">{staff.department}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Shift:</span>
                      <span className="font-medium text-slate-700">{staff.shift}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {staff.phone}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {staff.email}
                    </div>
                  </div>
                </div>

                {/* Workload Telemetry */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="font-bold text-slate-800">{staff.rating || 4.9}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-slate-500 text-[11px]">
                      Active: <strong className="text-brand-600">{staff.activeOrdersCount || 0}</strong>
                    </span>
                    <span className="text-slate-500 text-[11px]">
                      Done: <strong className="text-emerald-600">{staff.completedTasksCount || 0}</strong>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Staff Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStaff ? 'Edit Staff Member' : 'Register New Employee'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Rahul Sharma"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="rahul@laundryloop.com"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              required
              disabled={Boolean(editingStaff)}
            />
          </div>

          {!editingStaff && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+91 98765 00000"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              >
                <option value="staff">Laundry Operator / QC</option>
                <option value="receptionist">Receptionist / Billing</option>
                <option value="delivery">Delivery Rider</option>
                <option value="admin">Admin / Operations</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              >
                <option value="Washing & Processing">Washing & Processing</option>
                <option value="Quality Control & Packing">Quality Control & Packing</option>
                <option value="Steam Ironing & Press">Steam Ironing & Press</option>
                <option value="Front Desk & Billing">Front Desk & Billing</option>
                <option value="Logistics & Delivery">Logistics & Delivery</option>
                <option value="Operations & Admin">Operations & Admin</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Shift</label>
            <select
              value={formData.shift}
              onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
            >
              <option value="Morning (7 AM - 3 PM)">Morning (7 AM - 3 PM)</option>
              <option value="General (9 AM - 6 PM)">General (9 AM - 6 PM)</option>
              <option value="Evening (2 PM - 10 PM)">Evening (2 PM - 10 PM)</option>
              <option value="Night (10 PM - 6 AM)">Night (10 PM - 6 AM)</option>
            </select>
          </div>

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
              className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold"
            >
              Save Employee
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StaffManagement;
