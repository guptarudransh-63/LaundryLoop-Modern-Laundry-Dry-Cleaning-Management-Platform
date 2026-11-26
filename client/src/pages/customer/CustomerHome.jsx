import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import { Link } from 'react-router-dom';
import {
  Shirt,
  CalendarClock,
  Award,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  Package,
  PlusCircle,
  Truck
} from 'lucide-react';

const CustomerHome = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loyalty, setLoyalty] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, loyaltyRes, servicesRes] = await Promise.all([
          api.get('/orders?limit=5'),
          api.get('/loyalty/my-account'),
          api.get('/services?activeOnly=true')
        ]);
        setOrders(ordersRes.data.data);
        setLoyalty(loyaltyRes.data.data);
        setServices(servicesRes.data.data.slice(0, 4));
      } catch (err) {
        console.error('Error fetching customer home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const activeOrder = orders.find(o => o.status !== 'Delivered' && o.status !== 'Cancelled');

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
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-600 via-brand-500 to-sky-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-brand-500/20 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-8 translate-y-8">
          <Shirt className="w-72 h-72" />
        </div>

        <div className="relative z-10 max-w-xl">
          <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold tracking-wider uppercase mb-3 inline-block">
            Welcome to LaundryLoop
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Fresh, Clean & Crisp Clothes Delivered to Your Door.
          </h1>
          <p className="text-xs sm:text-sm text-brand-100 mt-2 mb-6">
            Eco-friendly detergents, Italian steam pressing, and guaranteed 24-48 hour turnaround.
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            <Link
              to="/customer/book"
              className="flex items-center gap-2 px-5 py-2.5 bg-white text-brand-700 hover:bg-brand-50 rounded-xl text-xs font-bold transition-all shadow-md"
            >
              <PlusCircle className="w-4 h-4" />
              Schedule Wash & Pickup
            </Link>

            <Link
              to="/customer/orders"
              className="flex items-center gap-2 px-4 py-2.5 bg-brand-700/60 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all border border-brand-400/40"
            >
              View My Orders
            </Link>
          </div>
        </div>
      </div>

      {/* Loyalty & Active Order Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Order Progress Tracker */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-brand-600" />
                <h3 className="text-base font-bold text-slate-900">Active Order Live Tracker</h3>
              </div>
              {activeOrder && (
                <Badge variant={activeOrder.status}>{activeOrder.status}</Badge>
              )}
            </div>

            {activeOrder ? (
              <div className="space-y-4">
                <div className="flex items-baseline justify-between text-xs">
                  <div>
                    <span className="font-extrabold text-slate-900 text-sm">{activeOrder.orderNumber}</span>
                    <span className="text-slate-400 block">{activeOrder.orderType} • {activeOrder.totalGarmentsCount} items</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block">Est. Delivery</span>
                    <span className="font-bold text-slate-800">
                      {new Date(activeOrder.estimatedDeliveryDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Live Progress Bar */}
                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1.5">
                    <span>Progress in Laundry Loop</span>
                    <span className="text-brand-600">{getProgressPercentage(activeOrder.status)}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5">
                    <div
                      className="h-full bg-gradient-to-r from-brand-500 to-aqua-400 rounded-full transition-all duration-500 shadow-xs"
                      style={{ width: `${getProgressPercentage(activeOrder.status)}%` }}
                    />
                  </div>
                </div>

                {/* Latest Activity Note */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Latest Timeline Checkpoint:</span>
                  <p className="font-medium text-slate-800 mt-0.5">
                    {activeOrder.timeline?.[activeOrder.timeline.length - 1]?.note || 'Processing in facility drum.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                You have no orders currently in progress. Ready for fresh laundry?
              </div>
            )}
          </div>

          {activeOrder && (
            <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end">
              <Link
                to={`/customer/orders?search=${activeOrder.orderNumber}`}
                className="text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1"
              >
                Open Full Order Timeline & Receipt
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Loyalty Points Mini Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-500" />
                {loyalty?.tier || 'Bronze'} Member
              </span>
            </div>

            <span className="text-xs text-slate-400 block">Available Rewards Balance</span>
            <div className="text-3xl font-black text-slate-900 mt-1">
              {loyalty?.pointsBalance || 0} <span className="text-sm font-bold text-slate-400">pts</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Earn 1 pt for every ₹10 spent. Redeem points on checkout for direct bill discounts!
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <Link
              to="/customer/loyalty"
              className="w-full py-2 bg-slate-50 hover:bg-brand-50 text-brand-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-slate-200"
            >
              <Sparkles className="w-3.5 h-3.5" />
              View Rewards & Referral Code
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Services Catalog */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Explore Laundry & Dry Clean Services</h3>
          <Link to="/customer/book" className="text-xs font-bold text-brand-600 hover:underline">
            View All Services
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((srv) => (
            <div key={srv._id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider bg-brand-50 px-2 py-0.5 rounded-md inline-block mb-2">
                  {srv.category}
                </span>
                <h4 className="text-sm font-bold text-slate-900">{srv.name}</h4>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1">{srv.description}</p>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-base font-extrabold text-slate-900">₹{srv.unitPrice}</span>
                  <span className="text-[10px] text-slate-400"> / {srv.pricingModel === 'per_kg' ? 'kg' : 'pc'}</span>
                </div>
                <Link
                  to="/customer/book"
                  className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold rounded-xl text-xs"
                >
                  Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomerHome;
