'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { FarmSettings } from '@/types/dairy';
import {
  Settings,
  Save,
  CheckCircle2,
  Building,
  FileText,
  Phone,
  Mail,
  MapPin,
  Clock,
  IndianRupee,
  Volume2,
  VolumeX,
  ShieldAlert,
  Trash2
} from 'lucide-react';
import { triggerConfetti } from '@/lib/confetti';

export default function AdminSettings() {
  const { farmSettings, updateFarmSettings, clearAllMockData } = useDairy();

  const [form, setForm] = useState<FarmSettings>(farmSettings);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [dataWipedSuccess, setDataWipedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFarmSettings(form);
    setSavedSuccess(true);
    triggerConfetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 }
    });
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6 pb-16 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
            System Configuration
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950 mt-1">
            Farm ERP & Business Settings
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Configure GSTIN, FSSAI License, Delivery Slot timings, UPI Payment details & Chime alerts
          </p>
        </div>

        {savedSuccess && (
          <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 font-black text-xs px-4 py-2 rounded-2xl animate-bounce">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>Settings Saved Successfully!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Business Identity */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
            <Building className="w-5 h-5 text-emerald-700" />
            <h3 className="text-base font-black text-gray-950">Farm Legal & Business Identity</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Farm / Company Legal Name</label>
              <input
                type="text"
                required
                value={form.farmName}
                onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">GSTIN Number</label>
              <input
                type="text"
                value={form.gstNumber}
                onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">FSSAI License Number</label>
              <input
                type="text"
                value={form.fssaiLicense}
                onChange={(e) => setForm({ ...form, fssaiLicense: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Business UPI ID (for QR Generation)</label>
              <input
                type="text"
                value={form.upiId}
                onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Support Email</label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Farm Hotline Phone</label>
              <input
                type="text"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Physical Farm Address (Printed on Invoices)</label>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Delivery Timings & Charges */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
            <Clock className="w-5 h-5 text-emerald-700" />
            <h3 className="text-base font-black text-gray-950">Delivery Slot Operations & Charges</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Morning Slot Window</label>
              <input
                type="text"
                value={`${form.morningSlotStart} - ${form.morningSlotEnd}`}
                onChange={(e) => {
                  const parts = e.target.value.split('-');
                  setForm({
                    ...form,
                    morningSlotStart: parts[0]?.trim() || '06:00 AM',
                    morningSlotEnd: parts[1]?.trim() || '07:30 AM'
                  });
                }}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Evening Slot Window</label>
              <input
                type="text"
                value={`${form.eveningSlotStart} - ${form.eveningSlotEnd}`}
                onChange={(e) => {
                  const parts = e.target.value.split('-');
                  setForm({
                    ...form,
                    eveningSlotStart: parts[0]?.trim() || '05:30 PM',
                    eveningSlotEnd: parts[1]?.trim() || '07:00 PM'
                  });
                }}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Instant Express Fee (₹)</label>
              <input
                type="number"
                value={form.instantDeliveryCharge}
                onChange={(e) => setForm({ ...form, instantDeliveryCharge: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Free Delivery Min Order (₹)</label>
              <input
                type="number"
                value={form.freeDeliveryThreshold}
                onChange={(e) => setForm({ ...form, freeDeliveryThreshold: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-gray-200 rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Instant Delivery Availability Control */}
        <div className="bg-white p-6 rounded-3xl border-2 border-amber-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black ${form.instantDeliveryAvailable !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}>
              ⚡
            </div>
            <div>
              <h4 className="font-black text-gray-950 text-sm">Instant 35-Min Delivery Slot Availability</h4>
              <p className="text-xs text-gray-500">
                {form.instantDeliveryAvailable !== false
                  ? 'Currently AVAILABLE — Customers can book Instant 35-min Express orders.'
                  : 'Currently NOT AVAILABLE — Instant Express booking is disabled for customers.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const nextVal = form.instantDeliveryAvailable === false;
              const nextForm = { ...form, instantDeliveryAvailable: nextVal };
              setForm(nextForm);
              updateFarmSettings({ instantDeliveryAvailable: nextVal });
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition shrink-0 ${
              form.instantDeliveryAvailable !== false
                ? 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm'
                : 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
            }`}
          >
            {form.instantDeliveryAvailable !== false ? '🟢 Available (Click to Disable)' : '🔴 Not Available (Click to Enable)'}
          </button>
        </div>

        {/* Dispatch Engine Mode Control */}
        <div className="bg-white p-6 rounded-3xl border-2 border-emerald-200 shadow-xs space-y-3">
          <div>
            <h4 className="font-black text-gray-950 text-sm">Auto-Dispatch Engine Mode</h4>
            <p className="text-xs text-gray-500">
              Choose how new orders are automatically assigned to riders on each route (riders already Out on Ride are skipped).
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setForm({ ...form, dispatchMode: 'load_balance' });
                updateFarmSettings({ dispatchMode: 'load_balance' });
              }}
              className={`p-3.5 rounded-2xl border text-left transition ${
                (form.dispatchMode || 'load_balance') === 'load_balance'
                  ? 'bg-emerald-50 border-emerald-700 text-emerald-950 ring-1 ring-emerald-700'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="font-black text-xs block">⚖️ Load Balance (Even Split)</span>
              <span className="text-[11px] opacity-80">Assigns to the online rider with fewest pending orders</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setForm({ ...form, dispatchMode: 'priority' });
                updateFarmSettings({ dispatchMode: 'priority' });
              }}
              className={`p-3.5 rounded-2xl border text-left transition ${
                form.dispatchMode === 'priority'
                  ? 'bg-amber-50 border-amber-600 text-amber-950 ring-1 ring-amber-600'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="font-black text-xs block">🥇 Priority Queue (1, 2, 3...)</span>
              <span className="text-[11px] opacity-80">Fills Priority #1 up to Max Capacity, then #2, #3...</span>
            </button>
          </div>
        </div>

        {/* Audio Alerts & Notifications */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              {form.soundAlertsEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </div>
            <div>
              <h4 className="font-black text-gray-950 text-sm">Real-time Audio Chimes</h4>
              <p className="text-xs text-gray-500">Play audio bell alerts on new instant orders and verification</p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={form.soundAlertsEnabled}
              onChange={(e) => setForm({ ...form, soundAlertsEnabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-700"></div>
          </label>
        </div>

        {/* Danger Zone: Wipe All Mock Data */}
        <div className="bg-rose-50/70 border-2 border-rose-200 p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-black text-rose-950 text-sm">Database State: Fresh Clean Mode</h4>
              <p className="text-xs text-rose-700">Wipe all cached mock orders, cattle, products, routes & customer accounts from local storage</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <p className="text-xs text-rose-800">
              Click this if your browser is still showing old cached mock records.
            </p>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Are you sure you want to completely clear all cached mock data? This will reset all tables to 0 items.')) {
                  clearAllMockData();
                  setDataWipedSuccess(true);
                  setTimeout(() => setDataWipedSuccess(false), 3000);
                }
              }}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black shadow-sm transition active:scale-95"
            >
              Clear All Data (0 Records)
            </button>
          </div>

          {dataWipedSuccess && (
            <p className="text-xs font-black text-rose-700 bg-rose-100 p-2.5 rounded-xl border border-rose-300">
              ✓ All local storage & mock data cleared! The app is now in a 100% clean production state.
            </p>
          )}
        </div>

        {/* Submit Bar */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm px-8 py-3.5 rounded-2xl shadow-lg transition active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
