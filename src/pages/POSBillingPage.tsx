import React, { useState, useEffect, useRef } from 'react';
import { Product, CartItem, Customer, Coupon, Bill } from '../types';
import { productApi, customerApi, billingApi, couponApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';
import {
  Search,
  Barcode,
  Plus,
  Minus,
  Trash2,
  PhoneCall,
  UserCheck,
  Ticket,
  Printer,
  Download,
  Send,
  CheckCircle2,
  X,
  CreditCard,
  QrCode,
  DollarSign,
  Award,
  Sparkles,
  ShoppingBag,
  AlertCircle,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

interface POSBillingPageProps {
  onBillGenerated: () => void;
}

export const POSBillingPage: React.FC<POSBillingPageProps> = ({ onBillGenerated }) => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [gstRate, setGstRate] = useState<number>(5);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponDiscount, setCouponDiscount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'UPI' | 'Card'>('Cash');

  // Customer State
  const [customerMobile, setCustomerMobile] = useState('9360226456'); // Default set to user phone
  const [customerName, setCustomerName] = useState('Gokul M');
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  const [customerCoupons, setCustomerCoupons] = useState<Coupon[]>([]);
  const [isCustomerLoading, setIsCustomerLoading] = useState(false);

  // Billing Modal State
  const [generatedBill, setGeneratedBill] = useState<Bill | null>(null);
  const [billResult, setBillResult] = useState<any | null>(null);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isSubmittingBill, setIsSubmittingBill] = useState(false);
  const [showUpiQr, setShowUpiQr] = useState(false);

  const barcodeInputRef = useRef<HTMLInputElement>(null);

  // Load products & customer on mount
  useEffect(() => {
    loadProducts();
    if (customerMobile) {
      handleLookupCustomer(customerMobile);
    }
  }, []);

  const loadProducts = async () => {
    try {
      const data = await productApi.getAll('', '', 'Active');
      setProducts(data);
      const uniqueCats = Array.from(new Set(data.map((p) => p.category)));
      setCategories(['All', ...uniqueCats]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLookupCustomer = async (mobile: string) => {
    if (!mobile || mobile.trim().length < 5) return;
    setIsCustomerLoading(true);
    try {
      const res = await customerApi.lookup(mobile.trim());
      setActiveCustomer(res.customer);
      setCustomerName(res.customer.name);
      setCustomerCoupons(res.coupons);
    } catch (err) {
      console.error(err);
    } finally {
      setIsCustomerLoading(false);
    }
  };

  // Barcode scanner simulation handler
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;

    const matchedProduct = products.find(
      (p) => p.barcode === barcodeInput.trim() || p.id === barcodeInput.trim()
    );

    if (matchedProduct) {
      addToCart(matchedProduct);
      setBarcodeInput('');
    } else {
      alert(`No active product found matching Barcode: ${barcodeInput}`);
    }
  };

  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert(`"${product.name}" is OUT OF STOCK!`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert(`Cannot add more. Max available stock is ${product.stock} ${product.unit}`);
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                totalPrice: (item.quantity + 1) * item.unitPrice,
              }
            : item
        );
      } else {
        return [
          ...prev,
          {
            product,
            quantity: 1,
            unitPrice: product.sellingPrice,
            totalPrice: product.sellingPrice,
            discount: 0,
          },
        ];
      }
    });
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            if (newQty > item.product.stock) {
              alert(`Cannot exceed available stock limit (${item.product.stock} ${item.product.unit})`);
              return item;
            }
            return {
              ...item,
              quantity: newQty,
              totalPrice: newQty * item.unitPrice,
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
    setCouponDiscount(0);
    setCouponCodeInput('');
  };

  // Coupon application logic
  const handleApplyCoupon = async (codeToApply?: string) => {
    const code = codeToApply || couponCodeInput;
    if (!code) return;

    try {
      const res = await couponApi.apply(code, subtotal, customerMobile);
      setAppliedCoupon(res.coupon);
      setCouponDiscount(res.discount);
      alert(`Coupon "${res.coupon.code}" applied! Discount: ₹${res.discount}`);
    } catch (err: any) {
      alert(err.message || 'Failed to apply coupon');
    }
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);
  const gstAmount = Number(((subtotal * gstRate) / 100).toFixed(2));
  const grandTotal = Math.max(0, Number((subtotal + gstAmount - couponDiscount).toFixed(2)));

  // Complete Bill Checkout
  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Cart is empty. Add products to generate bill.');
      return;
    }
    if (!customerMobile.trim() || customerMobile.trim().length < 5) {
      alert('Please enter a valid customer mobile number.');
      return;
    }

    setIsSubmittingBill(true);
    try {
      const res = await billingApi.createBill({
        customerMobile: customerMobile.trim(),
        customerName: customerName.trim() || `Customer ${customerMobile.slice(-4)}`,
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        paymentMethod,
        couponCode: appliedCoupon?.code,
        cashierName: user?.name || 'Ramesh Cashier',
        gstRate,
      });

      setGeneratedBill(res.bill);
      setBillResult(res);
      setIsCheckoutModalOpen(true);

      // Refresh product stock and customer info
      await loadProducts();
      await handleLookupCustomer(customerMobile);
      onBillGenerated();

      // Trigger Confetti if Loyalty Coupon was generated for 100th purchase!
      if (res.loyaltyCoupon) {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });
      }
    } catch (err: any) {
      alert(err.message || 'Checkout failed');
    } finally {
      setIsSubmittingBill(false);
    }
  };

  // PDF Export
  const downloadPDFInvoice = () => {
    if (!generatedBill) return;

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('SUPERMART DEPARTMENT STORE', 14, 20);
    doc.setFontSize(10);
    doc.text('124 Commercial Plaza, MG Road, Tech Park Avenue', 14, 26);
    doc.text(`GSTIN: 33AAACB1234F1Z9 | Phone: +91 9360226456`, 14, 32);

    doc.line(14, 36, 196, 36);

    doc.text(`Invoice No: ${generatedBill.billNumber}`, 14, 44);
    doc.text(`Date: ${new Date(generatedBill.createdAt).toLocaleString()}`, 14, 50);
    doc.text(`Customer Mobile: ${generatedBill.customerMobile}`, 120, 44);
    doc.text(`Customer Name: ${generatedBill.customerName}`, 120, 50);

    const tableData = generatedBill.items.map((item, idx) => [
      idx + 1,
      item.productName,
      `${item.quantity} ${item.unit}`,
      `₹${item.unitPrice}`,
      `₹${item.totalPrice}`,
    ]);

    (doc as any).autoTable({
      startY: 56,
      head: [['#', 'Item Name', 'Qty', 'Unit Price', 'Total']],
      body: tableData,
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.text(`Subtotal: ₹${generatedBill.subtotal.toFixed(2)}`, 130, finalY);
    doc.text(`GST (${generatedBill.gstRate}%): ₹${generatedBill.gstAmount.toFixed(2)}`, 130, finalY + 6);
    doc.text(`Discount: ₹${generatedBill.discountAmount.toFixed(2)}`, 130, finalY + 12);
    doc.setFontSize(12);
    doc.text(`Grand Total: ₹${generatedBill.grandTotal.toFixed(2)}`, 130, finalY + 20);

    doc.setFontSize(9);
    doc.text('Thank you for shopping with SUPERMART! Visit again.', 14, finalY + 30);

    doc.save(`${generatedBill.billNumber}.pdf`);
  };

  // Filtered product catalog
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Product Catalog & Search (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Barcode & Search Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md space-y-3">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Barcode Scan Simulation Input */}
              <form onSubmit={handleBarcodeSubmit} className="relative flex-1 w-full">
                <Barcode className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400" />
                <input
                  ref={barcodeInputRef}
                  type="text"
                  placeholder="Scan Barcode or type Barcode number (e.g. 8901001001)..."
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  className="w-full bg-slate-950 border border-emerald-500/30 rounded-xl pl-10 pr-20 py-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold"
                >
                  Scan Item
                </button>
              </form>

              {/* Text Search */}
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search item name or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Quick Barcode Simulator Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pt-1 no-scrollbar text-[11px]">
              <span className="text-slate-400 font-medium shrink-0 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" /> Quick Barcode Test:
              </span>
              {products.slice(0, 5).map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-300 rounded-lg font-mono shrink-0 transition-colors border border-slate-700"
                >
                  +{p.name.split(' ')[0]} ({p.barcode.slice(-4)})
                </button>
              ))}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pt-1 no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 transition-colors ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[620px] overflow-y-auto pr-1">
            {filteredProducts.map((product) => {
              const isLowStock = product.stock > 0 && product.stock <= product.minStock;
              const isOutOfStock = product.stock <= 0;

              return (
                <div
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                    isOutOfStock
                      ? 'bg-slate-900/40 border-slate-800 opacity-60'
                      : isLowStock
                      ? 'bg-slate-900/90 border-amber-500/40 hover:border-amber-400 shadow-amber-500/5'
                      : 'bg-slate-900 border-slate-800 hover:border-indigo-500/60 shadow-md'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {product.category}
                      </span>
                      {isOutOfStock ? (
                        <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                          Out of Stock
                        </span>
                      ) : isLowStock ? (
                        <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                          Low Stock: {product.stock}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-emerald-400">
                          Stock: {product.stock} {product.unit}
                        </span>
                      )}
                    </div>

                    <h4 className="font-semibold text-xs text-slate-100 line-clamp-2 leading-snug group-hover:text-indigo-300 transition-colors">
                      {product.name}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">
                      Barcode: {product.barcode}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-800">
                    <span className="font-bold font-mono text-sm text-emerald-400">
                      ₹{product.sellingPrice}
                    </span>
                    <button
                      disabled={isOutOfStock}
                      className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 disabled:hover:bg-indigo-600 shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Customer Info, Cart & Checkout (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Customer Lookup & Loyalty Status Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <PhoneCall className="w-4 h-4 text-emerald-400" />
                <span>Customer Mobile Verification</span>
              </h3>
              {activeCustomer && (
                <span className="text-[10px] bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/20 font-medium">
                  {activeCustomer.totalBills} Bills Completed
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-mono">+91</span>
                <input
                  type="text"
                  value={customerMobile}
                  onChange={(e) => {
                    setCustomerMobile(e.target.value);
                    handleLookupCustomer(e.target.value);
                  }}
                  placeholder="Enter 10-digit mobile number..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-11 pr-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Name"
                className="w-32 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Loyalty Milestone & Coupons Indicator */}
            {activeCustomer && (
              <div className="p-2.5 rounded-xl bg-gradient-to-r from-purple-900/40 to-slate-900 border border-purple-500/30 text-xs text-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-purple-300 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-purple-400" /> 100th Purchase Coupon Progress
                  </span>
                  <span className="font-mono text-purple-200 font-bold">
                    {activeCustomer.totalBills} / 100 Bills
                  </span>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-400 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (activeCustomer.totalBills / 100) * 100)}%` }}
                  ></div>
                </div>

                {customerCoupons.length > 0 && (
                  <div className="pt-1 flex items-center gap-2 overflow-x-auto">
                    <span className="text-[10px] text-purple-300 font-medium">Available Coupons:</span>
                    {customerCoupons.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          setCouponCodeInput(c.code);
                          handleApplyCoupon(c.code);
                        }}
                        className="px-2 py-0.5 rounded bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 font-mono text-[10px] border border-purple-500/30 shrink-0"
                      >
                        {c.code} ({c.value}% OFF)
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cart Items List */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-md space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-indigo-400" />
                <span>Cart Items ({cart.length})</span>
              </h3>
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear All
                </button>
              )}
            </div>

            <div className="max-h-[260px] overflow-y-auto space-y-2 pr-1">
              {cart.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">
                  Your billing cart is empty. Click items or scan barcode to add.
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="p-2.5 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex-1 min-w-0">
                      <h5 className="font-medium text-slate-200 truncate">{item.product.name}</h5>
                      <span className="text-[10px] text-slate-400 font-mono">
                        ₹{item.unitPrice} / {item.product.unit}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800">
                      <button
                        onClick={() => updateCartQuantity(item.product.id, -1)}
                        className="p-0.5 text-slate-400 hover:text-white"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-white w-5 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.product.id, 1)}
                        className="p-0.5 text-slate-400 hover:text-white"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right min-w-[60px]">
                      <span className="font-bold font-mono text-emerald-400">
                        ₹{item.totalPrice.toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Coupon Code Input */}
            <div className="pt-2 border-t border-slate-800 flex items-center gap-2">
              <div className="relative flex-1">
                <Ticket className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-purple-400" />
                <input
                  type="text"
                  placeholder="Coupon code (e.g. SAVE100)..."
                  value={couponCodeInput}
                  onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-2 py-1.5 text-xs text-slate-100 uppercase font-mono focus:outline-none focus:border-purple-500"
                />
              </div>
              <button
                onClick={() => handleApplyCoupon()}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium rounded-xl transition-colors"
              >
                Apply
              </button>
            </div>

            {/* Summary Breakdown */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-mono font-medium text-slate-200">₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1">
                  <span>GST:</span>
                  <select
                    value={gstRate}
                    onChange={(e) => setGstRate(Number(e.target.value))}
                    className="bg-slate-900 border border-slate-700 rounded px-1 text-[11px] text-slate-200 focus:outline-none"
                  >
                    <option value={0}>0%</option>
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                  </select>
                </span>
                <span className="font-mono text-slate-200">₹{gstAmount.toFixed(2)}</span>
              </div>

              {couponDiscount > 0 && (
                <div className="flex justify-between text-purple-400 font-medium">
                  <span>Discount ({appliedCoupon?.code}):</span>
                  <span className="font-mono">-₹{couponDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="border-t border-slate-800 pt-2 flex justify-between items-center text-sm font-bold text-white">
                <span>Grand Total:</span>
                <span className="font-mono text-lg text-emerald-400">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Payment Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('Cash');
                    setShowUpiQr(false);
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                    paymentMethod === 'Cash'
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-md'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  <DollarSign className="w-3.5 h-3.5" /> Cash
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('UPI');
                    setShowUpiQr(true);
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                    paymentMethod === 'UPI'
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" /> UPI / QR
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('Card');
                    setShowUpiQr(false);
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                    paymentMethod === 'Card'
                      ? 'bg-purple-600 text-white border-purple-500 shadow-md'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" /> Card
                </button>
              </div>
            </div>

            {/* UPI QR Display Mock */}
            {showUpiQr && paymentMethod === 'UPI' && (
              <div className="p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-xl text-center space-y-2">
                <p className="text-xs text-indigo-300 font-medium">Scan UPI QR to Pay ₹{grandTotal.toFixed(2)}</p>
                <div className="w-28 h-28 mx-auto bg-white p-2 rounded-xl shadow-inner flex items-center justify-center">
                  <div className="w-full h-full bg-slate-900 rounded p-2 flex flex-col items-center justify-center text-[10px] text-white font-mono">
                    <QrCode className="w-12 h-12 text-indigo-400" />
                    <span>supermart@upi</span>
                  </div>
                </div>
              </div>
            )}

            {/* Complete Bill & Checkout Button */}
            <button
              onClick={handleCheckout}
              disabled={cart.length === 0 || isSubmittingBill}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{isSubmittingBill ? 'Processing Invoice...' : `Complete Bill & Print (₹${grandTotal.toFixed(2)})`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Checkout Invoice Modal */}
      {isCheckoutModalOpen && generatedBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl text-slate-100 animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-6 py-4 bg-emerald-950/50 border-b border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-slate-100 text-base">Invoice Generated Successfully</h3>
                  <p className="text-xs text-emerald-300 font-mono">#{generatedBill.billNumber}</p>
                </div>
              </div>
              <button
                onClick={() => setIsCheckoutModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 100th Bill Loyalty Banner if triggered */}
            {billResult?.loyaltyCoupon && (
              <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-950 p-4 border-b border-purple-500/40 text-center space-y-1">
                <Sparkles className="w-6 h-6 text-yellow-300 mx-auto animate-bounce" />
                <h4 className="font-bold text-yellow-200 text-sm">
                  🎉 Milestone Coupon Unlocked!
                </h4>
                <p className="text-xs text-purple-200">
                  Customer completed loyalty milestone! Coupon{' '}
                  <strong className="text-white font-mono bg-purple-950 px-2 py-0.5 rounded border border-purple-400">
                    {billResult.loyaltyCoupon.code}
                  </strong>{' '}
                  sent via WhatsApp to <strong>+{generatedBill.customerMobile}</strong>.
                </p>
              </div>
            )}

            {/* Receipt Body */}
            <div className="p-6 max-h-[60vh] overflow-y-auto font-mono text-xs text-slate-300 bg-slate-950 space-y-3 border-y border-slate-800">
              <div className="text-center pb-2 border-b border-slate-800">
                <h4 className="font-bold text-slate-100 text-sm tracking-wider">SUPERMART DEPARTMENT STORE</h4>
                <p className="text-[10px] text-slate-400">124 Commercial Plaza, Tech Park Avenue</p>
                <p className="text-[10px] text-slate-400">GSTIN: 33AAACB1234F1Z9 | Ph: +91 9360226456</p>
              </div>

              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Bill: {generatedBill.billNumber}</span>
                <span>Date: {new Date(generatedBill.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="text-[11px] text-slate-400">
                Customer: <strong className="text-slate-200">{generatedBill.customerName}</strong> ({generatedBill.customerMobile})
              </div>

              <div className="border-t border-slate-800 pt-2 space-y-1.5">
                {generatedBill.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-slate-200">
                    <span className="truncate max-w-[200px]">
                      {item.productName} x {item.quantity}
                    </span>
                    <span>₹{item.totalPrice.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-800 pt-2 space-y-1 text-slate-400 text-right">
                <div>Subtotal: ₹{generatedBill.subtotal.toFixed(2)}</div>
                <div>GST ({generatedBill.gstRate}%): ₹{generatedBill.gstAmount.toFixed(2)}</div>
                {generatedBill.discountAmount > 0 && (
                  <div className="text-purple-400">Discount: -₹{generatedBill.discountAmount.toFixed(2)}</div>
                )}
                <div className="text-base font-bold text-emerald-400 pt-1">
                  Grand Total: ₹{generatedBill.grandTotal.toFixed(2)}
                </div>
              </div>

              <div className="text-center pt-2 text-[10px] text-slate-500 border-t border-slate-800">
                Payment Method: {generatedBill.paymentMethod} | Cashier: {generatedBill.cashierName}
              </div>
            </div>

            {/* Actions */}
            <div className="px-6 py-4 bg-slate-900 flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => window.print()}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print Invoice
              </button>

              <button
                onClick={downloadPDFInvoice}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Download PDF
              </button>

              <a
                href={`https://wa.me/${generatedBill.customerMobile}?text=${encodeURIComponent(
                  `🧾 Invoice #${generatedBill.billNumber}\nStore: SUPERMART\nAmount Paid: ₹${generatedBill.grandTotal.toFixed(
                    2
                  )}\nItems: ${generatedBill.items.length}\nThank you for shopping with us!`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" /> WhatsApp Invoice
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
