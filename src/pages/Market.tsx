import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, PackageSearch } from 'lucide-react';
import { supabase, hasSupabase, type Listing } from '@/lib/supabase';
import { MATERIAL_LABELS, MATERIAL_OPTIONS } from '@/lib/format';
import ListingCard from '@/components/ListingCard';
import ListingDetail from '@/components/ListingDetail';
import type { Page } from '@/components/Header';

type Props = { onNavigate: (p: Page) => void };

// Publicaciones de ejemplo (solo se usan si no hay conexión a la base de datos)
const DEMO_LISTINGS: Listing[] = [
  {
    id: 'demo-1', seller_id: null, material: 'sandia', other: 'Descarte de sandía para alimento animal',
    qty: 40, unit: 'jabas', size: null, price_cents: 8000, zone: 'Virú, La Libertad', status: 'activa',
    created_at: new Date().toISOString(), lot_min: 10, lot_total: 40, quality: 'Descarte fresco del día',
    freight_share_cents: 200, available_until: new Date(Date.now() + 5 * 86400000).toISOString(),
    recurring: null, photos: ['https://images.pexels.com/photos/4750274/pexels-photo-4750274.jpeg'],
    quality_check: null, unit_validated: true,
  },
  {
    id: 'demo-2', seller_id: null, material: 'calzado', other: 'Retazos de cuero para artesanía',
    qty: 120, unit: 'kg', size: null, price_cents: 18000, zone: 'El Porvenir, Trujillo', status: 'activa',
    created_at: new Date().toISOString(), lot_min: 20, lot_total: 120, quality: 'Retazos limpios, sin tratar',
    freight_share_cents: 150, available_until: null, recurring: null,
    photos: ['https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg'],
    quality_check: null, unit_validated: true,
  },
];

export default function Market({ onNavigate }: Props) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [material, setMaterial] = useState('all');
  const [selected, setSelected] = useState<Listing | null>(null);

  useEffect(() => {
    if (!hasSupabase) {
      setListings(DEMO_LISTINGS);
      setLoading(false);
      return;
    }
    supabase
      .from('listings')
      .select('*')
      .eq('status', 'activa')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setListings((data as Listing[]) ?? []);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    return listings.filter((l) => {
      if (material !== 'all' && l.material !== material) return false;
      if (query) {
        const q = query.toLowerCase();
        const hay = `${MATERIAL_LABELS[l.material]} ${l.other ?? ''} ${l.zone} ${l.size ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, query, material]);

  return (
    <div className="section py-8 sm:py-12">
      <h1 className="font-sora text-3xl font-bold text-ink dark:text-brand-50">Mercado</h1>
      <p className="mt-2 text-muted dark:text-brand-200">Explora los sobrantes en buen estado disponibles ahora.</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted dark:text-brand-200" />
          <input
            className="input pl-10"
            placeholder="Buscar material, zona o medida…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="relative sm:w-64">
          <SlidersHorizontal className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted dark:text-brand-200" />
          <select
            className="input pl-10"
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
          >
            <option value="all">Todos los materiales</option>
            {MATERIAL_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <p className="text-muted dark:text-brand-200">Cargando publicaciones…</p>
        ) : filtered.length === 0 ? (
          <div className="card text-center">
            <PackageSearch className="mx-auto h-10 w-10 text-muted dark:text-brand-200" />
            <p className="mt-3 font-medium text-ink dark:text-brand-50">No hay publicaciones que coincidan</p>
            <p className="mt-1 text-sm text-muted dark:text-brand-200">Prueba con otro material o limpia la búsqueda.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((l) => (
              <ListingCard key={l.id} listing={l} onClick={() => setSelected(l)} />
            ))}
          </div>
        )}
      </div>

      {selected && (
        <ListingDetail listing={selected} onClose={() => setSelected(null)} onNavigate={onNavigate} />
      )}
    </div>
  );
}
