'use client';

import React from 'react';
import Navbar from '@/components/layout/Navbar';
import DeliveryBoyPortal from '@/components/delivery/DeliveryBoyPortal';

export default function DeliveryPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#f4f6f3]">
      <Navbar />
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-6">
        <DeliveryBoyPortal />
      </main>
    </div>
  );
}
