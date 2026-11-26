import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import StatCard from '../../components/common/StatCard';
import { useNotification } from '../../context/NotificationContext';
import {
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  Percent,
  IndianRupee,
  ShoppingBag,
  Users,
  Clock,
  ShieldCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

const AnalyticsReports = () => {
  const { showToast } = useNotification();
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [timeRange, setTimeRange] = useState('30d');
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [overviewRes, chartsRes] = await Promise.all([
        api.get('/analytics/overview'),
        api.get(`/analytics/charts?timeRange=${timeRange}`)
      ]);
      setStats(overviewRes.data.data);
      setChartData(chartsRes.data.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const handleExportCSV = async () => {
    try {
      const res = await api.get('/analytics/export');
      const rows = res.data.data;
      if (!rows || rows.length === 0) {
        showToast('No records available to export', 'info');
        return;
      }

      // Format CSV
      const headers = Object.keys(rows[0]);
      const csvContent = [
        headers.join(','),
        ...rows.map(row => headers.map(fieldName => JSON.stringify(row[fieldName] || '')).join(','))
      ].join('\r\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `LaundryLoop_Operations_Report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast('Operations report exported as CSV!');
    } catch (error) {
      showToast('Export failed', 'error');
    }
  };

  const COLORS = ['#0c87eb', '#14b8a6', '#f59e0b', '#8b5cf6', '#ec4899', '#10b981', '#64748b'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-brand-600" />
            Executive Reports & Business Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Data intelligence across sales throughput, turnaround performance, and client retention.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 text-xs">
            {['7d', '30d', '90d'].map((r) => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  timeRange === r ? 'bg-brand-600 text-white' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md"
          >
            <Download className="w-4 h-4 text-brand-400" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Monthly Gross Sales"
          value={stats?.monthlyRevenue ? `₹${stats.monthlyRevenue.toLocaleString()}` : '₹0'}
          subtitle="Collections current month"
          icon={IndianRupee}
          color="emerald"
        />
        <StatCard
          title="Average Order Value"
          value={stats?.averageOrderValue ? `₹${stats.averageOrderValue}` : '₹0'}
          subtitle="Revenue per order ticket"
          icon={TrendingUp}
          color="blue"
        />
        <StatCard
          title="SLA Fulfillment Rate"
          value={stats?.orderCompletionRate ? `${stats.orderCompletionRate}%` : '0%'}
          subtitle="Turnaround adherence"
          icon={Percent}
          color="purple"
        />
        <StatCard
          title="Active Customer Base"
          value={stats?.totalRegisteredCustomers ?? '...'}
          subtitle="Registered profiles"
          icon={Users}
          color="sky"
        />
      </div>

      {/* Revenue and Orders Chart */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">Daily Revenue & Order Intake ({timeRange})</h3>
            <p className="text-xs text-slate-400">Comparing daily collections with order volume</p>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData?.dailyTrend || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0c87eb" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0c87eb" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val, name) => [name === 'revenue' ? `₹${val}` : val, name === 'revenue' ? 'Revenue' : 'Orders']}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#0c87eb" strokeWidth={2.5} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dual Column: Garment Stages Bottlenecks & Delivery Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Garment Stage Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-1">Garment Stage Throughput</h3>
          <p className="text-xs text-slate-400 mb-4">Identify laundry processing bottlenecks across the line</p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData?.garmentStageDistribution || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="stage" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#14b8a6" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Delivery Dispatch Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">Outbound Delivery Fulfillment</h3>
            <p className="text-xs text-slate-400 mb-4">First-attempt success and rider performance</p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData?.deliveryStats || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="count"
                    nameKey="status"
                  >
                    {(chartData?.deliveryStats || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
            {(chartData?.deliveryStats || []).map((item, index) => (
              <span key={item.status} className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                {item.status}: <strong className="text-slate-900">{item.count}</strong>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsReports;
