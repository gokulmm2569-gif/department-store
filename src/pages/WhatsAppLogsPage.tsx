import React, { useEffect, useState } from 'react';
import { WhatsAppLog } from '../types';
import { dashboardApi } from '../services/api';
import { MessageSquare, ExternalLink, RefreshCw, Send, ShieldAlert, Award, FileText } from 'lucide-react';

export const WhatsAppLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<WhatsAppLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');

  // Test send form
  const [testPhone, setTestPhone] = useState('9360226456');
  const [testMsg, setTestMsg] = useState('⚠️ Low Stock Alert\nProduct: Fortune Basmati Rice 5kg\nAvailable Quantity: 8\nMinimum Quantity: 10\nPlease restock immediately.');
  const [sending, setSending] = useState(false);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await dashboardApi.getWhatsAppLogs();
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleTestSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await dashboardApi.sendTestWhatsApp(testPhone, testMsg);
      await loadLogs();
      alert('Test message logged and ready to open in WhatsApp!');
    } catch (err: any) {
      alert(err.message || 'Failed to send test message');
    } finally {
      setSending(false);
    }
  };

  const filtered = logs.filter((l) => filterType === 'All' || l.messageType === filterType);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-400" />
            <span>WhatsApp Business Integration & Alert Logs</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Automated notifications sent to Store Owner (low stock alerts) and Customers (loyalty coupons & receipts).
          </p>
        </div>

        <button
          onClick={loadLogs}
          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Logs
        </button>
      </div>

      {/* Manual Trigger Test Card */}
      <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-5 shadow-md space-y-3">
        <h3 className="font-bold text-slate-100 text-xs uppercase tracking-wider flex items-center gap-2">
          <Send className="w-4 h-4 text-emerald-400" />
          <span>Manual WhatsApp Dispatch Tester</span>
        </h3>

        <form onSubmit={handleTestSend} className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Target Number</label>
            <input
              type="text"
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-slate-400 mb-1">WhatsApp Text Payload</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={testMsg}
                onChange={(e) => setTestMsg(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={sending}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shrink-0 transition-colors"
              >
                {sending ? 'Dispatching...' : 'Dispatch WhatsApp Alert'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {['All', 'Low Stock Alert', 'Coupon Notification', 'Invoice Direct'].map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              filterType === type
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Logs List */}
      <div className="space-y-3">
        {filtered.map((log) => (
          <div
            key={log.id}
            className="p-4 bg-slate-900 border border-slate-800 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
          >
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20 text-[10px]">
                  {log.messageType}
                </span>
                <span className="text-slate-400 font-mono">
                  Recipient: <strong className="text-slate-100">+{log.recipient}</strong> ({log.recipientType})
                </span>
                <span className="text-slate-500 text-[10px]">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl font-mono text-slate-300 whitespace-pre-wrap border border-slate-800/80">
                {log.content}
              </div>
            </div>

            <a
              href={log.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl flex items-center gap-2 shrink-0 self-start md:self-center transition-colors shadow-md"
            >
              <span>Open in WhatsApp</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
