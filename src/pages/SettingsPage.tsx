import React, { useEffect, useState } from 'react';
import { StoreSettings } from '../types';
import { dashboardApi } from '../services/api';
import { Settings, Save, Store, PhoneCall, Award, MessageSquare } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<StoreSettings>({
    storeName: 'SUPERMART DEPARTMENT STORE',
    storePhone: '+91 9360226456',
    storeAddress: '124 Commercial Plaza, MG Road, Tech Park Avenue',
    gstNumber: '33AAACB1234F1Z9',
    ownerWhatsapp: '9360226456',
    loyaltyThreshold: 100,
    loyaltyDiscountType: 'percent',
    loyaltyDiscountValue: 10,
    demoQuickCouponThreshold: true,
    autoSendWhatsappLowStock: true,
    autoSendWhatsappCoupon: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await dashboardApi.getSettings();
      setSettings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await dashboardApi.updateSettings(settings);
      alert('Store settings & WhatsApp rules updated successfully!');
    } catch (err: any) {
      alert(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading store settings...</div>;
  }

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-400" />
            <span>Store Configuration & Automation Rules</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure store metadata, WhatsApp store owner alerts, and loyalty thresholds.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Store Profile */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md space-y-4">
          <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2 border-b border-slate-800 pb-2">
            <Store className="w-4 h-4 text-emerald-400" /> Store Profile & Tax Info
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 mb-1">Store Name</label>
              <input
                type="text"
                required
                value={settings.storeName}
                onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Store Phone Number</label>
              <input
                type="text"
                required
                value={settings.storePhone}
                onChange={(e) => setSettings({ ...settings, storePhone: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">GSTIN Number</label>
              <input
                type="text"
                required
                value={settings.gstNumber}
                onChange={(e) => setSettings({ ...settings, gstNumber: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono uppercase focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Store Address</label>
              <input
                type="text"
                required
                value={settings.storeAddress}
                onChange={(e) => setSettings({ ...settings, storeAddress: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* WhatsApp & Owner Alerts */}
        <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-5 shadow-md space-y-4">
          <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2 border-b border-slate-800 pb-2">
            <PhoneCall className="w-4 h-4 text-emerald-400" /> Store Owner WhatsApp Alerts Configuration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 mb-1">Store Owner WhatsApp Number (Alert Recipient)</label>
              <input
                type="text"
                required
                value={settings.ownerWhatsapp}
                onChange={(e) => setSettings({ ...settings, ownerWhatsapp: e.target.value })}
                className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl px-3 py-2 text-emerald-300 font-mono font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2 pt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoSendWhatsappLowStock}
                  onChange={(e) => setSettings({ ...settings, autoSendWhatsappLowStock: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-700 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-slate-200 font-medium">Auto-dispatch WhatsApp when stock falls below min level</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoSendWhatsappCoupon}
                  onChange={(e) => setSettings({ ...settings, autoSendWhatsappCoupon: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-700 text-purple-600 focus:ring-purple-500"
                />
                <span className="text-slate-200 font-medium">Auto-dispatch WhatsApp coupon on 100th purchase milestone</span>
              </label>
            </div>
          </div>
        </div>

        {/* Customer Loyalty Milestone Rules */}
        <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-5 shadow-md space-y-4">
          <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2 border-b border-slate-800 pb-2">
            <Award className="w-4 h-4 text-purple-400" /> Customer Loyalty Coupon Rules
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-400 mb-1">Milestone Completed Bills Target</label>
              <input
                type="number"
                value={settings.loyaltyThreshold}
                onChange={(e) => setSettings({ ...settings, loyaltyThreshold: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Coupon Reward Value (%)</label>
              <input
                type="number"
                value={settings.loyaltyDiscountValue}
                onChange={(e) => setSettings({ ...settings, loyaltyDiscountValue: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer p-2.5 bg-slate-950 rounded-xl border border-purple-500/30 w-full">
                <input
                  type="checkbox"
                  checked={settings.demoQuickCouponThreshold}
                  onChange={(e) => setSettings({ ...settings, demoQuickCouponThreshold: e.target.checked })}
                  className="rounded bg-slate-900 border-slate-700 text-purple-600"
                />
                <span className="text-purple-300 font-medium text-[11px]">
                  Demo Quick Coupon Mode (Triggers coupon at 5 bills for fast testing)
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
