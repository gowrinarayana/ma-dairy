'use client';

import React, { useState, useEffect } from 'react';
import { useDairy } from '@/context/DairyContext';
import { formatCurrency, matchesOrderDate, isOrderForFutureDate, getEffectiveDeliverySlotLabel } from '@/lib/utils';
import { getRiderLoadSummary } from '@/lib/dispatch-algorithm';
import { Order, OrderStatus } from '@/types/dairy';
import {
  Truck,
  Phone,
  MapPin,
  CheckCircle2,
  Clock,
  Zap,
  Calendar,
  Repeat,
  Navigation,
  ShieldCheck,
  IndianRupee,
  AlertCircle,
  PackageCheck,
  ChevronRight,
  UserCheck,
  Power,
  Lock,
  LogOut,
  User
} from 'lucide-react';
import { triggerConfetti } from '@/lib/confetti';

export default function DeliveryBoyPortal() {
  const {
    orders,
    products,
    subscriptions,
    routes,
    deliveryPartners,
    markOrderDeliveredByRider,
    updateRiderDutyStatus,
    setRiderSignInStatus,
    updateOrderStatus
  } = useDairy();

  // Authentication State for Delivery Boy
  const [authenticatedRiderId, setAuthenticatedRiderId] = useState<string | null>(null);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Portal State
  const [activeTab, setActiveTab] = useState<'pending' | 'completed' | 'subscriptions'>('pending');
  const [slotFilter, setSlotFilter] = useState<'all' | 'instant' | 'morning' | 'evening'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'yesterday' | 'custom'>('all');
  const [customDate, setCustomDate] = useState<string>('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [bottlesCollected, setBottlesCollected] = useState<number>(0);
  const [showOtpModal, setShowOtpModal] = useState(false);

  // Load saved session from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ma_dairy_authenticated_rider_id');
      if (saved && deliveryPartners.some((r) => r.id === saved)) {
        setAuthenticatedRiderId(saved);
      }
    } catch (e) {
      // ignore
    }
  }, [deliveryPartners]);

  const currentRider = deliveryPartners.find((r) => r.id === authenticatedRiderId);

  // STRICT ISOLATION: Filter ONLY today's orders assigned to THIS rider (exclude future/tomorrow orders)
  const pendingOrders = orders.filter(
    (o) =>
      o.deliveryAgent?.name === currentRider?.name &&
      o.status !== 'delivered' &&
      o.status !== 'cancelled' &&
      !isOrderForFutureDate(o)
  );

  const completedOrders = orders.filter(
    (o) =>
      o.deliveryAgent?.name === currentRider?.name &&
      o.status === 'delivered'
  );

  // Routes assigned to this rider (supports multi-route)
  const riderRouteIds =
    currentRider?.assignedRouteIds && currentRider.assignedRouteIds.length > 0
      ? currentRider.assignedRouteIds
      : currentRider?.assignedRouteId
      ? [currentRider.assignedRouteId]
      : [];
  const currentRoutes = routes.filter((r) => riderRouteIds.includes(r.id));
  const currentRoute = currentRoutes[0] || routes[0];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const matched = deliveryPartners.find(
      (r) =>
        (r.username || r.name.toLowerCase().replace(/\s+/g, '')).toLowerCase() ===
          usernameInput.trim().toLowerCase() &&
        (r.password || '123') === passwordInput.trim()
    );

    if (matched) {
      setAuthenticatedRiderId(matched.id);
      localStorage.setItem('ma_dairy_authenticated_rider_id', matched.id);
      setRiderSignInStatus(matched.id, true);
      triggerConfetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
    } else {
      setLoginError('Invalid Username or Password. Please contact farm admin.');
    }
  };

  const handleLogout = () => {
    if (authenticatedRiderId) {
      setRiderSignInStatus(authenticatedRiderId, false);
    }
    setAuthenticatedRiderId(null);
    localStorage.removeItem('ma_dairy_authenticated_rider_id');
    setUsernameInput('');
    setPasswordInput('');
  };

  const handleStartDelivery = (order: Order) => {
    if (!currentRider) return;
    updateOrderStatus(order.id, 'out_for_delivery', `Rider ${currentRider.name} started navigation`);
  };

  const handleOpenDeliveryComplete = (order: Order) => {
    setSelectedOrder(order);
    setOtpInput('');
    setOtpError('');
    setBottlesCollected(0);
    setShowOtpModal(true);
  };

  const handleConfirmDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !currentRider) return;

    // Strict Delivery Security OTP verification generated when customer placed order
    const expectedOtp = selectedOrder.deliveryOtp || selectedOrder.phone.replace(/\D/g, '').slice(-4) || '1234';

    if (otpInput.trim() !== expectedOtp) {
      setOtpError(`Incorrect OTP! Please ask the customer for the 4-digit Delivery Security OTP shown in their tracking screen.`);
      return;
    }

    markOrderDeliveredByRider(
      selectedOrder.id,
      `Delivered by ${currentRider.name} • OTP Verified (${expectedOtp})${bottlesCollected > 0 ? ` • Collected ${bottlesCollected} Empty Glass Bottle(s)` : ''}`,
      currentRider.id
    );

    triggerConfetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 }
    });

    setShowOtpModal(false);
    setSelectedOrder(null);
  };

  const toggleDutyStatus = () => {
    if (!currentRider) return;
    const nextStatus = currentRider.status === 'on_duty' ? 'off_duty' : 'on_duty';
    updateRiderDutyStatus(currentRider.id, nextStatus);
  };

  // If not logged in, render secure Login Screen
  if (!currentRider) {
    return (
      <div className="w-full max-w-md mx-auto my-8 space-y-6">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xl space-y-5">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-3xl mx-auto shadow-sm">
              🚴
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950">Delivery Boy Portal</h2>
            <p className="text-xs text-gray-500">
              Sign in with credentials issued by MA Dairy Farm Admin to access your assigned orders.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Username / Rider ID</label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. kiran"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs sm:text-sm font-bold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs sm:text-sm font-bold text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl text-xs sm:text-sm font-black shadow-md shadow-emerald-700/25 active:scale-95 transition"
            >
              Sign In to Delivery App
            </button>
          </form>

          <p className="text-[11px] text-gray-500 text-center">
            {deliveryPartners.length === 0
              ? 'No riders registered yet. Farm Admin can create rider credentials in Admin → Riders.'
              : 'Enter the Rider ID and Password issued by Farm Admin.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16 w-full max-w-4xl mx-auto">
      {/* RIDER AUTHENTICATED PROFILE BAR */}
      <div className="bg-gradient-to-r from-emerald-900 to-teal-950 text-white p-5 sm:p-6 rounded-3xl shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600/60 border border-emerald-400/40 flex items-center justify-center font-black text-2xl text-emerald-100 shadow-md">
            🚴
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black">{currentRider.name}</h2>
              <span
                className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                  currentRider.status === 'on_duty'
                    ? 'bg-emerald-400 text-emerald-950 animate-pulse'
                    : 'bg-gray-600 text-gray-200'
                }`}
              >
                {currentRider.status === 'on_duty' ? '● On Duty' : '○ Off Duty'}
              </span>
            </div>
            <p className="text-xs text-emerald-200 mt-0.5">
              Rider ID: <strong>{currentRider.username}</strong> • Vehicle: <strong>{currentRider.vehicleNo}</strong> ({currentRider.vehicleType === 'van' ? 'Chilled Van' : 'Express Bike'})
            </p>
            <p className="text-[11px] text-emerald-300">
              Assigned Routes:{' '}
              <strong>
                {currentRoutes.length > 0
                  ? currentRoutes.map((r) => `${r.routeCode} (${r.routeName})`).join(' • ')
                  : 'No Route Assigned'}
              </strong>
            </p>
          </div>
        </div>

        {/* Duty Toggle & Logout */}
        <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
          <button
            onClick={toggleDutyStatus}
            className={`flex items-center gap-1.5 text-xs font-black px-3.5 py-2 rounded-xl transition ${
              currentRider.status === 'on_duty'
                ? 'bg-rose-500 hover:bg-rose-600 text-white'
                : 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{currentRider.status === 'on_duty' ? 'Go Off Duty' : 'Go On Duty'}</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 transition"
            title="Sign out of rider portal"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* ISOLATED METRIC CARDS FOR THIS RIDER */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[10px] text-gray-400 font-black uppercase block">My Assigned Drops</span>
          <strong className="text-2xl font-black text-amber-600">{pendingOrders.length}</strong>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[10px] text-gray-400 font-black uppercase block">My Delivered Today</span>
          <strong className="text-2xl font-black text-emerald-700">{completedOrders.length}</strong>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[10px] text-gray-400 font-black uppercase block">My COD Cash in Hand</span>
          <strong className="text-2xl font-black text-gray-900">{formatCurrency(currentRider.cashInHand)}</strong>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
          <span className="text-[10px] text-gray-400 font-black uppercase block">My Rating</span>
          <strong className="text-2xl font-black text-emerald-800">★ {currentRider.rating}</strong>
        </div>
      </div>

      {/* RIDER VAN / BAG LOAD & MILK NEEDED SUMMARY */}
      {(() => {
        const load = getRiderLoadSummary(pendingOrders, products);
        return (
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-emerald-200 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
                  Today&apos;s Van / Bag Load
                </span>
                <h3 className="font-black text-gray-950 text-sm sm:text-base mt-1">
                  {load.pendingCount} Assigned Drop{load.pendingCount !== 1 ? 's' : ''} •{' '}
                  <span className="text-emerald-800">{load.totalMilkLiters} Litres Milk Needed</span>
                </h3>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">COD To Collect</span>
                <strong className="text-sm sm:text-base font-black text-amber-800">
                  {formatCurrency(
                    pendingOrders
                      .filter((o) => o.paymentMethod === 'cod')
                      .reduce((sum, o) => sum + o.totalAmount, 0)
                  )}
                </strong>
              </div>
            </div>

            {load.breakdown.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-gray-100">
                {load.breakdown.map((item, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] font-black bg-emerald-50 text-emerald-950 border border-emerald-200 px-2.5 py-1 rounded-xl"
                  >
                    🥛 {item.name}: {item.volume}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* NAVIGATION TABS */}
      <div className="flex bg-white p-1.5 rounded-2xl border border-gray-200 shadow-xs">
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex-1 py-2.5 text-xs sm:text-sm font-black rounded-xl transition flex items-center justify-center gap-2 ${
            activeTab === 'pending'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span>My Active Drops ({pendingOrders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`flex-1 py-2.5 text-xs sm:text-sm font-black rounded-xl transition flex items-center justify-center gap-2 ${
            activeTab === 'subscriptions'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Repeat className="w-4 h-4 text-emerald-300" />
          <span>My Route Morning Subs</span>
        </button>

        <button
          onClick={() => setActiveTab('completed')}
          className={`flex-1 py-2.5 text-xs sm:text-sm font-black rounded-xl transition flex items-center justify-center gap-2 ${
            activeTab === 'completed'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>My Delivered History ({completedOrders.length})</span>
        </button>
      </div>

      {/* ACTIVE PENDING DROPS (ONLY ASSIGNED TO THIS RIDER) */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {/* Slot Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              { key: 'all', label: `All (${pendingOrders.length})` },
              { key: 'instant', label: `⚡ Instant (${pendingOrders.filter((o) => o.type === 'instant').length})` },
              { key: 'morning', label: `🌅 Morning (${pendingOrders.filter((o) => o.type !== 'instant' && o.slot !== 'evening').length})` },
              { key: 'evening', label: `🌆 Evening (${pendingOrders.filter((o) => o.type !== 'instant' && o.slot === 'evening').length})` }
            ].map((sf) => (
              <button
                key={sf.key}
                type="button"
                onClick={() => setSlotFilter(sf.key as 'all' | 'instant' | 'morning' | 'evening')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black shrink-0 transition ${
                  slotFilter === sf.key
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {sf.label}
              </button>
            ))}
          </div>

          {pendingOrders
            .filter((o) => {
              if (slotFilter === 'all') return true;
              if (slotFilter === 'instant') return o.type === 'instant';
              if (slotFilter === 'morning') return o.type !== 'instant' && o.slot !== 'evening';
              if (slotFilter === 'evening') return o.type !== 'instant' && o.slot === 'evening';
              return true;
            })
            .map((order) => {
            const isInstant = order.type === 'instant';
            const scheduleLabel = isInstant
              ? '⚡ Instant Express (35 Mins)'
              : getEffectiveDeliverySlotLabel(order);

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border-2 border-emerald-100 p-5 shadow-xs space-y-4"
              >
                {/* Header info */}
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-3 py-1 rounded-xl text-xs font-black uppercase flex items-center gap-1 ${
                        isInstant ? 'bg-amber-100 text-amber-900' : 'bg-blue-100 text-blue-900'
                      }`}
                    >
                      {isInstant ? (
                        <>
                          <Zap className="w-3.5 h-3.5 fill-current" /> 35-Min Express
                        </>
                      ) : (
                        <>
                          <Calendar className="w-3.5 h-3.5" /> {scheduleLabel}
                        </>
                      )}
                    </span>
                    <strong className="text-gray-950 font-black text-sm">{order.id}</strong>
                  </div>

                  <span
                    className={`text-xs font-black px-2.5 py-1 rounded-xl uppercase ${
                      order.status === 'out_for_delivery'
                        ? 'bg-purple-100 text-purple-900 animate-pulse'
                        : 'bg-yellow-100 text-yellow-900'
                    }`}
                  >
                    {order.status === 'out_for_delivery' ? 'On The Way' : order.status}
                  </span>
                </div>

                {/* Customer Location & Contact */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-black text-gray-400 block">Deliver To</span>
                    <h4 className="font-black text-gray-900 text-base">{order.customerName}</h4>
                    <p className="text-xs text-gray-600 flex items-start gap-1.5 mt-1">
                      <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{order.address}</span>
                    </p>
                  </div>

                  <div className="flex flex-col justify-between items-start md:items-end gap-2">
                    <div>
                      <span className="text-[10px] uppercase font-black text-gray-400 block md:text-right">Payment Status</span>
                      <strong className="text-sm font-black text-emerald-800 md:text-right block">
                        {order.paymentMethod === 'cod' ? `Collect Cash: ${formatCurrency(order.totalAmount)}` : `Prepaid Online (₹${order.totalAmount})`}
                      </strong>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${order.phone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black hover:bg-emerald-100 transition"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Customer</span>
                      </a>

                      <a
                        href={(() => {
                          const gpsMatch = order.address.match(/\[GPS:\s*([-\d.]+),([-\d.]+)\]/);
                          return gpsMatch
                            ? `https://maps.google.com/?q=${gpsMatch[1]},${gpsMatch[2]}`
                            : `https://maps.google.com/?q=${encodeURIComponent(order.address)}`;
                        })()}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 text-xs font-black hover:bg-blue-100 transition"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>Open Map</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Items to deliver */}
                <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100 space-y-2">
                  <span className="text-[10px] uppercase font-black text-gray-400 block">Bag Contents</span>
                  <div className="divide-y divide-gray-200/60">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="py-1.5 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <img src={it.image} alt={it.productName} className="w-7 h-7 rounded-lg object-cover" />
                          <span className="font-black text-gray-900">{it.productName}</span>
                          <span className="text-gray-500 font-bold bg-white px-2 py-0.5 rounded border border-gray-200">
                            {it.selectedSize}
                          </span>
                        </div>
                        <span className="font-black text-gray-950">Qty: {it.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Action Button */}
                <div className="flex items-center justify-between pt-2">
                  <div className="text-[11px] text-amber-800 font-bold">
                    🔒 Ask customer for 4-digit Delivery OTP
                  </div>

                  <div className="flex items-center gap-2">
                    {order.status !== 'out_for_delivery' && (
                      <button
                        onClick={() => handleStartDelivery(order)}
                        className="px-4 py-2.5 rounded-xl text-xs font-black bg-purple-700 hover:bg-purple-800 text-white shadow-xs transition"
                      >
                        Start Navigation
                      </button>
                    )}

                    <button
                      onClick={() => handleOpenDeliveryComplete(order)}
                      className="px-5 py-2.5 rounded-xl text-xs font-black bg-emerald-700 hover:bg-emerald-800 text-white shadow-md flex items-center gap-1.5 transition active:scale-95"
                    >
                      <PackageCheck className="w-4 h-4" />
                      <span>Complete Delivery & Verify OTP</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {pendingOrders.length === 0 && (
            <div className="bg-white p-12 text-center rounded-3xl border border-gray-200 space-y-2">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h4 className="font-black text-gray-900 text-base">No Orders Assigned to You Currently! 🚀</h4>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Admin hasn't assigned any active pending orders to {currentRider.name} yet, or you have finished all your assigned drops.
              </p>
            </div>
          )}
        </div>
      )}

      {/* SUBSCRIPTIONS VIEW */}
      {activeTab === 'subscriptions' && (
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center justify-between text-xs text-emerald-950">
            <div>
              <p className="font-black">{currentRoute?.routeName || 'Unassigned'} Morning Route (6:00 AM - 7:30 AM)</p>
              <p className="text-emerald-800">Assigned van route for {currentRider.name}</p>
            </div>
            <span className="font-black bg-emerald-700 text-white px-3 py-1.5 rounded-xl">
              Route Active 🟢
            </span>
          </div>

          <div className="space-y-3">
            {subscriptions.map((sub) => (
              <div key={sub.id} className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src={sub.productImage} alt={sub.productName} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                  <div>
                    <h4 className="font-black text-gray-950 text-sm">{sub.customerName}</h4>
                    <p className="text-xs text-gray-500">{sub.address}</p>
                    <p className="text-xs font-bold text-emerald-700 mt-0.5">
                      {sub.productName} • {sub.selectedSize} ({sub.quantity} bottle/pack)
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[11px] font-black uppercase text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg block mb-1">
                    {sub.frequency}
                  </span>
                  <a
                    href={`tel:${sub.phone}`}
                    className="inline-flex items-center gap-1 text-xs text-gray-600 hover:text-emerald-700 font-bold"
                  >
                    <Phone className="w-3 h-3" />
                    <span>Call</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COMPLETED DELIVERIES FOR THIS RIDER ONLY */}
      {activeTab === 'completed' && (
        <div className="space-y-3">
          {/* Date-Wise Filter Bar */}
          <div className="bg-white p-3 rounded-2xl border border-gray-200 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-gray-700">Filter by Date:</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'today', 'yesterday'] as const).map((df) => (
                <button
                  key={df}
                  type="button"
                  onClick={() => {
                    setDateFilter(df);
                    setCustomDate('');
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-black capitalize transition ${
                    dateFilter === df
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {df === 'all' ? 'All Dates' : df}
                </button>
              ))}
              <input
                type="date"
                value={customDate}
                onChange={(e) => {
                  setCustomDate(e.target.value);
                  setDateFilter(e.target.value ? 'custom' : 'all');
                }}
                className="px-2.5 py-1 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-gray-800"
              />
            </div>
          </div>

          {completedOrders
            .filter((ord) => matchesOrderDate(ord.createdAt, dateFilter, customDate))
            .map((ord) => (
            <div key={ord.id} className="bg-white p-4 rounded-2xl border border-gray-200 flex items-center justify-between text-xs shadow-xs">
              <div>
                <span className="font-black text-gray-950">{ord.id} • {ord.customerName}</span>
                <p className="text-gray-500">{ord.address}</p>
                <p className="text-emerald-700 font-bold">
                  {ord.items.map((i) => `${i.productName} (${i.selectedSize})`).join(', ')}
                </p>
                <span className="text-[10px] text-gray-400">{ord.createdAt}</span>
              </div>

              <div className="text-right">
                <span className="font-black text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 inline-block">
                  ✓ Delivered ({formatCurrency(ord.totalAmount)})
                </span>
                <span className="block text-[10px] text-gray-400 mt-1">
                  Payment: {ord.paymentMethod.toUpperCase()}
                </span>
              </div>
            </div>
          ))}

          {completedOrders.filter((ord) => matchesOrderDate(ord.createdAt, dateFilter, customDate)).length === 0 && (
            <div className="bg-white p-8 text-center rounded-2xl border border-gray-200 text-xs text-gray-500">
              No completed orders found for the selected date.
            </div>
          )}
        </div>
      )}

      {/* OTP VERIFY MODAL */}
      {showOtpModal && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-gray-950 text-base">Verify Customer OTP</h3>
                <p className="text-xs text-gray-500">Delivery confirmation for {selectedOrder.id}</p>
              </div>
            </div>

            <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-200 text-xs space-y-1">
              <p><strong>Customer:</strong> {selectedOrder.customerName}</p>
              <p><strong>Phone:</strong> {selectedOrder.phone}</p>
              <p>
                <strong>Payment:</strong>{' '}
                {selectedOrder.paymentMethod === 'cod' ? (
                  <span className="text-rose-700 font-bold">Collect {formatCurrency(selectedOrder.totalAmount)} Cash</span>
                ) : (
                  <span className="text-emerald-700 font-bold">Prepaid Online</span>
                )}
              </p>
            </div>

            <form onSubmit={handleConfirmDelivery} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Enter 4-Digit OTP from Customer:
                </label>
                <input
                  type="text"
                  maxLength={4}
                  autoFocus
                  placeholder="e.g. 4-digit code"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  className="w-full text-center tracking-widest text-2xl font-black py-3 border-2 border-emerald-400 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-emerald-50/20"
                />
                {otpError && (
                  <p className="text-xs text-rose-600 font-bold mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{otpError}</span>
                  </p>
                )}
                <p className="text-[11px] text-gray-500 mt-2 bg-amber-50 p-2 rounded-xl border border-amber-200">
                  🔒 <strong>Strict Delivery Security:</strong> Ask customer to check their Order Tracking page or SMS for their 4-digit Delivery OTP.
                </p>
              </div>

              {/* Empty Glass Bottle Return Stepper */}
              <div className="bg-emerald-50/60 border border-emerald-200 p-3 rounded-2xl flex items-center justify-between text-xs">
                <div>
                  <span className="font-black text-emerald-950 block">Empty Glass Bottles Collected</span>
                  <span className="text-[10px] text-emerald-700">Return bottles from customer</span>
                </div>
                <div className="flex items-center gap-2 bg-white border border-emerald-200 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => setBottlesCollected((b) => Math.max(0, b - 1))}
                    className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 font-black text-gray-800"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-black text-emerald-950">{bottlesCollected}</span>
                  <button
                    type="button"
                    onClick={() => setBottlesCollected((b) => b + 1)}
                    className="w-7 h-7 rounded-lg bg-emerald-700 hover:bg-emerald-800 font-black text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOtpModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-black bg-emerald-700 hover:bg-emerald-800 text-white shadow-md transition"
                >
                  Verify & Mark Delivered
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
