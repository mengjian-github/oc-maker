-- Oc Maker D1 schema: contact messages, site events, checkout orders,
-- entitlements, refunds. Applied to preview and production.

CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT,
  payload TEXT,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT,
  path TEXT,
  props TEXT,
  occurred_at TEXT,
  sid TEXT
);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_name ON shipsite_events (name, occurred_at);

CREATE TABLE IF NOT EXISTS shipsite_orders (
  order_id TEXT PRIMARY KEY,
  project_id TEXT,
  mode TEXT,
  tier_id TEXT,
  period TEXT,
  amount_usd REAL,
  currency TEXT,
  status TEXT,
  provider TEXT,
  provider_session_id TEXT,
  provider_customer_id TEXT,
  buyer_email TEXT,
  created_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_shipsite_orders_session ON shipsite_orders (provider_session_id);

CREATE TABLE IF NOT EXISTS shipsite_entitlements (
  id TEXT PRIMARY KEY,
  order_id TEXT,
  tier_id TEXT,
  mode TEXT,
  buyer_email TEXT,
  granted_at TEXT,
  expires_at TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_shipsite_entitlements_order ON shipsite_entitlements (order_id, mode);

CREATE TABLE IF NOT EXISTS shipsite_refunds (
  id TEXT PRIMARY KEY,
  order_id TEXT,
  amount_usd REAL,
  created_at TEXT
);
