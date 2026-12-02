'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { formatCurrency, isOrderForFutureDate, getEffectiveDeliverySlotLabel } from '@/lib/utils';
import { Order, OrderStatus } from '@/types/dairy';
import { Zap, Calendar, Phone, CheckCircle2, Circle, Clock, MapPin, Truck, ChevronRight, ShieldCheck, FileText, Share2 } from 'lucide-react';
import InvoiceModal from '@/components/common/InvoiceModal';

interface LiveOrderTrackerProps {
  orderId?: string;
  onSelectOrder?: (orderId: string) => void;
}

export default function LiveOrderTracker({ orderId, onSelectOrder }: LiveOrderTrackerProps) {
  const { orders, farmSettings, customerProfile, cancelOrder } = useDairy();
  const [showInvoice, setShowInvoice] = useState(false);

  const handleShareWhatsApp = (ord: Order) => {
    const text = `🥛 *MA Dairy Farms Order Update*\nOrder ID: ${ord.id}\nStatus: ${ord.status.toUpperCase()}\nAmount: ₹${ord.totalAmount} (COD)\n🔐 *Delivery Security OTP: ${ord.deliveryOtp}*\nDelivery Slot: ${ord.scheduledDate || 'Instant'}\nLive Tracking: ${window.location.href}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const myPhone = customerProfile.isLoggedIn ? customerProfile.phone.replace(/\D/g, '').slice(-10) : '';
  const customerOrders = myPhone
    ? orders.filter((o) => o.phone.replace(/\D/g, '').slice(-10) === myPhone)
    : [];

  const activeOrders = customerOrders.filter((o) => o.status !== 'cancelled');
  const selectedOrder = orderId ? customerOrders.find((o) => o.id === orderId) || activeOrders[0] : activeOrders[0];

  const statusSteps: { key: OrderStatus; label: string; sub: string }[] = [
    { key: 'placed', label: 'Order Received', sub: 'Farm logged' },
    { key: 'confirmed', label: 'Bottled & QC Passed', sub: 'Chilled at 4°C' },
    { key: 'packing', label: 'Ice Box Packed', sub: 'Insulated carrier' },
    { key: 'out_for_delivery', label: 'Out for Delivery', sub: 'Rider on the way' },
    { key: 'delivered', label: 'Delivered', sub: 'At your doorstep' }
  ];

  const getStepState = (currentStatus: OrderStatus, stepKey: OrderStatus) => {
    const orderIndex = statusSteps.findIndex((s) => s.key === currentStatus);
    const stepIndex = statusSteps.findIndex((s) => s.key === stepKey);
    if (stepIndex < orderIndex) return 'completed';
    if (stepIndex === orderIndex) return 'current';
    return 'pending';
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950">Live Delivery Tracker</h2>
          <p className="text-xs sm:text-sm text-gray-500">Real-time status directly from MA Dairy Farm chilling unit</p>
        </div>
        <span className="self-start sm:self-auto flex items-center gap-2 bg-emerald-50 text-emerald-900 text-xs font-bold px-3 py-1.5 rounded-full border border-emerald-200">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          Live GPS Route Sync
        </span>
      </div>

      {/* Order Selector Pills if multiple orders */}
      {activeOrders.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {activeOrders.map((ord) => (
            <button
              key={ord.id}
              onClick={() => onSelectOrder?.(ord.id)}
              className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold shrink-0 transition flex items-center gap-2 ${
                selectedOrder?.id === ord.id
                  ? 'bg-emerald-800 text-white shadow-md shadow-emerald-800/20'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {ord.type === 'instant' ? (
                <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ) : (
                <Calendar className="w-3.5 h-3.5 text-emerald-300" />
              )}
              <span>{ord.id}</span>
              <span className="text-[11px] opacity-80 capitalize">({ord.status.replace(/_/g, ' ')})</span>
            </button>
          ))}
        </div>
      )}

      {!selectedOrder ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-200 text-gray-400 space-y-3">
          <Truck className="w-12 h-12 text-emerald-600 mx-auto opacity-50" />
          <p className="font-bold text-gray-700 text-base">
            {customerProfile.isLoggedIn ? 'No active orders right now.' : 'Sign in to view your live orders & Delivery OTP.'}
          </p>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            {customerProfile.isLoggedIn
              ? 'Place an instant or scheduled order to view live timeline and rider tracking.'
              : 'Login with your mobile number & password on the My Wallet / Account page to track your orders.'}
          </p>
        </div>
      ) : (
        /* TWO-COLUMN GRID ON LAPTOP / DESKTOP */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Real-time Status & Stepper Milestones */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 shadow-xs p-6 space-y-6">
            {/* Order Title Banner */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-gray-100">
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-lg text-gray-950">{selectedOrder.id}</span>
                    {selectedOrder.type === 'instant' ? (
                      <span className="bg-amber-100 text-amber-950 text-xs font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-amber-300">
                        <Zap className="w-3 h-3 fill-amber-600 text-amber-600" /> 35-Min Express
                      </span>
                    ) : (
                      <span className="bg-emerald-100 text-emerald-950 text-xs font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-emerald-300">
                        <Calendar className="w-3 h-3 text-emerald-700" /> Scheduled Delivery
                      </span>
                    )}
                  </div>
                  <span className="text-xl font-black text-emerald-950 sm:hidden shrink-0">
                    {formatCurrency(selectedOrder.totalAmount)}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1 font-medium">
                  {selectedOrder.scheduledDate ? getEffectiveDeliverySlotLabel(selectedOrder) : selectedOrder.createdAt}
                </p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5">
                <span className="hidden sm:inline text-xl font-black text-emerald-950">
                  {formatCurrency(selectedOrder.totalAmount)}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => handleShareWhatsApp(selectedOrder)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition shadow-xs"
                    title="Share order updates on WhatsApp"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                  <button
                    onClick={() => setShowInvoice(true)}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-black transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Bill</span>
                  </button>
                  {selectedOrder.status === 'placed' && (
                    <button
                      onClick={() => {
                        if (window.confirm(`Cancel order ${selectedOrder.id}?`)) {
                          cancelOrder(selectedOrder.id, 'Cancelled by Customer before packing');
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-black transition"
                    >
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Rider & ETA Card + Secret Delivery OTP Banner */}
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-3xl p-5 space-y-4">
              {/* Delivery OTP Badge for Customer */}
              {selectedOrder.status !== 'delivered' && selectedOrder.status !== 'cancelled' && (
                <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white p-4 rounded-2xl shadow-md flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-amber-200" />
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-100">
                        Doorstep Delivery Verification
                      </span>
                    </div>
                    <p className="text-xs text-amber-50">
                      Share this OTP with delivery boy to receive your milk:
                    </p>
                  </div>
                  <div className="bg-white text-gray-950 px-4 py-2 rounded-xl text-center shadow-inner border-2 border-amber-300">
                    <span className="text-[9px] uppercase font-bold text-gray-400 block leading-none">
                      Your OTP
                    </span>
                    <span className="text-2xl font-black tracking-widest text-emerald-950 font-mono">
                      {selectedOrder.deliveryOtp || '1234'}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-700/20">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-black text-sm sm:text-base text-emerald-950">
                      {selectedOrder.status === 'out_for_delivery'
                        ? 'Rider is on the way to your doorstep!'
                        : selectedOrder.status === 'delivered'
                        ? 'Delivered Successfully!'
                        : 'Being Bottled & Chilled at Farm'}
                    </h4>
                    <p className="text-xs sm:text-sm text-emerald-800 font-medium">
                      {selectedOrder.estimatedDeliveryTime || 'Estimated arrival: 6:30 AM'}
                    </p>
                  </div>
                </div>

                {selectedOrder.status === 'out_for_delivery' && (
                  <span className="bg-emerald-700 text-white text-xs font-black px-3 py-1.5 rounded-xl shadow-xs shrink-0">
                    12 Mins Away
                  </span>
                )}
              </div>

              {/* Rider contact - only show on the delivery day, hide for future-date orders */}
              {selectedOrder.deliveryAgent && !isOrderForFutureDate(selectedOrder) && (
                <div className="flex items-center justify-between pt-3 border-t border-emerald-200/80 text-xs sm:text-sm">
                  <div>
                    <span className="text-gray-500 text-xs block">Delivery Rider</span>
                    <strong className="text-gray-950 font-black">{selectedOrder.deliveryAgent.name}</strong>
                    <span className="text-xs text-gray-500 block">{selectedOrder.deliveryAgent.vehicleNo}</span>
                  </div>
                  <a
                    href={`tel:${selectedOrder.deliveryAgent.phone}`}
                    className="px-4 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-900 font-black text-xs flex items-center gap-2 shadow-xs hover:bg-emerald-50 active:scale-95 transition"
                  >
                    <Phone className="w-4 h-4 text-emerald-600" />
                    <span>Call Rider</span>
                  </a>
                </div>
              )}
            </div>

            {/* Stepper Timeline */}
            <div>
              <h4 className="text-xs font-black text-gray-500 uppercase tracking-wider mb-4">
                Milestone Progress
              </h4>
              <div className="relative pl-8 space-y-6 before:absolute before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-emerald-100">
                {statusSteps.map((step) => {
                  const state = getStepState(selectedOrder.status, step.key);
                  return (
                    <div key={step.key} className="relative flex items-start justify-between">
                      {/* Step Icon */}
                      <div className="absolute -left-8 mt-0.5">
                        {state === 'completed' && (
                          <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                        )}
                        {state === 'current' && (
                          <div className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center ring-4 ring-amber-100 animate-pulse">
                            <Clock className="w-4 h-4" />
                          </div>
                        )}
                        {state === 'pending' && (
                          <div className="w-7 h-7 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center">
                            <Circle className="w-3 h-3 text-gray-300" />
                          </div>
                        )}
                      </div>

                      <div className="pl-3">
                        <p
                          className={`text-sm font-bold ${
                            state === 'current'
                              ? 'text-amber-900 font-black'
                              : state === 'completed'
                              ? 'text-emerald-950 font-bold'
                              : 'text-gray-400'
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-xs text-gray-500">{step.sub}</p>
                      </div>

                      <div className="text-right">
                        {selectedOrder.timeline.find((t) => t.status === step.key)?.timestamp && (
                          <span className="text-xs text-gray-400 font-semibold">
                            {selectedOrder.timeline.find((t) => t.status === step.key)?.timestamp}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Shipment Items & Delivery Address */}
          <div className="lg:col-span-5 space-y-6">
            {/* Items Card */}
            <div className="bg-white rounded-3xl border border-gray-200 shadow-xs p-6 space-y-4">
              <h4 className="text-sm font-black text-gray-900 uppercase tracking-wider pb-2 border-b border-gray-100">
                Products in this delivery ({selectedOrder.items.length})
              </h4>

              <div className="divide-y divide-gray-100">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="w-12 h-12 rounded-2xl object-cover border border-gray-100 shadow-xs shrink-0"
                      />
                      <div>
                        <p className="font-black text-sm text-gray-950">{item.productName}</p>
                        <p className="text-xs text-gray-500">{item.productUnit} × {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-black text-sm text-emerald-900">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-between font-black text-base text-gray-950">
                <span>Total Paid</span>
                <span className="text-emerald-800">{formatCurrency(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            {/* Destination Address Card */}
            <div className="bg-white rounded-3xl border border-gray-200 shadow-xs p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-black text-gray-500 uppercase tracking-wider">
                <MapPin className="w-4 h-4 text-emerald-700" />
                <span>Delivery Address</span>
              </div>
              <div>
                <strong className="text-base font-black text-gray-950 block">
                  {selectedOrder.customerName}
                </strong>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{selectedOrder.address}</p>
                <p className="text-xs text-emerald-700 font-bold mt-1">Phone: {selectedOrder.phone}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BILL / INVOICE MODAL */}
      {showInvoice && selectedOrder && (
        <InvoiceModal
          order={selectedOrder}
          settings={farmSettings}
          onClose={() => setShowInvoice(false)}
        />
      )}
    </div>
  );
}
