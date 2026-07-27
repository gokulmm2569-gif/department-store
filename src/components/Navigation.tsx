import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  Receipt,
  Ticket,
  BarChart3,
  MessageSquare,
  Settings,
  AlertTriangle,
  UserCheck,
  LogOut,
  Store,
} from 'lucide-react';
import { UserRole } from '../types';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  lowStockCount: number;
  onOpenLowStockModal: () => void;
  onOpenWhatsAppDrawer: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  lowStockCount,
  onOpenLowStockModal,
  onOpenWhatsAppDrawer,
}) => {
  const { user, switchRole, logout } = useAuth();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pos', label: 'POS Counter', icon: ShoppingCart, highlight: true },
    { id: 'products', label: 'Inventory & Products', icon: Package },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'bills', label: 'Billing History', icon: Receipt },
    { id: 'coupons', label: 'Coupons', icon: Ticket },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'whatsapp', label: 'WhatsApp Logs', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Store Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-slate-100 text-base leading-snug tracking-tight">
                SUPERMART
              </h1>
              <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider block">
                POS & Inventory
              </span>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : item.highlight
                      ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center gap-3">
            {/* Low Stock Alert Bell/Button */}
            <button
              onClick={onOpenLowStockModal}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                lowStockCount > 0
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 animate-pulse'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
              title="Low Stock Alerts"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Low Stock</span>
              {lowStockCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px]">
                  {lowStockCount}
                </span>
              )}
            </button>

            {/* WhatsApp Drawer Trigger */}
            <button
              onClick={onOpenWhatsAppDrawer}
              className="p-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg transition-colors"
              title="WhatsApp Automation Logs"
            >
              <MessageSquare className="w-4 h-4" />
            </button>

            {/* Role Switcher & User Profile */}
            <div className="relative">
              <button
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-left transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                  {user?.name.charAt(0) || 'A'}
                </div>
                <div className="hidden sm:block text-xs">
                  <p className="font-semibold text-slate-200 leading-tight">{user?.name}</p>
                  <p className="text-[10px] text-indigo-400 capitalize font-mono">{user?.role}</p>
                </div>
                <UserCheck className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-2 z-50 text-xs text-slate-200 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1.5 border-b border-slate-700 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    Switch Active Role
                  </div>
                  <button
                    onClick={() => {
                      switchRole('admin');
                      setRoleMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-slate-700 flex items-center justify-between ${
                      user?.role === 'admin' ? 'text-indigo-400 font-semibold' : ''
                    }`}
                  >
                    <span>Store Admin</span>
                    {user?.role === 'admin' && <span className="text-xs">✓</span>}
                  </button>
                  <button
                    onClick={() => {
                      switchRole('cashier');
                      setRoleMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-slate-700 flex items-center justify-between ${
                      user?.role === 'cashier' ? 'text-indigo-400 font-semibold' : ''
                    }`}
                  >
                    <span>Ramesh Cashier</span>
                    {user?.role === 'cashier' && <span className="text-xs">✓</span>}
                  </button>
                  <button
                    onClick={() => {
                      switchRole('owner');
                      setRoleMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-slate-700 flex items-center justify-between ${
                      user?.role === 'owner' ? 'text-indigo-400 font-semibold' : ''
                    }`}
                  >
                    <span>Store Owner</span>
                    {user?.role === 'owner' && <span className="text-xs">✓</span>}
                  </button>

                  <div className="border-t border-slate-700 my-1"></div>
                  <button
                    onClick={() => {
                      logout();
                      setRoleMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-rose-400 hover:bg-rose-500/10 flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="lg:hidden flex items-center gap-1 overflow-x-auto py-2 border-t border-slate-800 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
