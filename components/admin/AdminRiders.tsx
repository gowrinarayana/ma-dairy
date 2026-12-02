'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { DeliveryPartner } from '@/types/dairy';
import { formatCurrency } from '@/lib/utils';
import { getRiderLoadSummary } from '@/lib/dispatch-algorithm';
import {
  Bike,
  Plus,
  Edit2,
  Trash2,
  Phone,
  Power,
  ShieldCheck,
  CheckCircle2,
  X,
  Truck,
  IndianRupee,
  Star,
  Lock,
  User,
  Clock,
  Package
} from 'lucide-react';
import { triggerConfetti } from '@/lib/confetti';

export default function AdminRiders() {
  const { deliveryPartners, orders, products, addDeliveryPartner, updateDeliveryPartner, deleteDeliveryPartner, settleRiderCash, routes } = useDairy();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRider, setEditingRider] = useState<DeliveryPartner | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  const [vehicleType, setVehicleType] = useState<'bike' | 'van'>('van');
  const [status, setStatus] = useState<DeliveryPartner['status']>('on_duty');
  const [priority, setPriority] = useState<number>(1);
  const [maxCapacity, setMaxCapacity] = useState<number>(15);
  const [assignedRouteIds, setAssignedRouteIds] = useState<string[]>([]);

  const toggleRouteSelection = (routeId: string) => {
    setAssignedRouteIds((prev) =>
      prev.includes(routeId) ? prev.filter((id) => id !== routeId) : [...prev, routeId]
    );
  };

  const handleOpenAdd = () => {
    setEditingRider(null);
    setName('');
    setUsername('');
    setPassword('');
    setPhone('+91 ');
    setVehicleNo('TS ');
    setVehicleType('bike');
    setStatus('on_duty');
    setPriority(deliveryPartners.length + 1);
    setMaxCapacity(15);
    setAssignedRouteIds(routes[0]?.id ? [routes[0].id] : []);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (r: DeliveryPartner) => {
    setEditingRider(r);
    setName(r.name);
    setUsername(r.username || r.name.toLowerCase().replace(/\s+/g, ''));
    setPassword(r.password || '123');
    setPhone(r.phone);
    setVehicleNo(r.vehicleNo);
    setVehicleType(r.vehicleType);
    setStatus(r.status);
    setPriority(r.priority ?? 1);
    setMaxCapacity(r.maxCapacity ?? 15);
    setAssignedRouteIds(
      r.assignedRouteIds && r.assignedRouteIds.length > 0
        ? r.assignedRouteIds
        : r.assignedRouteId
        ? [r.assignedRouteId]
        : []
    );
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    const finalUsername = (username || name.toLowerCase().replace(/\s+/g, '')).trim();
    const finalPassword = (password || '123').trim();

    if (editingRider) {
      updateDeliveryPartner(editingRider.id, {
        name,
        username: finalUsername,
        password: finalPassword,
        phone,
        vehicleNo,
        vehicleType,
        status,
        priority: Number(priority) || 1,
        maxCapacity: Number(maxCapacity) || 15,
        assignedRouteId: assignedRouteIds[0] || undefined,
        assignedRouteIds
      });
    } else {
      addDeliveryPartner({
        name,
        username: finalUsername,
        password: finalPassword,
        phone,
        vehicleNo,
        vehicleType,
        status,
        priority: Number(priority) || 1,
        maxCapacity: Number(maxCapacity) || 15,
        assignedRouteId: assignedRouteIds[0] || undefined,
        assignedRouteIds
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
            Delivery Fleet Logistics
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-950 mt-1">
            Delivery Boys & Fleet Master
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Add riders, assign delivery vehicles (Refrigerated Van / Express Bike), track COD Cash in Hand & duty status
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-md transition active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add Delivery Boy</span>
        </button>
      </div>

      {/* Live Fleet Presence Summary */}
      {deliveryPartners.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
            <span className="text-[10px] font-black uppercase text-gray-400 block">Total Riders</span>
            <strong className="text-xl font-black text-gray-950">{deliveryPartners.length}</strong>
          </div>
          <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 shadow-xs">
            <span className="text-[10px] font-black uppercase text-emerald-700 block">Signed In (Online)</span>
            <strong className="text-xl font-black text-emerald-950">
              {deliveryPartners.filter((r) => r.isSignedIn).length} Online
            </strong>
          </div>
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 shadow-xs">
            <span className="text-[10px] font-black uppercase text-gray-500 block">Signed Out (Offline)</span>
            <strong className="text-xl font-black text-gray-800">
              {deliveryPartners.filter((r) => !r.isSignedIn).length} Offline
            </strong>
          </div>
          <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 shadow-xs">
            <span className="text-[10px] font-black uppercase text-amber-800 block">Active Pending Load</span>
            <strong className="text-xl font-black text-amber-950">
              {orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length} Drops
            </strong>
          </div>
        </div>
      )}

      {/* Fleet Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {deliveryPartners.map((rider) => {
          const riderRouteIds =
            rider.assignedRouteIds && rider.assignedRouteIds.length > 0
              ? rider.assignedRouteIds
              : rider.assignedRouteId
              ? [rider.assignedRouteId]
              : [];
          const assignedRoutes = routes.filter((r) => riderRouteIds.includes(r.id));
          // Calculate currently assigned active deliveries for this specific rider
          const riderAssignedOrders = orders.filter(
            (o) => o.deliveryAgent?.name === rider.name && o.status !== 'delivered' && o.status !== 'cancelled'
          );
          const riderDeliveredToday = orders.filter(
            (o) => o.deliveryAgent?.name === rider.name && o.status === 'delivered'
          );

          return (
            <div
              key={rider.id}
              className="bg-white rounded-3xl border border-gray-200 p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition space-y-4"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-black text-xl border border-emerald-200">
                      {rider.vehicleType === 'van' ? '🚐' : '🏍️'}
                    </div>
                    <div>
                      <h3 className="font-black text-gray-950 text-base">{rider.name}</h3>
                      <a
                        href={`tel:${rider.phone}`}
                        className="text-xs text-emerald-800 font-bold hover:underline inline-flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3" />
                        <span>{rider.phone}</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                        rider.isSignedIn
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : 'bg-gray-100 text-gray-600 border border-gray-200'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${rider.isSignedIn ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                      {rider.isSignedIn ? 'Signed In' : 'Signed Out'}
                    </span>
                    <span className="text-[10px] text-gray-400 font-semibold">
                      {rider.status === 'on_duty' ? '● On Duty' : '○ Off Duty'}
                    </span>
                  </div>
                </div>

                {/* Login Credentials Pill for Admin */}
                <div className="mt-3 bg-slate-50 border border-slate-200 rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Login: <strong className="text-gray-950 font-black">{rider.username || 'rider'}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md">
                      Prio #{rider.priority ?? 1} • Max {rider.maxCapacity ?? 15}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                      PWD: {rider.password || '123'}
                    </span>
                  </div>
                </div>

                {/* Real-time Order Counts & Milk Load */}
                {(() => {
                  const riderLoad = getRiderLoadSummary(riderAssignedOrders, products);
                  return (
                    <div className="space-y-2 mt-3">
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="bg-amber-50/80 border border-amber-200 p-2 rounded-2xl">
                          <span className="text-[10px] text-amber-800 font-black uppercase block">Assigned</span>
                          <strong className="text-sm font-black text-amber-950">{riderAssignedOrders.length} Drops</strong>
                        </div>
                        <div className="bg-blue-50/80 border border-blue-200 p-2 rounded-2xl">
                          <span className="text-[10px] text-blue-800 font-black uppercase block">Milk Needed</span>
                          <strong className="text-sm font-black text-blue-950">{riderLoad.totalMilkLiters} L</strong>
                        </div>
                        <div className="bg-emerald-50/80 border border-emerald-200 p-2 rounded-2xl">
                          <span className="text-[10px] text-emerald-800 font-black uppercase block">Completed</span>
                          <strong className="text-sm font-black text-emerald-950">{riderDeliveredToday.length} Done</strong>
                        </div>
                      </div>
                      {riderLoad.breakdown.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {riderLoad.breakdown.map((b, idx) => (
                            <span key={idx} className="text-[10px] font-bold bg-gray-100 text-gray-800 px-2 py-0.5 rounded-md">
                              {b.name}: {b.volume}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Info Grid */}
                <div className="space-y-2 py-3 text-xs">
                  <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Vehicle:</span>
                      <strong className="text-gray-900">{rider.vehicleNo} ({rider.vehicleType === 'van' ? 'Insulated Van' : 'Express Bike'})</strong>
                    </div>
                    <div className="space-y-1">
                      <span className="text-gray-500 block">Assigned Routes ({assignedRoutes.length}):</span>
                      {assignedRoutes.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {assignedRoutes.map((rt) => (
                            <span key={rt.id} className="text-[10px] font-black text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200">
                              {rt.routeCode} • {rt.routeName}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <strong className="text-gray-400">No Routes Assigned</strong>
                      )}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">All-Time Delivered:</span>
                      <strong className="text-gray-900">{rider.totalDeliveriesCompleted} Doorstep Runs</strong>
                    </div>
                  </div>

                  {/* Cash in hand highlight */}
                  <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-amber-800 font-black uppercase block">COD Cash In Hand</span>
                      <strong className="text-base font-black text-amber-950">{formatCurrency(rider.cashInHand)}</strong>
                    </div>
                    {rider.cashInHand > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Settle ${formatCurrency(rider.cashInHand)} collected by ${rider.name} and reset to ₹0?`)) {
                            settleRiderCash(rider.id);
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-black shadow-xs transition active:scale-95"
                      >
                        Settle Cash
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-800 font-black flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{rider.rating} Rating</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <button
                  onClick={() =>
                    updateDeliveryPartner(rider.id, {
                      status: rider.status === 'on_duty' ? 'off_duty' : 'on_duty'
                    })
                  }
                  className={`text-xs font-black px-3 py-1.5 rounded-xl transition ${
                    rider.status === 'on_duty'
                      ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {rider.status === 'on_duty' ? 'Set Off Duty' : 'Set On Duty'}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(rider)}
                    className="p-2 rounded-xl text-gray-500 hover:text-emerald-800 hover:bg-emerald-50 transition"
                    title="Edit Rider"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Remove ${rider.name} from delivery roster?`)) {
                        deleteDeliveryPartner(rider.id);
                      }
                    }}
                    className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Delete Rider"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl my-6 border border-gray-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
                  <Bike className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-gray-950">
                    {editingRider ? 'Edit Delivery Partner' : 'Add New Delivery Boy'}
                  </h3>
                  <p className="text-xs text-gray-500">Fleet management for instant and scheduled routes</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-xl text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Rider Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kiran Kumar"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Portal Username *</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                    placeholder="e.g. kiran"
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white font-mono text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Portal Password *</label>
                  <input
                    type="text"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="e.g. 123"
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white font-mono text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Phone Number (For Customer Calls) *</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 97000 88991"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Vehicle Plate No *</label>
                  <input
                    type="text"
                    required
                    value={vehicleNo}
                    onChange={(e) => setVehicleNo(e.target.value)}
                    placeholder="TS 09 EJ 4321"
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Vehicle Type</label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value as 'bike' | 'van')}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white"
                  >
                    <option value="van">Insulated Van</option>
                    <option value="bike">Express Bike</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Priority Rank (1 = First)</label>
                  <input
                    type="number"
                    min={1}
                    value={priority}
                    onChange={(e) => setPriority(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Max Capacity (Orders)</label>
                  <input
                    type="number"
                    min={1}
                    value={maxCapacity}
                    onChange={(e) => setMaxCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white font-bold"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-gray-700">Assigned Routes (Multi-Select)</label>
                  {routes.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setAssignedRouteIds(
                          assignedRouteIds.length === routes.length ? [] : routes.map((r) => r.id)
                        )
                      }
                      className="text-[11px] font-black text-emerald-700 hover:underline"
                    >
                      {assignedRouteIds.length === routes.length ? 'Clear All' : 'Select All Routes'}
                    </button>
                  )}
                </div>
                {routes.length === 0 ? (
                  <p className="text-[11px] text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                    No routes created yet. Create routes in Route Dispatch → Delivery Routes.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2 p-2.5 bg-gray-50 border border-gray-200 rounded-xl max-h-36 overflow-y-auto">
                    {routes.map((rt) => {
                      const isSelected = assignedRouteIds.includes(rt.id);
                      return (
                        <button
                          key={rt.id}
                          type="button"
                          onClick={() => toggleRouteSelection(rt.id)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-black border transition ${
                            isSelected
                              ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                              : 'bg-white text-gray-700 border-gray-200 hover:bg-emerald-50'
                          }`}
                        >
                          {isSelected ? '✓ ' : '+ '}
                          {rt.routeCode} • {rt.routeName}
                        </button>
                      );
                    })}
                  </div>
                )}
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
                  {editingRider ? 'Save Changes' : 'Add Rider to Fleet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
