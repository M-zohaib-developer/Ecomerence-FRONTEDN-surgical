/*
# Reviews and newsletter subscribers

1. New Tables
- `reviews` — customer reviews attached to products:
  - `id` (uuid, primary key)
  - `product_id` (uuid, FK -> products ON DELETE CASCADE)
  - `author` (text), `rating` (int 1-5), `title` (text, nullable), `body` (text)
  - `created_at` (timestamptz)
- `newsletter_subscribers` — email capture from the homepage letter block:
  - `email` (text, primary key) — one subscription per address
  - `created_at` (timestamptz)
2. Security
- RLS enabled on both tables.
- `reviews`: public read (anyone can see reviews); inserts only for authenticated customers
  who are signed in. Grants: SELECT for anon+authenticated, INSERT for authenticated.
- `newsletter_subscribers`: anyone can subscribe (insert), only reads happen server-side.
  Grant INSERT for anon+authenticated; no public read grant, no SELECT policy.
3. Notes
- Idempotent; no destructive changes.
*/

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  author text NOT NULL,
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title text,
  body text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_reviews" ON reviews;
CREATE POLICY "public_read_reviews" ON reviews
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "customer_write_reviews" ON reviews;
CREATE POLICY "customer_write_reviews" ON reviews
FOR INSERT TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "anyone_subscribe" ON newsletter_subscribers;
CREATE POLICY "anyone_subscribe" ON newsletter_subscribers
FOR INSERT TO anon, authenticated
WITH CHECK (true);

GRANT SELECT ON reviews TO anon, authenticated;
GRANT INSERT ON reviews TO authenticated;
GRANT INSERT ON newsletter_subscribers TO anon, authenticated;
