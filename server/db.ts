import fs from 'fs';
import path from 'path';
import { User, Product, Customer, Bill, Coupon, InventoryLog, WhatsAppLog, StoreSettings } from '../src/types.js';

interface DatabaseSchema {
  users: User[];
  products: Product[];
  customers: Customer[];
  bills: Bill[];
  coupons: Coupon[];
  inventoryLogs: InventoryLog[];
  whatsappLogs: WhatsAppLog[];
  settings: StoreSettings;
}

const DB_FILE = path.join(process.cwd(), 'data', 'store_db.json');

const INITIAL_SETTINGS: StoreSettings = {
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
};

const INITIAL_USERS: User[] = [
  { id: 'usr_1', name: 'Store Admin', email: 'admin@store.com', role: 'admin', phone: '9360226456', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
  { id: 'usr_2', name: 'Ramesh Cashier', email: 'cashier@store.com', role: 'cashier', phone: '9876500001', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' },
  { id: 'usr_3', name: 'Store Owner', email: 'owner@store.com', role: 'owner', phone: '9360226456', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150' },
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    name: 'Fortune Basmati Rice 5kg',
    category: 'Grocery',
    barcode: '8901001001',
    purchasePrice: 420,
    sellingPrice: 550,
    stock: 8,
    minStock: 10,
    unit: 'pack',
    status: 'Active',
    description: 'Premium long grain basmati rice',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_2',
    name: 'Amul Taaza Toned Milk 1L',
    category: 'Dairy',
    barcode: '8901001002',
    purchasePrice: 48,
    sellingPrice: 56,
    stock: 42,
    minStock: 15,
    unit: 'pack',
    status: 'Active',
    description: 'Fresh homogenized pasteurized milk',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_3',
    name: 'Tata Sampann Toor Dal 1kg',
    category: 'Grocery',
    barcode: '8901001003',
    purchasePrice: 110,
    sellingPrice: 145,
    stock: 22,
    minStock: 10,
    unit: 'kg',
    status: 'Active',
    description: 'Unpolished protein rich pulses',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_4',
    name: 'Cadbury Dairy Milk Silk 150g',
    category: 'Snacks',
    barcode: '8901001004',
    purchasePrice: 130,
    sellingPrice: 175,
    stock: 5,
    minStock: 12,
    unit: 'pcs',
    status: 'Active',
    description: 'Rich smooth chocolate bar',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_5',
    name: 'Surf Excel Easy Wash Detergent 1kg',
    category: 'Household',
    barcode: '8901001005',
    purchasePrice: 115,
    sellingPrice: 150,
    stock: 28,
    minStock: 10,
    unit: 'pack',
    status: 'Active',
    description: 'Stain removal laundry powder',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_6',
    name: 'Britannia Good Day Biscuits 200g',
    category: 'Snacks',
    barcode: '8901001006',
    purchasePrice: 28,
    sellingPrice: 40,
    stock: 65,
    minStock: 20,
    unit: 'pack',
    status: 'Active',
    description: 'Cashew butter cookies',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_7',
    name: 'Coca Cola Soft Drink 1.5L',
    category: 'Beverages',
    barcode: '8901001007',
    purchasePrice: 50,
    sellingPrice: 70,
    stock: 4,
    minStock: 12,
    unit: 'pcs',
    status: 'Active',
    description: 'Refreshing carbonated soft drink',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_8',
    name: 'Dettol Original Liquid Handwash 200ml',
    category: 'Personal Care',
    barcode: '8901001008',
    purchasePrice: 70,
    sellingPrice: 99,
    stock: 18,
    minStock: 8,
    unit: 'pcs',
    status: 'Active',
    description: 'Germ protection liquid soap',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_9',
    name: 'Aashirvaad Shuddha Chakki Atta 10kg',
    category: 'Grocery',
    barcode: '8901001009',
    purchasePrice: 340,
    sellingPrice: 420,
    stock: 14,
    minStock: 5,
    unit: 'pack',
    status: 'Active',
    description: '100% pure wheat flour',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_10',
    name: 'Colgate Strong Teeth Toothpaste 200g',
    category: 'Personal Care',
    barcode: '8901001010',
    purchasePrice: 85,
    sellingPrice: 115,
    stock: 30,
    minStock: 10,
    unit: 'pcs',
    status: 'Active',
    description: 'Calcium boosted cavity protection',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_11',
    name: 'Lay\'s Magic Masala Potato Chips 50g',
    category: 'Snacks',
    barcode: '8901001011',
    purchasePrice: 15,
    sellingPrice: 20,
    stock: 80,
    minStock: 25,
    unit: 'pack',
    status: 'Active',
    description: 'Spicy Indian style potato chips',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_12',
    name: 'Nescafe Classic Instant Coffee 100g',
    category: 'Beverages',
    barcode: '8901001012',
    purchasePrice: 260,
    sellingPrice: 330,
    stock: 11,
    minStock: 6,
    unit: 'pcs',
    status: 'Active',
    description: '100% pure coffee powder jar',
    updatedAt: new Date().toISOString(),
  }
];

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust_1',
    mobile: '9360226456',
    name: 'Gokul M',
    email: 'gokul@example.com',
    totalPurchases: 18450,
    totalBills: 99, // Note: 99 bills already! 1 more bill triggers the 100th bill coupon milestone!
    rewardPoints: 184,
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    lastVisit: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'cust_2',
    mobile: '9876543210',
    name: 'Rajesh Kumar',
    email: 'rajesh@example.com',
    totalPurchases: 8900,
    totalBills: 14,
    rewardPoints: 89,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    lastVisit: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'cust_3',
    mobile: '9123456789',
    name: 'Priya Sharma',
    email: 'priya@example.com',
    totalPurchases: 3400,
    totalBills: 5,
    rewardPoints: 34,
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    lastVisit: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'coup_1',
    code: 'SAVE100',
    discountType: 'percent',
    value: 10,
    minPurchase: 500,
    validTill: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    customerMobile: '9876543210',
    isUsed: false,
    createdAt: new Date().toISOString(),
    description: '10% Discount on completion of 100 Purchases Milestone',
  },
  {
    id: 'coup_2',
    code: 'WELCOME50',
    discountType: 'fixed',
    value: 50,
    minPurchase: 300,
    validTill: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
    isUsed: false,
    createdAt: new Date().toISOString(),
    description: '₹50 Flat discount on first purchase',
  },
  {
    id: 'coup_3',
    code: 'FESTIVE500',
    discountType: 'fixed',
    value: 500,
    minPurchase: 2000,
    validTill: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
    isUsed: false,
    createdAt: new Date().toISOString(),
    description: '₹500 Festival Mega Saving Coupon',
  },
];

const INITIAL_BILLS: Bill[] = [
  {
    id: 'bill_1001',
    billNumber: 'INV-2026-1001',
    customerId: 'cust_1',
    customerMobile: '9360226456',
    customerName: 'Gokul M',
    items: [
      {
        productId: 'prod_1',
        productName: 'Fortune Basmati Rice 5kg',
        category: 'Grocery',
        barcode: '8901001001',
        quantity: 2,
        unitPrice: 550,
        totalPrice: 1100,
        unit: 'pack',
      },
      {
        productId: 'prod_3',
        productName: 'Tata Sampann Toor Dal 1kg',
        category: 'Grocery',
        barcode: '8901001003',
        quantity: 1,
        unitPrice: 145,
        totalPrice: 145,
        unit: 'kg',
      }
    ],
    subtotal: 1245,
    gstRate: 5,
    gstAmount: 62.25,
    discountAmount: 0,
    grandTotal: 1307.25,
    paymentMethod: 'UPI',
    cashierName: 'Ramesh Cashier',
    status: 'Paid',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'bill_1002',
    billNumber: 'INV-2026-1002',
    customerId: 'cust_2',
    customerMobile: '9876543210',
    customerName: 'Rajesh Kumar',
    items: [
      {
        productId: 'prod_5',
        productName: 'Surf Excel Easy Wash Detergent 1kg',
        category: 'Household',
        barcode: '8901001005',
        quantity: 1,
        unitPrice: 150,
        totalPrice: 150,
        unit: 'pack',
      },
      {
        productId: 'prod_8',
        productName: 'Dettol Original Liquid Handwash 200ml',
        category: 'Personal Care',
        barcode: '8901001008',
        quantity: 2,
        unitPrice: 99,
        totalPrice: 198,
        unit: 'pcs',
      }
    ],
    subtotal: 348,
    gstRate: 18,
    gstAmount: 62.64,
    discountAmount: 50,
    couponCode: 'WELCOME50',
    grandTotal: 360.64,
    paymentMethod: 'Cash',
    cashierName: 'Ramesh Cashier',
    status: 'Paid',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  }
];

const INITIAL_WHATSAPP_LOGS: WhatsAppLog[] = [
  {
    id: 'wa_1',
    recipient: '9360226456',
    recipientType: 'Store Owner',
    messageType: 'Low Stock Alert',
    content: '⚠️ Low Stock Alert\n\nProduct: Fortune Basmati Rice 5kg\nAvailable Quantity: 8\nMinimum Quantity: 10\n\nPlease restock immediately.',
    status: 'Sent',
    whatsappUrl: 'https://wa.me/9360226456?text=%E2%9A%A0%EF%B8%8F%20Low%20Stock%20Alert%0A%0AProduct%3A%20Fortune%20Basmati%20Rice%205kg%0AAvailable%20Quantity%3A%208%0AMinimum%20Quantity%3A%2010%0A%0APlease%20restock%20immediately.',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'wa_2',
    recipient: '9876543210',
    recipientType: 'Customer',
    messageType: 'Coupon Notification',
    content: '🎉 Congratulations!\n\nYou have generated a discount coupon!\n\nCoupon Code: SAVE100\nDiscount: 10% OFF\n\nThank you for shopping with us.',
    status: 'Sent',
    whatsappUrl: 'https://wa.me/9876543210?text=%F0%9F%8E%89%20Congratulations%21%0A%0ACoupon%20Code%3A%20SAVE100',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  }
];

class DatabaseService {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): DatabaseSchema {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(fileContent);
      }
    } catch (err) {
      console.error('Error loading database file, re-initializing seed data:', err);
    }

    const defaultData: DatabaseSchema = {
      users: INITIAL_USERS,
      products: INITIAL_PRODUCTS,
      customers: INITIAL_CUSTOMERS,
      bills: INITIAL_BILLS,
      coupons: INITIAL_COUPONS,
      inventoryLogs: [],
      whatsappLogs: INITIAL_WHATSAPP_LOGS,
      settings: INITIAL_SETTINGS,
    };

    this.saveData(defaultData);
    return defaultData;
  }

  private saveData(data: DatabaseSchema): void {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write database file:', err);
    }
  }

  public get<K extends keyof DatabaseSchema>(key: K): DatabaseSchema[K] {
    return this.data[key];
  }

  public set<K extends keyof DatabaseSchema>(key: K, value: DatabaseSchema[K]): void {
    this.data[key] = value;
    this.saveData(this.data);
  }

  public update(updater: (db: DatabaseSchema) => void): DatabaseSchema {
    updater(this.data);
    this.saveData(this.data);
    return this.data;
  }
}

export const db = new DatabaseService();
