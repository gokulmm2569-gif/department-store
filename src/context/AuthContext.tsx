import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_ADMIN: User = {
  id: 'usr_1',
  name: 'Store Admin',
  email: 'admin@store.com',
  role: 'admin',
  phone: '9360226456',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('store_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_ADMIN;
      }
    }
    return DEFAULT_ADMIN;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('store_token') || 'demo_token_123';
  });

  const login = (userData: User, userToken: string) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('store_user', JSON.stringify(userData));
    localStorage.setItem('store_token', userToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('store_user');
    localStorage.removeItem('store_token');
  };

  const switchRole = (role: UserRole) => {
    if (!user) return;
    const roleNames: Record<UserRole, string> = {
      admin: 'Store Admin',
      cashier: 'Ramesh Cashier',
      owner: 'Store Owner',
    };
    const updatedUser: User = {
      ...user,
      role,
      name: roleNames[role],
    };
    setUser(updatedUser);
    localStorage.setItem('store_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        switchRole,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
