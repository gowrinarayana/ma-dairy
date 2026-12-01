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
