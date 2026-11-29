'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import CustomerBottomNav from '@/components/layout/CustomerBottomNav';
import CustomerHome from '@/components/customer/CustomerHome';
import ProductOrderModal from '@/components/customer/ProductOrderModal';
import CartDrawer from '@/components/customer/CartDrawer';
import { Product, DeliveryMode } from '@/types/dairy';

export default function StoreHomePage() {
  const router = useRouter();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedOrderMode, setSelectedOrderMode] = useState<DeliveryMode>('instant');
  const [isCartOpen, setIsCartOpen] = useState(false);

  const handleOpenProduct = (product: Product, defaultMode: DeliveryMode = 'instant') => {
    setSelectedProduct(product);
    setSelectedOrderMode(defaultMode);
  };

  const handleOrderPlaced = (orderId: string) => {
    router.push(`/tracking?id=${orderId}`);
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#f4f6f3]">
      <Navbar onOpenCart={() => setIsCartOpen(true)} />

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-6">
        <CustomerHome
          onSelectProduct={handleOpenProduct}
          onNavigateTab={(tab) => {
            if (tab === 'subscriptions') router.push('/subscriptions');
            if (tab === 'tracking') router.push('/tracking');
          }}
        />
      </main>

      <CustomerBottomNav />

      {/* POPUP MODALS */}
      <ProductOrderModal
        key={selectedProduct ? selectedProduct.id + selectedOrderMode : 'empty'}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        defaultMode={selectedOrderMode}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderPlaced={handleOrderPlaced}
      />
    </div>
  );
}
