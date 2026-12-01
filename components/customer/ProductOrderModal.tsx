'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Product, DeliveryMode, DeliverySlot, SubscriptionFrequency, ProductSizeOption } from '@/types/dairy';
import { useDairy } from '@/context/DairyContext';
import { formatCurrency } from '@/lib/utils';
import { X, Zap, Calendar, Repeat, Check, ShieldCheck, Sparkles, Clock, MapPin, CheckCircle2, AlertCircle, Banknote } from 'lucide-react';
import { triggerConfetti } from '@/lib/confetti';

interface ProductOrderModalProps {
  product: Product | null;
  onClose: () => void;
  defaultMode?: DeliveryMode;
}

export default function ProductOrderModal({ product, onClose, defaultMode = 'instant' }: ProductOrderModalProps) {
  const router = useRouter();
  const { placeOrder, createSubscription, customerProfile, farmSettings } = useDairy();
  const isInstantAvailable =
    farmSettings.instantDeliveryAvailable !== false && product?.instantAvailable !== false;
  const [mode, setMode] = useState<DeliveryMode>(
    defaultMode === 'instant' && !isInstantAvailable ? 'scheduled' : defaultMode
  );

  React.useEffect(() => {
    if (!isInstantAvailable && mode === 'instant') {
      setMode('scheduled');
    }
  }, [isInstantAvailable, mode]);
  const paymentMethod: 'cod' = 'cod';
  const [authWarning, setAuthWarning] = useState(false);

  const hasValidProfile = Boolean(
    customerProfile.isLoggedIn &&
    customerProfile.name?.trim() &&
    customerProfile.phone?.trim() &&
    customerProfile.address?.trim()
  );

  // Size Options
  const sizeOptions = product?.sizeOptions || [
    { size: product?.unit || 'Standard Pack', volumeMultiplier: 1.0, price: product?.price || 85 }
  ];

  // Default to 1 Litre if available, otherwise first option
  const defaultSizeIndex = Math.max(0, sizeOptions.findIndex((s) => s.size.includes('1 Litre') || s.size.includes('1L')));
  const [selectedSizeIndex, setSelectedSizeIndex] = useState<number>(defaultSizeIndex);

  const selectedSizeOption: ProductSizeOption = sizeOptions[selectedSizeIndex] || sizeOptions[0];
  const currentUnitPrice = selectedSizeOption.price;

  const [quantity, setQuantity] = useState(1);
  const [slot, setSlot] = useState<DeliverySlot>('morning');
  const isAfter5PM = new Date().getHours() >= 17;
  const [scheduledDay, setScheduledDay] = useState('tomorrow');
  
  // Subscription settings
  const [frequency, setFrequency] = useState<SubscriptionFrequency>('daily');
  const [customDays, setCustomDays] = useState<string[]>(['Mon', 'Wed', 'Fri']);
  const [subSlot, setSubSlot] = useState<DeliverySlot>('morning');
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!product) return null;

  const isOutOfStock = !product.inStock || product.stockCount <= 0;
  const requestedVolume = Number((selectedSizeOption.volumeMultiplier * quantity).toFixed(2));
  const exceedsStock = !isOutOfStock && requestedVolume > product.stockCount;

  const toggleCustomDay = (day: string) => {
    if (customDays.includes(day)) {
      if (customDays.length > 1) {
        setCustomDays(customDays.filter((d) => d !== day));
      }
    } else {
      setCustomDays([...customDays, day]);
    }
  };

  const handleAction = () => {
    if (isOutOfStock || exceedsStock) {
      return;
    }
    if (mode === 'instant' && !isInstantAvailable) {
      return;
    }
    if (!hasValidProfile) {
      setAuthWarning(true);
      return;
    }
    setAuthWarning(false);

    if (mode === 'subscription') {
      createSubscription({
        productId: product.id,
        productName: product.name,
        productImage: product.image,
        selectedSize: selectedSizeOption.size,
        pricePerDelivery: currentUnitPrice * quantity,
        quantity,
        frequency,
        customDays: frequency === 'custom' ? customDays : undefined,
        slot: subSlot,
        startDate: 'Tomorrow',
        status: 'active',
        address: customerProfile.address,
        customerName: customerProfile.name,
        phone: customerProfile.phone,
        nextDeliveryDate: `Tomorrow (${subSlot === 'morning' ? '6:00 - 7:30 AM' : '5:30 - 7:00 PM'})`
      });

      triggerConfetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });

      setSuccessMsg(`Daily Subscription started for ${selectedSizeOption.size} of ${product.name}! Delivered every ${subSlot}.`);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 1600);
      return;
    }

    // Direct Order Confirmation without Basket/Cart!
    const effectiveDay = isAfter5PM ? 'tomorrow' : scheduledDay;
    const effectiveSlot = mode === 'scheduled' && effectiveDay === 'today' ? 'evening' : slot;
    const scheduledLabel =
      mode === 'scheduled'
        ? `${effectiveDay === 'today' ? 'Today Evening' : 'Tomorrow'} (${effectiveSlot === 'morning' ? '6:00 - 7:30 AM' : '5:30 - 7:00 PM'})`
        : 'Instant Delivery (35 mins)';

    const directItem = {
      product,
      quantity,
      selectedSize: selectedSizeOption.size,
      unitPrice: currentUnitPrice,
      mode,
      slot: mode === 'scheduled' ? effectiveSlot : undefined,
      scheduledDate: scheduledLabel
    };

    const newOrder = placeOrder(
      mode,
      paymentMethod,
      mode === 'scheduled' ? effectiveSlot : 'morning',
      scheduledLabel,
      [directItem]
    );

    triggerConfetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.65 }
    });

    setSuccessMsg(`Order Confirmed! #${newOrder.id} • Delivery OTP: ${newOrder.deliveryOtp}`);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
      router.push(`/tracking?id=${newOrder.id}`);
    }, 1100);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in p-0 sm:p-4"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-lg sm:max-w-xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with image */}
        <div className="relative h-44 sm:h-52 w-full bg-emerald-50 overflow-hidden shrink-0">
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-gray-800 hover:bg-white active:scale-95 transition shadow-md z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-3 left-4 right-4 text-white">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {product.badges?.map((badge, idx) => (
                <span key={idx} className="bg-emerald-600/90 text-white text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                  {badge}
                </span>
              ))}
              {product.instantAvailable && (
                <span className="bg-amber-500 text-white text-[10px] sm:text-xs font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                  <Zap className="w-3 h-3 fill-current" /> 35-Min Express
                </span>
              )}
            </div>
            <h3 className="font-black text-lg sm:text-2xl text-white leading-tight drop-shadow-xs">{product.name}</h3>
            {product.teluguName && (
              <p className="text-xs sm:text-sm text-emerald-200 font-bold mt-0.5">{product.teluguName}</p>
            )}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-gray-800">
          {/* PACK SIZE SELECTOR (250ml to 3 Litres) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-black uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                <span>Select Milk / Product Size</span>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold">
                  {sizeOptions.length} Sizes
                </span>
              </label>
              <span className="text-xs text-gray-500 font-medium">Tap to change volume</span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {sizeOptions.map((opt, idx) => {
                const isSelected = selectedSizeIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedSizeIndex(idx)}
                    className={`py-2 px-1.5 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-0.5 ${
                      isSelected
                        ? 'bg-emerald-800 text-white border-emerald-800 shadow-md ring-2 ring-emerald-600/30'
                        : 'bg-white hover:bg-emerald-50/50 text-gray-800 border-gray-200'
                    }`}
                  >
                    <span className="font-black text-xs">{opt.size}</span>
                    <span className={`text-[11px] font-bold ${isSelected ? 'text-emerald-200' : 'text-emerald-800'}`}>
                      {formatCurrency(opt.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price & Quantity Stepper */}
          <div className="flex items-center justify-between p-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-200">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">
                Selected: {selectedSizeOption.size}
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-emerald-950">{formatCurrency(currentUnitPrice)}</span>
                <span className="text-xs text-gray-500 font-bold">per pack</span>
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center border border-emerald-300 rounded-2xl bg-white p-1 shadow-xs">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-black text-sm flex items-center justify-center active:scale-95 transition"
              >
                -
              </button>
              <span className="w-8 text-center font-black text-sm text-gray-950">{quantity}</span>
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm flex items-center justify-center active:scale-95 transition"
              >
                +
              </button>
            </div>
          </div>

          {/* Delivery Mode Tabs */}
          <div>
            <label className="text-xs font-black uppercase tracking-wider text-gray-500 block mb-2">
              Select Delivery Option
            </label>
            <div className="grid grid-cols-3 gap-2 bg-gray-100 p-1 rounded-2xl">
              <button
                type="button"
                disabled={!isInstantAvailable}
                onClick={() => isInstantAvailable && setMode('instant')}
                className={`py-2.5 px-2 rounded-xl text-xs font-black flex flex-col items-center gap-1 transition ${
                  !isInstantAvailable
                    ? 'opacity-50 cursor-not-allowed text-gray-400'
                    : mode === 'instant'
                    ? 'bg-white text-emerald-950 shadow-md ring-1 ring-emerald-500/20'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-1">
                  <Zap className={`w-4 h-4 ${!isInstantAvailable ? 'text-gray-400' : mode === 'instant' ? 'text-amber-500 fill-amber-500' : 'text-gray-400'}`} />
                  <span>Instant</span>
                </div>
                <span className={`text-[10px] font-bold ${isInstantAvailable ? 'text-amber-700' : 'text-rose-500'}`}>
                  {isInstantAvailable ? '35 Mins' : 'Unavailable'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMode('scheduled')}
                className={`py-2.5 px-2 rounded-xl text-xs font-black flex flex-col items-center gap-1 transition ${
                  mode === 'scheduled'
                    ? 'bg-white text-emerald-950 shadow-md ring-1 ring-emerald-500/20'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-1">
                  <Calendar className={`w-4 h-4 ${mode === 'scheduled' ? 'text-emerald-700' : 'text-gray-400'}`} />
                  <span>Schedule</span>
                </div>
                <span className="text-[10px] text-emerald-700 font-bold">Morning/Eve</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('subscription')}
                className={`py-2.5 px-2 rounded-xl text-xs font-black flex flex-col items-center gap-1 transition ${
                  mode === 'subscription'
                    ? 'bg-white text-emerald-950 shadow-md ring-1 ring-emerald-500/20'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-1">
                  <Repeat className={`w-4 h-4 ${mode === 'subscription' ? 'text-emerald-700' : 'text-gray-400'}`} />
                  <span>Subscribe</span>
                </div>
                <span className="text-[10px] text-emerald-700 font-bold">Daily Fresh</span>
              </button>
            </div>
          </div>

          {/* Conditional Options based on Mode */}
          {mode === 'instant' && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-amber-950 font-black">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Express Farm Delivery (30 - 45 Minutes)</span>
              </div>
              <p className="text-gray-600 text-xs leading-relaxed">
                Bottled fresh in ice-insulated cold boxes. Rider will deliver directly to your address in {customerProfile.locality}.
              </p>
              <div className="flex items-center gap-2 pt-1 text-xs text-emerald-900 font-bold">
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Address: {customerProfile.address}</span>
              </div>
            </div>
          )}

          {mode === 'scheduled' && (
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5">Delivery Day</label>
                <div className={`grid ${isAfter5PM ? 'grid-cols-1' : 'grid-cols-2'} gap-2`}>
                  <button
                    type="button"
                    onClick={() => setScheduledDay('tomorrow')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border text-center transition ${
                      scheduledDay === 'tomorrow' || isAfter5PM
                        ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                        : 'bg-white text-gray-700 border-gray-200'
                    }`}
                  >
                    Tomorrow
                  </button>
                  {!isAfter5PM && (
                    <button
                      type="button"
                      onClick={() => setScheduledDay('today')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border text-center transition ${
                        scheduledDay === 'today'
                          ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                          : 'bg-white text-gray-700 border-gray-200'
                      }`}
                    >
                      Today Evening
                    </button>
                  )}
                </div>
              </div>

              {scheduledDay === 'today' && !isAfter5PM ? (
                <div className="p-3 bg-white rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-950">🌆 Today&apos;s Delivery Slot</span>
                  <span className="font-black text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    5:30 PM - 7:00 PM
                  </span>
                </div>
              ) : (
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5">Delivery Slot</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSlot('morning')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border flex flex-col items-center gap-0.5 transition ${
                        slot === 'morning'
                          ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                          : 'bg-white text-gray-700 border-gray-200'
                      }`}
                    >
                      <span>🌅 Morning Slot</span>
                      <span className="text-[10px] opacity-90 font-normal">6:00 AM - 7:30 AM</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlot('evening')}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border flex flex-col items-center gap-0.5 transition ${
                        slot === 'evening'
                          ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                          : 'bg-white text-gray-700 border-gray-200'
                      }`}
                    >
                      <span>🌆 Evening Slot</span>
                      <span className="text-[10px] opacity-90 font-normal">5:30 PM - 7:00 PM</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {mode === 'subscription' && (
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5">Subscription Frequency</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['daily', 'alternate', 'custom'] as SubscriptionFrequency[]).map((freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setFrequency(freq)}
                      className={`py-2 px-1 rounded-xl text-xs font-bold capitalize border text-center transition ${
                        frequency === freq
                          ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                          : 'bg-white text-gray-700 border-gray-200'
                      }`}
                    >
                      {freq === 'alternate' ? 'Alt Days' : freq}
                    </button>
                  ))}
                </div>
              </div>

              {frequency === 'custom' && (
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1.5">Select Delivery Days</label>
                  <div className="flex gap-1 justify-between">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                      const isSelected = customDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleCustomDay(day)}
                          className={`w-10 h-9 rounded-xl text-xs font-black transition flex items-center justify-center ${
                            isSelected
                              ? 'bg-emerald-700 text-white shadow-xs'
                              : 'bg-white text-gray-600 border border-gray-200'
                          }`}
                        >
                          {day.slice(0, 2)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1.5">Milking Delivery Slot</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSubSlot('morning')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1 transition ${
                      subSlot === 'morning'
                        ? 'bg-emerald-800 text-white border-emerald-800'
                        : 'bg-white text-gray-700 border-gray-200'
                    }`}
                  >
                    <span>Morning (6:00 - 7:30 AM)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubSlot('evening')}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1 transition ${
                      subSlot === 'evening'
                        ? 'bg-emerald-800 text-white border-emerald-800'
                        : 'bg-white text-gray-700 border-gray-200'
                    }`}
                  >
                    <span>Evening (5:30 - 7:00 PM)</span>
                  </button>
                </div>
              </div>

              <div className="text-xs text-gray-600 bg-white/80 p-2.5 rounded-xl border border-emerald-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Vacation Pause available anytime with 1 click before 10 PM.</span>
              </div>
            </div>
          )}

          {/* Payment Option: Cash on Delivery Only */}
          {mode !== 'subscription' && (
            <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/70 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-emerald-950">
                <Banknote className="w-4 h-4 text-emerald-700 shrink-0" />
                <div>
                  <span className="text-xs font-black block">Cash on Delivery (COD)</span>
                  <span className="text-[10px] text-emerald-800">Pay cash directly to rider upon OTP verification</span>
                </div>
              </div>
              <span className="text-[10px] font-black uppercase bg-emerald-700 text-white px-2 py-0.5 rounded-md">
                COD Only
              </span>
            </div>
          )}

          {/* Auth/Address Warning */}
          {authWarning && (
            <div className="bg-rose-50 border-2 border-rose-200 text-rose-900 p-3.5 rounded-2xl text-xs space-y-2">
              <div className="flex items-center gap-2 font-black">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Account & Delivery Address Required to Place Order!</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push('/account');
                }}
                className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-xl transition"
              >
                Login / Register Address Now →
              </button>
            </div>
          )}

          {/* Out of Stock / Insufficient Stock Warning */}
          {(isOutOfStock || exceedsStock) && (
            <div className="bg-rose-50 border-2 border-rose-200 text-rose-900 p-3.5 rounded-2xl text-xs space-y-1">
              <div className="flex items-center gap-2 font-black">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>
                  {isOutOfStock
                    ? 'Product Currently Out of Stock!'
                    : `Only ${product.stockCount} available in stock (you selected ${requestedVolume}).`}
                </span>
              </div>
              <p className="text-rose-700">
                {isOutOfStock
                  ? 'Farm Admin has marked this item Out of Stock. Ordering is disabled.'
                  : 'Please reduce the size or quantity to match available stock.'}
              </p>
            </div>
          )}

          {/* Success Banner */}
          {isSuccess && (
            <div className="bg-emerald-700 text-white p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 animate-bounce">
              <Check className="w-4 h-4 text-emerald-200 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="p-4 sm:p-5 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="text-[11px] text-gray-500 font-semibold block">Total ({selectedSizeOption.size} × {quantity})</span>
            <span className="text-2xl font-black text-emerald-950">
              {formatCurrency(currentUnitPrice * quantity)}
            </span>
          </div>

          <button
            disabled={isOutOfStock || exceedsStock || (mode === 'instant' && !isInstantAvailable)}
            onClick={handleAction}
            className="flex-1 py-3.5 px-5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-black text-xs sm:text-sm shadow-lg shadow-emerald-700/25 flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {mode === 'instant' && <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />}
            {mode === 'scheduled' && <Calendar className="w-4 h-4" />}
            {mode === 'subscription' && <Repeat className="w-4 h-4" />}
            <span>
              {mode === 'instant' && `Confirm Instant Order (${selectedSizeOption.size})`}
              {mode === 'scheduled' && `Confirm Scheduled Order (${selectedSizeOption.size})`}
              {mode === 'subscription' && `Subscribe ${selectedSizeOption.size} Daily`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
