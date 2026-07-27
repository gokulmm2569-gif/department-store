import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navigation } from './components/Navigation';
import { LowStockNotificationModal } from './components/LowStockNotificationModal';
import { WhatsAppDrawer } from './components/WhatsAppDrawer';

import { DashboardPage } from './pages/DashboardPage';
import { POSBillingPage } from './pages/POSBillingPage';
import { ProductsPage } from './pages/ProductsPage';
import { CustomersPage } from './pages/CustomersPage';
import { BillsHistoryPage } from './pages/BillsHistoryPage';
import { CouponsPage } from './pages/CouponsPage';
import { ReportsPage } from './pages/ReportsPage';
import { WhatsAppLogsPage } from './pages/WhatsAppLogsPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';

import { productApi, dashboardApi } from './services/api';
import { Product } from './types';

const MainApp: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [ownerPhone, setOwnerPhone] = useState('9360226456');

  // Modals
  const [isLowStockModalOpen, setIsLowStockModalOpen] = useState(false);
  const [isWhatsAppDrawerOpen, setIsWhatsAppDrawerOpen] = useState(false);

  const checkLowStock = async () => {
    try {
      const products = await productApi.getAll();
      const lowStock = products.filter((p) => p.stock <= p.minStock);
      setLowStockProducts(lowStock);

      const settings = await dashboardApi.getSettings();
      if (settings?.ownerWhatsapp) {
        setOwnerPhone(settings.ownerWhatsapp);
      }
    } catch (err) {
      console.error('Failed to load low stock products:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      checkLowStock();
    }
  }, [isAuthenticated, activeTab]);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Header Navigation */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lowStockCount={lowStockProducts.length}
        onOpenLowStockModal={() => setIsLowStockModalOpen(true)}
        onOpenWhatsAppDrawer={() => setIsWhatsAppDrawerOpen(true)}
      />

      {/* Main Content Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <DashboardPage
            onNavigateToPOS={() => setActiveTab('pos')}
            onNavigateToLowStock={() => setIsLowStockModalOpen(true)}
          />
        )}
        {activeTab === 'pos' && (
          <POSBillingPage onBillGenerated={checkLowStock} />
        )}
        {activeTab === 'products' && <ProductsPage />}
        {activeTab === 'customers' && <CustomersPage />}
        {activeTab === 'bills' && <BillsHistoryPage />}
        {activeTab === 'coupons' && <CouponsPage />}
        {activeTab === 'reports' && <ReportsPage />}
        {activeTab === 'whatsapp' && <WhatsAppLogsPage />}
        {activeTab === 'settings' && <SettingsPage />}
      </main>

      {/* Low Stock Alerts Modal */}
      <LowStockNotificationModal
        isOpen={isLowStockModalOpen}
        onClose={() => setIsLowStockModalOpen(false)}
        lowStockProducts={lowStockProducts}
        ownerPhone={ownerPhone}
        onRestocked={checkLowStock}
      />

      {/* WhatsApp Logs Drawer */}
      <WhatsAppDrawer
        isOpen={isWhatsAppDrawerOpen}
        onClose={() => setIsWhatsAppDrawerOpen(false)}
        ownerPhone={ownerPhone}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
