export type UserRole = 'admin' | 'cashier' | 'owner';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  barcode: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  unit: string; // 'pcs', 'kg', 'ltr', 'pack', 'box'
  status: 'Active' | 'Inactive';
  description?: string;
  imageUrl?: string;
  updatedAt?: string;
}

export interface Customer {
  id: string;
  mobile: string;
  name: string;
  email?: string;
  totalPurchases: number;
  totalBills: number;
  rewardPoints: number;
  createdAt: string;
  lastVisit?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  discount: number;
}

export interface BillItem {
  productId: string;
  productName: string;
  category: string;
  barcode: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  unit: string;
}

export interface Bill {
  id: string;
  billNumber: string;
  customerId?: string;
  customerMobile: string;
  customerName: string;
  items: BillItem[];
  subtotal: number;
  gstRate: number; // e.g. 5, 12, 18
  gstAmount: number;
  discountAmount: number;
  couponCode?: string;
  grandTotal: number;
  paymentMethod: 'Cash' | 'UPI' | 'Card' | 'Credit';
  cashierName: string;
  status: 'Paid' | 'Refunded' | 'Cancelled';
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  value: number; // percentage (e.g. 10 for 10%) or amount (e.g. 500 for ₹500)
  minPurchase: number;
  validTill: string;
  customerMobile?: string;
  isUsed: boolean;
  billNumberUsed?: string;
  createdAt: string;
  description?: string;
}

export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  type: 'Deduction' | 'Restock' | 'Adjustment' | 'Initial';
  qtyChange: number;
  oldStock: number;
  newStock: number;
  referenceBillId?: string;
  note?: string;
  timestamp: string;
}

export interface WhatsAppLog {
  id: string;
  recipient: string;
  recipientType: 'Store Owner' | 'Customer';
  messageType: 'Low Stock Alert' | 'Coupon Notification' | 'Invoice Direct';
  content: string;
  status: 'Sent' | 'Delivered' | 'Failed';
  whatsappUrl: string;
  timestamp: string;
}

export interface DashboardSummary {
  todaySales: number;
  monthlySales: number;
  totalRevenue: number;
  totalProductsCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalCustomersCount: number;
  totalBillsCount: number;
  recentBills: Bill[];
  topProducts: { name: string; quantitySold: number; revenue: number }[];
  salesTrend: { date: string; amount: number; billsCount: number }[];
  categorySales: { name: string; value: number }[];
}

export interface StoreSettings {
  storeName: string;
  storePhone: string;
  storeAddress: string;
  gstNumber: string;
  ownerWhatsapp: string;
  loyaltyThreshold: number; // e.g. 100 bills
  loyaltyDiscountType: 'percent' | 'fixed';
  loyaltyDiscountValue: number; // e.g. 10 or 500
  demoQuickCouponThreshold: boolean; // allow testing coupon generation at 3/5 bills
  autoSendWhatsappLowStock: boolean;
  autoSendWhatsappCoupon: boolean;
}
