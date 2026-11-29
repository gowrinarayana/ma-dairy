'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { FeedStockItem } from '@/types/dairy';
import { Plus, AlertTriangle, Wheat, Trash2, X } from 'lucide-react';

export default function AdminFeed() {
  const { feedStock, addFeedStock, updateFeedStock, deleteFeedStock } = useDairy();
  const [selectedFeedId, setSelectedFeedId] = useState<string | null>(null);
  const [addQty, setAddQty] = useState<number>(500);

  // Add Feed Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [teluguName, setTeluguName] = useState('');
  const [category, setCategory] = useState<FeedStockItem['category']>('Green Fodder');
  const [currentStockKg, setCurrentStockKg] = useState<number>(1000);
  const [dailyUsageKg, setDailyUsageKg] = useState<number>(100);
  const [reorderLevelKg, setReorderLevelKg] = useState<number>(250);
  const [costPerKg, setCostPerKg] = useState<number>(10);

  const handleStockAdd = (id: string) => {
    updateFeedStock(id, addQty);
    setSelectedFeedId(null);
  };

  const handleCreateFeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addFeedStock({
      name: name.trim(),
      teluguName: teluguName.trim() || undefined,
      category,
      currentStockKg: Number(currentStockKg) || 0,
      dailyUsageKg: Number(dailyUsageKg) || 0,
      reorderLevelKg: Number(reorderLevelKg) || 0,
      costPerKg: Number(costPerKg) || 0,
      unit: 'Kg'
    });
    setName('');
    setTeluguName('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-md">
            Livestock Nutrition
          </span>
          <h2 className="text-xl sm:text-3xl font-black text-gray-950 mt-1">Feed & Silage Inventory</h2>
          <p className="text-xs sm:text-sm text-gray-500">Monitor green fodder, corn silage, and cattle mash stock</p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-md active:scale-95 transition self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Add Feed Stock</span>
        </button>
      </div>

      {/* Stock Cards - FULL WIDTH GRID */}
      {feedStock.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-3xl border border-gray-200 space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <Wheat className="w-7 h-7" />
          </div>
          <h4 className="font-black text-gray-900 text-base">No Feed & Silage Items Added Yet</h4>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Add your farm&apos;s green fodder, corn silage, concentrates, or mineral mixtures to track daily consumption and reorder alerts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
          {feedStock.map((item) => {
            const daysRemaining =
              item.dailyUsageKg > 0 ? (item.currentStockKg / item.dailyUsageKg).toFixed(1) : '∞';
            const isLow = item.currentStockKg <= item.reorderLevelKg;

            return (
              <div
                key={item.id}
                className={`bg-white rounded-3xl p-6 border transition shadow-xs hover:shadow-md flex flex-col justify-between space-y-4 ${
                  isLow ? 'border-amber-300 bg-amber-50/20' : 'border-gray-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between pb-3 border-b border-gray-100 gap-2">
                    <div>
                      <span className="text-[10px] font-black text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                        {item.category}
                      </span>
                      <h3 className="font-black text-base text-gray-950 mt-1">{item.name}</h3>
                      {item.teluguName && (
                        <p className="text-xs text-emerald-800 font-bold">{item.teluguName}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isLow && (
                        <span className="text-[10px] font-black bg-amber-100 text-amber-950 px-2.5 py-1 rounded-full flex items-center gap-1 border border-amber-300">
                          <AlertTriangle className="w-3 h-3 text-amber-600" /> Low
                        </span>
                      )}
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${item.name}" from feed inventory?`)) {
                            deleteFeedStock(item.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition"
                        title="Delete Feed Item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-2 py-3 text-xs sm:text-sm">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">Available</span>
                      <strong className="text-lg font-black text-emerald-950">
                        {item.currentStockKg} {item.unit}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">Daily Ration</span>
                      <strong className="text-gray-950 font-bold">
                        {item.dailyUsageKg} {item.unit}/day
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">Days Left</span>
                      <strong className={isLow ? 'text-amber-700 font-black' : 'text-emerald-800 font-black'}>
                        ~{daysRemaining} Days
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Quick Add Stock Toggle */}
                {selectedFeedId === item.id ? (
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="font-bold text-gray-800">Add Stock ({item.unit}):</label>
                      <input
                        type="number"
                        value={addQty}
                        onChange={(e) => setAddQty(Number(e.target.value))}
                        className="w-28 px-3 py-1.5 bg-white border border-gray-300 rounded-xl text-right font-black text-sm"
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setSelectedFeedId(null)}
                        className="px-3.5 py-1.5 bg-gray-200 text-gray-700 font-bold rounded-xl text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleStockAdd(item.id)}
                        className="px-4 py-1.5 bg-emerald-700 text-white font-black rounded-xl text-xs shadow-md"
                      >
                        Confirm Stock Entry
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setSelectedFeedId(item.id);
                      setAddQty(500);
                    }}
                    className="w-full py-2.5 bg-gray-50 hover:bg-emerald-50 border border-gray-200 hover:border-emerald-200 text-gray-800 hover:text-emerald-950 font-bold text-xs rounded-2xl flex items-center justify-center gap-2 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Log New Fodder / Purchase Stock</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ADD FEED MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setIsAddModalOpen(false)}>
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-black text-lg text-gray-950">Add Feed / Silage Stock</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-2 rounded-xl bg-gray-100 text-gray-500 hover:text-gray-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateFeed} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Feed Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Green Napier Fodder"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Telugu Name (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. నేపియర్ గడ్డి"
                    value={teluguName}
                    onChange={(e) => setTeluguName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FeedStockItem['category'])}
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl font-bold"
                >
                  <option value="Green Fodder">Green Fodder</option>
                  <option value="Dry Fodder">Dry Fodder</option>
                  <option value="Silage">Silage</option>
                  <option value="Concentrates">Concentrates</option>
                  <option value="Minerals">Minerals</option>
                </select>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Stock (Kg)</label>
                  <input
                    type="number"
                    min={0}
                    value={currentStockKg}
                    onChange={(e) => setCurrentStockKg(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Daily Use</label>
                  <input
                    type="number"
                    min={0}
                    value={dailyUsageKg}
                    onChange={(e) => setDailyUsageKg(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Alert Level</label>
                  <input
                    type="number"
                    min={0}
                    value={reorderLevelKg}
                    onChange={(e) => setReorderLevelKg(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">₹ / Kg</label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={costPerKg}
                    onChange={(e) => setCostPerKg(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black shadow-md"
                >
                  Save Feed Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
