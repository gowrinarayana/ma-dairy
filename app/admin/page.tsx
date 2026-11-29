'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import AdminDashboard from '@/components/admin/AdminDashboard';

export default function AdminDashboardPage() {
  const router = useRouter();

  return (
    <AdminDashboard
      onNavigateTab={(tab) => {
        if (tab === 'products') router.push('/admin/products');
        if (tab === 'yield') router.push('/admin/yield');
        if (tab === 'cattle') router.push('/admin/cattle');
        if (tab === 'orders') router.push('/admin/orders');
        if (tab === 'feed') router.push('/admin/feed');
      }}
    />
  );
}
