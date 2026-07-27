import React, { useState, useEffect } from 'react';
import { WhatsAppLog } from '../types';
import { dashboardApi } from '../services/api';
import { MessageSquare, ExternalLink, RefreshCw, X, Send, ShieldAlert, Award, FileText } from 'lucide-react';

interface WhatsAppDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  ownerPhone: string;
}

export const WhatsAppDrawer: React.FC<WhatsAppDrawerProps> = ({ isOpen, onClose, ownerPhone }) => {
  const [logs, setLogs] = useState<WhatsAppLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [testPhone, setTestPhone] = useState('9360226456');
  const [testMsg, setTestMsg] = useState('⚠️ Low Stock Alert\nProduct: Fortune Basmati Rice 5kg\nAvailable Quantity: 8\nMinimum Quantity: 10\nPlease restock immediately.');
  const [isSendingTest, setIsSendingTest] = useState(false);

  const fetchLogs = async () => {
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
    if (isOpen) {
      fetchLogs();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingTest(true);
    try {
      await dashboardApi.sendTestWhatsApp(testPhone, testMsg);
      await fetchLogs();
      alert('Test WhatsApp message logged and link prepared!');
    } catch (err: any) {
      alert(err.message || 'Failed to send test message');
    } finally {
      setIsSendingTest(false);
    }
  };

  const getBadgeIcon = (type: string) => {
    switch (type) {
      case 'Low Stock Alert':
        return <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />;
      case 'Coupon Notification':
        return <Award className="w-3.5 h-3.5 text-purple-400" />;
      default:
        return <FileText className="w-3.5 h-3.5 text-blue-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="bg-slate-900 border-l border-slate-800 w-full max-w-md h-full flex flex-col text-slate-100 shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-emerald-950/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">WhatsApp Automation Logs</h3>
              <p className="text-xs text-slate-400">Low stock alerts & coupon dispatches</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchLogs}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              title="Refresh Logs"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Test Trigger Accordion */}
        <div className="p-4 bg-slate-950/60 border-b border-slate-800 text-xs">
          <h4 className="font-semibold text-slate-200 mb-2 flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5 text-emerald-400" />
            <span>Test WhatsApp Trigger</span>
          </h4>
          <form onSubmit={handleSendTest} className="space-y-2">
            <div>
              <input
                type="text"
                placeholder="Recipient Phone (e.g. 9360226456)"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <textarea
                rows={2}
                value={testMsg}
                onChange={(e) => setTestMsg(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-emerald-500 text-xs font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={isSendingTest}
              className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium transition-colors"
            >
              {isSendingTest ? 'Sending...' : 'Send WhatsApp Alert'}
            </button>
          </form>
        </div>

        {/* Logs List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {logs.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              No WhatsApp messages logged yet.
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="p-3 bg-slate-800/60 border border-slate-700/60 rounded-xl space-y-2 hover:border-emerald-500/40 transition-colors"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-slate-200">
                    {getBadgeIcon(log.messageType)}
                    <span>{log.messageType}</span>
                  </div>
                  <span className="text-slate-400 text-[10px]">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-mono bg-slate-900/80 p-2 rounded border border-slate-800 whitespace-pre-wrap">
                  {log.content}
                </p>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-400">
                    To: <strong className="text-slate-200">+{log.recipient}</strong> ({log.recipientType})
                  </span>
                  <a
                    href={log.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium text-[11px]"
                  >
                    <span>Open in WA</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
