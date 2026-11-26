import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import InvoiceModal from '../../components/common/InvoiceModal';
import EmptyState from '../../components/common/EmptyState';
import { useNotification } from '../../context/NotificationContext';
import {
  ReceiptText,
  Search,
  Filter,
  Eye,
  CreditCard,
  Download,
  IndianRupee,
  Calendar,
  CheckCircle2,
  Clock
} from 'lucide-react';

const BillingInvoices = () => {
  const { showToast } = useNotification();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('all');

  // Daily Summary
  const [dailySummary, setDailySummary] = useState(null);

  // Modals
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payData, setPayData] = useState({
    orderId: '',
    amount: '',
    paymentMethod: 'Cash',
    notes: '',
    transactionReference: '',
  });

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (paymentStatus !== 'all') params.append('paymentStatus', paymentStatus);

      const res = await api.get(`/billing/invoices?${params.toString()}`);
      setInvoices(res.data.data);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDailySummary = async () => {
    try {
      const res = await api.get('/billing/daily-summary');
      setDailySummary(res.data);
    } catch (error) {
      console.error('Error fetching daily summary:', error);
    }
  };

  useEffect(() => {
    fetchInvoices();
    fetchDailySummary();
  }, [search, paymentStatus]);

  const handleOpenPayment = (inv) => {
    setSelectedInvoice(inv);
    setPayData({
      orderId: inv.order?._id || inv.order,
      amount: inv.balanceDue || inv.totalAmount,
      paymentMethod: 'Cash',
      notes: `Settlement for Invoice ${inv.invoiceNumber}`,
      transactionReference: `TXN-${Date.now()}`,
    });
    setPayModalOpen(true);
  };

  const handleRecordPaymentSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/billing/payments', payData);
      showToast('Payment successfully recorded & ledger updated!');
      setPayModalOpen(false);
      fetchInvoices();
      fetchDailySummary();
    } catch (error) {
      showToast(error.response?.data?.message || 'Error recording payment', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <ReceiptText className="w-6 h-6 text-brand-600" />
            Billing, Invoices & Collections
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Automated tax invoices, payment reconciliation, daily collection ledger & PDF exports.
          </p>
        </div>
      </div>

      {/* Daily Collections Summary Cards */}
      {dailySummary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 block">Total Today</span>
            <span className="text-xl font-extrabold text-slate-900 block mt-1">₹{dailySummary.totalCollected}</span>
            <span className="text-[10px] text-slate-400">{dailySummary.count} transactions</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 block">Cash Collected</span>
            <span className="text-xl font-extrabold text-emerald-600 block mt-1">₹{dailySummary.breakdown?.Cash || 0}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 block">UPI Collections</span>
            <span className="text-xl font-extrabold text-brand-600 block mt-1">₹{dailySummary.breakdown?.UPI || 0}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <span className="text-xs font-semibold text-slate-400 block">Razorpay / Card</span>
            <span className="text-xl font-extrabold text-purple-600 block mt-1">
              ₹{(dailySummary.breakdown?.Razorpay || 0) + (dailySummary.breakdown?.Card || 0)}
            </span>
          </div>
        </div>
      )}

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice number, client name, phone..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
        >
          <option value="all">All Payment Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Partially Paid">Partially Paid</option>
        </select>
      </div>

      {/* Invoices Table */}
      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400 bg-white rounded-2xl border border-slate-100">
          Loading invoices...
        </div>
      ) : invoices.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No invoices found"
          description="Invoices generate automatically when orders are confirmed."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-5">Invoice #</th>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Invoice Date</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Paid</th>
                  <th className="py-3 px-4">Balance</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-brand-600">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {inv.order?.orderNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 block">
                        {inv.customerDetails?.name || inv.customer?.name}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {inv.customerDetails?.phone || inv.customer?.phone}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {new Date(inv.invoiceDate || inv.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      ₹{inv.totalAmount}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-emerald-600">
                      ₹{inv.paidAmount || 0}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold">
                      {inv.balanceDue > 0 ? (
                        <span className="text-rose-600 font-bold">₹{inv.balanceDue}</span>
                      ) : (
                        <span className="text-slate-400">₹0</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={inv.paymentStatus} size="xs">{inv.paymentStatus}</Badge>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {inv.paymentStatus !== 'Paid' && (
                          <button
                            onClick={() => handleOpenPayment(inv)}
                            className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold transition-colors"
                          >
                            Collect
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedInvoice(inv);
                            setIsInvoiceOpen(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                          title="View / Download PDF"
                        >
                          <Eye className="w-4 h-4" />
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

      {/* View / Download Invoice Modal */}
      <InvoiceModal
        isOpen={isInvoiceOpen}
        onClose={() => setIsInvoiceOpen(false)}
        invoice={selectedInvoice}
        onRecordPaymentClick={(inv) => handleOpenPayment(inv)}
      />

      {/* Record Manual Payment Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={payModalOpen}
          onClose={() => setPayModalOpen(false)}
          title={`Record Payment for ${selectedInvoice.invoiceNumber}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleRecordPaymentSubmit} className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Customer:</span>
                <span className="font-bold text-slate-900">{selectedInvoice.customerDetails?.name || selectedInvoice.customer?.name}</span>
              </div>
              <div className="flex justify-between text-slate-600 mt-1">
                <span>Balance Due:</span>
                <span className="font-extrabold text-rose-600">₹{selectedInvoice.balanceDue || selectedInvoice.totalAmount}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount to Pay (₹)</label>
              <input
                type="number"
                min="1"
                max={selectedInvoice.balanceDue || selectedInvoice.totalAmount}
                value={payData.amount}
                onChange={(e) => setPayData({ ...payData, amount: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
              <select
                value={payData.paymentMethod}
                onChange={(e) => setPayData({ ...payData, paymentMethod: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                <option value="Card">Credit / Debit Card</option>
                <option value="Razorpay">Razorpay Gateway</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Transaction Reference (Optional)</label>
              <input
                type="text"
                value={payData.transactionReference}
                onChange={(e) => setPayData({ ...payData, transactionReference: e.target.value })}
                placeholder="UPI ref or POS slip #"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30"
              >
                Confirm Payment
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default BillingInvoices;
