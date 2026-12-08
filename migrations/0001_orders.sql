CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  request_hash TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  courier TEXT NOT NULL CHECK (courier IN ('grab', 'sicepat')),
  items TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_shipping',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
