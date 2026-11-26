import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { useNotification } from '../../context/NotificationContext';
import {
  ShoppingBag,
  Eye,
  Star,
  Clock,
  CheckCircle2,
  QrCode,
  Calendar,
  IndianRupee,
  PlusCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

const CustomerOrders = () => {
  const { showToast } = useNotification();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Review Modal
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewOrderId, setReviewOrderId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders');
      setOrders(res.data.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', {
        orderId: reviewOrderId,
        rating,
        comment,
      });
      showToast('Thank you for rating your laundry experience!');
      setReviewModalOpen(false);
      setComment('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Error submitting review', 'error');
    }
  };

  const getProgressPercentage = (status) => {
    const stages = [
      'Order Placed', 'Pickup Scheduled', 'Picked Up', 'Received at Facility',
      'Sorting', 'Washing', 'Drying', 'Ironing', 'Quality Check',
      'Ready for Delivery', 'Out for Delivery', 'Delivered'
    ];
    const idx = stages.indexOf(status);
    if (idx === -1) return 10;
    return Math.round(((idx + 1) / stages.length) * 100);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Laundry Orders</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time stage tracking, garment inspection logs, and order receipts.
          </p>
        </div>

        <Link
          to="/customer/book"
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30 transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Book New Laundry
        </Link>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-100">
          Loading your orders...
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders yet"
          description="Schedule your first laundry or dry cleaning pickup today."
          action={
            <Link
              to="/customer/book"
              className="px-4 py-2 bg-brand-600 text-white text-xs font-bold rounded-xl shadow-sm"
            >
              Book Now
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord._id}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center font-bold">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-extrabold text-brand-600 block">{ord.orderNumber}</span>
                    <span className="text-xs font-medium text-slate-500">
                      Placed on {new Date(ord.createdAt).toLocaleDateString()} • {ord.orderType}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant={ord.status} size="xs">{ord.status}</Badge>
                  <span className="text-sm font-black text-slate-900 ml-2">₹{ord.totalAmount}</span>
                </div>
              </div>

              {/* Live Progress Bar */}
              {ord.status !== 'Cancelled' && (
                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
                    <span>Processing Stage</span>
                    <span className="text-brand-600">{getProgressPercentage(ord.status)}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-500 to-aqua-400 rounded-full transition-all duration-500"
                      style={{ width: `${getProgressPercentage(ord.status)}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {ord.totalGarmentsCount} items • Payment: <strong className="text-slate-800">{ord.paymentStatus}</strong>
                </span>

                <div className="flex items-center gap-2">
                  {ord.status === 'Delivered' && (
                    <button
                      onClick={() => {
                        setReviewOrderId(ord._id);
                        setReviewModalOpen(true);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold transition-colors"
                    >
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      Rate Service
                    </button>
                  )}

                  <button
                    onClick={() => setSelectedOrder(ord)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Timeline
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Timeline Modal */}
      {selectedOrder && (
        <Modal
          isOpen={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          title={`Order Tracker: ${selectedOrder.orderNumber}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-6">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-400 block">Current Status</span>
                <span className="font-extrabold text-slate-900 text-sm">{selectedOrder.status}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Total Amount</span>
                <span className="font-extrabold text-brand-600 text-sm">₹{selectedOrder.totalAmount}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Est. Delivery</span>
                <span className="font-semibold text-slate-800">{new Date(selectedOrder.estimatedDeliveryDate).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Timeline checkpoints */}
            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Garment Journey Checkpoints</h4>
              <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {(selectedOrder.timeline || []).map((t, idx) => (
                  <div key={idx} className="relative">
                    <span className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-brand-500 ring-4 ring-white" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{t.status}</span>
                        <span className="text-[10px] text-slate-400">{new Date(t.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{t.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order QR Code Tag */}
            {selectedOrder.qrCodeUrl && (
              <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-brand-400 uppercase tracking-wider block">Digital Tag Receipt</span>
                  <p className="text-xs text-slate-400 mt-0.5">Show this tag at facility counter for instant intake</p>
                </div>
                <img
                  src={selectedOrder.qrCodeUrl}
                  alt="Order QR"
                  className="w-16 h-16 rounded-lg bg-white p-1"
                />
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Review Modal */}
      <Modal isOpen={reviewModalOpen} onClose={() => setReviewModalOpen(false)} title="Rate Your Laundry Service" maxWidth="max-w-md">
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Overall Rating (1 - 5 Stars):</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  className="p-1 focus:outline-none"
                >
                  <Star
                    className={`w-7 h-7 ${
                      s <= rating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Your Review Feedback:</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the cleanliness, perfume, pressing, and delivery rider service?"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs h-24 focus:outline-none focus:ring-2 focus:ring-brand-500"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReviewModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30"
            >
              Submit Review
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CustomerOrders;
