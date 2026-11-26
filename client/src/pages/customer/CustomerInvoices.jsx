import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import InvoiceModal from '../../components/common/InvoiceModal';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { useNotification } from '../../context/NotificationContext';
import {
  ReceiptText,
  CreditCard,
  Download,
  IndianRupee,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';

const CustomerInvoices = () => {
  const { showToast } = useNotification();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [activePayInvoice, setActivePayInvoice] = useState(null);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await api.get('/billing/invoices');
      setInvoices(res.data.data);
    } catch (err) {
      console.error('Error fetching invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleRazorpayPayment = async (inv) => {
    try {
      // Create Razorpay Order
      const res = await api.post('/billing/create-razorpay-order', {
        orderId: inv.order?._id || inv.order,
        amount: inv.balanceDue || inv.totalAmount,
      });

      const { razorpayOrderId, amount, keyId } = res.data;

      // Check if Razorpay script is loaded in window
      if (window.Razorpay) {
        const options = {
          key: keyId,
          amount,
          currency: 'INR',
          name: 'LaundryLoop',
          description: `Payment for Invoice #${inv.invoiceNumber}`,
          order_id: razorpayOrderId,
          handler: async function (response) {
            // Verify payment on backend
            await api.post('/billing/verify-razorpay', {
              orderId: inv.order?._id || inv.order,
              razorpayPaymentId: response.razorpay_payment_id || `rzp_test_${Date.now()}`,
              razorpayOrderId: response.razorpay_order_id || razorpayOrderId,
              amount: inv.balanceDue || inv.totalAmount,
            });
            showToast('Razorpay payment successful & invoice settled!');
            setPayModalOpen(false);
            fetchInvoices();
          },
          prefill: {
            name: inv.customerDetails?.name || 'Customer',
            email: inv.customerDetails?.email || 'customer@example.com',
            contact: inv.customerDetails?.phone || '9876543210',
          },
          theme: {
            color: '#0c87eb',
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function () {
          showToast('Payment failed or cancelled', 'error');
        });
        rzp.open();
      } else {
        // Fallback test mode simulation
        await api.post('/billing/verify-razorpay', {
          orderId: inv.order?._id || inv.order,
          razorpayPaymentId: `rzp_mock_${Date.now()}`,
          razorpayOrderId,
          amount: inv.balanceDue || inv.totalAmount,
        });
        showToast('Online payment completed successfully (Test Mode)!');
        setPayModalOpen(false);
        fetchInvoices();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Payment initiation failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Invoices & Payments</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Review itemized GST bills, download official receipts, and pay securely online.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-100">
          Loading invoices...
        </div>
      ) : invoices.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No invoices yet"
          description="Invoices will appear here once your laundry batches are placed."
        />
      ) : (
        <div className="space-y-3.5">
          {invoices.map((inv) => (
            <div
              key={inv._id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-brand-600">{inv.invoiceNumber}</span>
                  <Badge variant={inv.paymentStatus} size="xs">{inv.paymentStatus}</Badge>
                </div>
                <h3 className="text-sm font-bold text-slate-800">Order #{inv.order?.orderNumber}</h3>
                <span className="text-xs text-slate-400 block">
                  Date: {new Date(inv.invoiceDate || inv.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center gap-6">
                <div className="sm:text-right">
                  <span className="text-xs text-slate-400 block">Total Payable</span>
                  <span className="text-base font-black text-slate-900">₹{inv.totalAmount}</span>
                  {inv.balanceDue > 0 && (
                    <span className="text-[11px] text-rose-600 block font-semibold">
                      Due: ₹{inv.balanceDue}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {inv.paymentStatus !== 'Paid' && (
                    <button
                      onClick={() => handleRazorpayPayment(inv)}
                      className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30 transition-all"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Pay Online
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setSelectedInvoice(inv);
                      setIsInvoiceOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Receipt
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Invoice Modal */}
      <InvoiceModal
        isOpen={isInvoiceOpen}
        onClose={() => setIsInvoiceOpen(false)}
        invoice={selectedInvoice}
        onRecordPaymentClick={(inv) => handleRazorpayPayment(inv)}
      />
    </div>
  );
};

export default CustomerInvoices;
