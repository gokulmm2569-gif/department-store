import React, { useEffect, useState } from 'react';
import { Coupon } from '../types';
import { couponApi } from '../services/api';
import { Ticket, Plus, Search, Calendar, PhoneCall, X, CheckCircle2, Clock } from 'lucide-react';

export const CouponsPage: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilter, setMobileFilter] = useState('');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percent' as 'percent' | 'fixed',
    value: 10,
    minPurchase: 300,
    validDays: 30,
    customerMobile: '',
    description: '',
  });

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const data = await couponApi.getAll(mobileFilter);
      setCoupons(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, [mobileFilter]);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await couponApi.create(formData);
      setIsModalOpen(false);
      setFormData({
        code: '',
        discountType: 'percent',
        value: 10,
        minPurchase: 300,
        validDays: 30,
        customerMobile: '',
        description: '',
      });
      loadCoupons();
    } catch (err: any) {
      alert(err.message || 'Failed to create coupon');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Ticket className="w-5 h-5 text-purple-400" />
            <span>Store Coupons & Loyalty System</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Automated 100th-purchase milestone coupons and custom discount campaigns.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({
              ...formData,
              code: `SAVE${Math.floor(10 + Math.random() * 90)}`,
            });
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-purple-600/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Generate New Coupon
        </button>
      </div>

      {/* Coupons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center py-12 text-slate-500">Loading coupons...</div>
        ) : coupons.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-500">No coupons active.</div>
        ) : (
          coupons.map((c) => (
            <div
              key={c.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                c.isUsed
                  ? 'bg-slate-900/40 border-slate-800 opacity-60'
                  : 'bg-slate-900 border-purple-500/30 hover:border-purple-400 shadow-md'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono font-bold text-lg text-purple-300 bg-purple-950 px-3 py-1 rounded-xl border border-purple-500/40 tracking-wider">
                    {c.code}
                  </span>
                  {c.isUsed ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-400">
                      Used
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Active
                    </span>
                  )}
                </div>

                <div className="text-xl font-extrabold text-white">
                  {c.discountType === 'percent' ? `${c.value}% OFF` : `₹${c.value} FLAT OFF`}
                </div>
                <p className="text-xs text-slate-400 mt-1">{c.description}</p>
              </div>

              <div className="border-t border-slate-800 pt-3 text-[11px] text-slate-400 space-y-1 font-mono">
                <div>Min Purchase: ₹{c.minPurchase}</div>
                {c.customerMobile && (
                  <div className="text-emerald-400 font-semibold">
                    Assigned To: +{c.customerMobile}
                  </div>
                )}
                <div className="flex items-center gap-1 text-slate-500 text-[10px]">
                  <Clock className="w-3 h-3" /> Valid Till:{' '}
                  {new Date(c.validTill).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-purple-500/30 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl text-slate-100 animate-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-slate-100 text-sm">Generate Custom Coupon</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCoupon} className="p-6 space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Coupon Code *</label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono uppercase focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Discount Type</label>
                  <select
                    value={formData.discountType}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discountType: e.target.value as 'percent' | 'fixed',
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Discount Value</label>
                  <input
                    type="number"
                    required
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Minimum Purchase Amount (₹)</label>
                <input
                  type="number"
                  value={formData.minPurchase}
                  onChange={(e) => setFormData({ ...formData, minPurchase: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Target Customer Mobile (Optional)</label>
                <input
                  type="text"
                  placeholder="Leave empty for public coupon"
                  value={formData.customerMobile}
                  onChange={(e) => setFormData({ ...formData, customerMobile: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl"
                >
                  Create Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
