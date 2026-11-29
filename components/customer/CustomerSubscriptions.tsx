'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { formatCurrency } from '@/lib/utils';
import { Repeat, PauseCircle, PlayCircle, Calendar, ShieldAlert, Sparkles, Plus, Clock, MapPin, CheckCircle2 } from 'lucide-react';

export default function CustomerSubscriptions({ onNewSubscription }: { onNewSubscription: () => void }) {
  const { subscriptions, toggleSubscriptionStatus, customerProfile } = useDairy();
  const [selectedSubForPause, setSelectedSubForPause] = useState<string | null>(null);
  const [pauseDate, setPauseDate] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0]);

  const myPhone = customerProfile.isLoggedIn ? customerProfile.phone.replace(/\D/g, '').slice(-10) : '';
  const mySubscriptions = myPhone
    ? subscriptions.filter((s) => s.phone.replace(/\D/g, '').slice(-10) === myPhone)
    : [];

  const handlePauseSubmit = (subId: string) => {
    toggleSubscriptionStatus(subId, `Until ${pauseDate}`);
    setSelectedSubForPause(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 sm:p-6 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
            Doorstep Subscriptions
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950 mt-1">Daily Milk Subscriptions</h2>
          <p className="text-xs sm:text-sm text-gray-500">Fresh daily farm delivery without ordering repeatedly every day</p>
        </div>
        <button
          onClick={onNewSubscription}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl text-xs sm:text-sm font-extrabold shadow-md shadow-emerald-700/20 active:scale-95 transition sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>New Subscription</span>
        </button>
      </div>

      {/* Vacation Mode Banner - Wide */}
      <div className="p-5 bg-emerald-50/80 border border-emerald-200 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-700/20">
            <Repeat className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-black text-base text-emerald-950">Going Out of Town or on Vacation?</h4>
            <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
              Pause your daily delivery anytime before 10:00 PM for tomorrow morning. No charges applied while paused!
            </p>
          </div>
        </div>
      </div>

      {/* Consolidated Monthly Milk Bill Summary */}
      {mySubscriptions.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-md">
              Monthly Milk Billing Estimate
            </span>
            <h3 className="font-black text-lg text-gray-950 mt-1">
              {formatCurrency(
                mySubscriptions
                  .filter((s) => s.status === 'active')
                  .reduce((sum, s) => sum + s.pricePerDelivery * (s.frequency === 'alternate' ? 15 : 30), 0)
              )}{' '}
              <span className="text-xs font-bold text-gray-500">/ 30 days (Active Subs)</span>
            </h3>
            <p className="text-xs text-gray-500">
              Daily Spend: {formatCurrency(mySubscriptions.filter((s) => s.status === 'active').reduce((sum, s) => sum + s.pricePerDelivery, 0))} • Paused days are auto-excluded.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const active = mySubscriptions.filter((s) => s.status === 'active');
              const monthlyTotal = active.reduce((sum, s) => sum + s.pricePerDelivery * (s.frequency === 'alternate' ? 15 : 30), 0);
              const lines = active.map((s) => `• ${s.productName} (${s.selectedSize} × ${s.quantity}) - ₹${s.pricePerDelivery}/day`).join('\n');
              const msg = `🥛 *MA Dairy Farms - Monthly Milk Bill Estimate*\nCustomer: ${customerProfile.name}\n${lines}\n\n*Estimated 30-Day Bill: ₹${monthlyTotal}*`;
              window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank');
            }}
            className="px-4 py-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-black text-xs transition shrink-0"
          >
            Share Monthly Bill on WhatsApp
          </button>
        </div>
      )}

      {/* Subscription Cards - 2 Columns on Laptop */}
      {mySubscriptions.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-gray-200 text-gray-400 space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <Repeat className="w-8 h-8 opacity-60" />
          </div>
          <div>
            <p className="font-black text-gray-800 text-base">No active subscriptions yet</p>
            <p className="text-xs text-gray-500 max-w-xs mx-auto mt-1">
              Subscribe to fresh Gir cow or Buffalo milk for assured doorstep delivery every morning.
            </p>
          </div>
          <button
            onClick={onNewSubscription}
            className="px-5 py-2.5 bg-emerald-700 text-white text-xs sm:text-sm font-black rounded-2xl shadow-md"
          >
            Browse Products & Subscribe
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mySubscriptions.map((sub) => {
            const isPaused = sub.status === 'paused';
            return (
              <div
                key={sub.id}
                className={`bg-white rounded-3xl p-6 border transition shadow-xs hover:shadow-md flex flex-col justify-between space-y-4 ${
                  isPaused ? 'border-amber-300 bg-amber-50/20' : 'border-gray-200'
                }`}
              >
                <div>
                  {/* Top status */}
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2.5">
                      <span className="font-black text-xs text-gray-400">{sub.id}</span>
                      <span
                        className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 ${
                          isPaused
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        }`}
                      >
                        {isPaused ? <PauseCircle className="w-3.5 h-3.5" /> : <PlayCircle className="w-3.5 h-3.5" />}
                        {isPaused ? 'Paused (Vacation)' : 'Active Sub'}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500 font-semibold">
                      {sub.deliveriesCompleted} deliveries done
                    </span>
                  </div>

                  {/* Product Info */}
                  <div className="flex gap-4 py-4">
                    <img
                      src={sub.productImage}
                      alt={sub.productName}
                      className="w-20 h-20 object-cover rounded-2xl shrink-0 border border-gray-100 shadow-xs"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-black text-base text-gray-950 truncate">{sub.productName}</h3>
                      <p className="text-xs text-gray-500">{sub.selectedSize || 'Pack'}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="font-black text-base text-emerald-950">
                          {formatCurrency(sub.pricePerDelivery)} / day
                        </span>
                        <span className="text-xs font-bold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-lg">
                          Qty: {sub.quantity} ({sub.selectedSize || '1 Unit'})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Sub Meta Info */}
                  <div className="bg-gray-50 rounded-2xl p-4 text-xs space-y-2 mb-3 border border-gray-100">
                    <div className="flex justify-between text-gray-600">
                      <span>Delivery Frequency:</span>
                      <strong className="text-gray-950 capitalize font-black">
                        {sub.frequency === 'custom' && sub.customDays
                          ? `Custom (${sub.customDays.join(', ')})`
                          : sub.frequency}
                      </strong>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Time Slot:</span>
                      <strong className="text-gray-950 font-black">
                        {sub.slot === 'morning' ? '🌅 Morning (6:00 - 7:30 AM)' : '🌆 Evening (5:30 - 7:00 PM)'}
                      </strong>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Next Delivery:</span>
                      <strong className={isPaused ? 'text-amber-700 font-black' : 'text-emerald-800 font-black'}>
                        {isPaused ? sub.pauseUntil || 'Paused' : sub.nextDeliveryDate}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Vacation Pause Form Toggle */}
                {selectedSubForPause === sub.id ? (
                  <div className="p-4 bg-amber-50 rounded-2xl border border-amber-300 text-xs space-y-3 animate-fade-in">
                    <label className="font-black text-amber-950 block">Pause delivery until (Choose return date):</label>
                    <input
                      type="date"
                      value={pauseDate}
                      onChange={(e) => setPauseDate(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-gray-900"
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setSelectedSubForPause(null)}
                        className="px-3 py-1.5 bg-gray-200 text-gray-700 font-bold rounded-xl text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handlePauseSubmit(sub.id)}
                        className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-xl text-xs shadow-xs"
                      >
                        Confirm Vacation Pause
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
                    {isPaused ? (
                      <button
                        onClick={() => toggleSubscriptionStatus(sub.id)}
                        className="flex-1 py-2.5 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>Resume Daily Deliveries</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => setSelectedSubForPause(sub.id)}
                        className="flex-1 py-2.5 px-4 rounded-2xl bg-white border border-amber-400 hover:bg-amber-50 text-amber-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition"
                      >
                        <PauseCircle className="w-4 h-4 text-amber-600" />
                        <span>Vacation Pause</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
