import { DeliveryPartner, Order } from '@/types/dairy';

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
 * Smart Route-Aware Load-Balancing Dispatch Algorithm:
 * 1. Filters riders assigned to the order's route (falls back to all riders if route has none).
 * 2. Prioritizes Signed-In + On-Duty riders > Signed-In riders > On-Duty riders > Offline riders.
 * 3. Within the highest available tier, picks the rider with the FEWEST pending deliveries
 *    to balance workload evenly across all drivers on the route.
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
    if (r.isSignedIn) return 3;
    if (r.status === 'on_duty') return 2;
    return 1;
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
