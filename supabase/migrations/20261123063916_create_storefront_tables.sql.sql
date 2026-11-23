/*
# Pingint3 e-commerce storefront tables

1. New Tables
- `products` — wooden-product catalog (slug, name, category, collection, price, compare_at_price,
  descriptions, material/dimensions/finish/care, images jsonb, badge, rating, review_count,
  featured, stock, sort_order).
- `carts` — per-device cart, keyed by device_id.
- `cart_items` — cart lines (cart_id FK, product_id FK, quantity, variant), unique per cart+product+variant.
- `wishlist_items` — per-device saved products, unique per device+product.
- `orders` / `order_items` — checkout records tied to a device (contact + address + totals, status).
2. Security
- RLS enabled on all tables. Products are public read; everything else is device-scoped via the
  x-device-id request header so each browser only reaches its own rows.
- Grants limited to the roles/verbs the storefront uses.
3. Notes
- Idempotent; no destructive operations; no auth users involved.
*/

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  category text NOT NULL,
  collection text,
  price numeric(10,2) NOT NULL,
  compare_at_price numeric(10,2),
  short_description text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  material text NOT NULL DEFAULT '',
  dimensions text NOT NULL DEFAULT '',
  finish text NOT NULL DEFAULT '',
  care text NOT NULL DEFAULT '',
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  badge text,
  rating numeric(2,1) NOT NULL DEFAULT 4.8,
  review_count int NOT NULL DEFAULT 0,
  featured boolean NOT NULL DEFAULT false,
  stock int NOT NULL DEFAULT 12,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id uuid NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity int NOT NULL DEFAULT 1 CHECK (quantity > 0 AND quantity < 100),
  variant text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cart_id, product_id, variant)
);

CREATE TABLE IF NOT EXISTS wishlist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text NOT NULL,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (device_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text NOT NULL,
  email text NOT NULL,
  full_name text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  postal_code text NOT NULL,
  country text NOT NULL,
  phone text,
  subtotal numeric(10,2) NOT NULL,
  shipping numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'confirmed',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  unit_price numeric(10,2) NOT NULL,
  quantity int NOT NULL DEFAULT 1,
  variant text
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured) WHERE featured;
CREATE INDEX IF NOT EXISTS idx_cart_items_cart ON cart_items(cart_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_device ON wishlist_items(device_id);
CREATE INDEX IF NOT EXISTS idx_orders_device ON orders(device_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_products" ON products;
CREATE POLICY "public_read_products" ON products
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "device_select_carts" ON carts;
CREATE POLICY "device_select_carts" ON carts
FOR SELECT TO anon, authenticated
USING (device_id = current_setting('request.headers', true)::json->>'x-device-id');

DROP POLICY IF EXISTS "device_insert_carts" ON carts;
CREATE POLICY "device_insert_carts" ON carts
FOR INSERT TO anon, authenticated
WITH CHECK (device_id = current_setting('request.headers', true)::json->>'x-device-id');

DROP POLICY IF EXISTS "device_update_carts" ON carts;
CREATE POLICY "device_update_carts" ON carts
FOR UPDATE TO anon, authenticated
USING (device_id = current_setting('request.headers', true)::json->>'x-device-id')
WITH CHECK (device_id = current_setting('request.headers', true)::json->>'x-device-id');

DROP POLICY IF EXISTS "device_delete_carts" ON carts;
CREATE POLICY "device_delete_carts" ON carts
FOR DELETE TO anon, authenticated
USING (device_id = current_setting('request.headers', true)::json->>'x-device-id');

DROP POLICY IF EXISTS "device_select_cart_items" ON cart_items;
CREATE POLICY "device_select_cart_items" ON cart_items
FOR SELECT TO anon, authenticated
USING (
  EXISTS (
    SELECT 1 FROM carts
    WHERE carts.id = cart_items.cart_id
      AND carts.device_id = current_setting('request.headers', true)::json->>'x-device-id'
  )
);

DROP POLICY IF EXISTS "device_insert_cart_items" ON cart_items;
CREATE POLICY "device_insert_cart_items" ON cart_items
FOR INSERT TO anon, authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM carts
    WHERE carts.id = cart_items.cart_id
      AND carts.device_id = current_setting('request.headers', true)::json->>'x-device-id'
  )
);

DROP POLICY IF EXISTS "device_update_cart_items" ON cart_items;
CREATE POLICY "device_update_cart_items" ON cart_items
FOR UPDATE TO anon, authenticated
USING (
  EXISTS (
    SELECT 1 FROM carts
    WHERE carts.id = cart_items.cart_id
      AND carts.device_id = current_setting('request.headers', true)::json->>'x-device-id'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM carts
    WHERE carts.id = cart_items.cart_id
      AND carts.device_id = current_setting('request.headers', true)::json->>'x-device-id'
  )
);

DROP POLICY IF EXISTS "device_delete_cart_items" ON cart_items;
CREATE POLICY "device_delete_cart_items" ON cart_items
FOR DELETE TO anon, authenticated
USING (
  EXISTS (
    SELECT 1 FROM carts
    WHERE carts.id = cart_items.cart_id
      AND carts.device_id = current_setting('request.headers', true)::json->>'x-device-id'
  )
);

DROP POLICY IF EXISTS "device_select_wishlist" ON wishlist_items;
CREATE POLICY "device_select_wishlist" ON wishlist_items
FOR SELECT TO anon, authenticated
USING (device_id = current_setting('request.headers', true)::json->>'x-device-id');

DROP POLICY IF EXISTS "device_insert_wishlist" ON wishlist_items;
CREATE POLICY "device_insert_wishlist" ON wishlist_items
FOR INSERT TO anon, authenticated
WITH CHECK (device_id = current_setting('request.headers', true)::json->>'x-device-id');

DROP POLICY IF EXISTS "device_delete_wishlist" ON wishlist_items;
CREATE POLICY "device_delete_wishlist" ON wishlist_items
FOR DELETE TO anon, authenticated
USING (device_id = current_setting('request.headers', true)::json->>'x-device-id');

DROP POLICY IF EXISTS "device_select_orders" ON orders;
CREATE POLICY "device_select_orders" ON orders
FOR SELECT TO anon, authenticated
USING (device_id = current_setting('request.headers', true)::json->>'x-device-id');

DROP POLICY IF EXISTS "device_insert_orders" ON orders;
CREATE POLICY "device_insert_orders" ON orders
FOR INSERT TO anon, authenticated
WITH CHECK (device_id = current_setting('request.headers', true)::json->>'x-device-id');

DROP POLICY IF EXISTS "device_select_order_items" ON order_items;
CREATE POLICY "device_select_order_items" ON order_items
FOR SELECT TO anon, authenticated
USING (
  EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = order_items.order_id
      AND orders.device_id = current_setting('request.headers', true)::json->>'x-device-id'
  )
);

DROP POLICY IF EXISTS "device_insert_order_items" ON order_items;
CREATE POLICY "device_insert_order_items" ON order_items
FOR INSERT TO anon, authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = order_items.order_id
      AND orders.device_id = current_setting('request.headers', true)::json->>'x-device-id'
  )
);

GRANT SELECT ON products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON carts TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON cart_items TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON wishlist_items TO anon, authenticated;
GRANT SELECT, INSERT (email, full_name, address, city, postal_code, country, phone, subtotal, shipping, total) ON orders TO anon, authenticated;
GRANT SELECT, INSERT (order_id, product_id, product_name, unit_price, quantity, variant) ON order_items TO anon, authenticated;
