'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { Subscription } from '@/types/dairy';
import { formatCurrency } from '@/lib/utils';
import {
  Repeat,
  Search,
  Plus,
  PlayCircle,
  PauseCircle,
  Trash2,
  Edit2,
  Calendar,
  CheckCircle2,
  X,
  Phone,
  MapPin,
  Clock,
  UserCheck
} from 'lucide-react';
import { triggerConfetti } from '@/lib/confetti';

export default function AdminSubscriptions() {
  const { subscriptions, products, createSubscription, updateSubscriptionByAdmin, deleteSubscriptionByAdmin, toggleSubscriptionStatus, generateDailySubscriptionOrders } = useDairy();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused'>('all');
  const [dispatchSuccessMsg, setDispatchSuccessMsg] = useState('');
  
  // Modal for editing or creating subscription
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);

  // Form Fields
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || 'prod-a2-cow-milk');
  const [selectedSize, setSelectedSize] = useState('1 Litre');
  const [quantity, setQuantity] = useState(1);
  const [frequency, setFrequency] = useState<Subscription['frequency']>('daily');
  const [slot, setSlot] = useState<Subscription['slot']>('morning');

  const filteredSubs = subscriptions.filter((s) => {
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchesSearch =
      s.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.phone.includes(searchTerm) ||
      s.address.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleOpenAdd = () => {
    setEditingSub(null);
    setCustomerName('');
    setPhone('+91 ');
    setAddress('');
    setSelectedProductId(products[0]?.id || 'prod-a2-cow-milk');
    setSelectedSize('1 Litre');
    setQuantity(1);
    setFrequency('daily');
    setSlot('morning');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sub: Subscription) => {
    setEditingSub(sub);
    setCustomerName(sub.customerName);
    setPhone(sub.phone);
    setAddress(sub.address);
    setSelectedProductId(sub.productId);
    setSelectedSize(sub.selectedSize);
    setQuantity(sub.quantity);
    setFrequency(sub.frequency);
    setSlot(sub.slot);
    setIsModalOpen(true);
  };

  const handleSaveSub = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === selectedProductId) || products[0];
    const sizeOpt = prod.sizeOptions?.find((s) => s.size === selectedSize);
    const unitPrice = sizeOpt ? sizeOpt.price : prod.price;
    const pricePerDelivery = unitPrice * quantity;

    if (editingSub) {
      updateSubscriptionByAdmin(editingSub.id, {
        customerName,
        phone,
        address,
        productId: prod.id,
        productName: prod.name,
        productImage: prod.image,
        selectedSize,
        quantity,
        pricePerDelivery,
        frequency,
        slot,
        nextDeliveryDate: `Tomorrow (${slot === 'morning' ? '6:00 - 7:30 AM' : '5:30 - 7:00 PM'})`
      });
    } else {
      createSubscription({
        productId: prod.id,
        productName: prod.name,
        productImage: prod.image,
        selectedSize,
        pricePerDelivery,
        quantity,
        frequency,
        slot,
        startDate: 'Tomorrow',
        status: 'active',
        address,
        customerName,
        phone,
        nextDeliveryDate: `Tomorrow (${slot === 'morning' ? '6:00 - 7:30 AM' : '5:30 - 7:00 PM'})`
      });
      triggerConfetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-16 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
            Customer Subscription Engine
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950 mt-1">
            Doorstep Subscriptions Master
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Full admin control: add customer subscriptions, pause/resume vacation runs, edit delivery slots and quantities
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => {
              const count = generateDailySubscriptionOrders();
              if (count > 0) {
                triggerConfetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
                setDispatchSuccessMsg(`Generated ${count} active subscription order(s) into Route Dispatch!`);
                setTimeout(() => setDispatchSuccessMsg(''), 4000);
              } else {
                setDispatchSuccessMsg('No active subscriptions to dispatch.');
                setTimeout(() => setDispatchSuccessMsg(''), 3000);
              }
            }}
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-gray-950 font-black text-xs sm:text-sm px-4 py-3 rounded-2xl shadow-md transition active:scale-95"
          >
            <Calendar className="w-4 h-4" />
            <span>Generate Today&apos;s Orders</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-md transition active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add New Subscription</span>
          </button>
        </div>
      </div>

      {dispatchSuccessMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-black flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{dispatchSuccessMsg}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by customer name, phone, address, or product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'active', 'paused'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-4 py-2 rounded-xl text-xs font-black capitalize transition ${
                statusFilter === st
                  ? 'bg-emerald-900 text-white shadow-xs'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {st} ({subscriptions.filter((s) => st === 'all' || s.status === st).length})
            </button>
          ))}
        </div>
      </div>

      {/* Subscriptions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSubs.map((sub) => (
          <div
            key={sub.id}
            className="bg-white rounded-3xl border border-gray-200 p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition space-y-4"
          >
            <div>
              {/* Top Meta */}
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <img
                    src={sub.productImage}
                    alt={sub.productName}
                    className="w-12 h-12 rounded-xl object-cover border border-gray-100 shrink-0"
                  />
                  <div>
                    <span className="font-mono text-[10px] text-gray-400 block font-bold">#{sub.id}</span>
                    <h3 className="font-black text-gray-950 text-sm sm:text-base leading-tight">
                      {sub.customerName}
                    </h3>
                    <a
                      href={`tel:${sub.phone}`}
                      className="text-xs text-emerald-800 font-bold hover:underline inline-flex items-center gap-1 mt-0.5"
                    >
                      <Phone className="w-3 h-3" />
                      <span>{sub.phone}</span>
                    </a>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                    sub.status === 'active'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {sub.status === 'active' ? '● Active' : '○ Paused'}
                </span>
              </div>

              {/* Delivery Details */}
              <div className="space-y-2 py-3 text-xs">
                <div className="flex items-start gap-1.5 text-gray-600">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                  <span className="leading-snug">{sub.address}</span>
                </div>

                <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100 space-y-1">
                  <div className="flex justify-between font-bold text-gray-900">
                    <span>{sub.productName}</span>
                    <span className="text-emerald-800">{formatCurrency(sub.pricePerDelivery)} / run</span>
                  </div>
                  <div className="flex justify-between text-gray-500 text-[11px]">
                    <span>Packaging: <strong>{sub.selectedSize}</strong> × {sub.quantity}</span>
                    <span className="capitalize">{sub.frequency} ({sub.slot})</span>
                  </div>
                </div>

                {sub.status === 'paused' && sub.pauseUntil && (
                  <div className="p-2 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] font-bold">
                    ⚠️ Paused: {sub.pauseUntil}
                  </div>
                )}
              </div>
            </div>

            {/* Actions Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <button
                onClick={() => toggleSubscriptionStatus(sub.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition ${
                  sub.status === 'active'
                    ? 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200'
                    : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                }`}
              >
                {sub.status === 'active' ? (
                  <>
                    <PauseCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Pause Subscription</span>
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Resume Run</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleOpenEdit(sub)}
                  className="p-2 rounded-xl text-gray-500 hover:text-emerald-800 hover:bg-emerald-50 transition"
                  title="Edit Subscription"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Delete subscription for ${sub.customerName}?`)) {
                      deleteSubscriptionByAdmin(sub.id);
                    }
                  }}
                  className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition"
                  title="Delete Subscription"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredSubs.length === 0 && (
        <div className="bg-white p-12 text-center rounded-3xl border border-gray-200">
          <Repeat className="w-12 h-12 text-gray-300 mx-auto mb-2" />
          <h4 className="font-black text-gray-700">No Subscriptions Found</h4>
          <p className="text-xs text-gray-400 mt-1">Try another search term or click "Add New Subscription" above.</p>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl my-6 border border-gray-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
                  <Repeat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-gray-950">
                    {editingSub ? 'Edit Subscription' : 'Create Customer Subscription'}
                  </h3>
                  <p className="text-xs text-gray-500">Doorstep morning/evening daily runs</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-xl text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSub} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ramesh Varma"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98480 12345"
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Delivery Address *</label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat 401, Green Meadows, Madhapur"
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Select Dairy Item</label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl bg-white"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Size Option</label>
                  <select
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl bg-white"
                  >
                    {products.find((p) => p.id === selectedProductId)?.sizeOptions?.map((sz, idx) => (
                      <option key={idx} value={sz.size}>
                        {sz.size} (₹{sz.price})
                      </option>
                    )) || <option value="1 Litre">1 Litre</option>}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as Subscription['frequency'])}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl bg-white"
                  >
                    <option value="daily">Daily</option>
                    <option value="alternate">Alternate Days</option>
                    <option value="custom">Mon, Wed, Fri</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Delivery Slot</label>
                  <select
                    value={slot}
                    onChange={(e) => setSlot(e.target.value as Subscription['slot'])}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl bg-white"
                  >
                    <option value="morning">Morning (6 - 7:30 AM)</option>
                    <option value="evening">Evening (5:30 - 7 PM)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-black bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl shadow-md transition"
                >
                  {editingSub ? 'Save Subscription' : 'Create Subscription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
