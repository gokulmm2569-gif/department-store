import React, { useEffect, useState } from 'react';
import { dashboardApi } from '../services/api';
import { Product, Bill, Customer } from '../types';
import { BarChart3, Download, Package, Receipt, Users, AlertTriangle } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const ReportsPage: React.FC = () => {
  const [reportData, setReportData] = useState<{
    products: Product[];
    bills: Bill[];
    customers: Customer[];
    lowStockList: Product[];
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'sales' | 'inventory' | 'lowstock' | 'customers'>('sales');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await dashboardApi.getReports();
      setReportData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const exportSalesExcel = () => {
    if (!reportData) return;
    const data = reportData.bills.map((b) => ({
      BillNo: b.billNumber,
      Date: new Date(b.createdAt).toLocaleString(),
      Customer: b.customerName,
      Mobile: b.customerMobile,
      Subtotal: b.subtotal,
      GST: b.gstAmount,
      Discount: b.discountAmount,
      GrandTotal: b.grandTotal,
      PaymentMethod: b.paymentMethod,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sales Report');
    XLSX.writeFile(wb, `Sales_Report_${Date.now()}.xlsx`);
  };

  const exportInventoryExcel = () => {
    if (!reportData) return;
    const data = reportData.products.map((p) => ({
      Barcode: p.barcode,
      Name: p.name,
      Category: p.category,
      BuyPrice: p.purchasePrice,
      SellPrice: p.sellingPrice,
      Stock: p.stock,
      MinStock: p.minStock,
      Unit: p.unit,
      Status: p.status,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inventory Report');
    XLSX.writeFile(wb, `Inventory_Report_${Date.now()}.xlsx`);
  };

  const exportPDFReport = (title: string, head: string[], body: any[][]) => {
    const doc = new jsPDF();
    doc.text(`SUPERMART - ${title.toUpperCase()}`, 14, 15);
    (doc as any).autoTable({
      startY: 22,
      head: [head],
      body,
    });
    doc.save(`${title.replace(/\s+/g, '_')}_Report.pdf`);
  };

  if (loading || !reportData) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-sm text-slate-400">Loading Store Reports...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <span>Store Analytics & Comprehensive Reports</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Export daily sales, stock inventory, low stock restock lists, and customer activity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={activeTab === 'sales' ? exportSalesExcel : exportInventoryExcel}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-md"
          >
            <Download className="w-4 h-4" /> Download Excel
          </button>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('sales')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
            activeTab === 'sales'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <Receipt className="w-4 h-4" /> Sales Report
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
            activeTab === 'inventory'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <Package className="w-4 h-4" /> Inventory Stock Report
        </button>

        <button
          onClick={() => setActiveTab('lowstock')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
            activeTab === 'lowstock'
              ? 'bg-amber-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4" /> Low Stock Report ({reportData.lowStockList.length})
        </button>

        <button
          onClick={() => setActiveTab('customers')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
            activeTab === 'customers'
              ? 'bg-purple-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" /> Customer Report
        </button>
      </div>

      {/* Content based on Tab */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
        {activeTab === 'sales' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Bill Number</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Subtotal</th>
                  <th className="px-4 py-3">GST</th>
                  <th className="px-4 py-3">Grand Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {reportData.bills.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-300">{b.billNumber}</td>
                    <td className="px-4 py-3 text-slate-400">{new Date(b.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">{b.customerName} (+{b.customerMobile})</td>
                    <td className="px-4 py-3 font-mono">₹{b.subtotal.toFixed(2)}</td>
                    <td className="px-4 py-3 font-mono">₹{b.gstAmount.toFixed(2)}</td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-400">₹{b.grandTotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Product Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Barcode</th>
                  <th className="px-4 py-3">Buy Price</th>
                  <th className="px-4 py-3">Sell Price</th>
                  <th className="px-4 py-3">Available Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {reportData.products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-semibold text-slate-100">{p.name}</td>
                    <td className="px-4 py-3">{p.category}</td>
                    <td className="px-4 py-3 font-mono text-indigo-300">{p.barcode}</td>
                    <td className="px-4 py-3 font-mono">₹{p.purchasePrice}</td>
                    <td className="px-4 py-3 font-mono text-emerald-400 font-bold">₹{p.sellingPrice}</td>
                    <td className="px-4 py-3 font-mono">{p.stock} {p.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'lowstock' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Low Stock Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Current Stock</th>
                  <th className="px-4 py-3">Minimum Safety Stock</th>
                  <th className="px-4 py-3">Action Needed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {reportData.lowStockList.map((p) => (
                  <tr key={p.id} className="bg-amber-950/20 hover:bg-amber-950/30">
                    <td className="px-4 py-3 font-semibold text-amber-200">{p.name}</td>
                    <td className="px-4 py-3">{p.category}</td>
                    <td className="px-4 py-3 font-mono font-bold text-amber-400">{p.stock} {p.unit}</td>
                    <td className="px-4 py-3 font-mono text-slate-400">{p.minStock} {p.unit}</td>
                    <td className="px-4 py-3 text-rose-400 font-semibold">⚠️ Immediate Restock Required</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Customer Mobile</th>
                  <th className="px-4 py-3">Customer Name</th>
                  <th className="px-4 py-3">Total Bills</th>
                  <th className="px-4 py-3">Total Purchases</th>
                  <th className="px-4 py-3">Reward Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {reportData.customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-mono font-bold text-emerald-400">+{c.mobile}</td>
                    <td className="px-4 py-3 font-medium text-slate-100">{c.name}</td>
                    <td className="px-4 py-3 font-mono text-purple-300">{c.totalBills} Bills</td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-100">₹{c.totalPurchases.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 font-mono text-amber-300">{c.rewardPoints} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
