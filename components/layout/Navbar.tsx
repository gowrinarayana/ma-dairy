'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useDairy } from '@/context/DairyContext';
import {
  Truck,
  Store,
  LayoutDashboard,
  Bike,
  ShoppingBag,
  MapPin,
  Sparkles,
  Repeat,
  ShieldCheck,
  UserCheck,
  Navigation,
  Loader2
} from 'lucide-react';

interface NavbarProps {
  onOpenCart?: () => void;
}

export default function Navbar({ onOpenCart }: NavbarProps) {
  const pathname = usePathname();
  const { cart, orders, customerProfile, detectLiveLocation, userSession, setUserSession } = useDairy();

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const pendingOrdersCount = orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length;
  const isCustomer = !pathname.startsWith('/admin') && !pathname.startsWith('/delivery');
  const isAdmin = pathname.startsWith('/admin');
  const isDelivery = pathname.startsWith('/delivery');

  const currentRoleName = isAdmin
    ? 'Admin (Operations Chief)'
    : isDelivery
    ? 'Delivery Partner (On Duty)'
    : customerProfile.isLoggedIn && customerProfile.name
    ? `${customerProfile.name} (Member)`
    : 'Guest (Sign In)';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-xs w-full">
      {/* Top Banner Alert */}
      <div className="bg-emerald-950 text-emerald-100 text-[11px] sm:text-xs py-2 px-4 sm:px-8 lg:px-12 w-full hidden md:block">
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-2 font-black text-amber-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              Fresh Morning Milking Batch Done (4:30 AM)
            </span>
            <span>•</span>
            <span>Direct Farm Chilled at 4°C within 15 mins</span>
            <span>•</span>
            <span className="text-emerald-300 font-bold">250ml, 500ml, 750ml, 1L, 1.5L up to 3 Litres</span>
          </div>

          <div className="flex items-center gap-4 text-emerald-200">
            <span className="flex items-center gap-1.5 font-bold">
              <Truck className="w-4 h-4 text-emerald-400" /> Insulated Van Delivery Fleet Active
            </span>
            <span>•</span>
            <a
              href="https://wa.me/918985938548"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-300 font-bold transition flex items-center gap-1"
            >
              Farm WhatsApp: +91 8985938548
            </a>
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="w-full px-3 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4 w-full">
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href={isAdmin ? '/admin' : isDelivery ? '/delivery' : '/'}
              onClick={(e) => {
                const targetHref = isAdmin ? '/admin' : isDelivery ? '/delivery' : '/';
                if (pathname === targetHref) {
                  e.preventDefault();
                  window.location.reload();
                }
              }}
              className="cursor-pointer flex items-center gap-2 sm:gap-3 min-w-0"
            >
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white border border-amber-200/60 p-0.5 sm:p-1 flex items-center justify-center font-black shadow-sm shrink-0 relative overflow-hidden">
                <Image
                  src="/images/ma-logo.png"
                  alt="MA Dairy Farms Logo"
                  width={48}
                  height={48}
                  className="object-contain"
                  priority
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <h1 className="font-black text-sm sm:text-2xl text-gray-950 tracking-tight truncate">
                    MA Dairy Farms
                  </h1>
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 shrink-0" />
                </div>
                <p className="text-[9px] sm:text-xs text-emerald-800 font-bold truncate hidden xs:block">
                  {isAdmin
                    ? 'Farm ERP & Operations'
                    : isDelivery
                    ? 'Delivery Partner Logistics'
                    : 'Pure Desi Milk • Doorstep Fresh'}
                </p>
              </div>
            </Link>

            {/* Live Location Detector Badge (Customer view) */}
            {isCustomer && (
              <div className="hidden md:flex items-center gap-2 pl-4 ml-4 sm:pl-6 sm:ml-6 border-l border-gray-200 text-xs shrink-0">
                <button
                  type="button"
                  onClick={detectLiveLocation}
                  disabled={customerProfile.isDetectingLocation}
                  className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-950 transition active:scale-95"
                  title="Detect My Live GPS Location"
                >
                  <div className="w-6 h-6 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
                    {customerProfile.isDetectingLocation ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Navigation className="w-3.5 h-3.5 group-hover:rotate-45 transition" />
                    )}
                  </div>
                  <div className="text-left">
                    <span className="text-[9px] text-emerald-700 font-bold uppercase block leading-none flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Live GPS
                    </span>
                    <span className="font-black text-xs text-gray-900 truncate max-w-[120px] sm:max-w-[160px] block leading-tight">
                      {customerProfile.locality || 'Detect Location'}
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Center Links (Customer View) */}
          {isCustomer && (
            <nav className="hidden md:flex items-center gap-1.5 bg-gray-100/90 p-1.5 rounded-2xl border border-gray-200">
              <Link
                href="/"
                className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 ${
                  pathname === '/'
                    ? 'bg-white text-emerald-950 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Store className="w-4 h-4" />
                <span>Store Catalog</span>
              </Link>

              <Link
                href="/subscriptions"
                className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 ${
                  pathname === '/subscriptions'
                    ? 'bg-white text-emerald-950 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Repeat className="w-4 h-4" />
                <span>Daily Subscriptions</span>
              </Link>

              <Link
                href="/tracking"
                className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 relative ${
                  pathname === '/tracking'
                    ? 'bg-white text-emerald-950 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Truck className="w-4 h-4" />
                <span>Track Orders</span>
                {pendingOrdersCount > 0 && (
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                )}
              </Link>

              <Link
                href="/account"
                className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 ${
                  pathname === '/account'
                    ? 'bg-white text-emerald-950 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>My Wallet</span>
              </Link>
            </nav>
          )}

          {/* Right: Portal Actions & Account */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Active Session Badge */}
            <Link
              href={isCustomer ? '/account' : isAdmin ? '/admin' : '/delivery'}
              className="hidden xl:flex items-center gap-2 bg-gray-50 hover:bg-emerald-50 border border-gray-200 px-3 py-1.5 rounded-xl text-xs transition"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="font-bold text-gray-700">{currentRoleName}</span>
            </Link>

            {/* Basket Button (Customer Store only) */}
            {isCustomer && onOpenCart && (
              <button
                onClick={onOpenCart}
                className="relative p-2 sm:px-5 sm:py-2.5 rounded-xl sm:rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm active:scale-95 transition flex items-center gap-1.5"
                aria-label="Open Cart"
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline text-sm font-black">Basket</span>
                {totalCartCount > 0 && (
                  <span className="absolute -top-1 -right-1 sm:relative sm:top-0 sm:right-0 bg-amber-400 text-gray-950 text-[10px] sm:text-xs font-black w-4 h-4 sm:w-6 sm:h-6 rounded-full flex items-center justify-center shadow-xs">
                    {totalCartCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
