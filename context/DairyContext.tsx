'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  Order,
  Subscription,
  Cattle,
  MilkYieldLog,
  FeedStockItem,
  DeliveryRoute,
  CartItem,
  OrderStatus,
  DeliveryMode,
  DeliveryPartner,
  FarmSettings,
  UserSession
} from '@/types/dairy';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_CATTLE,
  INITIAL_YIELD_LOGS,
  INITIAL_FEED,
  INITIAL_ROUTES,
  INITIAL_DELIVERY_PARTNERS
} from '@/lib/mock-data';
import { sound } from '@/lib/sound';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { pickBestRiderForOrder, resolveOrderRouteId, riderCoversRoute } from '@/lib/dispatch-algorithm';
import {
  dbLoadAll,
  dbSaveSettings,
  dbUpsertProduct,
  dbDeleteProduct,
  dbUpsertRoute,
  dbDeleteRoute,
  dbUpsertRider,
  dbDeleteRider,
  dbUpsertCustomer,
  dbUpsertOrder,
  dbDeleteOrder,
  dbUpsertSubscription,
  dbDeleteSubscription,
  dbUpsertCattle,
  dbDeleteCattle,
  dbUpsertYieldLog,
  dbDeleteYieldLog,
  dbUpsertFeed,
  dbDeleteFeed,
  dbClearAllTables
} from '@/lib/supabase-sync';

export const DEFAULT_FARM_SETTINGS: FarmSettings = {
  farmName: 'MA Dairy Farms (Gir Cow & Murrah Buffalo Pedigree)',
  gstNumber: '36AAACM1234F1Z5',
  fssaiLicense: '13624014000452',
  contactEmail: 'contact@madairyfarms.com',
  contactPhone: '+91 98490 12345',
  address: 'Survey No. 42, Shankarpally - Chevella Road, Rangareddy Dist, Telangana 501203',
  instantDeliveryCharge: 25,
  freeDeliveryThreshold: 299,
  upiId: 'madairyfarms@icici',
  taxPercent: 0, // Fresh farm milk is 0% GST in India
  morningSlotStart: '06:00 AM',
  morningSlotEnd: '07:30 AM',
  eveningSlotStart: '05:30 PM',
  eveningSlotEnd: '07:00 PM',
  soundAlertsEnabled: true,
  instantDeliveryAvailable: true,
  dispatchMode: 'load_balance'
};

interface DairyContextType {
  activePortal: 'customer' | 'admin' | 'delivery';
  setActivePortal: (portal: 'customer' | 'admin' | 'delivery') => void;
  userSession: UserSession;
  setUserSession: (session: UserSession) => void;
  farmSettings: FarmSettings;
  updateFarmSettings: (settings: Partial<FarmSettings>) => void;
  products: Product[];
  orders: Order[];
  subscriptions: Subscription[];
  cattle: Cattle[];
  yieldLogs: MilkYieldLog[];
  feedStock: FeedStockItem[];
  routes: DeliveryRoute[];
  deliveryPartners: DeliveryPartner[];
  registeredCustomers: any[];
  activeDeliveryPartnerId: string;
  setActiveDeliveryPartnerId: (id: string) => void;
  cart: CartItem[];
  customerProfile: {
    name: string;
    phone: string;
    address: string;
    locality: string;
    doorNo?: string;
    assignedRouteId?: string;
    latitude?: number;
    longitude?: number;
    isDetectingLocation?: boolean;
    isLoggedIn?: boolean;
  };
  detectLiveLocation: () => Promise<void>;
  registerCustomerAccount: (data: {
    name: string;
    phone: string;
    password: string;
    doorNo: string;
    streetAddress: string;
    assignedRouteId: string;
    landmark?: string;
    latitude?: number;
    longitude?: number;
  }) => { success: boolean; error?: string };
  loginCustomerAccount: (phone: string, password: string) => { success: boolean; error?: string };
  logoutCustomerAccount: () => void;
  
  // Cart Actions
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, selectedSize: string, mode: DeliveryMode) => void;
  updateCartQuantity: (productId: string, selectedSize: string, mode: DeliveryMode, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;

  // Customer Actions
  placeOrder: (mode: DeliveryMode, paymentMethod: 'cod' | 'upi', slot?: 'morning' | 'evening', scheduledDate?: string, directItems?: CartItem[]) => Order;
  createSubscription: (sub: Omit<Subscription, 'id' | 'createdAt' | 'deliveriesCompleted'>) => Subscription;
  toggleSubscriptionStatus: (subId: string, pauseUntil?: string) => void;
  updateCustomerProfile: (profile: Partial<DairyContextType['customerProfile']>) => void;

  // Admin Actions
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (productId: string, product: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  cancelOrder: (orderId: string, reason?: string) => void;
  deleteOrder: (orderId: string) => void;
  createAdminManualOrder: (orderData: Partial<Order>) => Order;
  assignOrderRider: (orderId: string, rider: DeliveryPartner) => void;
  addDeliveryPartner: (partner: Omit<DeliveryPartner, 'id' | 'rating' | 'cashInHand' | 'totalDeliveriesCompleted'>) => void;
  updateDeliveryPartner: (riderId: string, partner: Partial<DeliveryPartner>) => void;
  deleteDeliveryPartner: (riderId: string) => void;
  addMilkYieldLog: (log: Omit<MilkYieldLog, 'id'>) => void;
  updateMilkYieldLog: (logId: string, log: Partial<MilkYieldLog>) => void;
  deleteMilkYieldLog: (logId: string) => void;
  addCattle: (c: Omit<Cattle, 'id'>) => void;
  updateCattle: (cattleId: string, c: Partial<Cattle>) => void;
  updateCattleHealth: (cattleId: string, health: Cattle['health'], notes?: string) => void;
  deleteCattle: (cattleId: string) => void;
  updateSubscriptionByAdmin: (subId: string, sub: Partial<Subscription>) => void;
  deleteSubscriptionByAdmin: (subId: string) => void;
  addFeedStock: (item: Omit<FeedStockItem, 'id'>) => void;
  updateFeedStock: (feedId: string, addQuantityKg: number) => void;
  deleteFeedStock: (feedId: string) => void;
  addRoute: (route: Omit<DeliveryRoute, 'id'>) => void;
  updateRoute: (routeId: string, route: Partial<DeliveryRoute>) => void;
  deleteRoute: (routeId: string) => void;
  updateRouteStatus: (routeId: string, status: DeliveryRoute['status'], completedInc?: number) => void;

  // Delivery Boy Actions
  markOrderDeliveredByRider: (orderId: string, otpOrNotes?: string, riderId?: string) => void;
  updateRiderDutyStatus: (riderId: string, status: 'active' | 'on_duty' | 'off_duty') => void;
  setRiderSignInStatus: (riderId: string, isSignedIn: boolean) => void;
  settleRiderCash: (riderId: string) => void;
  autoBalancePendingOrders: () => number;

  // Auto Subscription Dispatch
  generateDailySubscriptionOrders: () => number;
  
  // Reset all application data to empty fresh database
  clearAllMockData: () => void;
  // Real-time helper
  triggerRealtimeSync: () => void;
}

const DairyContext = createContext<DairyContextType | undefined>(undefined);

export function DairyProvider({ children }: { children: React.ReactNode }) {
  const [activePortal, setActivePortal] = useState<'customer' | 'admin' | 'delivery'>('customer');
  const [userSession, setUserSession] = useState<UserSession>({
    role: 'customer',
    name: '',
    email: '',
    phone: ''
  });
  const [farmSettings, setFarmSettings] = useState<FarmSettings>(DEFAULT_FARM_SETTINGS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(INITIAL_SUBSCRIPTIONS);
  const [cattle, setCattle] = useState<Cattle[]>(INITIAL_CATTLE);
  const [yieldLogs, setYieldLogs] = useState<MilkYieldLog[]>(INITIAL_YIELD_LOGS);
  const [feedStock, setFeedStock] = useState<FeedStockItem[]>(INITIAL_FEED);
  const [routes, setRoutes] = useState<DeliveryRoute[]>(INITIAL_ROUTES);
  const [deliveryPartners, setDeliveryPartners] = useState<DeliveryPartner[]>(INITIAL_DELIVERY_PARTNERS);
  const [activeDeliveryPartnerId, setActiveDeliveryPartnerId] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerProfile, setCustomerProfile] = useState<{
    name: string;
    phone: string;
    address: string;
    locality: string;
    doorNo?: string;
    assignedRouteId?: string;
    latitude?: number;
    longitude?: number;
    isDetectingLocation?: boolean;
    isLoggedIn?: boolean;
  }>({
    name: '',
    phone: '',
    address: '',
    locality: '',
    doorNo: '',
    assignedRouteId: '',
    isDetectingLocation: false,
    isLoggedIn: false
  });

  const [registeredCustomers, setRegisteredCustomers] = useState<any[]>([]);

  const registerCustomerAccount = (data: {
    name: string;
    phone: string;
    password: string;
    doorNo: string;
    streetAddress: string;
    assignedRouteId: string;
    landmark?: string;
    latitude?: number;
    longitude?: number;
  }) => {
    const cleanPhone = data.phone.replace(/\D/g, '').slice(-10);
    if (!cleanPhone || cleanPhone.length < 10) {
      return { success: false, error: 'Please enter a valid 10-digit mobile number' };
    }

    const existing = registeredCustomers.find((c) => c.phone.replace(/\D/g, '').slice(-10) === cleanPhone);
    if (existing) {
      return { success: false, error: 'An account with this mobile number already exists. Please Sign In.' };
    }

    const matchedRoute = routes.find((r) => r.id === data.assignedRouteId) || routes[0];
    const fullAddr = `${data.doorNo}, ${data.streetAddress}${data.landmark ? ` (Near ${data.landmark})` : ''}, ${matchedRoute?.routeName || 'Delivery Sector'}`;

    const newCustomer = {
      id: `cust-${Date.now()}`,
      name: data.name.trim(),
      phone: cleanPhone,
      password: data.password.trim(),
      doorNo: data.doorNo.trim(),
      streetAddress: data.streetAddress.trim(),
      assignedRouteId: matchedRoute?.id || '',
      routeName: matchedRoute?.routeName || '',
      landmark: data.landmark || '',
      latitude: data.latitude,
      longitude: data.longitude,
      locality: matchedRoute?.routeName || 'Farm Route',
      fullDeliveryAddress: fullAddr
    };

    const updatedList = [...registeredCustomers, newCustomer];
    setRegisteredCustomers(updatedList);
    saveState('ma_dairy_registered_customers_v3', updatedList);
    dbUpsertCustomer(newCustomer);

    const profileState = {
      name: newCustomer.name,
      phone: newCustomer.phone,
      address: `${newCustomer.doorNo}, ${newCustomer.streetAddress}${newCustomer.landmark ? `, ${newCustomer.landmark}` : ''}`,
      locality: newCustomer.routeName,
      doorNo: newCustomer.doorNo,
      assignedRouteId: newCustomer.assignedRouteId,
      latitude: newCustomer.latitude,
      longitude: newCustomer.longitude,
      isLoggedIn: true
    };
    setCustomerProfile(profileState);
    saveState('ma_dairy_customer_profile_v3', profileState);

    return { success: true };
  };

  const loginCustomerAccount = (phoneInput: string, passwordInput: string) => {
    const cleanPhone = phoneInput.replace(/\D/g, '');
    const found = registeredCustomers.find(
      (c) => c.phone.endsWith(cleanPhone.slice(-10)) && c.password === passwordInput.trim()
    );

    if (!found) {
      return { success: false, error: 'Invalid Mobile Number or Password. Please check or register.' };
    }

    const profileState = {
      name: found.name,
      phone: found.phone,
      address: `${found.doorNo}, ${found.streetAddress}${found.landmark ? `, ${found.landmark}` : ''}`,
      locality: found.routeName || found.locality || 'Delivery Route',
      doorNo: found.doorNo,
      assignedRouteId: found.assignedRouteId,
      latitude: found.latitude,
      longitude: found.longitude,
      isLoggedIn: true
    };
    setCustomerProfile(profileState);
    saveState('ma_dairy_customer_profile_v3', profileState);

    return { success: true };
  };

  const logoutCustomerAccount = () => {
    setCustomerProfile((prev) => ({ ...prev, isLoggedIn: false }));
  };

  const detectLiveLocation = async (): Promise<void> => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setCustomerProfile((prev) => ({ ...prev, isDetectingLocation: true }));

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Reverse geocode using OpenStreetMap Nominatim
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          if (res.ok) {
            const data = await res.json();
            const suburb = data.address?.suburb || data.address?.neighbourhood || data.address?.road || 'Current Area';
            const city = data.address?.city || data.address?.state_district || 'Hyderabad';
            const fullAddr = data.display_name?.split(',').slice(0, 3).join(', ') || `${suburb}, ${city}`;

            const updated = {
              ...customerProfile,
              locality: customerProfile.assignedRouteId ? customerProfile.locality : `${suburb}, ${city}`,
              address: fullAddr,
              latitude,
              longitude,
              isDetectingLocation: false
            };
            setCustomerProfile(updated);
            saveState('ma_dairy_customer_profile_v3', updated);
            if (updated.isLoggedIn && updated.phone) {
              const cleanP = updated.phone.replace(/\D/g, '').slice(-10);
              setRegisteredCustomers((custList) => {
                const nextList = custList.map((c) => {
                  if (c.phone && c.phone.replace(/\D/g, '').slice(-10) === cleanP) {
                    const nextCust = { ...c, streetAddress: fullAddr, latitude, longitude };
                    dbUpsertCustomer(nextCust);
                    return nextCust;
                  }
                  return c;
                });
                saveState('ma_dairy_registered_customers_v3', nextList);
                return nextList;
              });
            }
            return;
          }
        } catch (err) {
          console.error('Reverse geocode error:', err);
        }

        // Fallback coordinates
        const fallback = {
          ...customerProfile,
          locality: customerProfile.assignedRouteId ? customerProfile.locality : `GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          address: `Current Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
          latitude,
          longitude,
          isDetectingLocation: false
        };
        setCustomerProfile(fallback);
        saveState('ma_dairy_customer_profile_v3', fallback);
      },
      (error) => {
        console.warn('Geolocation error:', error);
        setCustomerProfile((prev) => ({ ...prev, isDetectingLocation: false }));
        alert('Could not detect location: ' + error.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // Local storage initialization for persistence & Cross-tab sync
  useEffect(() => {
    try {
      // Purge any legacy v2 mock data keys from browser storage
      [
        'ma_dairy_settings_v2',
        'ma_dairy_user_session_v2',
        'ma_dairy_products_v2',
        'ma_dairy_orders_v2',
        'ma_dairy_subs_v2',
        'ma_dairy_yields_v2',
        'ma_dairy_cattle_v2',
        'ma_dairy_riders_v2',
        'ma_dairy_routes_v2',
        'ma_dairy_feed_v2',
        'ma_dairy_registered_customers_v2',
        'ma_dairy_customer_profile_v2'
      ].forEach((k) => localStorage.removeItem(k));

      const savedSettings = localStorage.getItem('ma_dairy_settings_v3');
      if (savedSettings) setFarmSettings(JSON.parse(savedSettings));

      const savedUser = localStorage.getItem('ma_dairy_user_session_v3');
      if (savedUser) setUserSession(JSON.parse(savedUser));

      const savedProducts = localStorage.getItem('ma_dairy_products_v3');
      if (savedProducts) setProducts(JSON.parse(savedProducts));

      const savedOrders = localStorage.getItem('ma_dairy_orders_v3');
      if (savedOrders) setOrders(JSON.parse(savedOrders));

      const savedSubs = localStorage.getItem('ma_dairy_subs_v3');
      if (savedSubs) setSubscriptions(JSON.parse(savedSubs));

      const savedYields = localStorage.getItem('ma_dairy_yields_v3');
      if (savedYields) setYieldLogs(JSON.parse(savedYields));

      const savedCattle = localStorage.getItem('ma_dairy_cattle_v3');
      if (savedCattle) setCattle(JSON.parse(savedCattle));

      const savedRiders = localStorage.getItem('ma_dairy_riders_v3');
      if (savedRiders) setDeliveryPartners(JSON.parse(savedRiders));

      const savedRoutes = localStorage.getItem('ma_dairy_routes_v3');
      if (savedRoutes) setRoutes(JSON.parse(savedRoutes));

      const savedFeed = localStorage.getItem('ma_dairy_feed_v3');
      if (savedFeed) setFeedStock(JSON.parse(savedFeed));

      const savedRegistered = localStorage.getItem('ma_dairy_registered_customers_v3');
      if (savedRegistered) setRegisteredCustomers(JSON.parse(savedRegistered));

      const savedCustProfile = localStorage.getItem('ma_dairy_customer_profile_v3');
      if (savedCustProfile) setCustomerProfile(JSON.parse(savedCustProfile));
    } catch {
      // fallback to initial
    }

    const syncFromSupabase = () => {
      if (!isSupabaseConfigured) return;
      dbLoadAll().then((remote) => {
        if (!remote) return;
        if (remote.farmSettings) {
          setFarmSettings(remote.farmSettings);
          saveState('ma_dairy_settings_v3', remote.farmSettings);
        }
        setProducts(remote.products);
        saveState('ma_dairy_products_v3', remote.products);
        setRoutes(remote.routes);
        saveState('ma_dairy_routes_v3', remote.routes);
        setDeliveryPartners(remote.deliveryPartners);
        saveState('ma_dairy_riders_v3', remote.deliveryPartners);
        setRegisteredCustomers(remote.customers);
        saveState('ma_dairy_registered_customers_v3', remote.customers);
        setOrders(remote.orders);
        saveState('ma_dairy_orders_v3', remote.orders);
        setSubscriptions(remote.subscriptions);
        saveState('ma_dairy_subs_v3', remote.subscriptions);
        setCattle(remote.cattle);
        saveState('ma_dairy_cattle_v3', remote.cattle);
        setYieldLogs(remote.yieldLogs);
        saveState('ma_dairy_yields_v3', remote.yieldLogs);
        setFeedStock(remote.feedStock);
        saveState('ma_dairy_feed_v3', remote.feedStock);
      });
    };

    // Hydrate from live Supabase Postgres database
    syncFromSupabase();

    // Real-time multi-device WebSocket sync via Supabase Realtime
    const realtimeChannel = supabase
      ? supabase
          .channel('ma-dairy-live-sync')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, syncFromSupabase)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, syncFromSupabase)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'routes' }, syncFromSupabase)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'delivery_partners' }, syncFromSupabase)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'subscriptions' }, syncFromSupabase)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'cattle' }, syncFromSupabase)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'milk_yield_logs' }, syncFromSupabase)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'feed_stock' }, syncFromSupabase)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'customers' }, syncFromSupabase)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'farm_settings' }, syncFromSupabase)
          .subscribe()
      : null;

    // Live Cross-Tab Sync via storage listener
    const handleStorageChange = (e: StorageEvent) => {
      if (!e.newValue) return;
      try {
        if (e.key === 'ma_dairy_orders_v3') setOrders(JSON.parse(e.newValue));
        if (e.key === 'ma_dairy_subs_v3') setSubscriptions(JSON.parse(e.newValue));
        if (e.key === 'ma_dairy_products_v3') setProducts(JSON.parse(e.newValue));
        if (e.key === 'ma_dairy_yields_v3') setYieldLogs(JSON.parse(e.newValue));
        if (e.key === 'ma_dairy_cattle_v3') setCattle(JSON.parse(e.newValue));
        if (e.key === 'ma_dairy_riders_v3') setDeliveryPartners(JSON.parse(e.newValue));
        if (e.key === 'ma_dairy_routes_v3') setRoutes(JSON.parse(e.newValue));
        if (e.key === 'ma_dairy_feed_v3') setFeedStock(JSON.parse(e.newValue));
        if (e.key === 'ma_dairy_settings_v3') setFarmSettings(JSON.parse(e.newValue));
        if (e.key === 'ma_dairy_registered_customers_v3') setRegisteredCustomers(JSON.parse(e.newValue));
        if (e.key === 'ma_dairy_customer_profile_v3') setCustomerProfile(JSON.parse(e.newValue));
      } catch {
        // ignore
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      if (realtimeChannel && supabase) {
        supabase.removeChannel(realtimeChannel);
      }
    };
  }, []);

  const saveState = (key: string, data: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // ignore
    }
  };

  // Cart operations
  const addToCart = (newItem: CartItem) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === newItem.product.id &&
          item.mode === newItem.mode &&
          item.selectedSize === newItem.selectedSize
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += newItem.quantity;
        return updated;
      }
      return [...prev, newItem];
    });
  };

  const removeFromCart = (productId: string, selectedSize: string, mode: DeliveryMode) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.selectedSize === selectedSize && item.mode === mode)
      )
    );
  };

  const updateCartQuantity = (productId: string, selectedSize: string, mode: DeliveryMode, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedSize, mode);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.selectedSize === selectedSize && item.mode === mode
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  };

  // Customer Actions
  const placeOrder = (
    mode: DeliveryMode,
    paymentMethod: 'cod' | 'upi' = 'cod',
    slot?: 'morning' | 'evening',
    scheduledDate?: string,
    directItems?: CartItem[]
  ): Order => {
    const sourceItems = directItems && directItems.length > 0 ? directItems : cart;

    if (mode === 'instant' && farmSettings.instantDeliveryAvailable === false) {
      throw new Error('Instant 35-Min Delivery is currently Not Available.');
    }
    if (mode === 'instant' && sourceItems.some((c) => c.product.instantAvailable === false)) {
      throw new Error('Instant Delivery is Not Available for this product.');
    }
    if (sourceItems.some((c) => !c.product.inStock || c.product.stockCount <= 0)) {
      throw new Error('Selected product is currently Out of Stock.');
    }
    const total = sourceItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const orderItems = sourceItems.map((c) => ({
      productId: c.product.id,
      productName: c.product.name,
      productUnit: c.product.unit,
      selectedSize: c.selectedSize,
      price: c.unitPrice,
      quantity: c.quantity,
      image: c.product.image
    }));

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const nowStamp = `${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}, ${nowTime}`;
    const effectiveRouteId = resolveOrderRouteId(
      customerProfile.assignedRouteId,
      customerProfile.locality,
      customerProfile.address,
      routes
    );
    const routeRider = pickBestRiderForOrder(
      effectiveRouteId,
      deliveryPartners,
      orders,
      farmSettings.dispatchMode || 'load_balance'
    );
    const gpsSuffix =
      customerProfile.latitude && customerProfile.longitude
        ? ` [GPS: ${customerProfile.latitude.toFixed(5)},${customerProfile.longitude.toFixed(5)}]`
        : '';

    const newOrder: Order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      type: mode,
      items: orderItems,
      totalAmount: total,
      customerName: customerProfile.name,
      phone: customerProfile.phone,
      address: `${customerProfile.doorNo ? `${customerProfile.doorNo}, ` : ''}${customerProfile.address}, ${customerProfile.locality}${gpsSuffix}`,
      paymentMethod,
      status: 'placed',
      deliveryOtp: `${Math.floor(1000 + Math.random() * 9000)}`, // Generated unique 4-digit secret OTP
      assignedRouteId: effectiveRouteId,
      slot: slot || 'morning',
      scheduledDate:
        scheduledDate ||
        (mode === 'instant' ? 'Instant (within 35 mins)' : 'Tomorrow Morning (6:00 - 7:30 AM)'),
      createdAt: nowStamp,
      estimatedDeliveryTime: mode === 'instant' ? 'In 30-35 mins' : 'Tomorrow 6:45 AM',
      deliveryAgent: routeRider
        ? {
            name: routeRider.name,
            phone: routeRider.phone,
            vehicleNo: routeRider.vehicleNo
          }
        : undefined,
      timeline: [
        {
          status: 'placed',
          title: mode === 'instant' ? '⚡ Instant Express Placed' : '📅 Scheduled Delivery Placed',
          timestamp: nowTime,
          note: 'Payment: Cash on Delivery (COD) • OTP Required'
        }
      ]
    };

    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    saveState('ma_dairy_orders_v3', updatedOrders);
    dbUpsertOrder(newOrder);

    // Auto-deduct exact volume/liters (or units) from ordered products
    setProducts((prev) => {
      const nextProducts = prev.map((p) => {
        const matchingItems = orderItems.filter((oi) => oi.productId === p.id);
        if (matchingItems.length > 0) {
          const orderedVolume = matchingItems.reduce((sum, oi) => {
            const matchedSize = p.sizeOptions?.find((s) => s.size === oi.selectedSize);
            const multiplier = matchedSize ? matchedSize.volumeMultiplier : 1;
            return sum + multiplier * oi.quantity;
          }, 0);
          const nextStock = Math.max(0, Number((p.stockCount - orderedVolume).toFixed(2)));
          const updatedProd = { ...p, stockCount: nextStock, inStock: nextStock > 0 };
          dbUpsertProduct(updatedProd);
          return updatedProd;
        }
        return p;
      });
      saveState('ma_dairy_products_v3', nextProducts);
      return nextProducts;
    });

    if (farmSettings.soundAlertsEnabled) {
      sound.playSuccessChime();
    }

    if (!directItems) {
      clearCart();
    }
    return newOrder;
  };

  const createSubscription = (
    subData: Omit<Subscription, 'id' | 'createdAt' | 'deliveriesCompleted'>
  ): Subscription => {
    const newSub: Subscription = {
      ...subData,
      id: `SUB-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: new Date().toISOString().split('T')[0],
      deliveriesCompleted: 0
    };

    const updatedSubs = [newSub, ...subscriptions];
    setSubscriptions(updatedSubs);
    saveState('ma_dairy_subs_v3', updatedSubs);
    dbUpsertSubscription(newSub);
    return newSub;
  };

  const toggleSubscriptionStatus = (subId: string, pauseUntil?: string) => {
    setSubscriptions((prev) => {
      const updated = prev.map((sub) => {
        if (sub.id === subId) {
          const newStatus = sub.status === 'active' ? ('paused' as const) : ('active' as const);
          const next = {
            ...sub,
            status: newStatus,
            pauseUntil: newStatus === 'paused' ? pauseUntil || 'Indefinitely' : undefined
          };
          dbUpsertSubscription(next);
          return next;
        }
        return sub;
      });
      saveState('ma_dairy_subs_v3', updated);
      return updated;
    });
  };

  const updateFarmSettings = (partial: Partial<FarmSettings>) => {
    setFarmSettings((prev) => {
      const updated = { ...prev, ...partial };
      saveState('ma_dairy_settings_v3', updated);
      dbSaveSettings(updated);
      return updated;
    });
  };

  const updateCustomerProfile = (profile: Partial<DairyContextType['customerProfile']>) => {
    setCustomerProfile((prev) => {
      const updated = { ...prev, ...profile };
      saveState('ma_dairy_customer_profile_v3', updated);

      // Also sync changes to registeredCustomers & Supabase
      const prevPhone = prev.phone.replace(/\D/g, '').slice(-10);
      setRegisteredCustomers((custList) => {
        const nextList = custList.map((c) => {
          if (c.phone && c.phone.replace(/\D/g, '').slice(-10) === prevPhone) {
            const nextCust = {
              ...c,
              name: updated.name,
              phone: updated.phone.replace(/\D/g, '') || c.phone,
              doorNo: updated.doorNo ?? c.doorNo,
              streetAddress: updated.address ?? c.streetAddress,
              assignedRouteId: updated.assignedRouteId ?? c.assignedRouteId,
              routeName: updated.locality ?? c.routeName,
              locality: updated.locality ?? c.locality,
              latitude: updated.latitude ?? c.latitude,
              longitude: updated.longitude ?? c.longitude,
              fullDeliveryAddress: `${updated.doorNo ? updated.doorNo + ', ' : ''}${updated.address}, ${updated.locality}`
            };
            dbUpsertCustomer(nextCust);
            return nextCust;
          }
          return c;
        });
        saveState('ma_dairy_registered_customers_v3', nextList);
        return nextList;
      });

      return updated;
    });
  };

  // Admin Actions
  const updateOrderStatus = (orderId: string, status: OrderStatus, note?: string) => {
    setOrders((prev) => {
      const updated = prev.map((ord) => {
        if (ord.id === orderId) {
          const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const titles: Record<OrderStatus, string> = {
            placed: 'Order Placed',
            confirmed: 'Farm Confirmed & Bottled',
            packing: 'Insulated Ice Box Packing Ready',
            out_for_delivery: 'Rider Out on Delivery Route',
            delivered: 'Delivered at Doorstep',
            cancelled: 'Order Cancelled'
          };
          const next = {
            ...ord,
            status,
            timeline: [
              ...ord.timeline,
              {
                status,
                title: titles[status] || status,
                timestamp: nowStr,
                note:
                  note ||
                  (status === 'out_for_delivery'
                    ? 'Insulated milk carrier vehicle dispatched'
                    : undefined)
              }
            ]
          };
          dbUpsertOrder(next);
          return next;
        }
        return ord;
      });
      saveState('ma_dairy_orders_v3', updated);
      return updated;
    });
  };

  // Admin Product CRUD Actions
  const addProduct = (productData: Omit<Product, 'id'>): Product => {
    const newProduct: Product = {
      ...productData,
      id: `prod-${Date.now()}`
    };
    const updated = [newProduct, ...products];
    setProducts(updated);
    saveState('ma_dairy_products_v3', updated);
    dbUpsertProduct(newProduct);
    return newProduct;
  };

  const updateProduct = (productId: string, partial: Partial<Product>) => {
    setProducts((prev) => {
      const updated = prev.map((p) => {
        if (p.id === productId) {
          const next = { ...p, ...partial };
          dbUpsertProduct(next);
          return next;
        }
        return p;
      });
      saveState('ma_dairy_products_v3', updated);
      return updated;
    });
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => {
      const updated = prev.filter((p) => p.id !== productId);
      saveState('ma_dairy_products_v3', updated);
      return updated;
    });
    dbDeleteProduct(productId);
  };

  const cancelOrder = (orderId: string, reason?: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    setOrders((prev) => {
      const updated = prev.map((ord) => {
        if (ord.id === orderId) {
          const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const next = {
            ...ord,
            status: 'cancelled' as OrderStatus,
            timeline: [
              ...ord.timeline,
              {
                status: 'cancelled' as OrderStatus,
                title: reason?.includes('Customer') ? 'Order Cancelled by Customer' : 'Order Cancelled by Farm Admin',
                timestamp: nowStr,
                note: reason || 'Cancelled from Admin Control Panel'
              }
            ]
          };
          dbUpsertOrder(next);
          return next;
        }
        return ord;
      });
      saveState('ma_dairy_orders_v3', updated);
      return updated;
    });

    // Restore exact product volume/stock when an active order is cancelled
    if (targetOrder && targetOrder.status !== 'cancelled' && targetOrder.status !== 'delivered') {
      setProducts((prev) => {
        const nextProducts = prev.map((p) => {
          const matchingItems = targetOrder.items.filter((oi) => oi.productId === p.id);
          if (matchingItems.length > 0) {
            const restoreVolume = matchingItems.reduce((sum, oi) => {
              const matchedSize = p.sizeOptions?.find((s) => s.size === oi.selectedSize);
              const multiplier = matchedSize ? matchedSize.volumeMultiplier : 1;
              return sum + multiplier * oi.quantity;
            }, 0);
            const nextStock = Number((p.stockCount + restoreVolume).toFixed(2));
            const updatedProd = { ...p, stockCount: nextStock, inStock: nextStock > 0 };
            dbUpsertProduct(updatedProd);
            return updatedProd;
          }
          return p;
        });
        saveState('ma_dairy_products_v3', nextProducts);
        return nextProducts;
      });
    }
  };

  const deleteOrder = (orderId: string) => {
    setOrders((prev) => {
      const updated = prev.filter((o) => o.id !== orderId);
      saveState('ma_dairy_orders_v3', updated);
      return updated;
    });
    dbDeleteOrder(orderId);
  };

  const createAdminManualOrder = (orderData: Partial<Order>): Order => {
    const newOrder: Order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      type: orderData.type || 'instant',
      items: orderData.items || [],
      totalAmount: orderData.totalAmount || 0,
      customerName: orderData.customerName || 'Direct Customer',
      phone: orderData.phone || '+91 98490 00000',
      address: orderData.address || 'Hyderabad',
      paymentMethod: orderData.paymentMethod || 'cod',
      status: 'confirmed',
      deliveryOtp: `${Math.floor(1000 + Math.random() * 9000)}`, // Generated 4-digit OTP
      slot: orderData.slot || 'morning',
      scheduledDate: orderData.scheduledDate || 'Today Farm Dispatch',
      createdAt: 'Just now',
      estimatedDeliveryTime: 'In 35 mins',
      deliveryAgent: orderData.deliveryAgent || (deliveryPartners[0] ? {
        name: deliveryPartners[0].name,
        phone: deliveryPartners[0].phone,
        vehicleNo: deliveryPartners[0].vehicleNo
      } : undefined),
      timeline: [
        {
          status: 'confirmed',
          title: 'Direct Order Booked by Admin',
          timestamp: 'Just now',
          note: 'Direct booking created from ERP Dispatch Panel'
        }
      ]
    };

    setOrders((prev) => {
      const updated = [newOrder, ...prev];
      saveState('ma_dairy_orders_v3', updated);
      return updated;
    });
    dbUpsertOrder(newOrder);

    return newOrder;
  };

  const updateDeliveryPartner = (riderId: string, partner: Partial<DeliveryPartner>) => {
    setDeliveryPartners((prev) => {
      const updated = prev.map((r) => {
        if (r.id === riderId) {
          const next = { ...r, ...partner };
          dbUpsertRider(next);
          return next;
        }
        return r;
      });
      saveState('ma_dairy_riders_v3', updated);
      return updated;
    });
  };

  const deleteDeliveryPartner = (riderId: string) => {
    setDeliveryPartners((prev) => {
      const updated = prev.filter((r) => r.id !== riderId);
      saveState('ma_dairy_riders_v3', updated);
      return updated;
    });
    dbDeleteRider(riderId);
  };

  const updateMilkYieldLog = (logId: string, log: Partial<MilkYieldLog>) => {
    setYieldLogs((prev) => {
      const updated = prev.map((y) => {
        if (y.id === logId) {
          const next = { ...y, ...log };
          dbUpsertYieldLog(next);
          return next;
        }
        return y;
      });
      saveState('ma_dairy_yields_v3', updated);
      return updated;
    });
  };

  const deleteMilkYieldLog = (logId: string) => {
    setYieldLogs((prev) => {
      const updated = prev.filter((y) => y.id !== logId);
      saveState('ma_dairy_yields_v3', updated);
      return updated;
    });
    dbDeleteYieldLog(logId);
  };

  const updateCattle = (cattleId: string, partial: Partial<Cattle>) => {
    setCattle((prev) => {
      const updated = prev.map((c) => {
        if (c.id === cattleId) {
          const next = { ...c, ...partial };
          dbUpsertCattle(next);
          return next;
        }
        return c;
      });
      saveState('ma_dairy_cattle_v3', updated);
      return updated;
    });
  };

  const deleteCattle = (cattleId: string) => {
    setCattle((prev) => {
      const updated = prev.filter((c) => c.id !== cattleId);
      saveState('ma_dairy_cattle_v3', updated);
      return updated;
    });
    dbDeleteCattle(cattleId);
  };

  const updateSubscriptionByAdmin = (subId: string, partial: Partial<Subscription>) => {
    setSubscriptions((prev) => {
      const updated = prev.map((s) => {
        if (s.id === subId) {
          const next = { ...s, ...partial };
          dbUpsertSubscription(next);
          return next;
        }
        return s;
      });
      saveState('ma_dairy_subs_v3', updated);
      return updated;
    });
  };

  const deleteSubscriptionByAdmin = (subId: string) => {
    setSubscriptions((prev) => {
      const updated = prev.filter((s) => s.id !== subId);
      saveState('ma_dairy_subs_v3', updated);
      return updated;
    });
    dbDeleteSubscription(subId);
  };

  const assignOrderRider = (orderId: string, rider: DeliveryPartner) => {
    setOrders((prev) => {
      const updated = prev.map((ord) => {
        if (ord.id === orderId) {
          const next = {
            ...ord,
            deliveryAgent: {
              name: rider.name,
              phone: rider.phone,
              vehicleNo: `${rider.vehicleNo} (${rider.vehicleType === 'van' ? 'Chilled Van' : 'Express Bike'})`
            }
          };
          dbUpsertOrder(next);
          return next;
        }
        return ord;
      });
      saveState('ma_dairy_orders_v3', updated);
      return updated;
    });
  };

  const addDeliveryPartner = (partnerData: Omit<DeliveryPartner, 'id' | 'rating' | 'cashInHand' | 'totalDeliveriesCompleted'>) => {
    const newPartner: DeliveryPartner = {
      ...partnerData,
      id: `rider-${Date.now()}`,
      rating: 5.0,
      cashInHand: 0,
      totalDeliveriesCompleted: 0
    };
    const updated = [...deliveryPartners, newPartner];
    setDeliveryPartners(updated);
    saveState('ma_dairy_riders_v3', updated);
    dbUpsertRider(newPartner);
  };

  const markOrderDeliveredByRider = (orderId: string, otpOrNotes?: string, riderId?: string) => {
    const matchedOrder = orders.find((o) => o.id === orderId);
    setOrders((prev) => {
      const updated = prev.map((ord) => {
        if (ord.id === orderId) {
          const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const next = {
            ...ord,
            status: 'delivered' as OrderStatus,
            timeline: [
              ...ord.timeline,
              {
                status: 'delivered' as OrderStatus,
                title: 'Delivered at Doorstep',
                timestamp: nowStr,
                note: otpOrNotes || `Delivered & Verified by Delivery Boy`
              }
            ]
          };
          dbUpsertOrder(next);
          return next;
        }
        return ord;
      });
      saveState('ma_dairy_orders_v3', updated);
      return updated;
    });

    // Also update rider stats
    const targetRiderId = riderId || activeDeliveryPartnerId;
    setDeliveryPartners((prev) => {
      const updated = prev.map((r) => {
        const isMatchedRider =
          (targetRiderId && r.id === targetRiderId) ||
          (!targetRiderId && matchedOrder?.deliveryAgent?.name && r.name === matchedOrder.deliveryAgent.name);
        if (isMatchedRider) {
          const addCash = matchedOrder && matchedOrder.paymentMethod === 'cod' ? matchedOrder.totalAmount : 0;
          const next = {
            ...r,
            totalDeliveriesCompleted: r.totalDeliveriesCompleted + 1,
            cashInHand: r.cashInHand + addCash
          };
          dbUpsertRider(next);
          return next;
        }
        return r;
      });
      saveState('ma_dairy_riders_v3', updated);
      return updated;
    });
  };

  const updateRiderDutyStatus = (riderId: string, status: 'active' | 'on_duty' | 'off_duty') => {
    setDeliveryPartners((prev) => {
      const updated = prev.map((r) => {
        if (r.id === riderId) {
          const next = { ...r, status };
          dbUpsertRider(next);
          return next;
        }
        return r;
      });
      saveState('ma_dairy_riders_v3', updated);
      return updated;
    });
  };

  const settleRiderCash = (riderId: string) => {
    setDeliveryPartners((prev) => {
      const updated = prev.map((r) => {
        if (r.id === riderId) {
          const next = { ...r, cashInHand: 0 };
          dbUpsertRider(next);
          return next;
        }
        return r;
      });
      saveState('ma_dairy_riders_v3', updated);
      return updated;
    });
  };

  const setRiderSignInStatus = (riderId: string, isSignedIn: boolean) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const targetRider = deliveryPartners.find((r) => r.id === riderId);
    setDeliveryPartners((prev) => {
      const updated = prev.map((r) => {
        if (r.id === riderId) {
          const next = {
            ...r,
            isSignedIn,
            status: isSignedIn ? ('on_duty' as const) : ('off_duty' as const),
            lastActiveAt: isSignedIn ? `Signed in at ${nowTime}` : `Signed out at ${nowTime}`
          };
          dbUpsertRider(next);
          return next;
        }
        return r;
      });
      saveState('ma_dairy_riders_v3', updated);
      return updated;
    });

    // When a rider signs in & goes on duty, auto-claim any unassigned orders on their routes
    if (isSignedIn && targetRider) {
      setOrders((prev) => {
        let changed = false;
        const nextOrders = prev.map((ord) => {
          if (ord.status !== 'delivered' && ord.status !== 'cancelled' && !ord.deliveryAgent) {
            const ordRouteId = resolveOrderRouteId(ord.assignedRouteId, ord.address, ord.address, routes);
            if (!ordRouteId || riderCoversRoute(targetRider, ordRouteId)) {
              changed = true;
              const nextOrd = {
                ...ord,
                assignedRouteId: ordRouteId,
                deliveryAgent: {
                  name: targetRider.name,
                  phone: targetRider.phone,
                  vehicleNo: `${targetRider.vehicleNo} (${targetRider.vehicleType === 'van' ? 'Chilled Van' : 'Express Bike'})`
                }
              };
              dbUpsertOrder(nextOrd);
              return nextOrd;
            }
          }
          return ord;
        });
        if (changed) saveState('ma_dairy_orders_v3', nextOrders);
        return changed ? nextOrders : prev;
      });
    }
  };

  const autoBalancePendingOrders = (): number => {
    if (deliveryPartners.length === 0) return 0;
    let reassignedCount = 0;
    const simulatedOrders = orders.map((o) =>
      o.status !== 'delivered' && o.status !== 'cancelled' ? { ...o, deliveryAgent: undefined } : o
    );

    const balanced = orders.map((ord) => {
      if (ord.status === 'delivered' || ord.status === 'cancelled') return ord;
      const matchedCust = registeredCustomers.find(
        (c) => c.phone && c.phone.replace(/\D/g, '').slice(-10) === ord.phone.replace(/\D/g, '').slice(-10)
      );
      const routeId = ord.assignedRouteId || matchedCust?.assignedRouteId;
      const bestRider = pickBestRiderForOrder(
        routeId,
        deliveryPartners,
        simulatedOrders,
        farmSettings.dispatchMode || 'load_balance'
      );
      if (!bestRider) return ord;

      const idx = simulatedOrders.findIndex((s) => s.id === ord.id);
      const nextAgent = {
        name: bestRider.name,
        phone: bestRider.phone,
        vehicleNo: `${bestRider.vehicleNo} (${bestRider.vehicleType === 'van' ? 'Chilled Van' : 'Express Bike'})`
      };
      if (idx > -1) {
        simulatedOrders[idx] = { ...simulatedOrders[idx], deliveryAgent: nextAgent };
      }
      reassignedCount++;
      const nextOrd = { ...ord, assignedRouteId: routeId, deliveryAgent: nextAgent };
      dbUpsertOrder(nextOrd);
      return nextOrd;
    });

    setOrders(balanced);
    saveState('ma_dairy_orders_v3', balanced);
    return reassignedCount;
  };

  const generateDailySubscriptionOrders = (): number => {
    const activeSubs = subscriptions.filter((s) => s.status === 'active');
    if (activeSubs.length === 0) return 0;

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const nowStamp = `${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}, ${nowTime}`;
    const generatedOrders: Order[] = activeSubs.map((sub) => {
      const matchedCust = registeredCustomers.find(
        (c) => c.phone && c.phone.replace(/\D/g, '').slice(-10) === sub.phone.replace(/\D/g, '').slice(-10)
      );
      const routeRider =
        deliveryPartners.find((r) => matchedCust?.assignedRouteId && r.assignedRouteId === matchedCust.assignedRouteId) ||
        deliveryPartners[0];

      const ord: Order = {
        id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'subscription',
        items: [
          {
            productId: sub.productId,
            productName: sub.productName,
            productUnit: sub.selectedSize,
            selectedSize: sub.selectedSize,
            price: Math.round(sub.pricePerDelivery / Math.max(1, sub.quantity)),
            quantity: sub.quantity,
            image: sub.productImage
          }
        ],
        totalAmount: sub.pricePerDelivery,
        customerName: sub.customerName,
        phone: sub.phone,
        address: sub.address,
        paymentMethod: 'cod',
        status: 'confirmed',
        deliveryOtp: `${Math.floor(1000 + Math.random() * 9000)}`,
        slot: sub.slot,
        scheduledDate: `Today (${sub.slot === 'morning' ? '6:00 - 7:30 AM' : '5:30 - 7:00 PM'})`,
        createdAt: nowStamp,
        estimatedDeliveryTime: sub.slot === 'morning' ? 'Morning Slot' : 'Evening Slot',
        deliveryAgent: routeRider
          ? { name: routeRider.name, phone: routeRider.phone, vehicleNo: routeRider.vehicleNo }
          : undefined,
        timeline: [
          {
            status: 'confirmed',
            title: `🔄 Auto Subscription Dispatch (${sub.id})`,
            timestamp: nowTime,
            note: 'Generated from Active Daily Subscriptions • COD + OTP'
          }
        ]
      };
      dbUpsertOrder(ord);
      return ord;
    });

    setOrders((prev) => {
      const updated = [...generatedOrders, ...prev];
      saveState('ma_dairy_orders_v3', updated);
      return updated;
    });

    return generatedOrders.length;
  };

  const addMilkYieldLog = (logData: Omit<MilkYieldLog, 'id'>) => {
    const newLog: MilkYieldLog = {
      ...logData,
      id: `yield-${Date.now()}`
    };
    const updated = [newLog, ...yieldLogs];
    setYieldLogs(updated);
    saveState('ma_dairy_yields_v3', updated);
    dbUpsertYieldLog(newLog);
  };

  const addCattle = (cattleData: Omit<Cattle, 'id'>) => {
    const newCattle: Cattle = {
      ...cattleData,
      id: `cat-${Date.now()}`
    };
    const updated = [newCattle, ...cattle];
    setCattle(updated);
    saveState('ma_dairy_cattle_v3', updated);
    dbUpsertCattle(newCattle);
  };

  const updateCattleHealth = (cattleId: string, health: Cattle['health'], notes?: string) => {
    setCattle((prev) => {
      const updated = prev.map((c) => {
        if (c.id === cattleId) {
          const next = { ...c, health, notes: notes || c.notes };
          dbUpsertCattle(next);
          return next;
        }
        return c;
      });
      saveState('ma_dairy_cattle_v3', updated);
      return updated;
    });
  };

  const addFeedStock = (itemData: Omit<FeedStockItem, 'id'>) => {
    const newItem: FeedStockItem = {
      ...itemData,
      id: `feed-${Date.now()}`
    };
    const updated = [newItem, ...feedStock];
    setFeedStock(updated);
    saveState('ma_dairy_feed_v3', updated);
    dbUpsertFeed(newItem);
  };

  const updateFeedStock = (feedId: string, addQuantityKg: number) => {
    setFeedStock((prev) => {
      const updated = prev.map((f) => {
        if (f.id === feedId) {
          const next = { ...f, currentStockKg: Math.max(0, f.currentStockKg + addQuantityKg) };
          dbUpsertFeed(next);
          return next;
        }
        return f;
      });
      saveState('ma_dairy_feed_v3', updated);
      return updated;
    });
  };

  const deleteFeedStock = (feedId: string) => {
    setFeedStock((prev) => {
      const updated = prev.filter((f) => f.id !== feedId);
      saveState('ma_dairy_feed_v3', updated);
      return updated;
    });
    dbDeleteFeed(feedId);
  };

  const addRoute = (routeData: Omit<DeliveryRoute, 'id'>) => {
    const newRoute: DeliveryRoute = {
      ...routeData,
      id: `route-${Date.now()}`
    };
    const updated = [...routes, newRoute];
    setRoutes(updated);
    saveState('ma_dairy_routes_v3', updated);
    dbUpsertRoute(newRoute);
  };

  const updateRoute = (routeId: string, routeData: Partial<DeliveryRoute>) => {
    const updated = routes.map((r) => {
      if (r.id === routeId) {
        const next = { ...r, ...routeData };
        dbUpsertRoute(next);
        return next;
      }
      return r;
    });
    setRoutes(updated);
    saveState('ma_dairy_routes_v3', updated);
  };

  const deleteRoute = (routeId: string) => {
    const updated = routes.filter((r) => r.id !== routeId);
    setRoutes(updated);
    saveState('ma_dairy_routes_v3', updated);
    dbDeleteRoute(routeId);
  };

  const updateRouteStatus = (routeId: string, status: DeliveryRoute['status'], completedInc: number = 0) => {
    const updated = routes.map((r) => {
      if (r.id === routeId) {
        const next = {
          ...r,
          status,
          completedDeliveries: Math.min(r.totalDeliveries, r.completedDeliveries + completedInc)
        };
        dbUpsertRoute(next);
        return next;
      }
      return r;
    });
    setRoutes(updated);
    saveState('ma_dairy_routes_v3', updated);
  };

  const clearAllMockData = () => {
    dbClearAllTables();
    setProducts([]);
    setOrders([]);
    setSubscriptions([]);
    setCattle([]);
    setYieldLogs([]);
    setFeedStock([]);
    setRoutes([]);
    setDeliveryPartners([]);
    setRegisteredCustomers([]);
    setCart([]);
    setCustomerProfile({
      name: '',
      phone: '',
      address: '',
      locality: '',
      doorNo: '',
      assignedRouteId: '',
      isDetectingLocation: false,
      isLoggedIn: false
    });

    try {
      localStorage.removeItem('ma_dairy_products_v3');
      localStorage.removeItem('ma_dairy_orders_v3');
      localStorage.removeItem('ma_dairy_subs_v3');
      localStorage.removeItem('ma_dairy_cattle_v3');
      localStorage.removeItem('ma_dairy_yields_v3');
      localStorage.removeItem('ma_dairy_feed_v3');
      localStorage.removeItem('ma_dairy_routes_v3');
      localStorage.removeItem('ma_dairy_riders_v3');
      localStorage.removeItem('ma_dairy_registered_customers_v3');
      localStorage.removeItem('ma_dairy_customer_profile_v3');
      localStorage.removeItem('ma_dairy_cart');
    } catch {
      // ignore
    }
  };

  const triggerRealtimeSync = () => {
    setOrders((prev) => [...prev]);
  };

  return (
    <DairyContext.Provider
      value={{
        activePortal,
        setActivePortal,
        userSession,
        setUserSession: (session: UserSession) => {
          setUserSession(session);
          saveState('ma_dairy_user_session_v3', session);
        },
        farmSettings,
        updateFarmSettings,
        products,
        orders,
        subscriptions,
        cattle,
        yieldLogs,
        feedStock,
        routes,
        deliveryPartners,
        registeredCustomers,
        activeDeliveryPartnerId,
        setActiveDeliveryPartnerId,
        cart,
        customerProfile,
        detectLiveLocation,
        registerCustomerAccount,
        loginCustomerAccount,
        logoutCustomerAccount,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        getCartTotal,
        placeOrder,
        createSubscription,
        toggleSubscriptionStatus,
        updateCustomerProfile,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        cancelOrder,
        deleteOrder,
        createAdminManualOrder,
        assignOrderRider,
        addDeliveryPartner,
        updateDeliveryPartner,
        deleteDeliveryPartner,
        addMilkYieldLog,
        updateMilkYieldLog,
        deleteMilkYieldLog,
        addCattle,
        updateCattle,
        updateCattleHealth,
        deleteCattle,
        updateSubscriptionByAdmin,
        deleteSubscriptionByAdmin,
        addFeedStock,
        updateFeedStock,
        deleteFeedStock,
        addRoute,
        updateRoute,
        deleteRoute,
        updateRouteStatus,
        markOrderDeliveredByRider,
        updateRiderDutyStatus,
        setRiderSignInStatus,
        settleRiderCash,
        autoBalancePendingOrders,
        generateDailySubscriptionOrders,
        clearAllMockData,
        triggerRealtimeSync
      }}
    >
      {children}
    </DairyContext.Provider>
  );
}

export function useDairy() {
  const context = useContext(DairyContext);
  if (!context) {
    throw new Error('useDairy must be used within a DairyProvider');
  }
  return context;
}
