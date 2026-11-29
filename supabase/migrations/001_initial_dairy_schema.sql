-- MA Dairy Farms Enterprise Schema
-- Run via Supabase SQL / Migrations

CREATE TABLE IF NOT EXISTS farm_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  telugu_name TEXT,
  category TEXT NOT NULL,
  price NUMERIC NOT NULL,
  unit TEXT NOT NULL,
  image TEXT,
  description TEXT,
  fat_percent NUMERIC DEFAULT 0,
  snf_percent NUMERIC DEFAULT 0,
  shelf_life TEXT,
  in_stock BOOLEAN DEFAULT TRUE,
  stock_count INTEGER DEFAULT 0,
  badges JSONB DEFAULT '[]'::jsonb,
  instant_available BOOLEAN DEFAULT TRUE,
  size_options JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS routes (
  id TEXT PRIMARY KEY,
  route_code TEXT NOT NULL,
  route_name TEXT NOT NULL,
  agent_name TEXT DEFAULT '',
  agent_phone TEXT DEFAULT '',
  total_deliveries INTEGER DEFAULT 0,
  completed_deliveries INTEGER DEFAULT 0,
  total_liters NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS delivery_partners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  vehicle_no TEXT NOT NULL,
  vehicle_type TEXT NOT NULL DEFAULT 'van',
  status TEXT NOT NULL DEFAULT 'active',
  assigned_route_id TEXT,
  rating NUMERIC DEFAULT 5.0,
  cash_in_hand NUMERIC DEFAULT 0,
  total_deliveries_completed INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  door_no TEXT NOT NULL,
  street_address TEXT NOT NULL,
  assigned_route_id TEXT,
  route_name TEXT,
  landmark TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  locality TEXT,
  full_delivery_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_amount NUMERIC NOT NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'placed',
  delivery_otp TEXT NOT NULL,
  slot TEXT,
  scheduled_date TEXT,
  created_at TEXT NOT NULL,
  estimated_delivery_time TEXT,
  delivery_agent JSONB,
  timeline JSONB NOT NULL DEFAULT '[]'::jsonb,
  inserted_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  product_image TEXT,
  selected_size TEXT NOT NULL,
  price_per_delivery NUMERIC NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  frequency TEXT NOT NULL,
  custom_days JSONB,
  slot TEXT NOT NULL,
  start_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  pause_until TEXT,
  address TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TEXT NOT NULL,
  next_delivery_date TEXT NOT NULL,
  deliveries_completed INTEGER DEFAULT 0,
  inserted_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cattle (
  id TEXT PRIMARY KEY,
  tag_no TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  breed TEXT NOT NULL,
  age_years NUMERIC NOT NULL,
  status TEXT NOT NULL,
  daily_yield_liters NUMERIC DEFAULT 0,
  health TEXT NOT NULL DEFAULT 'healthy',
  last_vaccination_date TEXT,
  next_vaccination_date TEXT,
  last_milking_time TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS milk_yield_logs (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  session TEXT NOT NULL,
  cow_milk_liters NUMERIC DEFAULT 0,
  buffalo_milk_liters NUMERIC DEFAULT 0,
  total_liters NUMERIC DEFAULT 0,
  avg_fat NUMERIC DEFAULT 0,
  avg_snf NUMERIC DEFAULT 0,
  dispatched_for_delivery_liters NUMERIC DEFAULT 0,
  allocated_for_processing_liters NUMERIC DEFAULT 0,
  recorded_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS feed_stock (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  telugu_name TEXT,
  category TEXT NOT NULL,
  current_stock_kg NUMERIC DEFAULT 0,
  daily_usage_kg NUMERIC DEFAULT 0,
  reorder_level_kg NUMERIC DEFAULT 0,
  cost_per_kg NUMERIC DEFAULT 0,
  unit TEXT DEFAULT 'Kg',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security with open app policies for seamless frontend sync
ALTER TABLE farm_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cattle ENABLE ROW LEVEL SECURITY;
ALTER TABLE milk_yield_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE feed_stock ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'farm_settings', 'products', 'routes', 'delivery_partners',
    'customers', 'orders', 'subscriptions', 'cattle',
    'milk_yield_logs', 'feed_stock'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Allow full access for app" ON %I;', t);
    EXECUTE format('CREATE POLICY "Allow full access for app" ON %I FOR ALL USING (true) WITH CHECK (true);', t);
  END LOOP;
END $$;
