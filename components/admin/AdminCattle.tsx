'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { Cattle } from '@/types/dairy';
import { HeartPulse, Plus, Check, Filter, AlertTriangle, ShieldCheck, Calendar, Activity, Edit3, Trash2, X } from 'lucide-react';
import { triggerConfetti } from '@/lib/confetti';

export default function AdminCattle() {
  const { cattle, addCattle, updateCattle, deleteCattle, updateCattleHealth } = useDairy();
  const [filterType, setFilterType] = useState<'all' | 'cow' | 'buffalo'>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [editingCattle, setEditingCattle] = useState<Cattle | null>(null);

  // Form State
  const [tagNo, setTagNo] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<'cow' | 'buffalo'>('cow');
  const [breed, setBreed] = useState<Cattle['breed']>('Gir Cow');
  const [ageYears, setAgeYears] = useState(4);
  const [status, setStatus] = useState<Cattle['status']>('milking');
  const [dailyYieldLiters, setDailyYieldLiters] = useState(14);
  const [notes, setNotes] = useState('');

  const filteredCattle =
    filterType === 'all' ? cattle : cattle.filter((c) => c.type === filterType);

  const startEdit = (c: Cattle) => {
    setEditingCattle(c);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCattle) return;
    updateCattle(editingCattle.id, editingCattle);
    setEditingCattle(null);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove ${name} from the cattle herd register?`)) {
      deleteCattle(id);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagNo || !name) return;

    addCattle({
      tagNo: tagNo.toUpperCase(),
      name,
      type,
      breed,
      ageYears,
      status,
      dailyYieldLiters,
      health: 'healthy',
      lastVaccinationDate: new Date().toISOString().split('T')[0],
      nextVaccinationDate: '2027-05-15',
      notes: notes || 'Registered in MA Dairy Farm pedigree herd book'
    });

    triggerConfetti({
      particleCount: 50,
      spread: 50,
      origin: { y: 0.6 }
    });

    setIsAdding(false);
    setTagNo('');
    setName('');
    setNotes('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
            Livestock Health & Pedigree
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950 mt-1">Cattle Herd Register</h2>
          <p className="text-xs sm:text-sm text-gray-500">Track cattle health, lactation cycles, and individual milk yield</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl text-xs sm:text-sm font-extrabold shadow-md shadow-emerald-700/20 active:scale-95 transition sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>{isAdding ? 'Close Form' : 'Register New Cattle'}</span>
        </button>
      </div>

      {/* Add Cattle Form */}
      {isAdding && (
        <form onSubmit={handleAddSubmit} className="bg-white rounded-3xl p-6 border border-emerald-300 shadow-lg space-y-4 max-w-2xl mx-auto">
          <h3 className="font-black text-base text-emerald-950 pb-2 border-b border-gray-100">
            Register New Cattle Herd Member
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-1">Cattle Type</label>
              <select
                value={type}
                onChange={(e) => {
                  const val = e.target.value as 'cow' | 'buffalo';
                  setType(val);
                  setBreed(val === 'cow' ? 'Gir Cow' : 'Murrah Buffalo');
                }}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium"
              >
                <option value="cow">Desi Gir Cow (A2 Certified)</option>
                <option value="buffalo">Murrah Buffalo</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-1">Breed</label>
              <select
                value={breed}
                onChange={(e) => setBreed(e.target.value as Cattle['breed'])}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium"
              >
                {type === 'cow' ? (
                  <>
                    <option value="Gir Cow">Gir Cow</option>
                    <option value="Sahiwal">Sahiwal</option>
                    <option value="HF Cross">HF Cross</option>
                  </>
                ) : (
                  <>
                    <option value="Murrah Buffalo">Murrah Buffalo</option>
                    <option value="Jaffarabadi">Jaffarabadi</option>
                  </>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-1">Ear Tag / RFID No.</label>
              <input
                type="text"
                placeholder="e.g. MA-GIR-08"
                value={tagNo}
                onChange={(e) => setTagNo(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold uppercase"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-1">Cattle Name</label>
              <input
                type="text"
                placeholder="e.g. Kaveri"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-1">Age (Years)</label>
              <input
                type="number"
                value={ageYears}
                onChange={(e) => setAgeYears(Number(e.target.value))}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Cattle['status'])}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium"
              >
                <option value="milking">Milking</option>
                <option value="pregnant">Pregnant</option>
                <option value="dry">Dry</option>
                <option value="calving">Calving</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-1">Avg Yield (L/d)</label>
              <input
                type="number"
                value={dailyYieldLiters}
                onChange={(e) => setDailyYieldLiters(Number(e.target.value))}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-600 block mb-1">Health Notes / Daily Ration</label>
            <input
              type="text"
              placeholder="e.g. Calm demeanor, high butterfat producer, special silage ration"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm rounded-2xl shadow-md transition"
          >
            Save Cattle to Herd Register
          </button>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilterType('all')}
          className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold transition ${
            filterType === 'all'
              ? 'bg-emerald-800 text-white shadow-md shadow-emerald-800/20'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          All Herd ({cattle.length})
        </button>
        <button
          onClick={() => setFilterType('cow')}
          className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold transition ${
            filterType === 'cow'
              ? 'bg-emerald-800 text-white shadow-md shadow-emerald-800/20'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          Gir Cows ({cattle.filter((c) => c.type === 'cow').length})
        </button>
        <button
          onClick={() => setFilterType('buffalo')}
          className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold transition ${
            filterType === 'buffalo'
              ? 'bg-emerald-800 text-white shadow-md shadow-emerald-800/20'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          Murrah Buffalos ({cattle.filter((c) => c.type === 'buffalo').length})
        </button>
      </div>

      {/* Cattle Cards Grid - Responsive 1 to 3 columns on Laptop */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {filteredCattle.map((c) => (
          <div
            key={c.id}
            className={`bg-white rounded-3xl p-5 sm:p-6 border transition shadow-xs hover:shadow-md flex flex-col justify-between space-y-4 ${
              c.health === 'attention' || c.health === 'sick'
                ? 'border-rose-300 bg-rose-50/20'
                : 'border-gray-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                  <span className="font-black text-base text-gray-950">{c.name}</span>
                  <span className="text-xs font-black bg-gray-100 text-gray-700 px-2 py-0.5 rounded-lg border border-gray-200">
                    {c.tagNo}
                  </span>
                  <span className="text-base">{c.type === 'cow' ? '🐄' : '🐃'}</span>
                </div>
                <span
                  className={`text-xs font-black px-2.5 py-1 rounded-full capitalize ${
                    c.status === 'milking'
                      ? 'bg-emerald-100 text-emerald-950'
                      : c.status === 'pregnant'
                      ? 'bg-amber-100 text-amber-950'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {c.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-3 text-xs sm:text-sm">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Breed</span>
                  <strong className="text-gray-950 font-black">{c.breed}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Age</span>
                  <strong className="text-gray-950 font-black">{c.ageYears} Years</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Daily Yield</span>
                  <strong className="text-emerald-900 font-black">{c.dailyYieldLiters} L/day</strong>
                </div>
              </div>

              {c.lastMilkingTime && (
                <div className="text-xs text-emerald-800 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-100 font-semibold mb-2">
                  Last Milking: {c.lastMilkingTime}
                </div>
              )}

              {c.notes && (
                <p className="text-xs text-gray-600 bg-gray-50 p-3 rounded-2xl leading-relaxed">
                  {c.notes}
                </p>
              )}
            </div>

            {/* Health & Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className={`w-3 h-3 rounded-full ${
                    c.health === 'healthy'
                      ? 'bg-emerald-500'
                      : c.health === 'attention'
                      ? 'bg-amber-500 animate-ping'
                      : 'bg-rose-500'
                  }`}
                />
                <span className="font-extrabold text-gray-800 capitalize">
                  {c.health === 'healthy' ? 'Health: Optimal' : `Health: ${c.health}`}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {c.health !== 'healthy' ? (
                  <button
                    onClick={() => updateCattleHealth(c.id, 'healthy', 'Checked by farm vet, healthy.')}
                    className="px-2.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 font-black text-xs hover:bg-emerald-200 transition"
                  >
                    Mark Healthy ✓
                  </button>
                ) : (
                  <button
                    onClick={() => updateCattleHealth(c.id, 'attention', 'Vet check requested')}
                    className="px-2.5 py-1.5 rounded-xl bg-gray-100 text-gray-600 font-black text-xs hover:bg-amber-100 hover:text-amber-900 transition"
                  >
                    Flag Check
                  </button>
                )}

                <button
                  onClick={() => startEdit(c)}
                  className="p-1.5 rounded-xl bg-gray-100 text-gray-700 hover:bg-emerald-100 hover:text-emerald-900 transition"
                  title="Edit Cattle"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(c.id, c.name)}
                  className="p-1.5 rounded-xl bg-gray-100 text-rose-600 hover:bg-rose-100 transition"
                  title="Remove Cattle"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Cattle Modal */}
      {editingCattle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-gray-200 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-black text-lg text-emerald-950">Edit Cattle: {editingCattle.name}</h3>
              <button
                onClick={() => setEditingCattle(null)}
                className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Tag No / RFID</label>
                  <input
                    type="text"
                    value={editingCattle.tagNo}
                    onChange={(e) => setEditingCattle({ ...editingCattle, tagNo: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold uppercase"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Name</label>
                  <input
                    type="text"
                    value={editingCattle.name}
                    onChange={(e) => setEditingCattle({ ...editingCattle, name: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Status</label>
                  <select
                    value={editingCattle.status}
                    onChange={(e) => setEditingCattle({ ...editingCattle, status: e.target.value as Cattle['status'] })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  >
                    <option value="milking">Milking</option>
                    <option value="pregnant">Pregnant</option>
                    <option value="dry">Dry</option>
                    <option value="calving">Calving</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Daily Yield (L)</label>
                  <input
                    type="number"
                    value={editingCattle.dailyYieldLiters}
                    onChange={(e) => setEditingCattle({ ...editingCattle, dailyYieldLiters: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">Age (Years)</label>
                  <input
                    type="number"
                    value={editingCattle.ageYears}
                    onChange={(e) => setEditingCattle({ ...editingCattle, ageYears: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Health Notes / Daily Ration</label>
                <input
                  type="text"
                  value={editingCattle.notes || ''}
                  onChange={(e) => setEditingCattle({ ...editingCattle, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCattle(null)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black shadow-md shadow-emerald-700/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
