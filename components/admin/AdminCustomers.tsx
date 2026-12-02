'use client';

import React, { useState } from 'react';
import { useDairy } from '@/context/DairyContext';
import { formatCurrency } from '@/lib/utils';
import { exportToCSV } from '@/lib/export';
import { Users, Search, Download, Phone, MapPin, ShoppingBag, Repeat, Navigation } from 'lucide-react';

export default function AdminCustomers() {
  const { registeredCustomers, orders, subscriptions, routes } = useDairy();
  const [searchTerm, setSearchTerm] = useState('');

  // Merge registeredCustomers with any unique phone numbers from orders that aren't registered
  const customerMap = new Map<string, any>();

  registeredCustomers.forEach((c) => {
    const cleanPhone = (c.phone || '').replace(/\D/g, '').slice(-10);
    if (!cleanPhone) return;
    const matchedRoute = routes.find((r) => r.id === c.assignedRouteId);
    customerMap.set(cleanPhone, {
      id: c.id,
      name: c.name,
      phone: cleanPhone,
      address: c.fullDeliveryAddress || `${c.doorNo ? c.doorNo + ', ' : ''}${c.streetAddress || ''}`,
      routeName: matchedRoute?.routeName || c.routeName || c.locality || 'Unassigned',
      latitude: c.latitude,
      longitude: c.longitude,
      isRegistered: true
    });
  });

  orders.forEach((o) => {
    const cleanPhone = (o.phone || '').replace(/\D/g, '').slice(-10);
    if (!cleanPhone || customerMap.has(cleanPhone)) return;
    customerMap.set(cleanPhone, {
      id: `walkin-${cleanPhone}`,
      name: o.customerName,
      phone: cleanPhone,
      address: o.address.replace(/\s*\[GPS:.*?\]/, ''),
      routeName: 'Direct / Walk-in',
      isRegistered: false
    });
  });

  const allCustomers = Array.from(customerMap.values()).map((cust) => {
    const custOrders = orders.filter(
      (o) => o.phone.replace(/\D/g, '').slice(-10) === cust.phone && o.status !== 'cancelled'
    );
    const totalSpent = custOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const deliveredCount = custOrders.filter((o) => o.status === 'delivered').length;
    const activeSubs = subscriptions.filter(
      (s) => s.phone.replace(/\D/g, '').slice(-10) === cust.phone && s.status === 'active'
    ).length;

    return {
      ...cust,
      totalOrders: custOrders.length,
      deliveredCount,
      totalSpent,
      activeSubs,
      lastOrderDate: custOrders[0]?.createdAt || 'No orders yet'
    };
  });

  const filtered = allCustomers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      c.routeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportCSV = () => {
    const headers = ['Name', 'Phone', 'Route/Area', 'Address', 'Registered', 'Total Orders', 'Delivered', 'Total Spent (INR)', 'Active Subs'];
    const rows = filtered.map((c) => [
      c.name,
      c.phone,
      c.routeName,
      c.address,
      c.isRegistered ? 'Yes' : 'Walk-in',
      c.totalOrders,
      c.deliveredCount,
      c.totalSpent,
      c.activeSubs
    ]);
    exportToCSV('MA_Dairy_Customers_Report', headers, rows);
  };

  return (
    <div className="space-y-6 pb-12 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white p-5 sm:p-7 rounded-3xl shadow-xl">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-md">
            Customer Directory & Orders
          </span>
          <h2 className="text-xl sm:text-2xl font-black mt-1.5">
            Registered Customers ({allCustomers.length})
          </h2>
          <p className="text-xs sm:text-sm text-emerald-200">
            View all registered accounts, total orders placed, spend & route assignments
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black bg-white text-emerald-950 hover:bg-emerald-50 flex items-center gap-1.5 shadow-sm transition self-start sm:self-center"
        >
          <Download className="w-4 h-4 text-emerald-700" />
          <span>Export Customers CSV</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search customer by name, mobile, route, or address..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 text-xs sm:text-sm bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
        />
      </div>

      {/* Customers Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-3xl border border-gray-200 space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <Users className="w-7 h-7" />
          </div>
          <h4 className="font-black text-gray-900 text-base">No Customers Found</h4>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            When customers register on the storefront or place orders, their full profile and order totals will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((cust) => (
            <div
              key={cust.id}
              className="bg-white rounded-3xl border border-gray-200 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white font-black text-lg flex items-center justify-center shrink-0">
                      {cust.name ? cust.name.charAt(0).toUpperCase() : 'C'}
                    </div>
                    <div>
                      <h3 className="font-black text-gray-950 text-base leading-tight">{cust.name}</h3>
                      <a
                        href={`tel:${cust.phone}`}
                        className="text-xs text-emerald-700 font-bold hover:underline inline-flex items-center gap-1 mt-0.5"
                      >
                        <Phone className="w-3 h-3" /> +91 {cust.phone}
                      </a>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                      cust.isRegistered
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {cust.isRegistered ? 'Registered' : 'Walk-in'}
                  </span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-amber-50/80 border border-amber-200 p-2 rounded-2xl">
                    <span className="text-[10px] font-black text-amber-800 uppercase block">Orders</span>
                    <strong className="text-sm font-black text-amber-950 flex items-center justify-center gap-1">
                      <ShoppingBag className="w-3 h-3" /> {cust.totalOrders}
                    </strong>
                  </div>
                  <div className="bg-emerald-50/80 border border-emerald-200 p-2 rounded-2xl">
                    <span className="text-[10px] font-black text-emerald-800 uppercase block">Total Spent</span>
                    <strong className="text-sm font-black text-emerald-950">{formatCurrency(cust.totalSpent)}</strong>
                  </div>
                  <div className="bg-blue-50/80 border border-blue-200 p-2 rounded-2xl">
                    <span className="text-[10px] font-black text-blue-800 uppercase block">Subs</span>
                    <strong className="text-sm font-black text-blue-950 flex items-center justify-center gap-1">
                      <Repeat className="w-3 h-3" /> {cust.activeSubs}
                    </strong>
                  </div>
                </div>

                {/* Route & Address */}
                <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Route / Area</span>
                    <span className="text-[10px] font-black text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-md">
                      {cust.routeName}
                    </span>
                  </div>
                  <p className="text-gray-700 leading-snug flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{cust.address}</span>
                  </p>
                  {cust.latitude && cust.longitude && (
                    <a
                      href={`https://maps.google.com/?q=${cust.latitude},${cust.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-black text-blue-700 hover:underline pt-1"
                    >
                      <Navigation className="w-3 h-3" /> View GPS Pin
                    </a>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                <span>Delivered: <strong className="text-gray-800">{cust.deliveredCount}</strong></span>
                <span>Last Order: <strong className="text-gray-800">{cust.lastOrderDate}</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
