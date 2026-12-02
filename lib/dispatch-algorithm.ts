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

export const isRiderOnRide = (rider: DeliveryPartner, orders: Order[]): boolean => {
  return orders.some(
    (o) => o.status === 'out_for_delivery' && o.deliveryAgent?.name === rider.name
  );
};

/**
 * Smart Area-Based Dispatch Algorithm supporting 2 Admin-controlled modes:
 * - 'load_balance': Distributes orders evenly (fewest pending orders first).
 * - 'priority': Assigns to Priority 1 rider until Max Capacity is reached, then Priority 2, 3...
 *
 * Real-World Rule:
 * - Riders currently OUT ON A RIDE ('out_for_delivery') are excluded from new auto-assignments.
 * - Riders at or above their `maxCapacity` are skipped for the next eligible rider.
 */
export const pickBestRiderForOrder = (
  routeId: string | undefined,
  riders: DeliveryPartner[],
  existingOrders: Order[],
  dispatchMode: 'load_balance' | 'priority' = 'load_balance'
): DeliveryPartner | undefined => {
  if (riders.length === 0) return undefined;

  const routeRiders = routeId ? riders.filter((r) => riderCoversRoute(r, routeId)) : [];
  const basePool = routeRiders.length > 0 ? routeRiders : riders;

  // Exclude riders who are already out on a delivery ride
  const notOnRidePool = basePool.filter((r) => !isRiderOnRide(r, existingOrders));
  const activePool = notOnRidePool.length > 0 ? notOnRidePool : basePool;

  // Exclude riders who reached their maxCapacity
  const underCapacityPool = activePool.filter(
    (r) => getRiderPendingCount(r, existingOrders) < (r.maxCapacity ?? 15)
  );
  const pool = underCapacityPool.length > 0 ? underCapacityPool : activePool;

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
    if (dispatchMode === 'priority') {
      const prioDiff = (a.priority ?? 99) - (b.priority ?? 99);
      if (prioDiff !== 0) return prioDiff;
    }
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
