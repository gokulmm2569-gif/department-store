import React, { useState } from 'react';
import { Product } from '../types';
import { AlertTriangle, Send, PackagePlus, X, Check } from 'lucide-react';
import { productApi } from '../services/api';

interface LowStockNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  lowStockProducts: Product[];
  ownerPhone: string;
  onRestocked: () => void;
}

export const LowStockNotificationModal: React.FC<LowStockNotificationModalProps> = ({
  isOpen,
  onClose,
  lowStockProducts,
  ownerPhone,
  onRestocked,
}) => {
  const [restockProduct, setRestockProduct] = useState<Product | null>(null);
  const [restockQty, setRestockQty] = useState<number>(20);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [restockSuccess, setRestockSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSendWhatsAppAlert = (p: Product) => {
    const message = `⚠️ Low Stock Alert\n\nProduct: ${p.name}\nAvailable Quantity: ${p.stock} ${p.unit}\nMinimum Quantity: ${p.minStock} ${p.unit}\n\nPlease restock immediately.`;
    const cleanPhone = ownerPhone.replace(/\D/g, '') || '9360226456';
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  const handleRestockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockProduct) return;
    setIsSubmitting(true);
    try {
      await productApi.restock(restockProduct.id, restockQty, 'Quick restock from Low Stock Alert Panel');
      setRestockSuccess(`Successfully restocked ${restockProduct.name} (+${restockQty} ${restockProduct.unit})`);
      setTimeout(() => {
        setRestockSuccess(null);
        setRestockProduct(null);
        onRestocked();
      }, 1200);
    } catch (err: any) {
      alert(err.message || 'Restock failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl text-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 bg-amber-950/40 border-b border-amber-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-amber-200">Low Stock Inventory Alerts</h3>
              <p className="text-xs text-slate-400">
                {lowStockProducts.length} product(s) are below minimum threshold limits
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {restockSuccess && (
          <div className="bg-emerald-500/20 border-b border-emerald-500/30 px-6 py-2.5 text-sm text-emerald-300 flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>{restockSuccess}</span>
          </div>
        )}

        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
          {lowStockProducts.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Check className="w-12 h-12 text-emerald-400 mx-auto mb-2 opacity-80" />
              <p className="font-medium text-slate-200">All Stock Levels Normal</p>
              <p className="text-xs text-slate-500 mt-1">No products are currently below minimum safety stock.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {lowStockProducts.map((product) => (
                <div key={product.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-100">{product.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                        {product.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-400 mt-1">
                      <span>Barcode: <code className="text-slate-300 font-mono">{product.barcode}</code></span>
                      <span className="text-amber-400 font-semibold">
                        Stock: {product.stock} / Min: {product.minStock} {product.unit}
                      </span>
                      <span>Price: ₹{product.sellingPrice}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSendWhatsAppAlert(product)}
                      className="px-3 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>WhatsApp Alert</span>
                    </button>
                    <button
                      onClick={() => {
                        setRestockProduct(product);
                        setRestockQty(product.minStock * 2 || 20);
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <PackagePlus className="w-3.5 h-3.5" />
                      <span>Restock</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Restock Form */}
          {restockProduct && (
            <form onSubmit={handleRestockSubmit} className="mt-4 p-4 rounded-xl bg-slate-800/80 border border-indigo-500/30">
              <h4 className="text-sm font-semibold text-indigo-300 mb-2">
                Quick Restock: {restockProduct.name}
              </h4>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="block text-xs text-slate-400 mb-1">Add Stock Quantity ({restockProduct.unit})</label>
                  <input
                    type="number"
                    min="1"
                    value={restockQty}
                    onChange={(e) => setRestockQty(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div className="flex items-end gap-2 pt-5">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Saving...' : 'Confirm Restock'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRestockProduct(null)}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        <div className="px-6 py-3 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
          <span>Store Owner WhatsApp: <strong className="text-emerald-400 font-mono">+{ownerPhone}</strong></span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
