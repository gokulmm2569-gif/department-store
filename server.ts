import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.js';
import { Product, Customer, Bill, BillItem, Coupon, InventoryLog, WhatsAppLog } from './src/types.js';

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper function to build WhatsApp URL
function buildWhatsappUrl(phone: string, text: string): string {
  const cleanPhone = phone.replace(/\D/g, '');
  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
}

// ==================== AUTH ROUTES ====================
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const users = db.get('users');
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Simple demo authentication check
  const token = `token_${user.id}_${Date.now()}`;
  return res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
    },
  });
});

app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const users = db.get('users');
  // Return admin by default if token present
  return res.json({ user: users[0] });
});

// ==================== PRODUCT ROUTES ====================
app.get('/api/products', (req, res) => {
  const { search, category, status } = req.query;
  let products = db.get('products');

  if (status) {
    products = products.filter((p) => p.status === status);
  }

  if (category && category !== 'All') {
    products = products.filter((p) => p.category === category);
  }

  if (search) {
    const q = (search as string).toLowerCase().trim();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  return res.json(products);
});

app.post('/api/products', (req, res) => {
  const { name, category, barcode, purchasePrice, sellingPrice, stock, minStock, unit, description, status } = req.body;

  if (!name || !category || sellingPrice === undefined) {
    return res.status(400).json({ error: 'Missing required product fields' });
  }

  const newProduct: Product = {
    id: `prod_${Date.now()}`,
    name,
    category,
    barcode: barcode || `890${Math.floor(1000000 + Math.random() * 9000000)}`,
    purchasePrice: Number(purchasePrice) || 0,
    sellingPrice: Number(sellingPrice) || 0,
    stock: Number(stock) || 0,
    minStock: Number(minStock) || 5,
    unit: unit || 'pcs',
    status: status || 'Active',
    description: description || '',
    updatedAt: new Date().toISOString(),
  };

  db.update((data) => {
    data.products.unshift(newProduct);
  });

  return res.status(201).json(newProduct);
});

app.put('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  let updatedProduct: Product | null = null;

  db.update((data) => {
    const index = data.products.findIndex((p) => p.id === id);
    if (index !== -1) {
      data.products[index] = {
        ...data.products[index],
        ...updates,
        purchasePrice: Number(updates.purchasePrice ?? data.products[index].purchasePrice),
        sellingPrice: Number(updates.sellingPrice ?? data.products[index].sellingPrice),
        stock: Number(updates.stock ?? data.products[index].stock),
        minStock: Number(updates.minStock ?? data.products[index].minStock),
        updatedAt: new Date().toISOString(),
      };
      updatedProduct = data.products[index];
    }
  });

  if (!updatedProduct) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json(updatedProduct);
});

app.post('/api/products/:id/restock', (req, res) => {
  const { id } = req.params;
  const { quantity, note } = req.body;
  const addQty = Number(quantity);

  if (isNaN(addQty) || addQty <= 0) {
    return res.status(400).json({ error: 'Invalid stock quantity' });
  }

  let updatedProduct: Product | null = null;
  let logEntry: InventoryLog | null = null;

  db.update((data) => {
    const product = data.products.find((p) => p.id === id);
    if (product) {
      const oldStock = product.stock;
      product.stock += addQty;
      product.updatedAt = new Date().toISOString();
      updatedProduct = product;

      logEntry = {
        id: `log_${Date.now()}`,
        productId: product.id,
        productName: product.name,
        type: 'Restock',
        qtyChange: addQty,
        oldStock,
        newStock: product.stock,
        note: note || 'Manual restock via Inventory Panel',
        timestamp: new Date().toISOString(),
      };
      data.inventoryLogs.unshift(logEntry);
    }
  });

  if (!updatedProduct) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json({ product: updatedProduct, log: logEntry });
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  let deleted = false;

  db.update((data) => {
    const index = data.products.findIndex((p) => p.id === id);
    if (index !== -1) {
      data.products.splice(index, 1);
      deleted = true;
    }
  });

  if (!deleted) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json({ message: 'Product deleted successfully' });
});

// ==================== CUSTOMER ROUTES ====================
app.get('/api/customers', (req, res) => {
  const { search } = req.query;
  let customers = db.get('customers');

  if (search) {
    const q = (search as string).toLowerCase().trim();
    customers = customers.filter(
      (c) => c.mobile.includes(q) || c.name.toLowerCase().includes(q)
    );
  }

  return res.json(customers);
});

app.get('/api/customers/lookup/:mobile', (req, res) => {
  const { mobile } = req.params;
  const cleanMobile = mobile.trim();

  if (!cleanMobile || cleanMobile.length < 5) {
    return res.status(400).json({ error: 'Invalid mobile number' });
  }

  const customers = db.get('customers');
  let customer = customers.find((c) => c.mobile === cleanMobile);

  // Auto-register if customer does not exist
  if (!customer) {
    const newCustomer: Customer = {
      id: `cust_${Date.now()}`,
      mobile: cleanMobile,
      name: `Customer ${cleanMobile.slice(-4)}`,
      totalPurchases: 0,
      totalBills: 0,
      rewardPoints: 0,
      createdAt: new Date().toISOString(),
      lastVisit: new Date().toISOString(),
    };

    db.update((data) => {
      data.customers.unshift(newCustomer);
    });
    customer = newCustomer;
  }

  // Get active coupons for customer
  const coupons = db.get('coupons').filter(
    (cp) => (!cp.customerMobile || cp.customerMobile === cleanMobile) && !cp.isUsed
  );

  return res.json({ customer, coupons });
});

app.post('/api/customers', (req, res) => {
  const { mobile, name, email } = req.body;

  if (!mobile) {
    return res.status(400).json({ error: 'Mobile number is required' });
  }

  let customer: Customer | null = null;

  db.update((data) => {
    const existingIndex = data.customers.findIndex((c) => c.mobile === mobile);
    if (existingIndex !== -1) {
      data.customers[existingIndex].name = name || data.customers[existingIndex].name;
      data.customers[existingIndex].email = email || data.customers[existingIndex].email;
      customer = data.customers[existingIndex];
    } else {
      customer = {
        id: `cust_${Date.now()}`,
        mobile,
        name: name || `Customer ${mobile.slice(-4)}`,
        email: email || '',
        totalPurchases: 0,
        totalBills: 0,
        rewardPoints: 0,
        createdAt: new Date().toISOString(),
        lastVisit: new Date().toISOString(),
      };
      data.customers.unshift(customer);
    }
  });

  return res.json(customer);
});

app.get('/api/customers/:mobile/history', (req, res) => {
  const { mobile } = req.params;
  const bills = db.get('bills').filter((b) => b.customerMobile === mobile);
  const coupons = db.get('coupons').filter((c) => c.customerMobile === mobile);
  return res.json({ bills, coupons });
});

// ==================== BILLING ROUTES ====================
app.post('/api/bills', (req, res) => {
  const { customerMobile, customerName, items, paymentMethod, couponCode, cashierName, gstRate } = req.body;

  if (!customerMobile || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart items and customer mobile number are required' });
  }

  const products = db.get('products');

  // 1. Verify Stock availability for all items
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      return res.status(400).json({ error: `Product not found: ${item.productName || item.productId}` });
    }
    if (product.stock < item.quantity) {
      return res.status(400).json({
        error: `Insufficient stock for "${product.name}". Requested: ${item.quantity}, Available: ${product.stock}`,
      });
    }
  }

  // 2. Subtotal & Coupon Discount calculation
  let subtotal = 0;
  const billItems: BillItem[] = items.map((item) => {
    const p = products.find((prod) => prod.id === item.productId)!;
    const unitPrice = item.unitPrice || p.sellingPrice;
    const totalPrice = unitPrice * item.quantity;
    subtotal += totalPrice;

    return {
      productId: p.id,
      productName: p.name,
      category: p.category,
      barcode: p.barcode,
      quantity: item.quantity,
      unitPrice,
      totalPrice,
      unit: p.unit,
    };
  });

  // Calculate GST
  const appliedGstRate = gstRate !== undefined ? Number(gstRate) : 5;
  const gstAmount = Number(((subtotal * appliedGstRate) / 100).toFixed(2));

  // Apply Coupon if provided
  let discountAmount = 0;
  let validatedCouponCode = '';
  if (couponCode) {
    const coupons = db.get('coupons');
    const coupon = coupons.find(
      (c) => c.code.toUpperCase() === couponCode.toUpperCase() && !c.isUsed
    );

    if (coupon) {
      if (subtotal >= coupon.minPurchase) {
        if (coupon.discountType === 'percent') {
          discountAmount = Number(((subtotal * coupon.value) / 100).toFixed(2));
        } else {
          discountAmount = Math.min(coupon.value, subtotal);
        }
        validatedCouponCode = coupon.code;
      }
    }
  }

  const grandTotal = Math.max(0, Number((subtotal + gstAmount - discountAmount).toFixed(2)));

  const settings = db.get('settings');
  const billNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newBill: Bill = {
    id: `bill_${Date.now()}`,
    billNumber,
    customerMobile,
    customerName: customerName || `Customer ${customerMobile.slice(-4)}`,
    items: billItems,
    subtotal,
    gstRate: appliedGstRate,
    gstAmount,
    discountAmount,
    couponCode: validatedCouponCode || undefined,
    grandTotal,
    paymentMethod: paymentMethod || 'Cash',
    cashierName: cashierName || 'Ramesh Cashier',
    status: 'Paid',
    createdAt: new Date().toISOString(),
  };

  const triggeredLowStockAlerts: WhatsAppLog[] = [];
  let generatedLoyaltyCoupon: Coupon | null = null;
  let triggeredCouponWhatsApp: WhatsAppLog | null = null;

  db.update((data) => {
    // Save Bill
    data.bills.unshift(newBill);

    // Mark Coupon used if applied
    if (validatedCouponCode) {
      const couponToUpdate = data.coupons.find((c) => c.code === validatedCouponCode);
      if (couponToUpdate) {
        couponToUpdate.isUsed = true;
        couponToUpdate.billNumberUsed = billNumber;
      }
    }

    // Deduct stock & check low stock limits
    for (const item of items) {
      const prod = data.products.find((p) => p.id === item.productId);
      if (prod) {
        const oldStock = prod.stock;
        prod.stock -= item.quantity;
        const newStock = prod.stock;
        prod.updatedAt = new Date().toISOString();

        // Add Inventory Log
        data.inventoryLogs.unshift({
          id: `log_${Date.now()}_${prod.id}`,
          productId: prod.id,
          productName: prod.name,
          type: 'Deduction',
          qtyChange: -item.quantity,
          oldStock,
          newStock,
          referenceBillId: billNumber,
          note: `Sold in Bill #${billNumber}`,
          timestamp: new Date().toISOString(),
        });

        // Trigger WhatsApp Low Stock Alert if stock <= minStock
        if (newStock <= prod.minStock && settings.autoSendWhatsappLowStock) {
          const alertMessage = `⚠️ Low Stock Alert\n\nProduct: ${prod.name}\nAvailable Quantity: ${newStock} ${prod.unit}\nMinimum Quantity: ${prod.minStock} ${prod.unit}\n\nPlease restock immediately.`;
          const ownerPhone = settings.ownerWhatsapp || '9360226456';
          const waUrl = buildWhatsappUrl(ownerPhone, alertMessage);

          const waLog: WhatsAppLog = {
            id: `wa_low_${Date.now()}_${prod.id}`,
            recipient: ownerPhone,
            recipientType: 'Store Owner',
            messageType: 'Low Stock Alert',
            content: alertMessage,
            status: 'Sent',
            whatsappUrl: waUrl,
            timestamp: new Date().toISOString(),
          };

          data.whatsappLogs.unshift(waLog);
          triggeredLowStockAlerts.push(waLog);
        }
      }
    }

    // Update or Register Customer Profile
    let cust = data.customers.find((c) => c.mobile === customerMobile);
    if (!cust) {
      cust = {
        id: `cust_${Date.now()}`,
        mobile: customerMobile,
        name: customerName || `Customer ${customerMobile.slice(-4)}`,
        totalPurchases: 0,
        totalBills: 0,
        rewardPoints: 0,
        createdAt: new Date().toISOString(),
        lastVisit: new Date().toISOString(),
      };
      data.customers.unshift(cust);
    }

    cust.totalBills += 1;
    cust.totalPurchases += grandTotal;
    cust.rewardPoints += Math.floor(grandTotal / 100);
    cust.lastVisit = new Date().toISOString();

    // Check Coupon Loyalty Milestone (100th bill or demo threshold)
    const threshold = settings.demoQuickCouponThreshold ? 5 : settings.loyaltyThreshold;
    const is100thMilestone = cust.totalBills >= 100 || (settings.demoQuickCouponThreshold && cust.totalBills >= 5);

    if (is100thMilestone) {
      const couponCodeName = `SAVE100-${cust.mobile.slice(-4)}-${cust.totalBills}`;
      // Check if coupon already created for this milestone
      const existingMilestoneCoupon = data.coupons.find(
        (c) => c.code === couponCodeName || (c.customerMobile === cust?.mobile && c.code.startsWith('SAVE100'))
      );

      if (!existingMilestoneCoupon) {
        generatedLoyaltyCoupon = {
          id: `coup_loyalty_${Date.now()}`,
          code: couponCodeName,
          discountType: settings.loyaltyDiscountType,
          value: settings.loyaltyDiscountValue,
          minPurchase: 300,
          validTill: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          customerMobile: cust.mobile,
          isUsed: false,
          createdAt: new Date().toISOString(),
          description: `🎉 Congratulations! Loyalty Coupon for completing ${cust.totalBills} purchases!`,
        };

        data.coupons.unshift(generatedLoyaltyCoupon);

        // Auto Send WhatsApp Coupon Notification to Customer
        if (settings.autoSendWhatsappCoupon) {
          const couponMsg = `🎉 Congratulations!\n\nYou have completed ${cust.totalBills} purchases at ${settings.storeName}!\n\nCoupon Code: ${generatedLoyaltyCoupon.code}\nBenefit: ${generatedLoyaltyCoupon.value}% OFF\n\nThank you for shopping with us!`;
          const custWaUrl = buildWhatsappUrl(cust.mobile, couponMsg);

          triggeredCouponWhatsApp = {
            id: `wa_coup_${Date.now()}`,
            recipient: cust.mobile,
            recipientType: 'Customer',
            messageType: 'Coupon Notification',
            content: couponMsg,
            status: 'Sent',
            whatsappUrl: custWaUrl,
            timestamp: new Date().toISOString(),
          };

          data.whatsappLogs.unshift(triggeredCouponWhatsApp);
        }
      }
    }

    // Also Log Digital Receipt Invoice WhatsApp URL
    const invoiceMsg = `🧾 Invoice #${billNumber}\nStore: ${settings.storeName}\nAmount Paid: ₹${grandTotal.toFixed(2)}\nItems: ${billItems.length}\nPayment: ${paymentMethod}\n\nThank you for shopping with us!`;
    const invoiceWaUrl = buildWhatsappUrl(customerMobile, invoiceMsg);
    data.whatsappLogs.unshift({
      id: `wa_inv_${Date.now()}`,
      recipient: customerMobile,
      recipientType: 'Customer',
      messageType: 'Invoice Direct',
      content: invoiceMsg,
      status: 'Sent',
      whatsappUrl: invoiceWaUrl,
      timestamp: new Date().toISOString(),
    });
  });

  return res.status(201).json({
    bill: newBill,
    lowStockAlerts: triggeredLowStockAlerts,
    loyaltyCoupon: generatedLoyaltyCoupon,
    couponWhatsAppAlert: triggeredCouponWhatsApp,
  });
});

app.get('/api/bills', (req, res) => {
  const { search, cashier, startDate, endDate } = req.query;
  let bills = db.get('bills');

  if (cashier && cashier !== 'All') {
    bills = bills.filter((b) => b.cashierName === cashier);
  }

  if (search) {
    const q = (search as string).toLowerCase().trim();
    bills = bills.filter(
      (b) =>
        b.billNumber.toLowerCase().includes(q) ||
        b.customerMobile.includes(q) ||
        b.customerName.toLowerCase().includes(q)
    );
  }

  return res.json(bills);
});

app.get('/api/bills/:id', (req, res) => {
  const { id } = req.params;
  const bill = db.get('bills').find((b) => b.id === id || b.billNumber === id);
  if (!bill) {
    return res.status(404).json({ error: 'Bill not found' });
  }
  return res.json(bill);
});

// ==================== COUPONS ROUTES ====================
app.get('/api/coupons', (req, res) => {
  const { mobile } = req.query;
  let coupons = db.get('coupons');

  if (mobile) {
    coupons = coupons.filter((c) => !c.customerMobile || c.customerMobile === mobile);
  }

  return res.json(coupons);
});

app.post('/api/coupons', (req, res) => {
  const { code, discountType, value, minPurchase, validDays, customerMobile, description } = req.body;

  if (!code || value === undefined) {
    return res.status(400).json({ error: 'Coupon code and value are required' });
  }

  const days = Number(validDays) || 30;

  const newCoupon: Coupon = {
    id: `coup_${Date.now()}`,
    code: code.toUpperCase().trim(),
    discountType: discountType || 'percent',
    value: Number(value),
    minPurchase: Number(minPurchase) || 0,
    validTill: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
    customerMobile: customerMobile || undefined,
    isUsed: false,
    createdAt: new Date().toISOString(),
    description: description || 'Special Promotional Coupon',
  };

  db.update((data) => {
    data.coupons.unshift(newCoupon);
  });

  return res.status(201).json(newCoupon);
});

app.post('/api/coupons/apply', (req, res) => {
  const { code, subtotal, customerMobile } = req.body;

  if (!code) {
    return res.status(400).json({ error: 'Coupon code required' });
  }

  const coupons = db.get('coupons');
  const coupon = coupons.find((c) => c.code.toUpperCase() === code.toUpperCase().trim());

  if (!coupon) {
    return res.status(400).json({ error: 'Invalid coupon code' });
  }

  if (coupon.isUsed) {
    return res.status(400).json({ error: 'Coupon has already been used' });
  }

  if (coupon.customerMobile && customerMobile && coupon.customerMobile !== customerMobile) {
    return res.status(400).json({ error: 'This coupon belongs to a different customer' });
  }

  if (subtotal < coupon.minPurchase) {
    return res.status(400).json({
      error: `Minimum bill purchase amount of ₹${coupon.minPurchase} required to apply this coupon`,
    });
  }

  let discount = 0;
  if (coupon.discountType === 'percent') {
    discount = Number(((subtotal * coupon.value) / 100).toFixed(2));
  } else {
    discount = Math.min(coupon.value, subtotal);
  }

  return res.json({ coupon, discount });
});

// ==================== DASHBOARD & REPORTS ROUTES ====================
app.get('/api/dashboard/summary', (req, res) => {
  const bills = db.get('bills');
  const products = db.get('products');
  const customers = db.get('customers');

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  let todaySales = 0;
  let monthlySales = 0;
  let totalRevenue = 0;

  bills.forEach((b) => {
    totalRevenue += b.grandTotal;

    const billDate = new Date(b.createdAt);
    if (billDate.toISOString().split('T')[0] === todayStr) {
      todaySales += b.grandTotal;
    }

    if (billDate.getMonth() === currentMonth && billDate.getFullYear() === currentYear) {
      monthlySales += b.grandTotal;
    }
  });

  const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= p.minStock);
  const outOfStockProducts = products.filter((p) => p.stock <= 0);

  // Calculate Top Selling Products
  const productSalesMap: Record<string, { name: string; quantitySold: number; revenue: number }> = {};
  bills.forEach((b) => {
    b.items.forEach((item) => {
      if (!productSalesMap[item.productName]) {
        productSalesMap[item.productName] = { name: item.productName, quantitySold: 0, revenue: 0 };
      }
      productSalesMap[item.productName].quantitySold += item.quantity;
      productSalesMap[item.productName].revenue += item.totalPrice;
    });
  });

  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.quantitySold - a.quantitySold)
    .slice(0, 6);

  // Sales Trend over last 7 days
  const last7Days: { date: string; amount: number; billsCount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const displayDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    let amount = 0;
    let count = 0;

    bills.forEach((b) => {
      if (b.createdAt.startsWith(dateStr)) {
        amount += b.grandTotal;
        count += 1;
      }
    });

    last7Days.push({ date: displayDate, amount, billsCount: count });
  }

  // Category sales breakdown
  const categoryMap: Record<string, number> = {};
  bills.forEach((b) => {
    b.items.forEach((item) => {
      categoryMap[item.category] = (categoryMap[item.category] || 0) + item.totalPrice;
    });
  });

  const categorySales = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

  return res.json({
    todaySales,
    monthlySales,
    totalRevenue,
    totalProductsCount: products.length,
    lowStockCount: lowStockProducts.length,
    outOfStockCount: outOfStockProducts.length,
    totalCustomersCount: customers.length,
    totalBillsCount: bills.length,
    recentBills: bills.slice(0, 8),
    topProducts,
    salesTrend: last7Days,
    categorySales,
  });
});

app.get('/api/whatsapp-logs', (req, res) => {
  const logs = db.get('whatsappLogs');
  return res.json(logs);
});

app.post('/api/whatsapp-logs/send-test', (req, res) => {
  const { phone, message, messageType, recipientType } = req.body;
  const targetPhone = phone || '9360226456';
  const msg = message || '⚠️ Low Stock Alert Test Message from SuperMart POS';
  const waUrl = buildWhatsappUrl(targetPhone, msg);

  const newLog: WhatsAppLog = {
    id: `wa_test_${Date.now()}`,
    recipient: targetPhone,
    recipientType: recipientType || 'Store Owner',
    messageType: messageType || 'Low Stock Alert',
    content: msg,
    status: 'Sent',
    whatsappUrl: waUrl,
    timestamp: new Date().toISOString(),
  };

  db.update((data) => {
    data.whatsappLogs.unshift(newLog);
  });

  return res.json(newLog);
});

app.get('/api/settings', (req, res) => {
  return res.json(db.get('settings'));
});

app.put('/api/settings', (req, res) => {
  let updatedSettings: any = null;
  db.update((data) => {
    data.settings = {
      ...data.settings,
      ...req.body,
    };
    updatedSettings = data.settings;
  });
  return res.json(updatedSettings);
});

app.get('/api/reports', (req, res) => {
  const products = db.get('products');
  const bills = db.get('bills');
  const customers = db.get('customers');
  const inventoryLogs = db.get('inventoryLogs');

  const lowStockList = products.filter((p) => p.stock <= p.minStock);

  return res.json({
    products,
    bills,
    customers,
    inventoryLogs,
    lowStockList,
  });
});

// Serve Vite in development or static in production
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

 app.listen(PORT, "0.0.0.0", () => {
  console.log(`Department Store System running on http://localhost:${PORT}`);
});
}

start();
