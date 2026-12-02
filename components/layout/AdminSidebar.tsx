'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useDairy } from '@/context/DairyContext';
import {
  LayoutDashboard,
  Package,
  Milk,
  Truck,
  Wheat,
  Settings,
  Store,
  Bike,
  LogOut,
  ChevronRight,
  ShieldCheck,
  TrendingUp,
  FileSpreadsheet,
  CalendarCheck2,
  Users
} from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();
  const { orders, subscriptions, deliveryPartners, farmSettings } = useDairy();

  const pendingInstantCount = orders.filter((o) => o.type === 'instant' && o.status !== 'delivered').length;
  const activeSubsCount = subscriptions.filter((s) => s.status === 'active').length;

  const links = [
    { href: '/admin', label: 'Overview & Metrics', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'Route Dispatch', icon: Truck },
    { href: '/admin/subscriptions', label: 'Customer Subscriptions', icon: CalendarCheck2, badge: activeSubsCount },
    { href: '/admin/riders', label: 'Fleet & Delivery Boys', icon: Bike },
    { href: '/admin/customers', label: 'Customers & Orders', icon: Users },
    { href: '/admin/products', label: 'Products & Pricing', icon: Package },
    { href: '/admin/yield', label: 'Milking Harvest & QC', icon: Milk },
    { href: '/admin/cattle', label: 'Cattle Herd (RFID)', icon: () => <span className="text-base leading-none">🐄</span> },
    { href: '/admin/feed', label: 'Feed & Silage Stock', icon: Wheat },
    { href: '/admin/settings', label: 'Farm Settings & GST', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 hidden lg:flex flex-col justify-between shrink-0 min-h-[calc(100vh-80px)]">
      <div className="p-4 space-y-6">
        {/* Farm Identity Badge */}
        <div className="bg-emerald-50/80 p-3.5 rounded-2xl border border-emerald-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white border border-amber-200/60 p-1 flex items-center justify-center shadow-sm shrink-0 relative overflow-hidden">
            <Image
              src="/images/ma-logo.png"
              alt="MA Dairy Farms Logo"
              width={36}
              height={36}
              className="object-contain"
            />
          </div>
          <div className="min-w-0">
            <h3 className="font-black text-xs text-emerald-950 truncate">{farmSettings.farmName}</h3>
            <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              ERP Master Online
            </span>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 px-3">
            Operations Management
          </span>
          <nav className="space-y-1 pt-2">
            {links.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-black transition ${
                    isActive
                      ? 'bg-emerald-900 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {Boolean(item.badge && item.badge > 0) && (
                    <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Switcher */}
      <div className="p-4 border-t border-gray-100 space-y-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 px-3">
          Switch Workspace
        </span>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200"
          >
            <Store className="w-3.5 h-3.5 text-emerald-700" />
            <span>Store</span>
          </Link>
          <Link
            href="/delivery"
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200"
          >
            <Bike className="w-3.5 h-3.5 text-amber-600" />
            <span>Rider</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
