'use client';

import React from 'react';
import { Order, FarmSettings } from '@/types/dairy';
import { formatCurrency } from '@/lib/utils';
import { Printer, Download, X, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface InvoiceModalProps {
  order: Order | null;
  settings: FarmSettings;
  onClose: () => void;
}

export default function InvoiceModal({ order, settings, onClose }: InvoiceModalProps) {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const subTotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCharge = order.type === 'instant' ? (subTotal >= settings.freeDeliveryThreshold ? 0 : settings.instantDeliveryCharge) : 0;
  const tax = Math.round((subTotal * settings.taxPercent) / 100);

  // Close on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-6 border border-gray-200 print:shadow-none print:border-none print:m-0 print:p-0 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Bar (Hidden on print) */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-md">
              Tax Invoice / Cash Bill
            </span>
            <span className="text-xs text-gray-400 font-mono">#{order.id}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="p-2 rounded-xl text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 transition cursor-pointer"
              aria-label="Close invoice"
            >
              <X className="w-6 h-6 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* PRINTABLE INVOICE AREA */}
        <div className="space-y-6 pt-4 text-gray-900" id="printable-invoice">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-gray-200 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white font-black flex items-center justify-center text-lg">
                  MA
                </div>
                <h2 className="text-xl font-black text-gray-950 tracking-tight">
                  {settings.farmName}
                </h2>
              </div>
              <p className="text-xs text-gray-500 mt-1 max-w-sm leading-relaxed">
                {settings.address}
              </p>
              <p className="text-xs text-gray-500">
                GSTIN: <strong>{settings.gstNumber}</strong> • FSSAI: <strong>{settings.fssaiLicense}</strong>
              </p>
              <p className="text-xs text-gray-500">
                Phone: {settings.contactPhone} • Email: {settings.contactEmail}
              </p>
            </div>

            <div className="text-right">
              <h3 className="text-2xl font-black text-emerald-950">TAX INVOICE</h3>
              <p className="text-xs text-gray-500 mt-1">Invoice No: <strong className="font-mono text-gray-900">{order.id}</strong></p>
              <p className="text-xs text-gray-500">Date: <strong>{order.createdAt}</strong></p>
              <span className={`inline-block mt-2 text-[10px] font-black uppercase px-2 py-0.5 rounded ${order.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                Status: {order.status.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Billed To & Delivery Details */}
          <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100 text-xs">
            <div>
              <span className="text-[10px] uppercase font-black text-gray-400 block mb-1">Customer / Billed To</span>
              <p className="font-black text-gray-950 text-sm">{order.customerName}</p>
              <p className="text-gray-600 mt-0.5">{order.phone}</p>
              <p className="text-gray-600 mt-0.5 leading-snug">{order.address}</p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-black text-gray-400 block mb-1">Delivery & Payment Mode</span>
              <p className="font-bold text-gray-800">
                Mode: <span className="capitalize text-emerald-800">{order.type} Express</span>
              </p>
              <p className="text-gray-600 mt-0.5">
                Slot: {order.scheduledDate || order.slot || 'Express 35-min'}
              </p>
              <p className="font-bold text-gray-800 mt-1">
                Payment: <span className="uppercase text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded">{order.paymentMethod}</span>
              </p>
              {order.deliveryOtp && (
                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 font-mono text-[11px] font-black">
                  <span>Delivery OTP:</span>
                  <span className="tracking-widest text-xs bg-white px-1.5 py-0.5 rounded border border-amber-400">{order.deliveryOtp}</span>
                </div>
              )}
              {order.deliveryAgent && (
                <p className="text-gray-500 text-[11px] mt-1">
                  Fulfilled by: {order.deliveryAgent.name} ({order.deliveryAgent.vehicleNo})
                </p>
              )}
            </div>
          </div>

          {/* Line Items Table */}
          <div className="border border-gray-200 rounded-2xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-100 text-gray-700 font-black uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Description of Dairy Goods</th>
                  <th className="py-2.5 px-3">Packaging / Size</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {order.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="py-2.5 px-3 text-gray-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-bold text-gray-950">{item.productName}</td>
                    <td className="py-2.5 px-3 text-gray-600">{item.selectedSize || item.productUnit}</td>
                    <td className="py-2.5 px-3 text-right">{formatCurrency(item.price)}</td>
                    <td className="py-2.5 px-3 text-center font-black">{item.quantity}</td>
                    <td className="py-2.5 px-3 text-right font-black text-gray-950">
                      {formatCurrency(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Calculations */}
          <div className="flex justify-between items-start pt-2">
            <div className="max-w-xs space-y-1 text-[11px] text-gray-500">
              <p className="font-bold text-gray-700 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>100% Pure & Unadulterated Desi Milk Guarantee</span>
              </p>
              <p>Store milk in refrigerator at 4°C immediately upon delivery. Boil before consumption.</p>
              <p className="text-[10px] text-gray-400">This is a computer-generated tax invoice and requires no physical signature.</p>
            </div>

            <div className="w-64 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Sub Total:</span>
                <span className="font-bold text-gray-950">{formatCurrency(subTotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Charges:</span>
                <span className="font-bold text-gray-950">
                  {deliveryCharge === 0 ? <span className="text-emerald-700">FREE</span> : formatCurrency(deliveryCharge)}
                </span>
              </div>
              {tax > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>GST ({settings.taxPercent}%):</span>
                  <span className="font-bold text-gray-950">{formatCurrency(tax)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black border-t-2 border-emerald-900 pt-2 text-emerald-950">
                <span>Total Amount:</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
