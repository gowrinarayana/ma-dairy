'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import CustomerBottomNav from '@/components/layout/CustomerBottomNav';
import LiveOrderTracker from '@/components/customer/LiveOrderTracker';
import CartDrawer from '@/components/customer/CartDrawer';

function TrackingContent() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get('id') || undefined;
  const [selectedOrderId, setSelectedOrderId] = useState<string | undefined>(initialOrderId);

  // Sync state if query param changes
  React.useEffect(() => {
    if (initialOrderId) {
      setSelectedOrderId(initialOrderId);
    }
  }, [initialOrderId]);

  return (
    <LiveOrderTracker
      orderId={selectedOrderId}
      onSelectOrder={(id) => setSelectedOrderId(id)}
    />
  );
}

export default function TrackingPage() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#f4f6f3]">
      <Navbar onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-6">
        <Suspense fallback={<div className="p-8 text-center text-gray-500 font-bold">Loading live tracker...</div>}>
          <TrackingContent />
        </Suspense>
      </main>

      <CustomerBottomNav />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderPlaced={(id) => (window.location.href = `/tracking?id=${id}`)}
      />
    </div>
  );
}
