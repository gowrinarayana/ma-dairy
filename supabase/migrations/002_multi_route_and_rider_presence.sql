-- Upgrade for Many-to-Many Routes <-> Riders and Live Rider Presence Telemetry
ALTER TABLE delivery_partners
  ADD COLUMN IF NOT EXISTS assigned_route_ids JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS is_signed_in BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS last_active_at TEXT;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS assigned_route_id TEXT;
