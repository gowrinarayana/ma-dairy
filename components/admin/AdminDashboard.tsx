'use client';

import React from 'react';
import { useDairy } from '@/context/DairyContext';
import { formatCurrency } from '@/lib/utils';
import {
  TrendingUp,
  Milk,
  Zap,
  Calendar,
  Repeat,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle,
  Truck,
  HeartPulse,
  Wheat,
  Sparkles,
  Award
} from 'lucide-react';
import { AnalyticsAreaChart, AnalyticsBarComparison } from '@/components/admin/AnalyticsCharts';

interface AdminDashboardProps {
  onNavigateTab: (tab: string) => void;
}

export default function AdminDashboard({ onNavigateTab }: AdminDashboardProps) {
  const { yieldLogs, orders, subscriptions, cattle, feedStock } = useDairy();

  const todayYield = yieldLogs[0] || {
    totalLiters: 0,
    cowMilkLiters: 0,
    buffaloMilkLiters: 0,
    avgFat: 0,
    avgSnf: 0,
    dispatchedForDeliveryLiters: 0,
    allocatedForProcessingLiters: 0
  };

  const pendingInstantOrders = orders.filter((o) => o.type === 'instant' && o.status !== 'delivered');
  const activeSubsCount = subscriptions.filter((s) => s.status === 'active').length;
  const milkingCattleCount = cattle.filter((c) => c.status === 'milking').length;
  const attentionCattle = cattle.filter((c) => c.health === 'attention' || c.health === 'sick');
  const lowFeedItems = feedStock.filter((f) => f.currentStockKg <= f.reorderLevelKg);

  const totalFeedTons = (feedStock.reduce((sum, f) => sum + f.currentStockKg, 0) / 1000).toFixed(1);
  const totalDailyFeedUsage = feedStock.reduce((sum, f) => sum + f.dailyUsageKg, 0);
  const feedDaysRemaining =
    totalDailyFeedUsage > 0
      ? Math.round(feedStock.reduce((sum, f) => sum + f.currentStockKg, 0) / totalDailyFeedUsage)
      : 0;
  const avgCattleYield =
    milkingCattleCount > 0
      ? (cattle.reduce((sum, c) => sum + (c.status === 'milking' ? c.dailyYieldLiters : 0), 0) / milkingCattleCount).toFixed(1)
      : '0.0';

  const todayRevenue = orders.reduce((sum, o) => sum + (o.status !== 'cancelled' ? o.totalAmount : 0), 0) + 
    subscriptions.reduce((sum, s) => sum + (s.status === 'active' ? s.pricePerDelivery : 0), 0);

  const recentYields = [...yieldLogs].slice(0, 7).reverse();
  const chartLabels = recentYields.length > 0 ? recentYields.map((y) => `${y.date}`) : ['No Data'];
  const chartTotalLiters = recentYields.length > 0 ? recentYields.map((y) => y.totalLiters) : [0];
  const chartCowLiters = recentYields.length > 0 ? recentYields.map((y) => y.cowMilkLiters) : [0];
  const chartBuffaloLiters = recentYields.length > 0 ? recentYields.map((y) => y.buffaloMilkLiters) : [0];
  const chartFat = recentYields.length > 0 ? recentYields.map((y) => y.avgFat) : [0];

  const dispatchPct =
    todayYield.totalLiters > 0
      ? Math.round((todayYield.dispatchedForDeliveryLiters / todayYield.totalLiters) * 100)
      : 0;
  const processingPct =
    todayYield.totalLiters > 0
      ? Math.round((todayYield.allocatedForProcessingLiters / todayYield.totalLiters) * 100)
      : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Admin Header with Revenue */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-md">
            Farm ERP • Master Control Operations
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950 mt-2">
            Today's Farm Overview & Metrics
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Real-time cattle yield, active subscription dispatch, and instant customer orders
          </p>
        </div>

        <div className="flex items-center gap-4 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 sm:self-center">
          <div>
            <span className="text-xs text-emerald-800 font-bold block uppercase tracking-wider">
              Total Farm Revenue Today
            </span>
            <strong className="text-2xl sm:text-3xl font-black text-emerald-950">
              {formatCurrency(todayRevenue)}
            </strong>
          </div>
        </div>
      </div>

      {/* Urgent Alerts Bar */}
      {(pendingInstantOrders.length > 0 || attentionCattle.length > 0) && (
        <div className="space-y-2">
          {pendingInstantOrders.length > 0 && (
            <div 
              onClick={() => onNavigateTab('orders')}
              className="p-4 bg-amber-500 text-white rounded-2xl flex items-center justify-between shadow-md cursor-pointer active:scale-98 transition"
            >
              <div className="flex items-center gap-3 text-xs sm:text-sm font-bold">
                <Zap className="w-5 h-5 fill-white animate-bounce shrink-0" />
                <span>⚡ {pendingInstantOrders.length} Instant Order(s) pending fast dispatch! Rider needs to be assigned.</span>
              </div>
              <span className="text-xs bg-white text-amber-950 font-black px-3 py-1 rounded-xl shadow-xs shrink-0">
                View & Dispatch →
              </span>
            </div>
          )}

          {attentionCattle.length > 0 && (
            <div 
              onClick={() => onNavigateTab('cattle')}
              className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between text-xs sm:text-sm cursor-pointer"
            >
              <div className="flex items-center gap-2.5 text-rose-800 font-bold">
                <HeartPulse className="w-5 h-5 text-rose-600 shrink-0" />
                <span>{attentionCattle[0].name} ({attentionCattle[0].tagNo}): Needs attention ({attentionCattle[0].notes})</span>
              </div>
              <span className="text-rose-700 font-bold text-xs shrink-0">Cattle Health Log →</span>
            </div>
          )}
        </div>
      )}

      {/* 4 Main Metric Cards - Grid 2 on mobile, 4 on laptop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Milk Yield */}
        <div 
          onClick={() => onNavigateTab('yield')}
          className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs cursor-pointer hover:shadow-lg transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Milk Harvest</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Milk className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-emerald-950">
              {todayYield.totalLiters} <span className="text-sm font-semibold text-gray-500">Liters</span>
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-gray-600 font-medium">
              <span>Cow: {todayYield.cowMilkLiters}L</span>
              <span>•</span>
              <span>Buf: {todayYield.buffaloMilkLiters}L</span>
            </div>
          </div>
          <div className="mt-3 text-xs text-emerald-800 font-bold bg-emerald-50 px-2.5 py-1 rounded-xl inline-block border border-emerald-200">
            Fat: {todayYield.avgFat}% | SNF: {todayYield.avgSnf}%
          </div>
        </div>

        {/* Active Subscriptions */}
        <div 
          onClick={() => onNavigateTab('orders')}
          className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs cursor-pointer hover:shadow-lg transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active Subs</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Repeat className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-gray-950">
              {activeSubsCount} <span className="text-sm font-semibold text-gray-500">Subscribers</span>
            </div>
            <p className="text-xs text-gray-600 mt-1">Daily morning doorstep runs</p>
          </div>
          <div className="mt-3 text-xs text-blue-800 font-bold bg-blue-50 px-2.5 py-1 rounded-xl inline-block border border-blue-200">
            ~{(activeSubsCount * 1.5).toFixed(0)}L reserved daily
          </div>
        </div>

        {/* Milking Cattle Herd */}
        <div 
          onClick={() => onNavigateTab('cattle')}
          className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs cursor-pointer hover:shadow-lg transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Milking Herd</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-sm">
              🐄
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-gray-950">
              {milkingCattleCount} / {cattle.length} <span className="text-sm font-semibold text-gray-500">In Milk</span>
            </div>
            <p className="text-xs text-gray-600 mt-1">Avg: {avgCattleYield} L / cattle / day</p>
          </div>
          <div className="mt-3 text-xs text-emerald-800 font-bold bg-emerald-50 px-2.5 py-1 rounded-xl inline-block border border-emerald-200">
            {cattle.length === 0 ? 'No cattle added yet' : `${cattle.length - attentionCattle.length} Healthy`}
          </div>
        </div>

        {/* Feed Stock Status */}
        <div 
          onClick={() => onNavigateTab('feed')}
          className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs cursor-pointer hover:shadow-lg transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Feed & Silage</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm">
              🌾
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-gray-950">
              {totalFeedTons} <span className="text-sm font-semibold text-gray-500">Tons</span>
            </div>
            <p className="text-xs text-gray-600 mt-1">~{feedDaysRemaining} days stock on farm</p>
          </div>
          <div className="mt-3 text-xs text-emerald-800 font-bold bg-emerald-50 px-2.5 py-1 rounded-xl inline-block border border-emerald-200">
            {lowFeedItems.length > 0 ? `${lowFeedItems.length} Low Stock Alert` : feedStock.length === 0 ? 'No feed stock added' : 'Stock Healthy'}
          </div>
        </div>
      </div>

      {/* ANALYTICS CHARTS SUITE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AnalyticsAreaChart
          title="Daily Milk Volume Harvest"
          currentValue={todayYield.totalLiters}
          suffix="L"
          color="#10b981"
          data={chartTotalLiters}
          labels={chartLabels}
          changeText={yieldLogs.length > 0 ? 'Live Recorded' : 'No Logs Yet'}
          isPositive={true}
        />

        <AnalyticsAreaChart
          title="Total Farm Revenue (COD + Online)"
          currentValue={`₹${todayRevenue.toLocaleString('en-IN')}`}
          suffix=""
          color="#3b82f6"
          data={[todayRevenue]}
          labels={['Today']}
          changeText={orders.length > 0 ? `${orders.length} Orders` : 'No Orders Yet'}
          isPositive={true}
        />

        <AnalyticsAreaChart
          title="Average Milk FAT % Purity"
          currentValue={todayYield.avgFat}
          suffix="% FAT"
          color="#f59e0b"
          data={chartFat}
          labels={chartLabels}
          changeText={todayYield.avgFat > 0 ? 'Measured' : 'No Data'}
          isPositive={true}
        />
      </div>

      {/* Bar Comparison Chart */}
      <AnalyticsBarComparison
        categories={chartLabels}
        dataset1={chartCowLiters}
        dataset2={chartBuffaloLiters}
        label1="Gir Cow A2 Milk"
        label2="Murrah Buffalo Milk"
      />

      {/* Side-by-side Operations split on Laptop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Milk Distribution Allocation */}
        <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider text-gray-700">
              Milk Harvest Allocation ({todayYield.totalLiters} Liters Total)
            </h3>
            <span className="text-xs text-emerald-700 font-bold">Today</span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs sm:text-sm font-bold text-gray-800 mb-1.5">
                <span>Direct Glass Bottle Deliveries (Customer Orders & Subs)</span>
                <span className="text-emerald-800">{todayYield.dispatchedForDeliveryLiters} L ({dispatchPct}%)</span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full"
                  style={{ width: `${dispatchPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs sm:text-sm font-bold text-gray-800 mb-1.5">
                <span>Bilona Ghee & Malai Paneer Preparation</span>
                <span className="text-amber-700">{todayYield.allocatedForProcessingLiters} L ({processingPct}%)</span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${processingPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Operations Actions */}
        <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs flex flex-col justify-between space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-gray-700">
            Quick Farm Operations
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => onNavigateTab('products')}
              className="py-3 px-4 rounded-2xl bg-emerald-900 hover:bg-emerald-950 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md active:scale-98 transition col-span-1 sm:col-span-2"
            >
              <span>📦 Manage Products & Catalog (Add New / Edit / Price)</span>
            </button>

            <button
              onClick={() => onNavigateTab('yield')}
              className="py-3 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-700/20 active:scale-98 transition"
            >
              <Milk className="w-4 h-4" />
              <span>Record Milking Yield</span>
            </button>

            <button
              onClick={() => onNavigateTab('orders')}
              className="py-3 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-gray-950 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 active:scale-98 transition"
            >
              <Truck className="w-4 h-4" />
              <span>Dispatch Route Orders</span>
            </button>

            <button
              onClick={() => onNavigateTab('cattle')}
              className="py-3 px-4 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
            >
              <span>🐄 Manage Herd</span>
            </button>

            <button
              onClick={() => onNavigateTab('feed')}
              className="py-3 px-4 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition"
            >
              <Wheat className="w-4 h-4 text-emerald-700" />
              <span>Update Feed Stock</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
