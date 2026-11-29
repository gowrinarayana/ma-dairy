'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { Product, DeliveryMode } from '@/types/dairy';
import { formatCurrency } from '@/lib/utils';
import {
  Home,
  ShoppingBag,
  Repeat,
  Zap,
  User,
  LayoutDashboard,
  Milk,
  Truck,
  Wheat,
  MapPin,
  ChevronDown,
  Sparkles,
  Search,
  Bell,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Store
} from 'lucide-react';

// Customer Components
import CustomerHome from '@/components/customer/CustomerHome';
import LiveOrderTracker from '@/components/customer/LiveOrderTracker';
import CustomerSubscriptions from '@/components/customer/CustomerSubscriptions';
import CustomerWallet from '@/components/customer/CustomerWallet';
import CartDrawer from '@/components/customer/CartDrawer';
import ProductOrderModal from '@/components/customer/ProductOrderModal';

// Admin Components
import AdminDashboard from '@/components/admin/AdminDashboard';
import AdminMilkYield from '@/components/admin/AdminMilkYield';
import AdminCattle from '@/components/admin/AdminCattle';
import AdminOrdersDispatch from '@/components/admin/AdminOrdersDispatch';
import AdminFeed from '@/components/admin/AdminFeed';
import AdminProducts from '@/components/admin/AdminProducts';

// Delivery Component
import DeliveryBoyPortal from '@/components/delivery/DeliveryBoyPortal';

export default function MobileShell() {
  const { activePortal, setActivePortal, cart, orders, customerProfile } = useDairy();
  const [customerTab, setCustomerTab] = useState<'home' | 'store' | 'tracking' | 'subscriptions' | 'account'>('home');
  const [adminTab, setAdminTab] = useState<'dashboard' | 'products' | 'yield' | 'cattle' | 'orders' | 'feed'>('dashboard');

  // Modals & Tracking
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedOrderMode, setSelectedOrderMode] = useState<DeliveryMode>('instant');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [trackedOrderId, setTrackedOrderId] = useState<string | undefined>(undefined);

  const pendingInstantCount = orders.filter((o) => o.type === 'instant' && o.status !== 'delivered').length;
  const activeOrdersCount = orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length;

  const handleOpenProduct = (product: Product, defaultMode: DeliveryMode = 'instant') => {
    setSelectedProduct(product);
    setSelectedOrderMode(defaultMode);
  };

  const handleOrderPlaced = (newOrderId: string) => {
    setTrackedOrderId(newOrderId);
    setCustomerTab('tracking');
  };

  return (
    <div className="min-h-screen w-full bg-[#f4f6f3] flex flex-col text-gray-900 selection:bg-emerald-200">
      {/* TOP NOTIFICATION BANNER - FULL SCREEN FLUID */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-xs w-full">
        {/* Top utility alert bar on laptop - FULL WIDTH */}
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
              <span className="text-emerald-300 font-bold">Available: 250ml, 500ml, 750ml, 1L, 1.5L up to 3 Litres</span>
            </div>

            <div className="flex items-center gap-4 text-emerald-200">
              <span className="flex items-center gap-1.5 font-bold">
                <Truck className="w-4 h-4 text-emerald-400" /> Insulated Van Delivery Fleet Active
              </span>
              <span>•</span>
              <span>Farm Hotline: +91 98490 12345</span>
            </div>
          </div>
        </div>

        {/* Main Navbar Bar - FULL WIDTH */}
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4 w-full">
            {/* Left: Brand Logo & Title */}
            <div className="flex items-center gap-3">
              <div 
                onClick={() => {
                  if (activePortal === 'customer') setCustomerTab('home');
                  else setAdminTab('dashboard');
                }}
                className="cursor-pointer flex items-center gap-3"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-black shadow-md shadow-emerald-700/20 shrink-0">
                  <span className="text-xl sm:text-2xl font-black">MA</span>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h1 className="font-black text-base sm:text-2xl text-gray-950 tracking-tight">
                      MA Dairy Farms
                    </h1>
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  </div>
                  <p className="text-[10px] sm:text-xs text-emerald-800 font-bold">
                    {activePortal === 'customer'
                      ? 'Pure Milk • Instant 35m, Scheduled & Subscriptions'
                      : 'Farm ERP & Operations Management System'}
                  </p>
                </div>
              </div>

              {/* Desktop Location Badge */}
              <div className="hidden lg:flex items-center gap-2.5 pl-6 ml-6 border-l border-gray-200 text-xs">
                <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Delivery Location</span>
                  <span className="font-black text-gray-900">{customerProfile.locality}</span>
                </div>
              </div>
            </div>

            {/* Desktop Center Navigation Links */}
            <nav className="hidden md:flex items-center gap-1.5 bg-gray-100/90 p-1.5 rounded-2xl border border-gray-200">
              {activePortal === 'customer' ? (
                <>
                  <button
                    onClick={() => setCustomerTab('home')}
                    className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 ${
                      customerTab === 'home' || customerTab === 'store'
                        ? 'bg-white text-emerald-950 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Store className="w-4 h-4" />
                    <span>Store Catalog</span>
                  </button>

                  <button
                    onClick={() => setCustomerTab('subscriptions')}
                    className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 ${
                      customerTab === 'subscriptions'
                        ? 'bg-white text-emerald-950 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Repeat className="w-4 h-4" />
                    <span>Daily Subscriptions</span>
                  </button>

                  <button
                    onClick={() => setCustomerTab('tracking')}
                    className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 relative ${
                      customerTab === 'tracking'
                        ? 'bg-white text-emerald-950 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    <span>Track Order</span>
                    {activeOrdersCount > 0 && (
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                    )}
                  </button>

                  <button
                    onClick={() => setCustomerTab('account')}
                    className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 ${
                      customerTab === 'account'
                        ? 'bg-white text-emerald-950 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    <span>My Account</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setAdminTab('dashboard')}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 ${
                      adminTab === 'dashboard'
                        ? 'bg-white text-emerald-950 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </button>

                  <button
                    onClick={() => setAdminTab('products')}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 ${
                      adminTab === 'products'
                        ? 'bg-white text-emerald-950 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <span>📦 Products & Catalog</span>
                  </button>

                  <button
                    onClick={() => setAdminTab('yield')}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 ${
                      adminTab === 'yield'
                        ? 'bg-white text-emerald-950 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Milk className="w-4 h-4" />
                    <span>Milk Harvest</span>
                  </button>

                  <button
                    onClick={() => setAdminTab('cattle')}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 ${
                      adminTab === 'cattle'
                        ? 'bg-white text-emerald-950 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <span>🐄 Cattle Herd</span>
                  </button>

                  <button
                    onClick={() => setAdminTab('orders')}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 relative ${
                      adminTab === 'orders'
                        ? 'bg-white text-emerald-950 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    <span>Dispatch Routes</span>
                    {pendingInstantCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center">
                        {pendingInstantCount}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setAdminTab('feed')}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center gap-2 ${
                      adminTab === 'feed'
                        ? 'bg-white text-emerald-950 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Wheat className="w-4 h-4" />
                    <span>Feed Stock</span>
                  </button>
                </>
              )}
            </nav>

            {/* Right: Portal Switcher & Basket */}
            <div className="flex items-center gap-3">
              {/* Role Switcher Pill */}
              <div className="flex bg-gray-100 p-1.5 rounded-2xl border border-gray-200">
                <button
                  onClick={() => setActivePortal('customer')}
                  className={`px-3 sm:px-4 py-2 rounded-xl font-black text-xs sm:text-sm transition flex items-center gap-1.5 ${
                    activePortal === 'customer'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span>📱 Customer Store</span>
                </button>

                <button
                  onClick={() => setActivePortal('admin')}
                  className={`px-3 sm:px-4 py-2 rounded-xl font-black text-xs sm:text-sm transition flex items-center gap-1.5 ${
                    activePortal === 'admin'
                      ? 'bg-amber-500 text-gray-950 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span>🚜 Farm ERP</span>
                  {pendingInstantCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center">
                      {pendingInstantCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActivePortal('delivery')}
                  className={`px-3 sm:px-4 py-2 rounded-xl font-black text-xs sm:text-sm transition flex items-center gap-1.5 ${
                    activePortal === 'delivery'
                      ? 'bg-emerald-950 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span>🚴 Delivery Boy</span>
                  {pendingInstantCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-amber-400 text-gray-950 text-[9px] font-black flex items-center justify-center animate-pulse">
                      {pendingInstantCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Basket / Cart Button */}
              {activePortal === 'customer' && (
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative p-2.5 sm:px-5 sm:py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white shadow-md shadow-emerald-700/20 active:scale-95 transition flex items-center gap-2"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span className="hidden sm:inline text-sm font-black">Basket</span>
                  {cart.length > 0 && (
                    <span className="sm:relative absolute -top-1.5 -right-1.5 sm:top-0 sm:right-0 w-5 h-5 rounded-full bg-amber-400 text-gray-950 font-black text-xs flex items-center justify-center">
                      {cart.reduce((sum, i) => sum + i.quantity, 0)}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA - 100% FULL SCREEN WIDTH OCCUPIED */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-6">
        {/* CUSTOMER PORTAL VIEWS */}
        {activePortal === 'customer' && (
          <div className="w-full">
            {(customerTab === 'home' || customerTab === 'store') && (
              <CustomerHome
                onSelectProduct={handleOpenProduct}
                onNavigateTab={(tab) => {
                  if (tab === 'subscriptions') setCustomerTab('subscriptions');
                  if (tab === 'tracking') setCustomerTab('tracking');
                }}
              />
            )}

            {customerTab === 'tracking' && (
              <LiveOrderTracker
                orderId={trackedOrderId}
                onSelectOrder={(id) => setTrackedOrderId(id)}
              />
            )}

            {customerTab === 'subscriptions' && (
              <CustomerSubscriptions
                onNewSubscription={() => setCustomerTab('home')}
              />
            )}

            {customerTab === 'account' && <CustomerWallet />}
          </div>
        )}

        {/* ADMIN FARM ERP VIEWS */}
        {activePortal === 'admin' && (
          <div className="w-full">
            {adminTab === 'dashboard' && (
              <AdminDashboard
                onNavigateTab={(tab) => {
                  if (tab === 'products') setAdminTab('products');
                  if (tab === 'yield') setAdminTab('yield');
                  if (tab === 'cattle') setAdminTab('cattle');
                  if (tab === 'orders') setAdminTab('orders');
                  if (tab === 'feed') setAdminTab('feed');
                }}
              />
            )}

            {adminTab === 'products' && <AdminProducts />}

            {adminTab === 'yield' && <AdminMilkYield />}

            {adminTab === 'cattle' && <AdminCattle />}

            {adminTab === 'orders' && <AdminOrdersDispatch />}

            {adminTab === 'feed' && <AdminFeed />}
          </div>
        )}

        {/* DELIVERY BOY PARTNER PORTAL VIEW */}
        {activePortal === 'delivery' && (
          <div className="w-full">
            <DeliveryBoyPortal />
          </div>
        )}
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR (Visible ONLY on mobile screens < 768px, hidden on Laptop) */}
      <nav aria-label="Mobile Navigation" className="md:hidden sticky bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-3 py-2 flex items-center justify-around shrink-0 shadow-lg">
        {activePortal === 'customer' ? (
          <>
            <button
              onClick={() => setCustomerTab('home')}
              className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition ${
                customerTab === 'home' ? 'text-emerald-800 font-black' : 'text-gray-500'
              }`}
            >
              <Home className={`w-5 h-5 ${customerTab === 'home' ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[10px]">Store</span>
            </button>

            <button
              onClick={() => setCustomerTab('subscriptions')}
              className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition ${
                customerTab === 'subscriptions' ? 'text-emerald-800 font-black' : 'text-gray-500'
              }`}
            >
              <Repeat className={`w-5 h-5 ${customerTab === 'subscriptions' ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[10px]">Daily Sub</span>
            </button>

            <button
              onClick={() => setCustomerTab('tracking')}
              className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition relative ${
                customerTab === 'tracking' ? 'text-emerald-800 font-black' : 'text-gray-500'
              }`}
            >
              <Truck className={`w-5 h-5 ${customerTab === 'tracking' ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[10px]">Track</span>
              {activeOrdersCount > 0 && (
                <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              )}
            </button>

            <button
              onClick={() => setCustomerTab('account')}
              className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl transition ${
                customerTab === 'account' ? 'text-emerald-800 font-black' : 'text-gray-500'
              }`}
            >
              <User className={`w-5 h-5 ${customerTab === 'account' ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[10px]">Account</span>
            </button>
          </>
        ) : activePortal === 'admin' ? (
          <>
            <button
              onClick={() => setAdminTab('dashboard')}
              className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition ${
                adminTab === 'dashboard' ? 'text-emerald-800 font-black' : 'text-gray-500'
              }`}
            >
              <LayoutDashboard className={`w-5 h-5 ${adminTab === 'dashboard' ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[10px]">Dashboard</span>
            </button>

            <button
              onClick={() => setAdminTab('products')}
              className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition ${
                adminTab === 'products' ? 'text-emerald-800 font-black' : 'text-gray-500'
              }`}
            >
              <span className="text-base leading-none">📦</span>
              <span className="text-[10px]">Products</span>
            </button>

            <button
              onClick={() => setAdminTab('yield')}
              className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition ${
                adminTab === 'yield' ? 'text-emerald-800 font-black' : 'text-gray-500'
              }`}
            >
              <Milk className={`w-5 h-5 ${adminTab === 'yield' ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[10px]">Yield</span>
            </button>

            <button
              onClick={() => setAdminTab('orders')}
              className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition relative ${
                adminTab === 'orders' ? 'text-emerald-800 font-black' : 'text-gray-500'
              }`}
            >
              <Truck className={`w-5 h-5 ${adminTab === 'orders' ? 'stroke-[2.5]' : ''}`} />
              <span className="text-[10px]">Dispatch</span>
              {pendingInstantCount > 0 && (
                <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              )}
            </button>
          </>
        ) : (
          <div className="w-full text-center py-1">
            <span className="text-xs font-black text-emerald-900">
              🚴 Delivery Partner Mobile Active
            </span>
          </div>
        )}
      </nav>

      {/* POPUP MODALS */}
      <ProductOrderModal
        key={selectedProduct ? selectedProduct.id + selectedOrderMode : 'empty'}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        defaultMode={selectedOrderMode}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderPlaced={handleOrderPlaced}
      />
    </div>
  );
}
