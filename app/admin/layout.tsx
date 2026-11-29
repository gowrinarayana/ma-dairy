'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import AdminNav from '@/components/layout/AdminNav';
import { ShieldCheck, Lock, User, AlertCircle, LogOut } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ma_dairy_admin_auth_v1');
      if (saved === 'true') {
        setIsAdminAuthenticated(true);
      }
    } catch {
      // ignore
    }
    setCheckedAuth(true);
  }, []);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (username.trim().toLowerCase() === 'madairy@gmail.com' && password.trim() === 'admin@raju') {
      setIsAdminAuthenticated(true);
      try {
        localStorage.setItem('ma_dairy_admin_auth_v1', 'true');
      } catch {
        // ignore
      }
    } else {
      setError('Invalid Admin Email or Password.');
    }
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    setUsername('');
    setPassword('');
    try {
      localStorage.removeItem('ma_dairy_admin_auth_v1');
    } catch {
      // ignore
    }
  };

  if (!checkedAuth) {
    return null;
  }

  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen w-full flex flex-col bg-[#f4f6f3]">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xl w-full max-w-md space-y-6">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-emerald-900 text-white flex items-center justify-center mx-auto shadow-lg">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-gray-950">Farm Admin ERP Login</h2>
              <p className="text-xs text-gray-500">
                Authorized access only. Sign in to manage products, routes, riders, orders & farm operations.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Admin Email</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="madairy@gmail.com"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs sm:text-sm font-bold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Admin Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs sm:text-sm font-bold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-2xl text-xs sm:text-sm font-black shadow-md active:scale-95 transition"
              >
                Unlock Admin ERP
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#f4f6f3]">
      <Navbar />

      <div className="flex-1 flex w-full">
        {/* Desktop Enterprise Sidebar */}
        <AdminSidebar />

        {/* Content View */}
        <main className="flex-1 w-full px-4 sm:px-8 lg:px-10 py-6 overflow-y-auto">
          <div className="flex justify-end mb-3">
            <button
              onClick={handleAdminLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-gray-700 text-xs font-bold shadow-xs transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Admin</span>
            </button>
          </div>

          {/* Mobile Top Scroller (Visible on tablets & mobile, hidden on lg screens) */}
          <div className="block lg:hidden">
            <AdminNav />
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
