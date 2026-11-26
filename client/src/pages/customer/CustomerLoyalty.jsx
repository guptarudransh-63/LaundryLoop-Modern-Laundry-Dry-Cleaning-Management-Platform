import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useNotification } from '../../context/NotificationContext';
import {
  Award,
  Sparkles,
  Copy,
  Tag,
  CheckCircle2,
  Gift,
  Users,
  Percent
} from 'lucide-react';

const CustomerLoyalty = () => {
  const { showToast } = useNotification();
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [loyaltyRes, couponsRes] = await Promise.all([
          api.get('/loyalty/my-account'),
          api.get('/loyalty/coupons')
        ]);
        setAccount(loyaltyRes.data.data);
        setTransactions(loyaltyRes.data.transactions || []);
        setCoupons(couponsRes.data.data || []);
      } catch (err) {
        console.error('Error fetching loyalty data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard!`);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Award className="w-6 h-6 text-amber-500" />
          Loyalty Rewards & Club Privileges
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Earn points on every fresh clean, unlock VIP tiers, and share perks with friends.
        </p>
      </div>

      {/* Tier & Balance Card */}
      <div className="bg-gradient-to-r from-navy-900 via-slate-900 to-navy-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-navy-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-amber-400/20 text-amber-300 font-extrabold text-xs uppercase tracking-wider rounded-full border border-amber-400/30 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                {account?.tier || 'Bronze'} Tier Member
              </span>
            </div>

            <span className="text-xs text-slate-400 block">Available Rewards Balance</span>
            <div className="text-4xl font-black text-white mt-1">
              {account?.pointsBalance || 0} <span className="text-lg font-bold text-brand-400">Points</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Equivalent to ₹{account?.pointsBalance || 0} direct discount on future orders.
            </p>
          </div>

          {/* Referral Code Box */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 sm:max-w-xs w-full">
            <span className="text-[11px] font-bold text-brand-300 uppercase tracking-wider block">Your Referral Code</span>
            <div className="flex items-center justify-between mt-2 bg-black/40 px-3 py-2 rounded-xl">
              <span className="font-mono font-bold text-sm text-white tracking-widest">
                {account?.referralCode || 'LOOPFRIEND'}
              </span>
              <button
                onClick={() => handleCopy(account?.referralCode || 'LOOPFRIEND', 'Referral Code')}
                className="p-1 hover:text-brand-400 transition-colors"
                title="Copy code"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            <span className="text-[10px] text-slate-400 mt-1.5 block">
              Give friends ₹100 off, and receive 100 points when they book!
            </span>
          </div>
        </div>

        {/* Tier Progress Bar */}
        <div className="mt-8 pt-6 border-t border-white/10">
          <div className="flex justify-between text-xs text-slate-400 mb-2 font-medium">
            <span>Bronze (0 pts)</span>
            <span>Silver (200 pts)</span>
            <span>Gold (500 pts)</span>
            <span>Platinum (1000 pts)</span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-yellow-300 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, ((account?.lifetimePointsEarned || 50) / 1000) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Available Coupons */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <Tag className="w-4 h-4 text-brand-600" />
          Active Promotional Coupons
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map((c) => (
            <div key={c._id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 bg-brand-50 text-brand-700 font-mono font-extrabold text-xs rounded-lg border border-brand-200">
                    {c.code}
                  </span>
                  <span className="text-xs font-bold text-emerald-600">
                    {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `₹${c.discountValue} FLAT`}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-2">{c.description}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Min Order: ₹{c.minOrderValue}</span>
                <button
                  onClick={() => handleCopy(c.code, 'Coupon')}
                  className="text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Code
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Points History */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 font-bold text-sm text-slate-900">
          Points Activity Log
        </div>
        <div className="divide-y divide-slate-100">
          {transactions.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">No point transactions yet.</div>
          ) : (
            transactions.map((tx) => (
              <div key={tx._id} className="p-3.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-slate-800 block">{tx.description}</span>
                  <span className="text-[11px] text-slate-400">{new Date(tx.createdAt).toLocaleDateString()}</span>
                </div>
                <span className={`font-black text-sm ${tx.type === 'Redeemed' ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {tx.type === 'Redeemed' ? '-' : '+'}{tx.points} pts
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerLoyalty;
