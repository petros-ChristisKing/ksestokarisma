export type ShopStatus = "pending" | "approved" | "suspended";

export interface Town {
  id: number;
  name: string;
  region: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Shop {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  address: string;
  town_id: number;
  phone: string;
  opening_hours: string | null;
  photo_path: string | null;
  status: ShopStatus;
  is_founding: boolean;
  free_until: string | null;
  approved_at: string | null;
  created_at: string;
  town?: { name: string } | null;
}

export interface Product {
  id: string;
  shop_id: string;
  category_id: number;
  title: string;
  description: string | null;
  photo_paths: string[];
  old_price: number;
  new_price: number;
  discount_pct: number | null;
  quantity: number | null;
  ends_at: string;
  is_hidden: boolean;
  removed_by_admin: boolean;
  created_at: string;
}

export interface ProductCardData {
  id: string;
  title: string;
  photo_paths: string[];
  old_price: number;
  new_price: number;
  discount_pct: number | null;
  ends_at: string;
  shop: { id: string; name: string; town: { name: string } | null } | null;
}
