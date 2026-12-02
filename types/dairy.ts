export type DeliveryMode = 'instant' | 'scheduled' | 'subscription';

export type DeliverySlot = 'morning' | 'evening';

export type OrderStatus = 'placed' | 'confirmed' | 'packing' | 'out_for_delivery' | 'delivered' | 'cancelled';

export type SubscriptionFrequency = 'daily' | 'alternate' | 'custom';

export interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  username: string;
  password?: string;
  vehicleNo: string;
  vehicleType: 'bike' | 'van';
  status: 'active' | 'on_duty' | 'off_duty';
  assignedRouteId?: string;
  assignedRouteIds?: string[];
  isSignedIn?: boolean;
  lastActiveAt?: string;
  priority?: number;
  maxCapacity?: number;
  rating: number;
  cashInHand: number;
  totalDeliveriesCompleted: number;
}

export interface ProductSizeOption {
  size: string; // e.g. "250 ml", "500 ml", "750 ml", "1 Litre", "1.25 Litres", "1.5 Litres", "2 Litres", "3 Litres"
  volumeMultiplier: number;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  teluguName?: string;
  category: 'milk' | 'ghee' | 'paneer' | 'curd' | 'butter' | 'sweets' | 'eggs' | 'other';
  price: number; // base price (usually 1 Litre or default size)
  unit: string;
  image: string;
  description: string;
  fatPercent: number;
  snfPercent: number;
  shelfLife: string;
  inStock: boolean;
  stockCount: number;
  badges?: string[];
  instantAvailable: boolean;
  sizeOptions?: ProductSizeOption[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  unitPrice: number;
  mode: DeliveryMode;
  slot?: DeliverySlot;
  scheduledDate?: string;
  subscriptionConfig?: {
    frequency: SubscriptionFrequency;
    customDays?: string[];
    slot: DeliverySlot;
    startDate: string;
  };
}

export interface OrderItem {
  productId: string;
  productName: string;
  productUnit: string;
  selectedSize: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  type: DeliveryMode;
  items: OrderItem[];
  totalAmount: number;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: 'cod' | 'upi';
  status: OrderStatus;
  deliveryOtp: string; // Real generated 4-digit secret OTP customer receives
  assignedRouteId?: string;
  slot?: DeliverySlot;
  scheduledDate?: string;
  createdAt: string;
  estimatedDeliveryTime?: string;
  deliveryAgent?: {
    name: string;
    phone: string;
    vehicleNo: string;
  };
  timeline: {
    status: OrderStatus;
    title: string;
    timestamp: string;
    note?: string;
  }[];
}

export interface Subscription {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  selectedSize: string;
  pricePerDelivery: number;
  quantity: number;
  frequency: SubscriptionFrequency;
  customDays?: string[];
  slot: DeliverySlot;
  startDate: string;
  status: 'active' | 'paused';
  pauseUntil?: string;
  address: string;
  customerName: string;
  phone: string;
  createdAt: string;
  nextDeliveryDate: string;
  deliveriesCompleted: number;
}

export interface Cattle {
  id: string;
  tagNo: string;
  name: string;
  type: 'cow' | 'buffalo';
  breed: 'Gir Cow' | 'Sahiwal' | 'Murrah Buffalo' | 'Jaffarabadi' | 'HF Cross';
  ageYears: number;
  status: 'milking' | 'dry' | 'pregnant' | 'calving';
  dailyYieldLiters: number;
  health: 'healthy' | 'attention' | 'sick';
  lastVaccinationDate: string;
  nextVaccinationDate: string;
  lastMilkingTime?: string;
  notes?: string;
}

export interface MilkYieldLog {
  id: string;
  date: string;
  session: 'morning' | 'evening';
  cowMilkLiters: number;
  buffaloMilkLiters: number;
  totalLiters: number;
  avgFat: number;
  avgSnf: number;
  dispatchedForDeliveryLiters: number;
  allocatedForProcessingLiters: number;
  recordedBy: string;
}

export interface FeedStockItem {
  id: string;
  name: string;
  teluguName?: string;
  category: 'Green Fodder' | 'Dry Fodder' | 'Silage' | 'Concentrates' | 'Minerals';
  currentStockKg: number;
  dailyUsageKg: number;
  reorderLevelKg: number;
  costPerKg: number;
  unit: string;
}

export interface DeliveryRoute {
  id: string;
  routeCode: string;
  routeName: string;
  agentName: string;
  agentPhone: string;
  totalDeliveries: number;
  completedDeliveries: number;
  totalLiters: number;
  status: 'scheduled' | 'in_progress' | 'completed';
}

export interface FarmSettings {
  farmName: string;
  gstNumber: string;
  fssaiLicense: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  instantDeliveryCharge: number;
  freeDeliveryThreshold: number;
  upiId: string;
  taxPercent: number;
  morningSlotStart: string;
  morningSlotEnd: string;
  eveningSlotStart: string;
  eveningSlotEnd: string;
  soundAlertsEnabled: boolean;
  instantDeliveryAvailable?: boolean;
  dispatchMode?: 'load_balance' | 'priority';
}

export interface CustomerAccount {
  id: string;
  name: string;
  phone: string;
  password?: string;
  doorNo: string;
  streetAddress: string;
  assignedRouteId: string;
  routeName: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
  fullDeliveryAddress: string;
}

export interface UserSession {
  role: 'customer' | 'admin' | 'delivery';
  name: string;
  email: string;
  phone: string;
  token?: string;
}
