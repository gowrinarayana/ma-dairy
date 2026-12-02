-- Add priority rank and max_capacity to delivery_partners
ALTER TABLE delivery_partners
  ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS max_capacity INTEGER DEFAULT 15;
