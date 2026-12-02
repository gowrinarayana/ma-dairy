import { DeliveryPartner, DeliveryRoute, Order, Product } from '@/types/dairy';

export const riderCoversRoute = (rider: DeliveryPartner, routeId?: string): boolean => {
  if (!routeId) return false;
  if (rider.assignedRouteIds && rider.assignedRouteIds.length > 0) {
    return rider.assignedRouteIds.includes(routeId);
  }
  return rider.assignedRouteId === routeId;
};

export const getRiderRouteIds = (rider: DeliveryPartner): string[] => {
  if (rider.assignedRouteIds && rider.assignedRouteIds.length > 0) {
    return rider.assignedRouteIds;
  }
  return rider.assignedRouteId ? [rider.assignedRouteId] : [];
};

export const getRiderPendingCount = (rider: DeliveryPartner, orders: Order[]): number => {
  return orders.filter(
    (o) =>
      o.status !== 'delivered' &&
      o.status !== 'cancelled' &&
      o.deliveryAgent?.name === rider.name
  ).length;
};

/**
 * Resolves the exact Route ID from explicit routeId, locality, or address text.
 */
export const resolveOrderRouteId = (
  explicitRouteId: string | undefined,
  locality: string | undefined,
  address: string | undefined,
  routes: DeliveryRoute[]
): string | undefined => {
  if (explicitRouteId && routes.some((r) => r.id === explicitRouteId)) {
    return explicitRouteId;
  }
  const haystack = `${locality || ''} ${address || ''}`.toLowerCase();
  if (!haystack.trim()) return undefined;

  const matched = routes.find(
    (r) =>
      haystack.includes(r.routeName.toLowerCase()) ||
      haystack.includes(r.routeCode.toLowerCase())
  );
  return matched?.id;
};

/**
 * Smart Area-Based & Load-Balanced Auto-Dispatch Algorithm:
 * 1. Matches riders assigned to the order's Area / Route.
 * 2. Prioritizes Signed-In + On-Duty riders > On-Duty riders > Signed-In riders > Active riders.
 * 3. Balances load evenly by picking the eligible rider with the FEWEST pending deliveries.
 */
export const pickBestRiderForOrder = (
  routeId: string | undefined,
  riders: DeliveryPartner[],
  existingOrders: Order[]
): DeliveryPartner | undefined => {
  if (riders.length === 0) return undefined;

  const routeRiders = routeId ? riders.filter((r) => riderCoversRoute(r, routeId)) : [];
  const pool = routeRiders.length > 0 ? routeRiders : riders;

  const scoreTier = (r: DeliveryPartner): number => {
    if (r.isSignedIn && r.status === 'on_duty') return 4;
    if (r.status === 'on_duty') return 3;
    if (r.isSignedIn) return 2;
    if (r.status !== 'off_duty') return 1;
    return 0;
  };

  const maxTier = Math.max(...pool.map(scoreTier));
  const topTierPool = pool.filter((r) => scoreTier(r) === maxTier);

  const sorted = [...topTierPool].sort((a, b) => {
    const loadDiff = getRiderPendingCount(a, existingOrders) - getRiderPendingCount(b, existingOrders);
    if (loadDiff !== 0) return loadDiff;
    const completedDiff = a.totalDeliveriesCompleted - b.totalDeliveriesCompleted;
    if (completedDiff !== 0) return completedDiff;
    return b.rating - a.rating;
  });

  return sorted[0];
};

/**
 * Calculates total milk/volume (in Litres) and per-product breakdown
 * needed by a rider for their currently assigned pending orders.
 */
export const getRiderLoadSummary = (riderOrders: Order[], products: Product[]) => {
  let totalMilkLiters = 0;
  const breakdownMap = new Map<string, number>();

  riderOrders.forEach((ord) => {
    ord.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      const matchedSize = prod?.sizeOptions?.find((s) => s.size === item.selectedSize);
      let multiplier = matchedSize ? matchedSize.volumeMultiplier : 1;

      if (!matchedSize && item.selectedSize) {
        const lower = item.selectedSize.toLowerCase();
        const num = parseFloat(lower);
        if (!isNaN(num)) {
          if (lower.includes('ml')) multiplier = num / 1000;
          else if (lower.includes('litre') || lower.includes('liter') || lower.includes('l')) multiplier = num;
        }
      }

      const vol = Number((multiplier * item.quantity).toFixed(2));
      if (!prod || prod.category === 'milk') {
        totalMilkLiters = Number((totalMilkLiters + vol).toFixed(2));
      }
      const prev = breakdownMap.get(item.productName) || 0;
      breakdownMap.set(item.productName, Number((prev + vol).toFixed(2)));
    });
  });

  return {
    pendingCount: riderOrders.length,
    totalMilkLiters,
    breakdown: Array.from(breakdownMap.entries()).map(([name, volume]) => ({ name, volume }))
  };
};
