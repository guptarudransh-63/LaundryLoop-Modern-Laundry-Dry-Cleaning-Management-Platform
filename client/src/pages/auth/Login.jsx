import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useNavigate, Link } from 'react-router-dom';
import { Shirt, Lock, Mail, ArrowRight, ShieldCheck, CheckCircle, Truck, User, AlertCircle } from 'lucide-react';

const getAuthErrorMessage = (err) => {
  if (err.response?.data?.message) return err.response.data.message;
  if (!err.response || err.response.status >= 500) {
    return 'Cannot reach the backend API or database. Make sure MongoDB, the server (port 6100), and npm run seed have completed.';
  }
  return 'Login failed';
};

const Login = () => {
  const { login, quickDemoLogin } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      const msg = 'Please enter both email and password';
      setError(msg);
      showToast(msg, 'error');
      return;
    }
    setLoading(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name}!`);
      if (user.role === 'customer') navigate('/customer');
      else if (user.role === 'delivery') navigate('/delivery');
      else if (user.role === 'staff') navigate('/staff');
      else navigate('/admin/dashboard');
    } catch (err) {
      const msg = getAuthErrorMessage(err);
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role) => {
    setError('');
    setLoading(true);
    try {
      const user = await quickDemoLogin(role);
      showToast(`Logged in as ${role.toUpperCase()}: ${user.name}`);
      if (role === 'customer') navigate('/customer');
      else if (role === 'delivery') navigate('/delivery');
      else if (role === 'staff') navigate('/staff');
      else navigate('/admin/dashboard');
    } catch (err) {
      const msg = getAuthErrorMessage(err);
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand Banner */}
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-500 to-aqua-400 items-center justify-center text-white shadow-xl shadow-brand-500/25 mb-4">
            <Shirt className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">LaundryLoop</h1>
          <p className="text-sm text-slate-400 mt-1">Smart Laundry & Dry Cleaning Management SaaS</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl p-8 shadow-2xl border border-slate-100">
          <h2 className="text-xl font-bold text-slate-900 mb-1">Sign In to Platform</h2>
          <p className="text-xs text-slate-500 mb-6">Enter your credentials or choose a quick test account</p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@business.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  required
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  required
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Switcher */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
              Instant 1-Click Role Logins:
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-brand-50 text-slate-700 hover:text-brand-700 border border-slate-200 flex items-center gap-2 font-medium transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0" />
                <span>Admin Owner</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('receptionist')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 flex items-center gap-2 font-medium transition-colors"
              >
                <CheckCircle className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Receptionist</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('staff')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 flex items-center gap-2 font-medium transition-colors"
              >
                <Shirt className="w-4 h-4 text-sky-600 shrink-0" />
                <span>Laundry Staff</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('delivery')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-amber-50 text-slate-700 hover:text-amber-700 border border-slate-200 flex items-center gap-2 font-medium transition-colors"
              >
                <Truck className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Delivery Rider</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('customer')}
                className="col-span-2 p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center gap-2 font-bold transition-colors"
              >
                <User className="w-4 h-4 text-emerald-600" />
                <span>Customer Portal (John Doe)</span>
              </button>
            </div>
          </div>

          <div className="text-center mt-6">
            <p className="text-xs text-slate-500">
              New customer?{' '}
              <Link to="/register" className="font-bold text-brand-600 hover:underline">
                Create an Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
