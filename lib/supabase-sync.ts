import { supabase } from '@/lib/supabase';
import {
  Product,
  Order,
  Subscription,
  Cattle,
  MilkYieldLog,
  FeedStockItem,
  DeliveryRoute,
  DeliveryPartner,
  FarmSettings
} from '@/types/dairy';

// Safe background sync helper (never blocks UI)
const runSync = async (fn: () => Promise<void>) => {
  if (!supabase) return;
  try {
    await fn();
  } catch (err) {
    console.warn('Supabase sync warning:', err);
  }
};

export const dbLoadAll = async () => {
  if (!supabase) return null;
  try {
    const [
      settingsRes,
      productsRes,
      routesRes,
      ridersRes,
      customersRes,
      ordersRes,
      subsRes,
      cattleRes,
      yieldsRes,
      feedRes
    ] = await Promise.all([
      supabase.from('farm_settings').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('routes').select('*').order('created_at', { ascending: false }),
      supabase.from('delivery_partners').select('*').order('created_at', { ascending: false }),
      supabase.from('customers').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('inserted_at', { ascending: false }),
      supabase.from('subscriptions').select('*').order('inserted_at', { ascending: false }),
      supabase.from('cattle').select('*').order('created_at', { ascending: false }),
      supabase.from('milk_yield_logs').select('*').order('created_at', { ascending: false }),
      supabase.from('feed_stock').select('*').order('created_at', { ascending: false })
    ]);

    return {
      farmSettings: settingsRes.data?.data as FarmSettings | undefined,
      products: (productsRes.data || []).map((p): Product => ({
        id: p.id,
        name: p.name,
        teluguName: p.telugu_name || undefined,
        category: p.category,
        price: Number(p.price),
        unit: p.unit,
        image: p.image || '',
        description: p.description || '',
        fatPercent: Number(p.fat_percent || 0),
        snfPercent: Number(p.snf_percent || 0),
        shelfLife: p.shelf_life || '',
        inStock: Boolean(p.in_stock),
        stockCount: Number(p.stock_count || 0),
        badges: p.badges || [],
        instantAvailable: Boolean(p.instant_available),
        sizeOptions: p.size_options || undefined
      })),
      routes: (routesRes.data || []).map((r): DeliveryRoute => ({
        id: r.id,
        routeCode: r.route_code,
        routeName: r.route_name,
        agentName: r.agent_name || '',
        agentPhone: r.agent_phone || '',
        totalDeliveries: Number(r.total_deliveries || 0),
        completedDeliveries: Number(r.completed_deliveries || 0),
        totalLiters: Number(r.total_liters || 0),
        status: r.status
      })),
      deliveryPartners: (ridersRes.data || []).map((r): DeliveryPartner => ({
        id: r.id,
        name: r.name,
        phone: r.phone,
        username: r.username,
        password: r.password,
        vehicleNo: r.vehicle_no,
        vehicleType: r.vehicle_type,
        status: r.status,
        assignedRouteId: r.assigned_route_id || undefined,
        assignedRouteIds: Array.isArray(r.assigned_route_ids) ? r.assigned_route_ids : (r.assigned_route_id ? [r.assigned_route_id] : []),
        isSignedIn: Boolean(r.is_signed_in),
        lastActiveAt: r.last_active_at || undefined,
        priority: Number(r.priority ?? 1),
        maxCapacity: Number(r.max_capacity ?? 15),
        rating: Number(r.rating || 5),
        cashInHand: Number(r.cash_in_hand || 0),
        totalDeliveriesCompleted: Number(r.total_deliveries_completed || 0)
      })),
      customers: (customersRes.data || []).map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        password: c.password,
        doorNo: c.door_no,
        streetAddress: c.street_address,
        assignedRouteId: c.assigned_route_id || '',
        routeName: c.route_name || '',
        landmark: c.landmark || '',
        latitude: c.latitude ?? undefined,
        longitude: c.longitude ?? undefined,
        locality: c.locality || '',
        fullDeliveryAddress: c.full_delivery_address || ''
      })),
      orders: (ordersRes.data || []).map((o): Order => ({
        id: o.id,
        type: o.type,
        items: o.items || [],
        totalAmount: Number(o.total_amount),
        customerName: o.customer_name,
        phone: o.phone,
        address: o.address,
        paymentMethod: o.payment_method,
        status: o.status,
        deliveryOtp: o.delivery_otp,
        assignedRouteId: o.assigned_route_id || undefined,
        slot: o.slot || undefined,
        scheduledDate: o.scheduled_date || undefined,
        createdAt: o.created_at,
        estimatedDeliveryTime: o.estimated_delivery_time || undefined,
        deliveryAgent: o.delivery_agent || undefined,
        timeline: o.timeline || []
      })),
      subscriptions: (subsRes.data || []).map((s): Subscription => ({
        id: s.id,
        productId: s.product_id,
        productName: s.product_name,
        productImage: s.product_image || '',
        selectedSize: s.selected_size,
        pricePerDelivery: Number(s.price_per_delivery),
        quantity: Number(s.quantity),
        frequency: s.frequency,
        customDays: s.custom_days || undefined,
        slot: s.slot,
        startDate: s.start_date,
        status: s.status,
        pauseUntil: s.pause_until || undefined,
        address: s.address,
        customerName: s.customer_name,
        phone: s.phone,
        createdAt: s.created_at,
        nextDeliveryDate: s.next_delivery_date,
        deliveriesCompleted: Number(s.deliveries_completed || 0)
      })),
      cattle: (cattleRes.data || []).map((c): Cattle => ({
        id: c.id,
        tagNo: c.tag_no,
        name: c.name,
        type: c.type,
        breed: c.breed,
        ageYears: Number(c.age_years),
        status: c.status,
        dailyYieldLiters: Number(c.daily_yield_liters || 0),
        health: c.health,
        lastVaccinationDate: c.last_vaccination_date || '',
        nextVaccinationDate: c.next_vaccination_date || '',
        lastMilkingTime: c.last_milking_time || undefined,
        notes: c.notes || undefined
      })),
      yieldLogs: (yieldsRes.data || []).map((y): MilkYieldLog => ({
        id: y.id,
        date: y.date,
        session: y.session,
        cowMilkLiters: Number(y.cow_milk_liters || 0),
        buffaloMilkLiters: Number(y.buffalo_milk_liters || 0),
        totalLiters: Number(y.total_liters || 0),
        avgFat: Number(y.avg_fat || 0),
        avgSnf: Number(y.avg_snf || 0),
        dispatchedForDeliveryLiters: Number(y.dispatched_for_delivery_liters || 0),
        allocatedForProcessingLiters: Number(y.allocated_for_processing_liters || 0),
        recordedBy: y.recorded_by || ''
      })),
      feedStock: (feedRes.data || []).map((f): FeedStockItem => ({
        id: f.id,
        name: f.name,
        teluguName: f.telugu_name || undefined,
        category: f.category,
        currentStockKg: Number(f.current_stock_kg || 0),
        dailyUsageKg: Number(f.daily_usage_kg || 0),
        reorderLevelKg: Number(f.reorder_level_kg || 0),
        costPerKg: Number(f.cost_per_kg || 0),
        unit: f.unit || 'Kg'
      }))
    };
  } catch (err) {
    console.warn('Failed to load from Supabase:', err);
    return null;
  }
};

export const dbSaveSettings = (data: FarmSettings) =>
  runSync(async () => {
    await supabase!.from('farm_settings').upsert({ id: 'default', data, updated_at: new Date().toISOString() });
  });

export const dbUpsertProduct = (p: Product) =>
  runSync(async () => {
    await supabase!.from('products').upsert({
      id: p.id,
      name: p.name,
      telugu_name: p.teluguName || null,
      category: p.category,
      price: p.price,
      unit: p.unit,
      image: p.image,
      description: p.description,
      fat_percent: p.fatPercent,
      snf_percent: p.snfPercent,
      shelf_life: p.shelfLife,
      in_stock: p.inStock,
      stock_count: p.stockCount,
      badges: p.badges || [],
      instant_available: p.instantAvailable,
      size_options: p.sizeOptions || []
    });
  });

export const dbDeleteProduct = (id: string) =>
  runSync(async () => {
    await supabase!.from('products').delete().eq('id', id);
  });

export const dbUpsertRoute = (r: DeliveryRoute) =>
  runSync(async () => {
    await supabase!.from('routes').upsert({
      id: r.id,
      route_code: r.routeCode,
      route_name: r.routeName,
      agent_name: r.agentName,
      agent_phone: r.agentPhone,
      total_deliveries: r.totalDeliveries,
      completed_deliveries: r.completedDeliveries,
      total_liters: r.totalLiters,
      status: r.status
    });
  });

export const dbDeleteRoute = (id: string) =>
  runSync(async () => {
    await supabase!.from('routes').delete().eq('id', id);
  });

export const dbUpsertRider = (r: DeliveryPartner) =>
  runSync(async () => {
    await supabase!.from('delivery_partners').upsert({
      id: r.id,
      name: r.name,
      phone: r.phone,
      username: r.username,
      password: r.password || '123',
      vehicle_no: r.vehicleNo,
      vehicle_type: r.vehicleType,
      status: r.status,
      assigned_route_id: r.assignedRouteId || r.assignedRouteIds?.[0] || null,
      assigned_route_ids: r.assignedRouteIds || (r.assignedRouteId ? [r.assignedRouteId] : []),
      is_signed_in: Boolean(r.isSignedIn),
      last_active_at: r.lastActiveAt || null,
      priority: r.priority ?? 1,
      max_capacity: r.maxCapacity ?? 15,
      rating: r.rating,
      cash_in_hand: r.cashInHand,
      total_deliveries_completed: r.totalDeliveriesCompleted
    });
  });

export const dbDeleteRider = (id: string) =>
  runSync(async () => {
    await supabase!.from('delivery_partners').delete().eq('id', id);
  });

export const dbUpsertCustomer = (c: any) =>
  runSync(async () => {
    await supabase!.from('customers').upsert({
      id: c.id,
      name: c.name,
      phone: c.phone,
      password: c.password,
      door_no: c.doorNo,
      street_address: c.streetAddress,
      assigned_route_id: c.assignedRouteId || null,
      route_name: c.routeName || null,
      landmark: c.landmark || null,
      latitude: c.latitude ?? null,
      longitude: c.longitude ?? null,
      locality: c.locality || null,
      full_delivery_address: c.fullDeliveryAddress || null
    });
  });

export const dbUpsertOrder = (o: Order) =>
  runSync(async () => {
    await supabase!.from('orders').upsert({
      id: o.id,
      type: o.type,
      items: o.items,
      total_amount: o.totalAmount,
      customer_name: o.customerName,
      phone: o.phone,
      address: o.address,
      payment_method: o.paymentMethod,
      status: o.status,
      delivery_otp: o.deliveryOtp,
      assigned_route_id: o.assignedRouteId || null,
      slot: o.slot || null,
      scheduled_date: o.scheduledDate || null,
      created_at: o.createdAt,
      estimated_delivery_time: o.estimatedDeliveryTime || null,
      delivery_agent: o.deliveryAgent || null,
      timeline: o.timeline
    });
  });

export const dbDeleteOrder = (id: string) =>
  runSync(async () => {
    await supabase!.from('orders').delete().eq('id', id);
  });

export const dbUpsertSubscription = (s: Subscription) =>
  runSync(async () => {
    await supabase!.from('subscriptions').upsert({
      id: s.id,
      product_id: s.productId,
      product_name: s.productName,
      product_image: s.productImage,
      selected_size: s.selectedSize,
      price_per_delivery: s.pricePerDelivery,
      quantity: s.quantity,
      frequency: s.frequency,
      custom_days: s.customDays || null,
      slot: s.slot,
      start_date: s.startDate,
      status: s.status,
      pause_until: s.pauseUntil || null,
      address: s.address,
      customer_name: s.customerName,
      phone: s.phone,
      created_at: s.createdAt,
      next_delivery_date: s.nextDeliveryDate,
      deliveries_completed: s.deliveriesCompleted
    });
  });

export const dbDeleteSubscription = (id: string) =>
  runSync(async () => {
    await supabase!.from('subscriptions').delete().eq('id', id);
  });

export const dbUpsertCattle = (c: Cattle) =>
  runSync(async () => {
    await supabase!.from('cattle').upsert({
      id: c.id,
      tag_no: c.tagNo,
      name: c.name,
      type: c.type,
      breed: c.breed,
      age_years: c.ageYears,
      status: c.status,
      daily_yield_liters: c.dailyYieldLiters,
      health: c.health,
      last_vaccination_date: c.lastVaccinationDate,
      next_vaccination_date: c.nextVaccinationDate,
      last_milking_time: c.lastMilkingTime || null,
      notes: c.notes || null
    });
  });

export const dbDeleteCattle = (id: string) =>
  runSync(async () => {
    await supabase!.from('cattle').delete().eq('id', id);
  });

export const dbUpsertYieldLog = (y: MilkYieldLog) =>
  runSync(async () => {
    await supabase!.from('milk_yield_logs').upsert({
      id: y.id,
      date: y.date,
      session: y.session,
      cow_milk_liters: y.cowMilkLiters,
      buffalo_milk_liters: y.buffaloMilkLiters,
      total_liters: y.totalLiters,
      avg_fat: y.avgFat,
      avg_snf: y.avgSnf,
      dispatched_for_delivery_liters: y.dispatchedForDeliveryLiters,
      allocated_for_processing_liters: y.allocatedForProcessingLiters,
      recorded_by: y.recordedBy
    });
  });

export const dbDeleteYieldLog = (id: string) =>
  runSync(async () => {
    await supabase!.from('milk_yield_logs').delete().eq('id', id);
  });

export const dbUpsertFeed = (f: FeedStockItem) =>
  runSync(async () => {
    await supabase!.from('feed_stock').upsert({
      id: f.id,
      name: f.name,
      telugu_name: f.teluguName || null,
      category: f.category,
      current_stock_kg: f.currentStockKg,
      daily_usage_kg: f.dailyUsageKg,
      reorder_level_kg: f.reorderLevelKg,
      cost_per_kg: f.costPerKg,
      unit: f.unit
    });
  });

export const dbDeleteFeed = (id: string) =>
  runSync(async () => {
    await supabase!.from('feed_stock').delete().eq('id', id);
  });

export const dbClearAllTables = () =>
  runSync(async () => {
    const tables = [
      'orders',
      'subscriptions',
      'products',
      'delivery_partners',
      'routes',
      'customers',
      'cattle',
      'milk_yield_logs',
      'feed_stock'
    ];
    await Promise.all(tables.map((t) => supabase!.from(t).delete().neq('id', '___never___')));
  });
