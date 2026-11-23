export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  collection: string | null;
  price: number;
  compare_at_price: number | null;
  short_description: string;
  description: string;
  material: string;
  dimensions: string;
  finish: string;
  care: string;
  images: string[];
  badge: string | null;
  rating: number;
  review_count: number;
  featured: boolean;
  stock: number;
  sort_order: number;
}

export interface CartLine {
  id: string;
  quantity: number;
  variant: string | null;
  product: Product;
}

export interface OrderSummary {
  id: string;
  email: string;
  full_name: string;
  address: string;
  city: string;
  postal_code: string;
  country: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  created_at: string;
  items?: { id: string; product_name: string; unit_price: number; quantity: number; variant: string | null }[];
}
