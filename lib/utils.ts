export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
}

export function matchesOrderDate(
  createdAt: string,
  dateFilter: 'all' | 'today' | 'yesterday' | 'custom',
  customDate?: string
): boolean {
  if (dateFilter === 'all') return true;
  if (!createdAt) return false;

  const formatShort = (d: Date) =>
    d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

  if (dateFilter === 'today') {
    if (createdAt.toLowerCase().includes('just now') || createdAt.toLowerCase().includes('today')) {
      return true;
    }
    return createdAt.includes(formatShort(new Date()));
  }

  if (dateFilter === 'yesterday') {
    const y = new Date(Date.now() - 86400000);
    return createdAt.includes(formatShort(y));
  }

  if (dateFilter === 'custom' && customDate) {
    const c = new Date(customDate);
    if (isNaN(c.getTime())) return true;
    return createdAt.includes(formatShort(c));
  }

  return true;
}

export function isOrderForFutureDate(order: {
  scheduledDate?: string;
  createdAt: string;
}): boolean {
  if (!order.scheduledDate) return false;
  const isTomorrowLabel = order.scheduledDate.toLowerCase().includes('tomorrow');
  if (!isTomorrowLabel) return false;
  // If it was created today with a "Tomorrow" label, it is for tomorrow (future date).
  // Once the calendar day rolls over, createdAt is no longer today, so it becomes today's delivery.
  return matchesOrderDate(order.createdAt, 'today');
}

export function getEffectiveDeliverySlotLabel(order: {
  scheduledDate?: string;
  createdAt: string;
  slot?: string;
}): string {
  if (order.scheduledDate) {
    if (order.scheduledDate.toLowerCase().includes('tomorrow') && !matchesOrderDate(order.createdAt, 'today')) {
      return order.scheduledDate.replace(/tomorrow/i, 'Today');
    }
    return order.scheduledDate;
  }
  return order.slot === 'evening' ? 'Evening (5:30 - 7:00 PM)' : 'Morning (6:00 - 7:30 AM)';
}
