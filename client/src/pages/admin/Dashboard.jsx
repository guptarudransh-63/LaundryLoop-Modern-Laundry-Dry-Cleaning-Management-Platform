import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import QRScannerModal from '../../components/common/QRScannerModal';
import {
  ShoppingBag,
  Clock,
  Shirt,
  Truck,
  CheckCircle2,
  Users,
  IndianRupee,
  CreditCard,
  TrendingUp,
  Percent,
  PlusCircle,
  Scan,
  Calendar,
  ArrowUpRight,
  RefreshCw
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
  Legend,
  CartesianGrid
} from 'recharts';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [timeRange, setTimeRange] = useState('30d');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [overviewRes, chartsRes, ordersRes] = await Promise.all([
        api.get('/analytics/overview'),
        api.get(`/analytics/charts?timeRange=${timeRange}`),
        api.get('/orders?limit=6')
      ]);

      setStats(overviewRes.data.data);
      setChartData(chartsRes.data.data);
      setRecentOrders(ordersRes.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const COLORS = ['#0c87eb', '#14b8a6', '#f59e0b', '#8b5cf6', '#ec4899', '#10b981', '#64748b'];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Executive Operations Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time telemetry, revenue metrics & garment throughput across processing loops.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md"
          >
            <Scan className="w-4 h-4 text-brand-400" />
            Scan Garment Tag
          </button>

          <Link
            to="/admin/orders?action=new"
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-brand-600/30"
          >
            <PlusCircle className="w-4 h-4" />
            Create New Order
          </Link>

          <button
            onClick={fetchDashboardData}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-white rounded-xl border border-slate-200 transition-colors"
            title="Refresh Metrics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid (12 dynamic metrics required in Section 3) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Orders"
          value={stats?.totalOrders ?? '...'}
          subtitle="All lifetime orders"
          icon={ShoppingBag}
          color="blue"
        />
        <StatCard
          title="Received Today"
          value={stats?.ordersReceivedToday ?? '...'}
          subtitle="Intake today"
          icon={Calendar}
          color="sky"
        />
        <StatCard
          title="In Processing"
          value={stats?.ordersInProcessing ?? '...'}
          subtitle="Washing, Drying & Ironing"
          icon={Shirt}
          color="amber"
        />
        <StatCard
          title="Ready for Delivery"
          value={stats?.ordersReadyForDelivery ?? '...'}
          subtitle="Passed QC & packaged"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Delivered Orders"
          value={stats?.completedOrders ?? '...'}
          subtitle="Successfully fulfilled"
          icon={Truck}
          color="emerald"
        />
        <StatCard
          title="Pending Pickups"
          value={stats?.pendingPickups ?? '...'}
          subtitle="Scheduled collections"
          icon={Clock}
          color="purple"
        />
        <StatCard
          title="Scheduled Deliveries"
          value={stats?.scheduledDeliveries ?? '...'}
          subtitle="Outbound parcels"
          icon={Truck}
          color="blue"
        />
        <StatCard
          title="Total Customers"
          value={stats?.totalRegisteredCustomers ?? '...'}
          subtitle="Registered accounts"
          icon={Users}
          color="purple"
        />
        <StatCard
          title="Monthly Revenue"
          value={stats?.monthlyRevenue ? `₹${stats.monthlyRevenue.toLocaleString()}` : '₹0'}
          subtitle="Paid collections this month"
          icon={IndianRupee}
          color="emerald"
          trend="up"
          trendValue="+14%"
        />
        <StatCard
          title="Outstanding Payments"
          value={stats?.outstandingPayments ? `₹${stats.outstandingPayments.toLocaleString()}` : '₹0'}
          subtitle="Pending client dues"
          icon={CreditCard}
          color="rose"
        />
        <StatCard
          title="Average Order Value"
          value={stats?.averageOrderValue ? `₹${stats.averageOrderValue}` : '₹0'}
          subtitle="AOV across orders"
          icon={TrendingUp}
          color="sky"
        />
        <StatCard
          title="Completion Rate"
          value={stats?.orderCompletionRate ? `${stats.orderCompletionRate}%` : '0%'}
          subtitle="On-time fulfillment index"
          icon={Percent}
          color="emerald"
          trend="up"
          trendValue="+3.2%"
        />
      </div>

      {/* Interactive Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Revenue Trend (Area Chart) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">Revenue & Order Volume Trend</h3>
              <p className="text-xs text-slate-400">Historical performance & gross earnings from actual DB records</p>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
              <button
                onClick={() => setTimeRange('7d')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  timeRange === '7d' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                7 Days
              </button>
              <button
                onClick={() => setTimeRange('30d')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  timeRange === '30d' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                30 Days
              </button>
              <button
                onClick={() => setTimeRange('90d')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  timeRange === '90d' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                90 Days
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData?.dailyTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0c87eb" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0c87eb" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(val, name) => [name === 'revenue' ? `₹${val}` : val, name === 'revenue' ? 'Revenue' : 'Orders']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#0c87eb" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Distribution (Donut Chart) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">Status Distribution</h3>
            <p className="text-xs text-slate-400 mb-4">Live workload across 13 workflow stages</p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData?.statusDistribution || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="count"
                    nameKey="status"
                  >
                    {(chartData?.statusDistribution || []).map((entry, index) => (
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

          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 max-h-24 overflow-y-auto">
            {(chartData?.statusDistribution || []).map((item, index) => (
              <span key={item.status} className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                {item.status}: <strong className="text-slate-900">{item.count}</strong>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Service-Wise Demand Bar Chart */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Service Category Demand</h3>
            <p className="text-xs text-slate-400">Garment item volumes processed by service category</p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData?.serviceDemand || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(val, name) => [name === 'revenue' ? `₹${val}` : `${val} items`, name === 'revenue' ? 'Revenue' : 'Processed Count']}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
              />
              <Bar dataKey="itemsCount" fill="#0c87eb" radius={[6, 6, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders Telemetry Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Customer Orders</h3>
            <p className="text-xs text-slate-400">Latest active intake and fulfillment dispatches</p>
          </div>
          <Link
            to="/admin/orders"
            className="text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1"
          >
            View All Orders
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase border-b border-slate-100">
              <tr>
                <th className="py-3 px-5">Order #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-5 text-right">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((ord) => (
                <tr key={ord._id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-5 font-bold text-slate-900">
                    <Link to={`/admin/orders?search=${ord.orderNumber}`} className="text-brand-600 hover:underline">
                      {ord.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-800">
                    {ord.customer?.name || 'Customer'}
                    <span className="block text-[11px] text-slate-400 font-normal">
                      {ord.customer?.phone}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 font-medium">
                    {ord.orderType}
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant={ord.priority} size="xs">{ord.priority}</Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant={ord.status} size="xs">{ord.status}</Badge>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    ₹{ord.totalAmount}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <Badge variant={ord.paymentStatus} size="xs">{ord.paymentStatus}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Scanner Modal Launcher */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onGarmentUpdated={() => fetchDashboardData()}
      />
    </div>
  );
};

export default Dashboard;
