import React, { useEffect, useState } from 'react';
import { Bill } from '../types';
import { billingApi } from '../services/api';
import { Receipt, Search, Printer, Download, Eye, X } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const BillsHistoryPage: React.FC = () => {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  const loadBills = async () => {
    setLoading(true);
    try {
      const data = await billingApi.getAllBills(search);
      setBills(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBills();
  }, [search]);

  // Export Bills log to Excel spreadsheet (.xlsx)
  const exportToExcel = () => {
    const dataToExport = bills.map((b) => ({
      'Bill Number': b.billNumber,
      Date: new Date(b.createdAt).toLocaleString(),
      Customer: b.customerName,
      'Customer Mobile': b.customerMobile,
      Subtotal: b.subtotal,
      'GST Amount': b.gstAmount,
      Discount: b.discountAmount,
      'Grand Total': b.grandTotal,
      'Payment Method': b.paymentMethod,
      Cashier: b.cashierName,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Bills History');
    XLSX.writeFile(workbook, `Store_Bills_${Date.now()}.xlsx`);
  };

  // Export Bills log to PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('SUPERMART DEPARTMENT STORE - BILLING HISTORY REPORT', 14, 15);

    const tableData = bills.map((b) => [
      b.billNumber,
      new Date(b.createdAt).toLocaleDateString(),
      b.customerName,
      b.customerMobile,
      `₹${b.grandTotal.toFixed(2)}`,
      b.paymentMethod,
    ]);

    (doc as any).autoTable({
      startY: 22,
      head: [['Bill No', 'Date', 'Customer', 'Mobile', 'Grand Total', 'Payment']],
      body: tableData,
    });

    doc.save(`Bills_Report_${Date.now()}.pdf`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-indigo-400" />
            <span>Store Billing History & Invoice Archive</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Browse past transactions, re-print receipts, export to PDF or Excel.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportToExcel}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-md"
          >
            <Download className="w-4 h-4" /> Export Excel
          </button>
          <button
            onClick={exportToPDF}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-md"
          >
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Bill Number (INV-2026-...), Customer Mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Bills Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Bill Number</th>
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Cashier</th>
                <th className="px-4 py-3">Grand Total</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500">
                    Loading bills...
                  </td>
                </tr>
              ) : bills.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500">
                    No transactions found.
                  </td>
                </tr>
              ) : (
                bills.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-300">
                      {b.billNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(b.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-slate-100 block">{b.customerName}</span>
                      <span className="text-[10px] font-mono text-emerald-400">+{b.customerMobile}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {b.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{b.cashierName}</td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-400 text-sm">
                      ₹{b.grandTotal.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedBill(b)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-medium inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5 text-indigo-400" /> View Receipt
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bill Receipt Viewer Modal */}
      {selectedBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl text-slate-100 animate-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-100 text-sm">Invoice #{selectedBill.billNumber}</h3>
              <button
                onClick={() => setSelectedBill(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 font-mono text-xs text-slate-300 bg-slate-950 space-y-3">
              <div className="text-center pb-2 border-b border-slate-800">
                <h4 className="font-bold text-slate-100 text-sm">SUPERMART DEPARTMENT STORE</h4>
                <p className="text-[10px] text-slate-400">Date: {new Date(selectedBill.createdAt).toLocaleString()}</p>
                <p className="text-[10px] text-slate-400">Customer: {selectedBill.customerName} (+{selectedBill.customerMobile})</p>
              </div>

              <div className="space-y-1 pt-1">
                {selectedBill.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-slate-200">
                    <span>{item.productName} x {item.quantity}</span>
                    <span>₹{item.totalPrice.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-800 pt-2 space-y-1 text-right text-slate-400">
                <div>Subtotal: ₹{selectedBill.subtotal.toFixed(2)}</div>
                <div>GST ({selectedBill.gstRate}%): ₹{selectedBill.gstAmount.toFixed(2)}</div>
                {selectedBill.discountAmount > 0 && (
                  <div className="text-purple-400">Discount: -₹{selectedBill.discountAmount.toFixed(2)}</div>
                )}
                <div className="text-sm font-bold text-emerald-400 pt-1">
                  Grand Total: ₹{selectedBill.grandTotal.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-900 flex justify-end gap-2 border-t border-slate-800">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
