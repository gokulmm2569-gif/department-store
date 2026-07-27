import React, { useEffect, useState } from 'react';
import { DashboardSummary } from '../types';
import { dashboardApi } from '../services/api';
import {
  IndianRupee,
  Receipt,
  Package,
  AlertTriangle,
  Users,
  TrendingUp,
  ShoppingCart,
  ArrowUpRight,
  ShieldAlert,
  ChevronRight,
  Clock,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface DashboardPageProps {
  onNavigateToPOS: () => void;
  onNavigateToLowStock: () => void;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigateToPOS,
  onNavigateToLowStock,
}) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const data = await dashboardApi.getSummary();
      setSummary(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading || !summary) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-slate-400">Loading Store Analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900/80 via-slate-900 to-emerald-950/70 border border-indigo-500/20 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Store Performance Dashboard
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Real-time sales monitoring, inventory stock levels & automated WhatsApp dispatches.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onNavigateToPOS}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/25 transition-all"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Open POS Counter</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Sales */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-400 block">Today's Total Sales</span>
            <span className="text-2xl font-bold text-slate-100 font-mono mt-1 block">
              ₹{summary.todaySales.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
              <TrendingUp className="w-3 h-3" /> Live updated
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>

        {/* Monthly Revenue */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-400 block">Monthly Revenue</span>
            <span className="text-2xl font-bold text-slate-100 font-mono mt-1 block">
              ₹{summary.monthlySales.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Total Bills: <strong className="text-slate-200">{summary.totalBillsCount}</strong>
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Receipt className="w-6 h-6" />
          </div>
        </div>

        {/* Low Stock Items Alert */}
        <div
          onClick={onNavigateToLowStock}
          className="bg-slate-900 border border-amber-500/30 hover:border-amber-500/60 rounded-2xl p-5 shadow-md flex items-center justify-between cursor-pointer transition-colors group"
        >
          <div>
            <span className="text-xs font-medium text-amber-400 block">Low Stock Alerts</span>
            <span className="text-2xl font-bold text-amber-300 font-mono mt-1 block">
              {summary.lowStockCount + summary.outOfStockCount}
            </span>
            <span className="text-[11px] text-amber-400/80 mt-1 block group-hover:underline">
              {summary.outOfStockCount} out of stock • Click to alert owner
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* Total Customers */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-400 block">Registered Customers</span>
            <span className="text-2xl font-bold text-slate-100 font-mono mt-1 block">
              {summary.totalCustomersCount}
            </span>
            <span className="text-[11px] text-purple-400 mt-1 block font-medium">
              100th purchase loyalty active
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Analytics & Graphs Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trend Area Chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-100 text-sm">7-Day Revenue & Sales Trend</h3>
              <p className="text-xs text-slate-400">Daily sales collection in INR</p>
            </div>
            <span className="text-xs font-mono text-indigo-400 font-semibold bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20">
              ₹{summary.totalRevenue.toLocaleString('en-IN')} Total
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary.salesTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Sales']}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Share Pie Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col justify-between">
          <div className="mb-2">
            <h3 className="font-bold text-slate-100 text-sm">Category Revenue Share</h3>
            <p className="text-xs text-slate-400">Distribution across product categories</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.categorySales}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {summary.categorySales.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Revenue']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 border-t border-slate-800/80 pt-3 mt-2">
            {summary.categorySales.slice(0, 4).map((cat, idx) => (
              <div key={cat.name} className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                ></span>
                <span className="truncate">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Products */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-400" />
              <span>Top Selling Products</span>
            </h3>
            <span className="text-xs text-slate-400">By quantity sold</span>
          </div>

          <div className="space-y-3">
            {summary.topProducts.map((p, index) => (
              <div
                key={p.name}
                className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 font-bold text-xs flex items-center justify-center font-mono">
                    #{index + 1}
                  </span>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200">{p.name}</h4>
                    <span className="text-[11px] text-slate-400">
                      Units Sold: <strong className="text-slate-200">{p.quantitySold}</strong>
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-emerald-400 block">
                    ₹{p.revenue.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] text-slate-500">Revenue</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Bills */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span>Recent Transactions</span>
            </h3>
            <span className="text-xs text-slate-400">Last billing logs</span>
          </div>

          <div className="space-y-3">
            {summary.recentBills.map((bill) => (
              <div
                key={bill.id}
                className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-slate-800 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-indigo-300">{bill.billNumber}</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {bill.paymentMethod}
                    </span>
                  </div>
                  <div className="text-slate-400 mt-0.5 text-[11px]">
                    Customer: <strong className="text-slate-200">{bill.customerName}</strong> ({bill.customerMobile})
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono font-bold text-slate-100 text-sm block">
                    ₹{bill.grandTotal.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(bill.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
