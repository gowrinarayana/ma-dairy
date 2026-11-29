import {
  Product,
  Cattle,
  MilkYieldLog,
  FeedStockItem,
  Order,
  Subscription,
  DeliveryRoute,
  DeliveryPartner
} from '@/types/dairy';

// Real-world clean production state with NO mock/dummy data
export const INITIAL_PRODUCTS: Product[] = [];
export const INITIAL_CATTLE: Cattle[] = [];
export const INITIAL_FEED: FeedStockItem[] = [];
export const INITIAL_YIELD_LOGS: MilkYieldLog[] = [];
export const INITIAL_ORDERS: Order[] = [];
export const INITIAL_SUBSCRIPTIONS: Subscription[] = [];
export const INITIAL_ROUTES: DeliveryRoute[] = [];
export const INITIAL_DELIVERY_PARTNERS: DeliveryPartner[] = [];
