'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDairy } from '@/context/DairyContext';
import {
  LayoutDashboard,
  Package,
  Milk,
  Truck,
  Wheat,
  Settings,
  CalendarCheck2,
  Bike,
  Users
} from 'lucide-react';

export default function AdminNav() {
  const pathname = usePathname();
  const { orders, subscriptions } = useDairy();
  const pendingInstantCount = orders.filter((o) => o.type === 'instant' && o.status !== 'delivered').length;
  const activeSubsCount = subscriptions.filter((s) => s.status === 'active').length;

  const tabs = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'Route Dispatch', icon: Truck },
    { href: '/admin/subscriptions', label: 'Subscriptions', icon: CalendarCheck2, badge: activeSubsCount },
    { href: '/admin/riders', label: 'Delivery Boys', icon: Bike },
    { href: '/admin/customers', label: 'Customers', icon: Users },
    { href: '/admin/products', label: 'Products & Catalog', icon: Package },
    { href: '/admin/yield', label: 'Milking Harvest', icon: Milk },
    { href: '/admin/cattle', label: 'Cattle Herd', icon: () => <span className="text-base leading-none">🐄</span> },
    { href: '/admin/feed', label: 'Feed Stock', icon: Wheat },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-full bg-white p-2 rounded-2xl border border-gray-200 shadow-xs mb-6 overflow-x-auto">
      <div className="flex items-center gap-1.5 min-w-max">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 relative ${
                isActive
                  ? 'bg-emerald-900 text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {Boolean(tab.badge && tab.badge > 0) && (
                <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center animate-pulse">
                  {tab.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
