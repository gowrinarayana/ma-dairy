'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { MilkYieldLog } from '@/types/dairy';
import { Milk, Plus, Check, Sparkles, Filter, Droplets, Edit3, Trash2, X } from 'lucide-react';
import { triggerConfetti } from '@/lib/confetti';

export default function AdminMilkYield() {
  const { yieldLogs, addMilkYieldLog, updateMilkYieldLog, deleteMilkYieldLog } = useDairy();
  const [isAdding, setIsAdding] = useState(false);
  const [editingLog, setEditingLog] = useState<MilkYieldLog | null>(null);
  
  // Form State
  const [session, setSession] = useState<'morning' | 'evening'>('evening');
  const [cowMilkLiters, setCowMilkLiters] = useState(130);
  const [buffaloMilkLiters, setBuffaloMilkLiters] = useState(175);
  const [avgFat, setAvgFat] = useState(6.4);
  const [avgSnf, setAvgSnf] = useState(9.1);
  const [processingAllocationLiters, setProcessingAllocationLiters] = useState(50);
  const [recordedBy, setRecordedBy] = useState('Ramesh Reddy (Supervisor)');
  const [showSuccess, setShowSuccess] = useState(false);

  const total = cowMilkLiters + buffaloMilkLiters;
  const dispatchLiters = Math.max(0, total - processingAllocationLiters);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMilkYieldLog({
      date: 'Today',
      session,
      cowMilkLiters,
      buffaloMilkLiters,
      totalLiters: total,
      avgFat,
      avgSnf,
      dispatchedForDeliveryLiters: dispatchLiters,
      allocatedForProcessingLiters: processingAllocationLiters,
      recordedBy
    });

    triggerConfetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.6 }
    });

    setShowSuccess(true);
    setIsAdding(false);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLog) return;
    const calcTotal = editingLog.cowMilkLiters + editingLog.buffaloMilkLiters;
    const calcDispatch = Math.max(0, calcTotal - editingLog.allocatedForProcessingLiters);
    updateMilkYieldLog(editingLog.id, {
      ...editingLog,
      totalLiters: calcTotal,
      dispatchedForDeliveryLiters: calcDispatch
    });
    setEditingLog(null);
  };

  const handleDelete = (id: string, date: string, session: string) => {
    if (confirm(`Delete yield log for ${date} (${session} session)?`)) {
      deleteMilkYieldLog(id);
    }
  };

  return (
    <div className="space-y-6 pb-12 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-md">
            Production & QC
          </span>
          <h2 className="text-xl sm:text-3xl font-black text-gray-950 mt-1">Milk Yield & Quality Control</h2>
          <p className="text-xs sm:text-sm text-gray-500">Record morning/evening milking harvest, butterfat % & SNF testing logs</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl text-xs sm:text-sm font-black shadow-md shadow-emerald-700/20 active:scale-95 transition sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>{isAdding ? 'Close Logger' : 'Log New Milking Session'}</span>
        </button>
      </div>

      {showSuccess && (
        <div className="bg-emerald-700 text-white p-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 animate-bounce">
          <Check className="w-5 h-5 text-emerald-200" />
          <span>Milking session logged and allocated successfully!</span>
        </div>
      )}

      {/* Log Entry Form */}
      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-300 shadow-xl space-y-4 max-w-3xl mx-auto">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-black text-lg text-emerald-950">Record Milking Session</h3>
            <span className="text-xs font-bold text-gray-500">Date: Today</span>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1.5">Milking Session</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSession('morning')}
                className={`py-3 rounded-2xl text-xs sm:text-sm font-black border transition ${
                  session === 'morning'
                    ? 'bg-emerald-800 text-white border-emerald-800 shadow-md'
                    : 'bg-white text-gray-700 border-gray-200'
                }`}
              >
                🌅 Morning Session (4:30 AM)
              </button>
              <button
                type="button"
                onClick={() => setSession('evening')}
                className={`py-3 rounded-2xl text-xs sm:text-sm font-black border transition ${
                  session === 'evening'
                    ? 'bg-emerald-800 text-white border-emerald-800 shadow-md'
                    : 'bg-white text-gray-700 border-gray-200'
                }`}
              >
                🌆 Evening Session (4:30 PM)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Gir Cow Milk (Liters)</label>
              <input
                type="number"
                value={cowMilkLiters}
                onChange={(e) => setCowMilkLiters(Number(e.target.value))}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-base font-black text-gray-900"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Buffalo Milk (Liters)</label>
              <input
                type="number"
                value={buffaloMilkLiters}
                onChange={(e) => setBuffaloMilkLiters(Number(e.target.value))}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-base font-black text-gray-900"
                required
              />
            </div>
          </div>

          {/* Fat & SNF Testing */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200">
            <div>
              <label className="text-xs font-black text-emerald-950 block mb-1">Butterfat Test (%)</label>
              <input
                type="number"
                step="0.1"
                value={avgFat}
                onChange={(e) => setAvgFat(Number(e.target.value))}
                className="w-full px-4 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-black text-emerald-950"
                required
              />
            </div>
            <div>
              <label className="text-xs font-black text-emerald-950 block mb-1">SNF Test (%)</label>
              <input
                type="number"
                step="0.1"
                value={avgSnf}
                onChange={(e) => setAvgSnf(Number(e.target.value))}
                className="w-full px-4 py-2 bg-white border border-emerald-300 rounded-xl text-sm font-black text-emerald-950"
                required
              />
            </div>
          </div>

          {/* Allocation */}
          <div>
            <div className="flex justify-between text-xs sm:text-sm font-bold text-gray-800 mb-1.5">
              <span>Allocate for Ghee & Paneer Processing:</span>
              <span className="text-amber-700 font-black">{processingAllocationLiters} Liters</span>
            </div>
            <input
              type="range"
              min={0}
              max={total}
              step={5}
              value={processingAllocationLiters}
              onChange={(e) => setProcessingAllocationLiters(Number(e.target.value))}
              className="w-full accent-amber-500 h-2 bg-gray-200 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-2">
              <span>Direct Milk Bottle Dispatch: <strong className="text-emerald-900">{dispatchLiters} L</strong></span>
              <span>Processing Unit: <strong className="text-amber-800">{processingAllocationLiters} L</strong></span>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Recorded By</label>
            <input
              type="text"
              value={recordedBy}
              onChange={(e) => setRecordedBy(e.target.value)}
              className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm rounded-2xl shadow-lg shadow-emerald-700/25 active:scale-98 transition"
          >
            Save & Publish Milking Batch ({total} Liters)
          </button>
        </form>
      )}

      {/* Yield Logs History - FULL WIDTH GRID */}
      <div className="space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-gray-700">
          Harvest Logs History
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {yieldLogs.map((log) => (
            <div key={log.id} className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs hover:shadow-md transition space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                    <strong className="text-base font-black text-gray-950">{log.date}</strong>
                    <span className="text-xs font-bold capitalize text-emerald-900 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                      {log.session === 'morning' ? '🌅 Morning' : '🌆 Evening'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-black text-emerald-950">{log.totalLiters} L</span>
                    <span className="text-[10px] text-gray-400 block font-bold">Total Harvest</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 text-xs">
                  <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Milk Breakdown</span>
                    <p className="font-bold text-gray-900 mt-1">Cow: {log.cowMilkLiters} L<br />Buf: {log.buffaloMilkLiters} L</p>
                  </div>

                  <div className="p-3 bg-emerald-50/70 rounded-2xl border border-emerald-200">
                    <span className="text-[10px] text-emerald-800 font-bold uppercase block">Quality Lab Test</span>
                    <p className="font-black text-emerald-950 mt-1">Fat: {log.avgFat}%<br />SNF: {log.avgSnf}%</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-600 pt-3 border-t border-gray-100">
                <span>Dispatched: <strong className="text-emerald-900 font-black">{log.dispatchedForDeliveryLiters} L</strong></span>
                <div className="flex items-center gap-2">
                  <span>Processing: <strong className="text-amber-800 font-black">{log.allocatedForProcessingLiters} L</strong></span>
                  <div className="flex items-center gap-1 border-l border-gray-200 pl-2">
                    <button
                      onClick={() => setEditingLog(log)}
                      className="p-1 rounded-lg hover:bg-emerald-50 text-gray-500 hover:text-emerald-800"
                      title="Edit Log"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(log.id, log.date, log.session)}
                      className="p-1 rounded-lg hover:bg-rose-50 text-gray-500 hover:text-rose-600"
                      title="Delete Log"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Milking Log Modal */}
      {editingLog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-gray-200 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-black text-lg text-emerald-950">Edit Harvest Log ({editingLog.date})</h3>
              <button
                onClick={() => setEditingLog(null)}
                className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Session</label>
                <select
                  value={editingLog.session}
                  onChange={(e) => setEditingLog({ ...editingLog, session: e.target.value as 'morning' | 'evening' })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                >
                  <option value="morning">Morning (4:30 AM)</option>
                  <option value="evening">Evening (4:30 PM)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Cow Milk (L)</label>
                  <input
                    type="number"
                    value={editingLog.cowMilkLiters}
                    onChange={(e) => setEditingLog({ ...editingLog, cowMilkLiters: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Buffalo Milk (L)</label>
                  <input
                    type="number"
                    value={editingLog.buffaloMilkLiters}
                    onChange={(e) => setEditingLog({ ...editingLog, buffaloMilkLiters: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Butterfat %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editingLog.avgFat}
                    onChange={(e) => setEditingLog({ ...editingLog, avgFat: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">SNF %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editingLog.avgSnf}
                    onChange={(e) => setEditingLog({ ...editingLog, avgSnf: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Allocated for Processing (Liters)</label>
                <input
                  type="number"
                  value={editingLog.allocatedForProcessingLiters}
                  onChange={(e) => setEditingLog({ ...editingLog, allocatedForProcessingLiters: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLog(null)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black shadow-md shadow-emerald-700/20"
                >
                  Update Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
