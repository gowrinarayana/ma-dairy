'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { Product, DeliveryMode } from '@/types/dairy';
import { formatCurrency } from '@/lib/utils';
import {
  Zap,
  Calendar,
  Repeat,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Droplets
} from 'lucide-react';

interface CustomerHomeProps {
  onSelectProduct: (product: Product, defaultMode?: DeliveryMode) => void;
  onNavigateTab: (tab: string) => void;
}

export default function CustomerHome({ onSelectProduct, onNavigateTab }: CustomerHomeProps) {
  const { products, customerProfile, subscriptions } = useDairy();
  const filteredProducts = products;

  return (
    <div className="space-y-6 pb-12 w-full">
      {/* Top Banner on Mobile & Laptop */}
      <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl sm:rounded-3xl p-3 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs sm:text-sm shadow-xs w-full">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
          </span>
          <div>
            <p className="font-black text-emerald-950 text-xs sm:text-base leading-tight">Milked Fresh Today at 4:30 AM</p>
            <p className="text-[11px] sm:text-xs text-emerald-800 font-medium">
              Chilled to 4°C • Zero adulteration • 250ml to 3 Litres!
            </p>
          </div>
        </div>
        <div className="flex items-center self-start sm:self-center gap-2">
          <span className="bg-amber-100 text-amber-950 border border-amber-300 font-black text-[10px] sm:text-xs px-2.5 py-1 rounded-xl flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-700" />
            <span>Morning Slot Cut-off: 10:00 PM</span>
          </span>
          <span className="bg-emerald-700 text-white font-black text-[11px] sm:text-xs px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl shadow-xs shrink-0">
            Farm Dispatch Active 🟢
          </span>
        </div>
      </div>

      {/* Hero Welcome Banner - FULL WIDTH */}
      <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-950 text-white p-5 sm:p-10 shadow-xl w-full">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-15 bg-[radial-gradient(circle_at_center,white_10%,transparent_70%)] pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-2.5 sm:space-y-3.5">
          <div className="inline-flex items-center gap-1.5 bg-amber-400 text-gray-950 font-black text-[10px] sm:text-xs px-2.5 py-0.5 sm:py-1 rounded-full shadow-xs uppercase tracking-wider">
            <Sparkles className="w-3 h-3 fill-current" /> MA Dairy Farms Direct
          </div>

          <h2 className="text-xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight">
            Pure Desi Cow & Buffalo Milk at Your Doorstep
          </h2>

          <p className="text-xs sm:text-base text-emerald-100 font-normal leading-relaxed max-w-2xl">
            Directly from our own pedigree Gir cows & Murrah buffaloes. No chemicals, no preservatives. 
            Select your exact milk volume from <strong>250 ml to 3 Litres</strong> for Instant, Scheduled, or Daily Subscription delivery!
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-2 sm:gap-4 text-[11px] sm:text-sm font-bold text-emerald-200">
            <span className="flex items-center gap-1 bg-emerald-800/80 px-2.5 py-1 rounded-lg sm:rounded-xl border border-emerald-600/50">
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> 35-Min Express
            </span>
            <span className="flex items-center gap-1 bg-emerald-800/80 px-2.5 py-1 rounded-lg sm:rounded-xl border border-emerald-600/50">
              <Calendar className="w-3.5 h-3.5 text-emerald-300" /> 6:00 AM Slot
            </span>
            <span className="flex items-center gap-1 bg-emerald-800/80 px-2.5 py-1 rounded-lg sm:rounded-xl border border-emerald-600/50">
              <Repeat className="w-3.5 h-3.5 text-emerald-300" /> Daily Subs
            </span>
          </div>
        </div>
      </div>

      {/* 3 Core Delivery Mode Cards */}
      <div className="w-full">
        <div className="mb-3">
          <h3 className="font-black text-lg sm:text-xl text-gray-950">
            Choose Your Delivery Method
          </h3>
          <p className="text-xs sm:text-sm text-gray-500">Order instantly for urgent needs or schedule fresh daily morning deliveries</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {/* Instant Delivery Card */}
          <div
            onClick={() => {
              const milk = products.find((p) => p.category === 'milk') || products[0];
              onSelectProduct(milk, 'instant');
            }}
            className="p-5 sm:p-6 bg-amber-50/90 border border-amber-200 rounded-3xl hover:shadow-xl transition cursor-pointer active:scale-98 flex flex-col justify-between group"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/25 mb-4 group-hover:scale-105 transition">
                <Zap className="w-6 h-6 fill-current" />
              </div>
              <span className="font-black text-base sm:text-lg text-amber-950 block">
                Instant Express Delivery
              </span>
              <p className="text-xs sm:text-sm text-amber-800 mt-1.5 leading-relaxed">
                Urgent ga milk, paneer leda curd kavala? Packed in cold-storage ice-boxes & delivered in <strong>30-45 minutes</strong>.
              </p>
            </div>
            <div className="mt-5 pt-3.5 border-t border-amber-200 flex items-center justify-between text-xs sm:text-sm font-black text-amber-950">
              <span>Order Express Now</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition" />
            </div>
          </div>

          {/* Scheduled Delivery Card */}
          <div
            onClick={() => {
              const milk = products.find((p) => p.category === 'milk') || products[0];
              onSelectProduct(milk, 'scheduled');
            }}
            className="p-5 sm:p-6 bg-emerald-50/90 border border-emerald-200 rounded-3xl hover:shadow-xl transition cursor-pointer active:scale-98 flex flex-col justify-between group"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/25 mb-4 group-hover:scale-105 transition">
                <Calendar className="w-6 h-6" />
              </div>
              <span className="font-black text-base sm:text-lg text-emerald-950 block">
                Scheduled Slot Delivery
              </span>
              <p className="text-xs sm:text-sm text-emerald-800 mt-1.5 leading-relaxed">
                Specific date & time slot reserve cheskondi. <strong>Morning 6:00 - 7:30 AM</strong> or <strong>Evening 5:30 - 7:00 PM</strong>.
              </p>
            </div>
            <div className="mt-5 pt-3.5 border-t border-emerald-200 flex items-center justify-between text-xs sm:text-sm font-black text-emerald-950">
              <span>Schedule Slot</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition" />
            </div>
          </div>

          {/* Daily Subscriptions Card */}
          <div
            onClick={() => onNavigateTab('subscriptions')}
            className="p-5 sm:p-6 bg-blue-50/90 border border-blue-200 rounded-3xl hover:shadow-xl transition cursor-pointer active:scale-98 flex flex-col justify-between group"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 mb-4 group-hover:scale-105 transition">
                <Repeat className="w-6 h-6" />
              </div>
              <span className="font-black text-base sm:text-lg text-blue-950 block">
                Daily Subscriptions
              </span>
              <p className="text-xs sm:text-sm text-blue-800 mt-1.5 leading-relaxed">
                Never run out of morning milk! Daily or alternate days delivery with <strong>1-click Vacation Pause mode</strong>.
              </p>
            </div>
            <div className="mt-5 pt-3.5 border-t border-blue-200 flex items-center justify-between text-xs sm:text-sm font-black text-blue-950">
              <span>{subscriptions.length > 0 ? `${subscriptions.length} Active Subs` : 'Subscribe Today'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition" />
            </div>
          </div>
        </div>
      </div>

      {/* Products Header */}
      <div className="flex items-center justify-between w-full">
        <h3 className="font-black text-lg sm:text-xl text-gray-950">
          Farm Fresh Products
        </h3>
        <span className="text-xs font-black text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          {filteredProducts.length} Items Available
        </span>
      </div>

      {/* PRODUCT GRID - FULLY FLUID RESPONSIVE (1 TO 4 COLUMNS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-3xl overflow-hidden border border-gray-200 shadow-xs hover:shadow-xl transition duration-300 flex flex-col justify-between group"
          >
            {/* Image Header with Badges */}
            <div 
              className="relative h-52 w-full bg-gray-100 overflow-hidden cursor-pointer"
              onClick={() => onSelectProduct(product)}
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />

              {/* Badges */}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                {product.badges?.map((badge, bidx) => (
                  <span
                    key={bidx}
                    className="bg-emerald-700/90 text-white text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full backdrop-blur-xs shadow-xs"
                  >
                    {badge}
                  </span>
                ))}
              </div>

              {product.instantAvailable && (
                <span className="absolute top-3 right-3 bg-amber-500 text-white text-[10px] sm:text-xs font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                  <Zap className="w-3 h-3 fill-current" /> 35m Express
                </span>
              )}

              <div className="absolute bottom-2.5 left-3 right-3 text-white">
                <span className="text-xs font-bold text-emerald-200">
                  Fat: {product.fatPercent}% | SNF: {product.snfPercent}%
                </span>
              </div>
            </div>

            {/* Product Body */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h4 
                  onClick={() => onSelectProduct(product)}
                  className="font-black text-base sm:text-lg text-gray-950 cursor-pointer hover:text-emerald-700 transition"
                >
                  {product.name}
                </h4>
                {product.teluguName && (
                  <p className="text-xs sm:text-sm text-emerald-800 font-bold mt-0.5">
                    {product.teluguName}
                  </p>
                )}

                {/* Available Sizes preview badge */}
                {product.sizeOptions && (
                  <div className="mt-2 text-xs font-bold text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200 inline-flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Sizes: 250ml, 500ml, 1L up to 3 Litres</span>
                  </div>
                )}

                <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Price Row */}
              <div className="flex items-baseline justify-between pt-3 border-t border-gray-100">
                <div>
                  <span className="text-2xl font-black text-emerald-950">
                    {formatCurrency(product.price)}
                  </span>
                  <span className="text-xs text-gray-500 ml-1 font-bold">
                    / 1 Litre
                  </span>
                </div>
                <span className="text-xs text-emerald-800 font-bold bg-gray-100 px-2.5 py-1 rounded-lg">
                  {product.shelfLife}
                </span>
              </div>

              {/* Delivery Actions */}
              {!product.inStock || product.stockCount <= 0 ? (
                <div className="pt-2 border-t border-gray-100">
                  <div className="w-full py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 font-black text-xs text-center">
                    Out of Stock Today • Fresh Batch at 4:30 AM
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => onSelectProduct(product, 'instant')}
                    className="py-2.5 px-1.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 font-black text-xs flex flex-col items-center justify-center gap-0.5 active:scale-95 transition"
                    title="30-45 Minute Express Delivery"
                  >
                    <div className="flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>Instant</span>
                    </div>
                    <span className="text-[10px] text-amber-700">35 Mins</span>
                  </button>

                  <button
                    onClick={() => onSelectProduct(product, 'scheduled')}
                    className="py-2.5 px-1.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 font-black text-xs flex flex-col items-center justify-center gap-0.5 active:scale-95 transition"
                    title="Tomorrow Morning or Evening Slot"
                  >
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Schedule</span>
                    </div>
                    <span className="text-[10px] text-emerald-700">Morn/Eve</span>
                  </button>

                  <button
                    onClick={() => onSelectProduct(product, 'subscription')}
                    className="py-2.5 px-1.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs flex flex-col items-center justify-center gap-0.5 shadow-md shadow-emerald-700/20 active:scale-95 transition"
                    title="Daily doorstep subscription"
                  >
                    <div className="flex items-center gap-1">
                      <Repeat className="w-3.5 h-3.5" />
                      <span>Subscribe</span>
                    </div>
                    <span className="text-[10px] text-emerald-100">Daily</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto text-2xl font-black">
            🥛
          </div>
          <h3 className="text-lg font-black text-gray-900">No Products in Catalog Yet</h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
            All mock data has been cleared. Farm Admin can add fresh dairy products (Milk, Ghee, Paneer, Curd) from the Admin Products panel.
          </p>
        </div>
      )}
    </div>
  );
}
