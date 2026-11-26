import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  Plus,
  Minus,
  CheckCircle2,
  MapPin,
  Tag,
  Zap,
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

const BookOrder = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [cartItems, setCartItems] = useState({});
  const [loading, setLoading] = useState(true);

  // Scheduling details
  const [pickupDate, setPickupDate] = useState(new Date().toISOString().split('T')[0]);
  const [pickupSlot, setPickupSlot] = useState('10:00 AM - 12:00 PM');
  const [availableSlots, setAvailableSlots] = useState([]);

  // Address & Priority
  const [priority, setPriority] = useState('Standard');
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Coupon
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    const loadInitData = async () => {
      try {
        const [srvRes, userRes] = await Promise.all([
          api.get('/services?activeOnly=true'),
          api.get('/auth/me')
        ]);
        setServices(srvRes.data.data);
        const addrs = userRes.data.user?.customer?.addresses || [];
        setAddresses(addrs);
        if (addrs.length > 0) setSelectedAddress(addrs[0]);
      } catch (err) {
        console.error('Error initializing booking:', err);
      } finally {
        setLoading(false);
      }
    };
    loadInitData();
  }, []);

  const fetchSlots = async (dateStr) => {
    try {
      const res = await api.get(`/pickups/slots?date=${dateStr}`);
      setAvailableSlots(res.data.slots);
    } catch (err) {
      console.error('Failed to load slots', err);
    }
  };

  useEffect(() => {
    fetchSlots(pickupDate);
  }, [pickupDate]);

  const handleUpdateItem = (service, delta) => {
    setCartItems(prev => {
      const current = prev[service._id] || { service, quantity: 0, weightKg: 0 };
      const newQty = Math.max(0, current.quantity + delta);

      if (newQty === 0) {
        const copy = { ...prev };
        delete copy[service._id];
        return copy;
      }

      return {
        ...prev,
        [service._id]: {
          ...current,
          quantity: newQty,
          weightKg: service.pricingModel === 'per_kg' ? newQty * 3 : 0,
        }
      };
    });
  };

  // Calculations
  const cartList = Object.values(cartItems);
  const subtotal = cartList.reduce((sum, item) => {
    const rate = item.service.unitPrice;
    return sum + (item.service.pricingModel === 'per_kg' ? rate * item.weightKg : rate * item.quantity);
  }, 0);

  const expressSurcharge = priority === 'Express' ? Math.round(subtotal * 0.25) : 0;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const taxAmount = Math.round((Math.max(0, subtotal + expressSurcharge - discountAmount) * 18) / 100);
  const deliveryFee = subtotal > 500 ? 0 : 50;
  const totalAmount = Math.max(0, subtotal + expressSurcharge - discountAmount) + taxAmount + deliveryFee;

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    try {
      const res = await api.post('/loyalty/validate-coupon', {
        code: couponCode,
        orderAmount: subtotal,
      });
      setAppliedCoupon(res.data.data);
      showToast('Coupon applied successfully!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid coupon code', 'error');
    }
  };

  const handlePlaceOrder = async () => {
    if (cartList.length === 0) {
      showToast('Please add items to your laundry bag', 'error');
      return;
    }
    if (!selectedAddress) {
      showToast('Please provide a pickup & delivery address', 'error');
      return;
    }

    try {
      const payload = {
        orderType: cartList[0]?.service?.category || 'Regular Laundry',
        priority,
        pickupDate,
        pickupTimeSlot: pickupSlot,
        pickupAddress: selectedAddress,
        deliveryAddress: selectedAddress,
        couponCode: appliedCoupon?.code || '',
        specialInstructions,
        items: cartList.map(item => ({
          service: item.service._id,
          serviceName: item.service.name,
          garmentCategory: item.service.category,
          itemName: item.service.name,
          unitPrice: item.service.unitPrice,
          quantity: item.quantity,
          weightKg: item.weightKg,
        })),
      };

      const res = await api.post('/orders', payload);
      showToast(`Order #${res.data.data.orderNumber} placed successfully!`);
      navigate('/customer/orders');
    } catch (err) {
      showToast(err.response?.data?.message || 'Error placing order', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header & Steps */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Book Laundry & Pickup</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Select garments, pick a convenient pickup time slot, and we handle the rest.
        </p>

        {/* Steps indicator */}
        <div className="flex items-center gap-2 mt-4 text-xs font-bold">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${step >= 1 ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
            <span>1</span> Services
          </div>
          <div className={`h-0.5 w-6 ${step >= 2 ? 'bg-brand-600' : 'bg-slate-200'}`} />
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${step >= 2 ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
            <span>2</span> Slot & Address
          </div>
          <div className={`h-0.5 w-6 ${step >= 3 ? 'bg-brand-600' : 'bg-slate-200'}`} />
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl ${step >= 3 ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
            <span>3</span> Review & Book
          </div>
        </div>
      </div>

      {/* Step 1: Select Services & Items */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((srv) => {
              const currentItem = cartItems[srv._id];
              const qty = currentItem?.quantity || 0;

              return (
                <div
                  key={srv._id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-4"
                >
                  <div className="flex-1">
                    <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider bg-brand-50 px-2 py-0.5 rounded-md">
                      {srv.category}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">{srv.name}</h3>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{srv.description}</p>
                    <span className="text-sm font-black text-slate-900 block mt-2">
                      ₹{srv.unitPrice} <span className="text-[11px] font-normal text-slate-400">/ {srv.pricingModel === 'per_kg' ? 'kg' : 'item'}</span>
                    </span>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                    <button
                      onClick={() => handleUpdateItem(srv, -1)}
                      disabled={qty === 0}
                      className="w-7 h-7 bg-white rounded-lg flex items-center justify-center text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-30"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-slate-900">{qty}</span>
                    <button
                      onClick={() => handleUpdateItem(srv, 1)}
                      className="w-7 h-7 bg-brand-600 text-white rounded-lg flex items-center justify-center shadow-xs hover:bg-brand-700"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Floating Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-md flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 block">Selected Items: {cartList.reduce((acc, c) => acc + c.quantity, 0)}</span>
              <span className="text-lg font-black text-slate-900">₹{subtotal}</span>
            </div>

            <button
              onClick={() => {
                if (cartList.length === 0) {
                  showToast('Please select at least 1 service item', 'error');
                  return;
                }
                setStep(2);
              }}
              className="flex items-center gap-2 px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30"
            >
              Continue to Pickup Slot
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Slot & Address Selection */}
      {step === 2 && (
        <div className="space-y-6">
          {/* Pickup Date & Slot */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-brand-600" />
              Schedule Pickup Date & Time
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pickup Date</label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Available Time Slot</label>
                <select
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  {availableSlots.map(s => (
                    <option key={s.slot} value={s.slot} disabled={!s.isAvailable}>
                      {s.slot} {s.isAvailable ? '' : '(Full)'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-600" />
              Select Address
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {addresses.map((addr) => (
                <div
                  key={addr._id}
                  onClick={() => setSelectedAddress(addr)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    selectedAddress?._id === addr._id
                      ? 'border-brand-600 bg-brand-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-800 block">{addr.label}</span>
                  <p className="text-xs text-slate-600 mt-1">{addr.street}</p>
                  <p className="text-[11px] text-slate-400">{addr.city}, {addr.state} - {addr.postalCode}</p>
                </div>
              ))}
            </div>

            {/* Turnaround Speed Priority */}
            <div className="pt-2">
              <label className="block text-xs font-semibold text-slate-700 mb-2">Delivery Speed:</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPriority('Standard')}
                  className={`p-3 rounded-xl border text-left ${
                    priority === 'Standard' ? 'border-brand-600 bg-brand-50/50' : 'border-slate-200'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-900 block">Standard (48 hrs)</span>
                  <span className="text-[11px] text-slate-500">Regular eco processing included</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPriority('Express')}
                  className={`p-3 rounded-xl border text-left ${
                    priority === 'Express' ? 'border-brand-600 bg-brand-50/50' : 'border-slate-200'
                  }`}
                >
                  <span className="text-xs font-bold text-amber-700 block flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    Express Rush (+25%)
                  </span>
                  <span className="text-[11px] text-slate-500">Fast 24-hour delivery guarantee</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
            >
              ← Back to Items
            </button>
            <button
              onClick={() => setStep(3)}
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30"
            >
              Review & Payment
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Review & Summary */}
      {step === 3 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <h3 className="text-sm font-bold text-slate-900">Order Summary & Confirmation</h3>

          {/* Items Review */}
          <div className="space-y-2 border-b border-slate-100 pb-4">
            {cartList.map((item, idx) => (
              <div key={idx} className="flex justify-between text-xs text-slate-700">
                <span>{item.service.name} × {item.quantity}</span>
                <span className="font-bold">
                  ₹{item.service.pricingModel === 'per_kg' ? item.service.unitPrice * item.weightKg : item.service.unitPrice * item.quantity}
                </span>
              </div>
            ))}
          </div>

          {/* Promo Coupon Box */}
          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Enter Promo Coupon (e.g. WELCOME50, FLAT100)"
              className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs uppercase font-mono font-bold"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
            >
              Apply
            </button>
          </div>

          {/* Special Instructions */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Care Notes / Special Instructions:</label>
            <input
              type="text"
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="e.g. Mild starch on formal collars, separate silk saree"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          {/* Total Breakdown */}
          <div className="p-4 bg-slate-50 rounded-xl text-xs space-y-1.5 text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>₹{subtotal}</span>
            </div>
            {expressSurcharge > 0 && (
              <div className="flex justify-between text-amber-700 font-medium">
                <span>Express Surcharge:</span>
                <span>₹{expressSurcharge}</span>
              </div>
            )}
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Coupon Discount ({appliedCoupon.code}):</span>
                <span>-₹{discountAmount}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>GST (18%):</span>
              <span>₹{taxAmount}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee:</span>
              <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-200">
              <span>Grand Total:</span>
              <span className="text-brand-600">₹{totalAmount}</span>
            </div>
          </div>

          <div className="flex justify-between items-center pt-2">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
            >
              ← Back
            </button>
            <button
              onClick={handlePlaceOrder}
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-600/30"
            >
              Confirm & Book Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookOrder;
