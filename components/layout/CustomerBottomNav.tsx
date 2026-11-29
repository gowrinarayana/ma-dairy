'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDairy } from '@/context/DairyContext';
import {
  Home,
  Repeat,
  Truck,
  User
} from 'lucide-react';

export default function CustomerBottomNav() {
  const pathname = usePathname();
  const { orders } = useDairy();
  const activeOrdersCount = orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length;

  return (
    <nav aria-label="Customer Navigation" className="md:hidden sticky bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-3 py-2 flex items-center justify-around shrink-0 shadow-lg">
      <Link
        href="/"
        className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition ${
          pathname === '/' ? 'text-emerald-800 font-black' : 'text-gray-500'
        }`}
      >
        <Home className={`w-5 h-5 ${pathname === '/' ? 'stroke-[2.5]' : ''}`} />
        <span className="text-[10px]">Store</span>
      </Link>

      <Link
        href="/subscriptions"
        className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition ${
          pathname === '/subscriptions' ? 'text-emerald-800 font-black' : 'text-gray-500'
        }`}
      >
        <Repeat className={`w-5 h-5 ${pathname === '/subscriptions' ? 'stroke-[2.5]' : ''}`} />
        <span className="text-[10px]">Daily Sub</span>
      </Link>

      <Link
        href="/tracking"
        className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition relative ${
          pathname === '/tracking' ? 'text-emerald-800 font-black' : 'text-gray-500'
        }`}
      >
        <Truck className={`w-5 h-5 ${pathname === '/tracking' ? 'stroke-[2.5]' : ''}`} />
        <span className="text-[10px]">Track</span>
        {activeOrdersCount > 0 && (
          <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-amber-500 animate-ping" />
        )}
      </Link>

      <Link
        href="/account"
        className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition ${
          pathname === '/account' ? 'text-emerald-800 font-black' : 'text-gray-500'
        }`}
      >
        <User className={`w-5 h-5 ${pathname === '/account' ? 'stroke-[2.5]' : ''}`} />
        <span className="text-[10px]">Account</span>
      </Link>
    </nav>
  );
}
