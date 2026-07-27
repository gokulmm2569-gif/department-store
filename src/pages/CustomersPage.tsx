import React, { useEffect, useState } from 'react';
import { Customer, Bill, Coupon } from '../types';
import { customerApi, couponApi } from '../services/api';
import { Users, Search, PhoneCall, Award, History, Ticket, X, Plus } from 'lucide-react';

export const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Selected Customer Detail Modal
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerBills, setCustomerBills] = useState<Bill[]>([]);
  const [customerCoupons, setCustomerCoupons] = useState<Coupon[]>([]);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Manual Coupon Modal
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponVal, setCouponVal] = useState(10);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const data = await customerApi.getAll(search);
      setCustomers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const handleOpenDetailModal = async (cust: Customer) => {
    setSelectedCustomer(cust);
    setIsDetailModalOpen(true);
    try {
      const history = await customerApi.getHistory(cust.mobile);
      setCustomerBills(history.bills);
      setCustomerCoupons(history.coupons);
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateManualCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    try {
      await couponApi.create({
        code: couponCode.toUpperCase() || `BONUS-${selectedCustomer.mobile.slice(-4)}`,
        discountType: 'percent',
        value: couponVal,
        minPurchase: 300,
        validDays: 30,
        customerMobile: selectedCustomer.mobile,
        description: 'Manual Customer Loyalty Reward Coupon',
      });

      alert(`Loyalty Coupon issued to +${selectedCustomer.mobile}`);
      setIsCouponModalOpen(false);
      handleOpenDetailModal(selectedCustomer);
    } catch (err: any) {
      alert(err.message || 'Failed to generate coupon');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-400" />
            <span>Customer Loyalty & Purchase Profiles</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Tracks total visits, completed bills, and automatic 100th-bill discount coupons.
          </p>
        </div>

        <div className="relative w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search mobile or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Customer Directory Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Customer Mobile</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Total Purchases</th>
                <th className="px-4 py-3">Completed Bills</th>
                <th className="px-4 py-3">100th Bill Loyalty Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">
                    Loading customer records...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">
                    No customers found matching search.
                  </td>
                </tr>
              ) : (
                customers.map((c) => {
                  const isCloseToMilestone = c.totalBills >= 90;

                  return (
                    <tr key={c.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 font-mono font-semibold text-emerald-400">
                        +{c.mobile}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-100">{c.name}</td>
                      <td className="px-4 py-3 font-mono font-bold text-slate-100">
                        ₹{c.totalPurchases.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 font-mono text-purple-300 font-bold">
                        {c.totalBills} Bills
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-40 space-y-1">
                          <div className="flex justify-between text-[10px] text-slate-400">
                            <span>{c.totalBills} / 100</span>
                            {c.totalBills >= 100 && <span className="text-emerald-400 font-bold">✓ Coupon Issued</span>}
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
                            <div
                              className="bg-purple-500 h-full"
                              style={{ width: `${Math.min(100, (c.totalBills / 100) * 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleOpenDetailModal(c)}
                          className="px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 rounded-xl font-medium flex items-center gap-1 ml-auto"
                        >
                          <History className="w-3.5 h-3.5" />
                          <span>Purchase History</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Purchase History Modal */}
      {isDetailModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl text-slate-100 animate-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-100 text-base">{selectedCustomer.name}</h3>
                <p className="text-xs text-emerald-400 font-mono">+{selectedCustomer.mobile}</p>
              </div>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[65vh] overflow-y-auto space-y-4 text-xs">
              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-3 p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                <div>
                  <span className="text-slate-400 block text-[10px]">Total Purchases</span>
                  <span className="text-sm font-bold font-mono text-emerald-400">
                    ₹{selectedCustomer.totalPurchases.toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Bills Count</span>
                  <span className="text-sm font-bold font-mono text-purple-300">
                    {selectedCustomer.totalBills}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Reward Points</span>
                  <span className="text-sm font-bold font-mono text-amber-300">
                    {selectedCustomer.rewardPoints} pts
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setCouponCode(
                      `LOYALTY-${selectedCustomer.mobile.slice(-4)}-${Math.floor(10 + Math.random() * 90)}`
                    );
                    setIsCouponModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-medium flex items-center gap-1.5 shadow-md"
                >
                  <Ticket className="w-3.5 h-3.5" /> Issue Special Loyalty Coupon
                </button>
              </div>

              {/* Generated Bills History */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-200">Past Billing History ({customerBills.length})</h4>
                {customerBills.length === 0 ? (
                  <p className="text-slate-500 italic py-4">No past bills recorded for this customer.</p>
                ) : (
                  customerBills.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-mono font-semibold text-indigo-300">{b.billNumber}</div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(b.createdAt).toLocaleString()} • {b.items.length} items
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-bold font-mono text-emerald-400 text-sm block">
                          ₹{b.grandTotal.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-slate-500">{b.paymentMethod}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Issue Manual Coupon Modal */}
      {isCouponModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-purple-500/30 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl text-slate-100 animate-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-100 text-sm">Issue Loyalty Coupon</h3>
              <button
                onClick={() => setIsCouponModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateManualCoupon} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Coupon Code</label>
                <input
                  type="text"
                  required
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono uppercase focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Discount Percentage (%)</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  required
                  value={couponVal}
                  onChange={(e) => setCouponVal(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCouponModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl"
                >
                  Issue & Send WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
