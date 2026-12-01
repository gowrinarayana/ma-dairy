'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDairy } from '@/context/DairyContext';
import { formatCurrency } from '@/lib/utils';
import { X, Trash2, Zap, Calendar, ArrowRight, ShieldCheck, CheckCircle2, ShoppingBag, Banknote, Navigation, Loader2, AlertCircle, UserPlus } from 'lucide-react';
import { triggerConfetti } from '@/lib/confetti';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderPlaced: (orderId: string) => void;
}

export default function CartDrawer({ isOpen, onClose, onOrderPlaced }: CartDrawerProps) {
  const router = useRouter();
  const { cart, removeFromCart, updateCartQuantity, clearCart, getCartTotal, placeOrder, customerProfile, detectLiveLocation, farmSettings } = useDairy();
  const [selectedSlot, setSelectedSlot] = useState<'morning' | 'evening'>('morning');
  const paymentMethod: 'cod' = 'cod';
  const [isPlacing, setIsPlacing] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  if (!isOpen) return null;

  const hasValidProfile = Boolean(
    customerProfile.isLoggedIn &&
    customerProfile.name?.trim() &&
    customerProfile.phone?.trim() &&
    customerProfile.address?.trim()
  );

  const total = getCartTotal();
  const deliveryFee = total >= farmSettings.freeDeliveryThreshold ? 0 : farmSettings.instantDeliveryCharge;
  const grandTotal = total + deliveryFee;

  // Group items by mode
  const instantItems = cart.filter((i) => i.mode === 'instant');
  const scheduledItems = cart.filter((i) => i.mode === 'scheduled');

  const handleCheckout = () => {
    if (cart.length === 0) return;

    if (instantItems.length > 0 && farmSettings.instantDeliveryAvailable === false) {
      setCheckoutError('Instant 35-Min Delivery is currently Not Available. Please remove instant items or use Scheduled delivery.');
      return;
    }

    if (!hasValidProfile) {
      setCheckoutError('Please login or register your Account & Delivery Address before placing an order.');
      return;
    }
    setCheckoutError('');
    setIsPlacing(true);

    const mode = instantItems.length > 0 ? 'instant' : 'scheduled';
    const newOrder = placeOrder(
      mode,
      'cod',
      selectedSlot,
      mode === 'instant' ? 'Instant Delivery (35 mins)' : `Tomorrow (${selectedSlot === 'morning' ? '6:00 - 7:30 AM' : '5:30 - 7:00 PM'})`
    );

    triggerConfetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 }
    });

    setTimeout(() => {
      setIsPlacing(false);
      onClose();
      onOrderPlaced(newOrder.id);
    }, 1000);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-md sm:max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cart Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-emerald-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-700/20">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-gray-950 text-base sm:text-lg">Your Dairy Basket</h3>
              <p className="text-xs text-gray-500">{cart.length} item{cart.length !== 1 ? 's' : ''} from MA Dairy Farms</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white border border-gray-200 text-gray-600 hover:text-gray-900 flex items-center justify-center shadow-xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="py-20 text-center text-gray-400 space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8 opacity-60" />
              </div>
              <p className="font-bold text-base text-gray-800">Your basket is empty!</p>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">
                Choose pure Gir cow milk, buffalo milk (250ml to 3L), paneer or ghee to start your delivery.
              </p>
            </div>
          ) : (
            <>
              {/* Instant Items Section */}
              {instantItems.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-black text-amber-950 bg-amber-50 px-3.5 py-2 rounded-2xl border border-amber-200">
                    <Zap className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span>⚡ Instant Delivery Batch (Arriving in 35 mins)</span>
                  </div>
                  {instantItems.map((item, idx) => (
                    <div key={`inst-${idx}`} className="flex items-center gap-3.5 p-3.5 bg-white border border-gray-200 rounded-2xl shadow-xs">
                      <img src={item.product.image} alt={item.product.name} className="w-16 h-16 object-cover rounded-xl shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-black text-sm text-gray-950 truncate">{item.product.name}</h4>
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md inline-block my-0.5">
                          Size: {item.selectedSize}
                        </span>
                        <div className="text-sm font-black text-emerald-950">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </div>
                      </div>
                      <div className="flex items-center border border-gray-200 rounded-xl p-1 bg-gray-50">
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.selectedSize, 'instant', item.quantity - 1)}
                          className="w-7 h-7 rounded-lg bg-white text-xs font-black text-gray-800 shadow-xs"
                        >
                          -
                        </button>
                        <span className="w-7 text-center text-xs font-black">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.selectedSize, 'instant', item.quantity + 1)}
                          className="w-7 h-7 rounded-lg bg-emerald-700 text-xs font-black text-white shadow-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Scheduled Items Section */}
              {scheduledItems.length > 0 && (
                <div className="space-y-2.5 pt-2">
                  <div className="flex items-center gap-2 text-xs font-black text-emerald-950 bg-emerald-50 px-3.5 py-2 rounded-2xl border border-emerald-200">
                    <Calendar className="w-4 h-4 text-emerald-700" />
                    <span>📅 Scheduled Batch (Morning 6:00 - 7:30 AM)</span>
                  </div>
                  {scheduledItems.map((item, idx) => (
                    <div key={`sched-${idx}`} className="flex items-center gap-3.5 p-3.5 bg-white border border-gray-200 rounded-2xl shadow-xs">
                      <img src={item.product.image} alt={item.product.name} className="w-16 h-16 object-cover rounded-xl shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-black text-sm text-gray-950 truncate">{item.product.name}</h4>
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md inline-block my-0.5">
                          Size: {item.selectedSize}
                        </span>
                        <div className="text-sm font-black text-emerald-950">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </div>
                      </div>
                      <div className="flex items-center border border-gray-200 rounded-xl p-1 bg-gray-50">
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.selectedSize, 'scheduled', item.quantity - 1)}
                          className="w-7 h-7 rounded-lg bg-white text-xs font-black text-gray-800 shadow-xs"
                        >
                          -
                        </button>
                        <span className="w-7 text-center text-xs font-black">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.selectedSize, 'scheduled', item.quantity + 1)}
                          className="w-7 h-7 rounded-lg bg-emerald-700 text-xs font-black text-white shadow-xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Delivery Address Preview with Live GPS Detect Button */}
              {!hasValidProfile ? (
                <div className="p-4 bg-rose-50 rounded-2xl border-2 border-rose-200 text-xs space-y-3">
                  <div className="flex items-start gap-2.5 text-rose-900">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-black text-sm">Account & Delivery Address Required!</h4>
                      <p className="text-rose-700 mt-0.5 leading-relaxed">
                        You cannot place an order without logging in or registering your Door No, Route/Nagar, and Delivery Address.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      router.push('/account');
                    }}
                    className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-95"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Login / Register Address Now →</span>
                  </button>
                </div>
              ) : (
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-gray-500 text-[10px] uppercase">Doorstep Delivery Address</span>
                    <button
                      type="button"
                      onClick={detectLiveLocation}
                      disabled={customerProfile.isDetectingLocation}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-950 text-[11px] font-black transition active:scale-95"
                    >
                      {customerProfile.isDetectingLocation ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-700" />
                      ) : (
                        <Navigation className="w-3.5 h-3.5 text-emerald-700" />
                      )}
                      <span>{customerProfile.isDetectingLocation ? 'Detecting GPS...' : '📍 Use Live GPS'}</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="font-black text-gray-900 text-sm">{customerProfile.name} • {customerProfile.phone}</p>
                    <span className="text-[10px] font-black text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200">
                      Route: {customerProfile.locality || 'Assigned'}
                    </span>
                  </div>
                  <p className="text-gray-700 leading-relaxed font-medium">
                    {customerProfile.doorNo ? `${customerProfile.doorNo}, ` : ''}{customerProfile.address}
                  </p>
                  {customerProfile.latitude && customerProfile.longitude && (
                    <p className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Exact Rider GPS Location Locked ({customerProfile.latitude.toFixed(4)}, {customerProfile.longitude.toFixed(4)})</span>
                    </p>
                  )}
                </div>
              )}

              {/* PAYMENT OPTION: CASH ON DELIVERY ONLY */}
              <div className="p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-emerald-950">
                  <Banknote className="w-5 h-5 text-emerald-700 shrink-0" />
                  <div>
                    <span className="text-xs font-black block">Cash on Delivery (COD)</span>
                    <span className="text-[10px] text-emerald-800">Pay cash to rider upon Delivery OTP verification</span>
                  </div>
                </div>
                <span className="text-[10px] font-black uppercase bg-emerald-700 text-white px-2.5 py-1 rounded-lg">
                  COD Only
                </span>
              </div>

              {/* Bill Details */}
              <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 text-xs space-y-2.5">
                <span className="font-black text-emerald-950 text-xs uppercase tracking-wider">Bill Summary</span>
                <div className="flex justify-between text-gray-700">
                  <span>Item Subtotal</span>
                  <span className="font-black text-gray-950">{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Delivery Fee</span>
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-800 font-black">FREE Delivery</span>
                  ) : (
                    <span className="font-bold">{formatCurrency(deliveryFee)}</span>
                  )}
                </div>
                <div className="pt-2 border-t border-emerald-200 flex justify-between font-black text-base text-emerald-950">
                  <span>Grand Total</span>
                  <span className="text-lg text-emerald-900">{formatCurrency(grandTotal)}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Checkout Button */}
        {cart.length > 0 && (
          <div className="p-5 bg-white border-t border-gray-200 shadow-xl space-y-2">
            {checkoutError && (
              <p className="text-xs font-bold text-rose-600 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{checkoutError}</span>
              </p>
            )}
            {!hasValidProfile ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push('/account');
                }}
                className="w-full py-4 px-5 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-98 text-white font-black text-sm sm:text-base shadow-xl shadow-rose-600/25 flex items-center justify-between transition"
              >
                <span>Add Profile & Address to Place Order</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                disabled={isPlacing}
                onClick={handleCheckout}
                className="w-full py-4 px-5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-black text-base shadow-xl shadow-emerald-700/25 flex items-center justify-between transition disabled:opacity-50"
              >
                <span>{isPlacing ? 'Confirming Order with Farm...' : 'Place Delivery Order (COD)'}</span>
                <div className="flex items-center gap-2 bg-emerald-800/90 px-3.5 py-1.5 rounded-xl">
                  <span>{formatCurrency(grandTotal)}</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
