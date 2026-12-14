import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Sin credenciales configuradas, la app funciona en Modo Demo sin base de datos.
export const supabase: SupabaseClient = url && anon
  ? createClient(url, anon, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : (null as unknown as SupabaseClient);

export const hasSupabase = !!(url && anon);

export type Listing = {
  id: string;
  seller_id: string | null;
  material: 'melamina' | 'calzado' | 'cana' | 'sandia' | 'arroz' | 'otro';
  other: string | null;
  qty: number;
  unit: string | null;
  size: string | null;
  price_cents: number;
  zone: string;
  status: 'activa' | 'reservada' | 'vendida';
  created_at: string;
  lot_min: number | null;
  lot_total: number | null;
  quality: string | null;
  freight_share_cents: number | null;
  available_until: string | null;
  recurring: string | null;
  photos: string[] | null;
  quality_check: Record<string, boolean> | null;
  unit_validated: boolean | null;
};

export type TimelineStep = {
  step: number;
  label: string;
  at: string | null;
};

export type Order = {
  id: string;
  listing_id: string | null;
  buyer_id: string;
  seller_id: string | null;
  title: string;
  price_cents: number;
  fee_cents: number;
  freight_cents: number;
  total_cents: number;
  status: 'creado' | 'cotizado' | 'pagado' | 'transporte' | 'entregado' | 'confirmado' | 'liberado';
  created_at: string;
  qty_sold: number | null;
  subtotal_cents: number | null;
  receipt_url: string | null;
  receipt_kind: string | null;
  deposit_at: string | null;
  tracking_code: string | null;
  timeline: TimelineStep[] | null;
};

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: 'user' | 'carrier' | 'admin';
  verified: boolean;
  doc_type: string | null;
  doc_number: string | null;
  org_name: string | null;
  buyer_verified: boolean | null;
  seller_verified: boolean | null;
};

export type OrderEvent = {
  id: string;
  order_id: string;
  step: number;
  label: string;
  occurred_at: string;
  note: string | null;
};
