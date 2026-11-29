'use client';

import React, { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import CustomerBottomNav from '@/components/layout/CustomerBottomNav';
import CustomerWallet from '@/components/customer/CustomerWallet';
import CartDrawer from '@/components/customer/CartDrawer';
import { useRouter } from 'next/navigation';

export default function AccountPage() {
  const router = useRouter();
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#f4f6f3]">
      <Navbar onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-6">
        <CustomerWallet />
      </main>

      <CustomerBottomNav />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderPlaced={(orderId) => router.push(`/tracking?id=${orderId}`)}
      />
    </div>
  );
}
