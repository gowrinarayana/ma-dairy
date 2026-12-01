'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { formatCurrency, matchesOrderDate } from '@/lib/utils';
import { Order, OrderStatus, DeliveryMode, DeliveryRoute } from '@/types/dairy';
import {
  Zap,
  Calendar,
  CheckCircle2,
  Clock,
  Phone,
  Truck,
  ArrowRight,
  Filter,
  Repeat,
  PackageCheck,
  FileText,
  Download,
  Plus,
  Trash2,
  Ban,
  X,
  Edit2,
  MapPin
} from 'lucide-react';
import { triggerConfetti } from '@/lib/confetti';
import { exportToCSV } from '@/lib/export';
import InvoiceModal from '@/components/common/InvoiceModal';

export default function AdminOrdersDispatch() {
  const {
    orders,
    products,
    subscriptions,
    routes,
    deliveryPartners,
    farmSettings,
    updateOrderStatus,
    addRoute,
    updateRoute,
    deleteRoute,
    updateRouteStatus,
    assignOrderRider,
    cancelOrder,
    deleteOrder,
    createAdminManualOrder,
    autoBalancePendingOrders
  } = useDairy();

  const [filterMode, setFilterMode] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'yesterday' | 'custom'>('all');
  const [customDate, setCustomDate] = useState<string>('');
  const [balanceToast, setBalanceToast] = useState('');
  const [activeTab, setActiveTab] = useState<'orders' | 'routes'>('orders');
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);
  const [isManualBookingOpen, setIsManualBookingOpen] = useState(false);

  // Route Form State
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<DeliveryRoute | null>(null);
  const [routeCode, setRouteCode] = useState('');
  const [routeName, setRouteName] = useState('');

  // Manual booking form state
  const [manualCustomer, setManualCustomer] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualAddress, setManualAddress] = useState('');
  const [manualType, setManualType] = useState<'instant' | 'scheduled'>('instant');
  const [manualPayment, setManualPayment] = useState<'cod' | 'upi'>('cod');
  const [manualProductId, setManualProductId] = useState(products[0]?.id || '');
  const [manualQuantity, setManualQuantity] = useState(1);
  const [manualSelectedRiderId, setManualSelectedRiderId] = useState(deliveryPartners[0]?.id || '');

  const filteredOrders = orders.filter((o) => {
    const modeOk = filterMode === 'all' || o.type === filterMode;
    const dateOk = matchesOrderDate(o.createdAt, dateFilter, customDate);
    return modeOk && dateOk;
  });

  const handleNextStatus = (order: Order) => {
    const sequence: OrderStatus[] = ['placed', 'confirmed', 'packing', 'out_for_delivery', 'delivered'];
    const currentIndex = sequence.indexOf(order.status);
    if (currentIndex < sequence.length - 1) {
      const next = sequence[currentIndex + 1];
      updateOrderStatus(order.id, next);

      if (next === 'delivered') {
        triggerConfetti({
          particleCount: 60,
          spread: 50,
          origin: { y: 0.6 }
        });
      }
    }
  };

  const handleOpenAddRoute = () => {
    setEditingRoute(null);
    setRouteCode(`RT-${routes.length + 1}`);
    setRouteName('');
    setIsRouteModalOpen(true);
  };

  const handleOpenEditRoute = (rt: DeliveryRoute) => {
    setEditingRoute(rt);
    setRouteCode(rt.routeCode);
    setRouteName(rt.routeName);
    setIsRouteModalOpen(true);
  };

  const handleSaveRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!routeName.trim() || !routeCode.trim()) return;

    if (editingRoute) {
      updateRoute(editingRoute.id, {
        routeCode: routeCode.trim().toUpperCase(),
        routeName: routeName.trim()
      });
    } else {
      addRoute({
        routeCode: routeCode.trim().toUpperCase(),
        routeName: routeName.trim(),
        agentName: 'Unassigned',
        agentPhone: '',
        totalDeliveries: 0,
        completedDeliveries: 0,
        totalLiters: 0,
        status: 'scheduled'
      });
      triggerConfetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    }
    setIsRouteModalOpen(false);
  };

  const handleDeleteRoute = (rtId: string, rtName: string) => {
    if (confirm(`Are you sure you want to delete delivery route "${rtName}"?`)) {
      deleteRoute(rtId);
    }
  };

  const handleManualBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCustomer || !manualPhone || !manualAddress) return;

    const chosenProduct = products.find((p) => p.id === manualProductId) || products[0];
    const chosenRider = deliveryPartners.find((r) => r.id === manualSelectedRiderId) || deliveryPartners[0];

    createAdminManualOrder({
      customerName: manualCustomer,
      phone: manualPhone,
      address: manualAddress,
      type: manualType,
      items: [
        {
          productId: chosenProduct.id,
          productName: chosenProduct.name,
          quantity: manualQuantity,
          price: chosenProduct.price,
          productUnit: chosenProduct.unit,
          selectedSize: chosenProduct.sizeOptions?.[0]?.size || chosenProduct.unit,
          image: chosenProduct.image || '/images/cow-milk.png'
        }
      ],
      paymentMethod: manualPayment,
      deliveryAgent: chosenRider ? {
        name: chosenRider.name,
        phone: chosenRider.phone,
        vehicleNo: chosenRider.vehicleNo
      } : undefined
    });

    triggerConfetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.6 }
    });

    setIsManualBookingOpen(false);
    setManualCustomer('');
    setManualPhone('');
    setManualAddress('');
  };

  const handleDeleteOrder = (orderId: string) => {
    if (confirm(`Are you sure you want to completely delete order #${orderId}?`)) {
      deleteOrder(orderId);
    }
  };

  const handleCancelOrder = (orderId: string) => {
    if (confirm(`Cancel order #${orderId}?`)) {
      cancelOrder(orderId);
    }
  };

  const handleExportOrdersCSV = () => {
    const headers = ['Order ID', 'Type', 'Customer Name', 'Phone', 'Address', 'Status', 'Payment Method', 'Amount (INR)', 'Created At'];
    const rows = orders.map((o) => [
      o.id,
      o.type,
      o.customerName,
      o.phone,
      o.address,
      o.status,
      o.paymentMethod.toUpperCase(),
      o.totalAmount,
      o.createdAt
    ]);
    exportToCSV('MA_Dairy_Orders_Export', headers, rows);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white p-5 sm:p-7 rounded-3xl shadow-xl">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-md">
            Dispatch Center
          </span>
          <h2 className="text-xl sm:text-2xl font-black mt-1.5">
            Live Orders & Route Dispatch
          </h2>
          <p className="text-xs sm:text-sm text-emerald-200">
            Real-time status updates sync directly to customer tracking apps
          </p>
        </div>

        {/* Sub Tabs: Live Orders vs Route Dispatch */}
        <div className="flex flex-wrap items-center gap-2 sm:self-center">
          <button
            onClick={() => setIsManualBookingOpen(true)}
            className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1.5 shadow-sm active:scale-95 transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ Create Order</span>
          </button>

          <button
            onClick={handleExportOrdersCSV}
            className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white text-gray-700 hover:text-emerald-900 border border-gray-200 hover:bg-gray-50 flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-4 h-4 text-emerald-700" />
            <span>Export CSV</span>
          </button>

          <div className="flex bg-gray-100 p-1.5 rounded-2xl border border-gray-200">
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center gap-2 ${
                activeTab === 'orders'
                  ? 'bg-white text-emerald-950 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <PackageCheck className="w-4 h-4 text-emerald-700" />
              <span>Live Orders ({orders.filter((o) => o.status !== 'cancelled').length})</span>
            </button>

            <button
              onClick={() => setActiveTab('routes')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center gap-2 ${
                activeTab === 'routes'
                  ? 'bg-white text-emerald-950 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Truck className="w-4 h-4 text-emerald-700" />
              <span>Delivery Routes ({routes.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* LIVE ORDERS VIEW - TWO CLEAR SIDES: ACTIVE/PENDING VS DELIVERED */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {/* Live Rider Telemetry & Smart Auto-Balance Bar */}
          {deliveryPartners.length > 0 && (
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-gray-200 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-gray-700 flex items-center gap-2">
                    <span>Live Rider Fleet Telemetry</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                      {deliveryPartners.filter((r) => r.isSignedIn).length} Signed In • {deliveryPartners.filter((r) => !r.isSignedIn).length} Signed Out
                    </span>
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Real-time online presence and active delivery load per rider
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const count = autoBalancePendingOrders();
                    setBalanceToast(
                      count > 0
                        ? `⚡ Smart Dispatch balanced ${count} pending order(s) across online riders!`
                        : 'No pending orders to balance.'
                    );
                    setTimeout(() => setBalanceToast(''), 3500);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-black text-xs shadow-sm active:scale-95 transition shrink-0"
                >
                  ⚡ Auto-Balance Pending Orders
                </button>
              </div>

              {balanceToast && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-black">
                  {balanceToast}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {deliveryPartners.map((rider) => {
                  const pendingCount = orders.filter(
                    (o) => o.status !== 'delivered' && o.status !== 'cancelled' && o.deliveryAgent?.name === rider.name
                  ).length;
                  const doneCount = orders.filter(
                    (o) => o.status === 'delivered' && o.deliveryAgent?.name === rider.name
                  ).length;
                  return (
                    <div
                      key={rider.id}
                      className={`px-3 py-2 rounded-2xl border text-xs flex items-center gap-2.5 ${
                        rider.isSignedIn
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-gray-50 border-gray-200 opacity-75'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          rider.isSignedIn ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'
                        }`}
                      />
                      <div>
                        <span className="font-black text-gray-900 block leading-tight">{rider.name}</span>
                        <span className="text-[10px] font-bold text-gray-500">
                          {rider.isSignedIn ? 'Signed In' : 'Signed Out'} • {pendingCount} Pending • {doneCount} Done
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Date-Wise & Order Type Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-gray-200 shadow-xs">
            <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
              {[
                { key: 'all', label: `All Live (${orders.filter(o => o.status !== 'cancelled').length})` },
                { key: 'instant', label: `⚡ Instant (${orders.filter(o => o.type === 'instant' && o.status !== 'cancelled').length})` },
                { key: 'scheduled', label: `📅 Scheduled (${orders.filter(o => o.type === 'scheduled' && o.status !== 'cancelled').length})` }
              ].map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilterMode(f.key)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 transition ${
                    filterMode === f.key
                      ? 'bg-emerald-800 text-white shadow-sm'
                      : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Date Filter Controls */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'today', 'yesterday'] as const).map((df) => (
                <button
                  key={df}
                  type="button"
                  onClick={() => {
                    setDateFilter(df);
                    setCustomDate('');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black capitalize transition ${
                    dateFilter === df
                      ? 'bg-amber-500 text-gray-950 shadow-xs'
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
                className="px-2.5 py-1.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                title="Filter by specific date"
              />
            </div>
          </div>

          {/* TWO CLEAR SIDES GRID (LEFT: PENDING/IN-PROGRESS, RIGHT: DELIVERED/COMPLETED) */}
          {(() => {
            const pendingList = filteredOrders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled');
            const deliveredList = filteredOrders.filter((o) => o.status === 'delivered');

            return (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* LEFT SIDE: PENDING & ACTIVE IN-PROGRESS DISPATCH */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-amber-500/10 border border-amber-300 p-4 rounded-3xl">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black">
                        ⏳
                      </div>
                      <div>
                        <h3 className="font-black text-sm sm:text-base text-amber-950">Pending & In-Transit</h3>
                        <p className="text-[11px] text-amber-800">Needs bottling, packing or out for delivery</p>
                      </div>
                    </div>
                    <span className="bg-amber-500 text-white font-black text-xs px-3 py-1.5 rounded-xl shadow-xs">
                      {pendingList.length} Active
                    </span>
                  </div>

                  <div className="space-y-4">
                    {pendingList.map((ord) => (
                      <div
                        key={ord.id}
                        className="bg-white rounded-3xl p-5 border-2 border-amber-200 shadow-xs hover:shadow-md transition space-y-3"
                      >
                        {/* Header */}
                        <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                          <div className="flex items-center gap-2">
                            <span className="font-black text-sm text-gray-950">{ord.id}</span>
                            {ord.type === 'instant' ? (
                              <span className="bg-amber-100 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 border border-amber-300">
                                <Zap className="w-3 h-3 fill-amber-600 text-amber-600" /> Express
                              </span>
                            ) : (
                              <span className="bg-emerald-100 text-emerald-950 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-300">
                                <Calendar className="w-3 h-3 text-emerald-700" /> Scheduled
                              </span>
                            )}
                          </div>
                          <span className="font-black text-emerald-950 text-sm">
                            {formatCurrency(ord.totalAmount)}
                          </span>
                        </div>

                        {/* Customer & Location */}
                        <div className="text-xs space-y-1">
                          <div className="flex justify-between font-bold text-gray-900">
                            <span>{ord.customerName}</span>
                            <div className="flex items-center gap-2">
                              {ord.deliveryOtp && (
                                <span className="bg-amber-100 border border-amber-300 text-amber-950 font-mono text-[10px] font-black px-1.5 py-0.5 rounded">
                                  OTP: {ord.deliveryOtp}
                                </span>
                              )}
                              <a href={`tel:${ord.phone}`} className="text-emerald-700 flex items-center gap-1 hover:underline">
                                <Phone className="w-3.5 h-3.5" /> {ord.phone}
                              </a>
                            </div>
                          </div>
                          <p className="text-gray-500 text-xs leading-relaxed">{ord.address}</p>
                        </div>

                        {/* Items */}
                        <div className="bg-gray-50 p-3 rounded-2xl text-xs space-y-1 border border-gray-100">
                          {ord.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-gray-800">
                              <span>{item.productName} ({item.selectedSize || item.productUnit}) × {item.quantity}</span>
                              <strong className="font-black">{formatCurrency(item.price * item.quantity)}</strong>
                            </div>
                          ))}
                        </div>

                        {/* Rider Selector */}
                        <div className="flex items-center justify-between text-xs bg-amber-50/60 p-2.5 rounded-xl border border-amber-200">
                          <span className="text-amber-950 font-bold text-[11px]">Assigned Delivery Boy:</span>
                          <select
                            value={
                              deliveryPartners.find((r) => r.name === ord.deliveryAgent?.name)?.id ||
                              deliveryPartners[0]?.id
                            }
                            onChange={(e) => {
                              const selected = deliveryPartners.find((r) => r.id === e.target.value);
                              if (selected) assignOrderRider(ord.id, selected);
                            }}
                            className="bg-white border border-amber-300 rounded-lg px-2 py-1 text-xs font-bold text-gray-900 focus:outline-none"
                          >
                            {deliveryPartners.map((rider) => (
                              <option key={rider.id} value={rider.id}>
                                {rider.name} ({rider.vehicleNo})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                          <div className="flex items-center gap-1.5">
                            <span className="font-black text-[11px] capitalize text-amber-900 bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-300">
                              {ord.status.replace(/_/g, ' ')}
                            </span>
                            <button
                              onClick={() => setSelectedInvoiceOrder(ord)}
                              className="p-1.5 rounded-lg bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-emerald-900 text-xs font-bold transition"
                              title="Invoice"
                            >
                              <FileText className="w-3.5 h-3.5 text-emerald-700" />
                            </button>
                            <button
                              onClick={() => handleCancelOrder(ord.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50"
                              title="Cancel Order"
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteOrder(ord.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50"
                              title="Delete Order"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            onClick={() => handleNextStatus(ord)}
                            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition active:scale-95"
                          >
                            <span>
                              {ord.status === 'placed' && 'Confirm & Bottle'}
                              {ord.status === 'confirmed' && 'Pack in Ice Box'}
                              {ord.status === 'packing' && 'Dispatch (Out)'}
                              {ord.status === 'out_for_delivery' && 'Mark Delivered ✓'}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {pendingList.length === 0 && (
                      <div className="bg-white p-8 text-center rounded-3xl border border-gray-200 text-xs text-gray-500">
                        🎉 No pending orders right now! All drops dispatched.
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT SIDE: DELIVERED / COMPLETED RUNS */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-emerald-700/10 border border-emerald-300 p-4 rounded-3xl">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-black">
                        ✓
                      </div>
                      <div>
                        <h3 className="font-black text-sm sm:text-base text-emerald-950">Delivered Orders</h3>
                        <p className="text-[11px] text-emerald-800">Successfully completed doorstep drop-offs</p>
                      </div>
                    </div>
                    <span className="bg-emerald-700 text-white font-black text-xs px-3 py-1.5 rounded-xl shadow-xs">
                      {deliveredList.length} Delivered
                    </span>
                  </div>

                  <div className="space-y-4">
                    {deliveredList.map((ord) => (
                      <div
                        key={ord.id}
                        className="bg-white rounded-3xl p-5 border-2 border-emerald-200 shadow-xs hover:shadow-md transition space-y-3"
                      >
                        {/* Header */}
                        <div className="flex items-center justify-between pb-2.5 border-b border-gray-100">
                          <div className="flex items-center gap-2">
                            <span className="font-black text-sm text-gray-950">{ord.id}</span>
                            <span className="bg-emerald-100 text-emerald-950 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-300">
                              <CheckCircle2 className="w-3 h-3 text-emerald-700" /> Delivered
                            </span>
                          </div>
                          <span className="font-black text-emerald-950 text-sm">
                            {formatCurrency(ord.totalAmount)}
                          </span>
                        </div>

                        {/* Customer & Location */}
                        <div className="text-xs space-y-1">
                          <div className="flex justify-between font-bold text-gray-900">
                            <span>{ord.customerName}</span>
                            <div className="flex items-center gap-2">
                              {ord.deliveryOtp && (
                                <span className="bg-amber-100 border border-amber-300 text-amber-950 font-mono text-[10px] font-black px-1.5 py-0.5 rounded">
                                  OTP: {ord.deliveryOtp}
                                </span>
                              )}
                              <a href={`tel:${ord.phone}`} className="text-emerald-700 flex items-center gap-1 hover:underline">
                                <Phone className="w-3.5 h-3.5" /> {ord.phone}
                              </a>
                            </div>
                          </div>
                          <p className="text-gray-500 text-xs leading-relaxed">{ord.address}</p>
                          <p className="text-[11px] text-emerald-700 font-semibold">
                            Delivered by: {ord.deliveryAgent?.name || 'Assigned Rider'} ({ord.deliveryAgent?.vehicleNo || 'Fleet'})
                          </p>
                        </div>

                        {/* Items */}
                        <div className="bg-gray-50 p-3 rounded-2xl text-xs space-y-1 border border-gray-100">
                          {ord.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-gray-800">
                              <span>{item.productName} ({item.selectedSize || item.productUnit}) × {item.quantity}</span>
                              <strong className="font-black">{formatCurrency(item.price * item.quantity)}</strong>
                            </div>
                          ))}
                        </div>

                        {/* Footer & Actions */}
                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                          <span className="text-emerald-800 font-bold text-[11px]">
                            Payment: {ord.paymentMethod.toUpperCase()} (Paid)
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedInvoiceOrder(ord)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-emerald-900 text-xs font-bold transition border border-gray-200"
                              title="Print Invoice"
                            >
                              <FileText className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Bill / Invoice</span>
                            </button>

                            <button
                              onClick={() => handleDeleteOrder(ord.id)}
                              className="p-1 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50"
                              title="Delete Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {deliveredList.length === 0 && (
                      <div className="bg-white p-8 text-center rounded-3xl border border-gray-200 text-xs text-gray-500">
                        No orders delivered yet today.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* DELIVERY ROUTES VIEW */}
      {activeTab === 'routes' && (
        <div className="space-y-4">
          <div className="bg-emerald-50/80 p-5 rounded-3xl border border-emerald-200 text-xs sm:text-sm text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-black text-base">Farm Delivery Routes & Van Dispatch Master</h4>
              <p className="text-emerald-800">
                Admin controls all delivery routes, assigned van riders, drop counts & total route milk volumes.
              </p>
            </div>
            <button
              onClick={handleOpenAddRoute}
              className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs shadow-md shadow-emerald-700/20 active:scale-95 transition flex items-center gap-1.5 shrink-0 self-start sm:self-center"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add New Route</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {routes.map((route) => {
              const progressPct = route.totalDeliveries > 0
                ? Math.round((route.completedDeliveries / route.totalDeliveries) * 100)
                : 0;

              return (
                <div key={route.id} className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4 flex flex-col justify-between hover:shadow-md transition">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <div>
                        <span className="text-[10px] font-black text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                          {route.routeCode}
                        </span>
                        <h4 className="font-black text-base text-gray-950 mt-1">{route.routeName}</h4>
                      </div>
                      <span
                        className={`text-xs font-black px-2.5 py-1 rounded-full capitalize ${
                          route.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {route.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    {/* Rider info */}
                    <div className="flex items-center justify-between text-xs sm:text-sm my-3">
                      <div>
                        <span className="text-gray-400 text-xs block">Assigned Rider</span>
                        <strong className="text-gray-950 font-bold">{route.agentName}</strong>
                      </div>
                      <a
                        href={`tel:${route.agentPhone}`}
                        className="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-50 hover:text-emerald-900 transition"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{route.agentPhone}</span>
                      </a>
                    </div>

                    <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100 text-xs flex justify-between text-gray-700 font-bold mb-3">
                      <span>Total Route Milk:</span>
                      <strong className="text-emerald-950 font-black">{route.totalLiters} Liters</strong>
                    </div>

                    {/* Progress */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-gray-600 font-semibold">
                        <span>Drops Completed</span>
                        <strong className="text-gray-950 font-black">
                          {route.completedDeliveries} / {route.totalDeliveries} ({progressPct}%)
                        </strong>
                      </div>
                      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 pt-3 border-t border-gray-100">
                    {route.status !== 'completed' ? (
                      <button
                        onClick={() => updateRouteStatus(route.id, 'completed', route.totalDeliveries - route.completedDeliveries)}
                        className="w-full py-2 bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 text-emerald-900 font-extrabold text-xs rounded-xl transition"
                      >
                        Mark Route Run Complete ✓
                      </button>
                    ) : (
                      <span className="text-emerald-700 font-black text-xs flex items-center justify-center gap-1 py-1">
                        <CheckCircle2 className="w-4 h-4" /> Route Completed
                      </span>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        onClick={() => handleOpenEditRoute(route)}
                        className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-emerald-50 text-gray-700 hover:text-emerald-900 text-xs font-bold transition flex items-center gap-1"
                        title="Edit Route"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteRoute(route.id, route.routeName)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition"
                        title="Delete Route"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {routes.length === 0 && (
            <div className="bg-white p-12 text-center rounded-3xl border border-gray-200 space-y-3">
              <Truck className="w-12 h-12 text-gray-400 mx-auto" />
              <h4 className="font-black text-gray-900 text-base">No Routes Defined Yet</h4>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                No predefined routes. Tap "+ Add New Route" above to create custom dispatch sectors for your farm delivery fleet.
              </p>
              <button
                onClick={handleOpenAddRoute}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs"
              >
                Create Your First Route
              </button>
            </div>
          )}
        </div>
      )}

      {/* INVOICE MODAL */}
      {selectedInvoiceOrder && (
        <InvoiceModal
          order={selectedInvoiceOrder}
          settings={farmSettings}
          onClose={() => setSelectedInvoiceOrder(null)}
        />
      )}

      {/* CREATE MANUAL BOOKING MODAL */}
      {isManualBookingOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-gray-200 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-black text-lg text-emerald-950">Create Admin Farm Order</h3>
                <p className="text-xs text-gray-500">Book direct walk-in / phone order into live dispatch</p>
              </div>
              <button
                onClick={() => setIsManualBookingOpen(false)}
                className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualBookingSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Customer Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Anand Sharma"
                    value={manualCustomer}
                    onChange={(e) => setManualCustomer(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={manualPhone}
                    onChange={(e) => setManualPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Delivery Address</label>
                <textarea
                  rows={2}
                  placeholder="Door No, Street, Apartment, Landmark..."
                  value={manualAddress}
                  onChange={(e) => setManualAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Product</label>
                  <select
                    value={manualProductId}
                    onChange={(e) => setManualProductId(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} - ₹{p.price}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={manualQuantity}
                    onChange={(e) => setManualQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Order Type</label>
                  <select
                    value={manualType}
                    onChange={(e) => setManualType(e.target.value as 'instant' | 'scheduled')}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  >
                    <option value="instant">⚡ 35m Express</option>
                    <option value="scheduled">📅 Morning Drop</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Payment</label>
                  <select
                    value={manualPayment}
                    onChange={(e) => setManualPayment(e.target.value as 'cod' | 'upi')}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  >
                    <option value="cod">Cash on Delivery</option>
                    <option value="upi">UPI Paid</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Assign Rider</label>
                  <select
                    value={manualSelectedRiderId}
                    onChange={(e) => setManualSelectedRiderId(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  >
                    {deliveryPartners.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsManualBookingOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black shadow-md shadow-emerald-700/20 active:scale-95 transition"
                >
                  Place Order Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE / EDIT ROUTE MODAL */}
      {isRouteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-gray-200 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-black text-lg text-emerald-950">
                  {editingRoute ? 'Edit Route' : 'Create New Route'}
                </h3>
                <p className="text-xs text-gray-500">Only Route Code & Route Name needed</p>
              </div>
              <button
                onClick={() => setIsRouteModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRoute} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Route Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. RT-01"
                  value={routeCode}
                  onChange={(e) => setRouteCode(e.target.value.toUpperCase())}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-black uppercase tracking-wider focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400 mt-1 block">Short unique identifier for the route</span>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Route Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Gachibowli - Kondapur Route"
                  value={routeName}
                  onChange={(e) => setRouteName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400 mt-1 block">Full sector area or colony name</span>
              </div>

              <div className="flex gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsRouteModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black shadow-md shadow-emerald-700/20 active:scale-95 transition"
                >
                  {editingRoute ? 'Save Changes' : 'Create Route'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
