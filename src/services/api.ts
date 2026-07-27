import { Product, Customer, Bill, Coupon, WhatsAppLog, DashboardSummary, StoreSettings } from '../types';

const API_BASE = '/api';

export async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({ error: 'API Request Failed' }));
    throw new Error(errData.error || `HTTP ${res.status}`);
  }

  return res.json();
}

// ==================== AUTH API ====================
export const authApi = {
  login: (email: string, password: string) =>
    fetchApi<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getProfile: () => fetchApi<{ user: any }>('/auth/me'),
};

// ==================== PRODUCT API ====================
export const productApi = {
  getAll: (search?: string, category?: string, status?: string) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    if (status) params.append('status', status);
    return fetchApi<Product[]>(`/products?${params.toString()}`);
  },
  create: (data: Partial<Product>) =>
    fetchApi<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Product>) =>
    fetchApi<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  restock: (id: string, quantity: number, note?: string) =>
    fetchApi<{ product: Product; log: any }>(`/products/${id}/restock`, {
      method: 'POST',
      body: JSON.stringify({ quantity, note }),
    }),
  delete: (id: string) =>
    fetchApi<{ message: string }>(`/products/${id}`, {
      method: 'DELETE',
    }),
};

// ==================== CUSTOMER API ====================
export const customerApi = {
  getAll: (search?: string) => {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return fetchApi<Customer[]>(`/customers${query}`);
  },
  lookup: (mobile: string) => fetchApi<{ customer: Customer; coupons: Coupon[] }>(`/customers/lookup/${mobile}`),
  save: (data: { mobile: string; name?: string; email?: string }) =>
    fetchApi<Customer>('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getHistory: (mobile: string) =>
    fetchApi<{ bills: Bill[]; coupons: Coupon[] }>(`/customers/${mobile}/history`),
};

// ==================== BILLING API ====================
export const billingApi = {
  createBill: (data: {
    customerMobile: string;
    customerName?: string;
    items: { productId: string; quantity: number; unitPrice?: number }[];
    paymentMethod: 'Cash' | 'UPI' | 'Card' | 'Credit';
    couponCode?: string;
    cashierName?: string;
    gstRate?: number;
  }) =>
    fetchApi<{
      bill: Bill;
      lowStockAlerts: WhatsAppLog[];
      loyaltyCoupon?: Coupon;
      couponWhatsAppAlert?: WhatsAppLog;
    }>('/bills', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getAllBills: (search?: string, cashier?: string) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (cashier) params.append('cashier', cashier);
    return fetchApi<Bill[]>(`/bills?${params.toString()}`);
  },
  getBillById: (id: string) => fetchApi<Bill>(`/bills/${id}`),
};

// ==================== COUPONS API ====================
export const couponApi = {
  getAll: (mobile?: string) => {
    const query = mobile ? `?mobile=${encodeURIComponent(mobile)}` : '';
    return fetchApi<Coupon[]>(`/coupons${query}`);
  },
  create: (data: Partial<Coupon> & { validDays?: number }) =>
    fetchApi<Coupon>('/coupons', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  apply: (code: string, subtotal: number, customerMobile?: string) =>
    fetchApi<{ coupon: Coupon; discount: number }>('/coupons/apply', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal, customerMobile }),
    }),
};

// ==================== DASHBOARD & REPORTS ====================
export const dashboardApi = {
  getSummary: () => fetchApi<DashboardSummary>('/dashboard/summary'),
  getWhatsAppLogs: () => fetchApi<WhatsAppLog[]>('/whatsapp-logs'),
  sendTestWhatsApp: (phone?: string, message?: string) =>
    fetchApi<WhatsAppLog>('/whatsapp-logs/send-test', {
      method: 'POST',
      body: JSON.stringify({ phone, message }),
    }),
  getSettings: () => fetchApi<StoreSettings>('/settings'),
  updateSettings: (data: Partial<StoreSettings>) =>
    fetchApi<StoreSettings>('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  getReports: () => fetchApi<{ products: Product[]; bills: Bill[]; customers: Customer[]; lowStockList: Product[] }>('/reports'),
};
