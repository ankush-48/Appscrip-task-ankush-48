CREATE TABLE IF NOT EXISTS categories (
  id text PRIMARY KEY,
  name text NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY,
  title text NOT NULL,
  category_id text NOT NULL REFERENCES categories(id),
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  original_price numeric(10,2),
  image text NOT NULL,
  color text NOT NULL,
  rating numeric(2,1) NOT NULL,
  reviews integer NOT NULL DEFAULT 0,
  sort_order integer NOT NULL DEFAULT 0,
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS products_category_price_idx ON products(category_id, price);
CREATE INDEX IF NOT EXISTS products_price_idx ON products(price);
CREATE INDEX IF NOT EXISTS products_created_idx ON products(created_at DESC);
