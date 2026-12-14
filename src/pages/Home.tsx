import { useEffect, useState } from 'react';
import {
  ShieldCheck, CreditCard, Truck, Lock, ArrowRight, Repeat, Leaf, TrendingUp, HandHeart,
  PackageSearch, MapPin, Layers, ChevronDown, Truck as TruckIcon, BadgeCheck, CalendarClock,
  Store, ShoppingBag, MessageCircle, Wallet, FileText, PlayCircle,
} from 'lucide-react';
import { supabase, type Listing } from '@/lib/supabase';
import {
  formatSoles, formatDateLima, tieredFeeCents, feeTierLabel, MATERIAL_EMOJI, MATERIAL_LABELS,
} from '@/lib/format';
import { useDemo, DEMO_SCENARIOS, waLink } from '@/context/DemoContext';
import { useAuth } from '@/context/AuthContext';
import type { Page } from '@/components/Header';
import ListingCard from '@/components/ListingCard';
import ListingDetail from '@/components/ListingDetail';
import { hasSupabase } from '@/lib/supabase';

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

type Props = { onNavigate: (p: Page) => void };

const RUBRO_EXAMPLES = [
  {
    material: 'calzado',
    title: 'Cuero y calzado',
    text: 'Retazos y descartes de taller, por kg.',
    photo: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg',
    unit: 'kg',
  },
  {
    material: 'melamina',
    title: 'Melamina y tableros',
    text: 'Recortes de planchas, por plancha o metros.',
    photo: 'https://images.pexels.com/photos/2796250/pexels-photo-2796250.jpeg',
    unit: 'planchas',
  },
  {
    material: 'sandia',
    title: 'Agro y cosecha',
    text: 'Descarte de cosecha por jabas o sacos.',
    photo: 'https://images.pexels.com/photos/4750274/pexels-photo-4750274.jpeg',
    unit: 'jabas',
  },
  {
    material: 'arroz',
    title: 'Arroz y alimento animal',
    text: 'Cascarilla y quebrado, por sacos.',
    photo: 'https://images.pexels.com/photos/7420278/pexels-photo-7420278.jpeg',
    unit: 'sacos',
  },
];

export default function Home({ onNavigate }: Props) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Listing | null>(null);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const { role, setRole } = useDemo();
  const { enterDemo, isDemo } = useAuth();

  useEffect(() => {
    if (!hasSupabase) {
      // Sin conexión a la base: publicaciones de ejemplo para la demostración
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

  const zones = new Set(listings.map((l) => l.zone)).size;
  const materials = new Set(listings.map((l) => l.material)).size;
  const demo = DEMO_SCENARIOS[role];

  const features = [
    { icon: BadgeCheck, title: 'Vendedor y Comprador Verificados', text: 'Validación de RUC/DNI y taller/empresa con insignias visibles.' },
    { icon: ShieldCheck, title: 'Producto verificado al publicar', text: 'Checklist de calidad, fotos reales y unidad validada por rubro.' },
    { icon: CreditCard, title: 'Pago asegurado en custodia', text: 'El pago se retiene hasta confirmar entrega y conformidad.' },
    { icon: Truck, title: 'Flete compartido integrado', text: 'Subtotal + flete compartido = total final, transparente.' },
  ];

  const steps = [
    'Se publica y verifica el sobrante',
    'Se empareja con un comprador verificado',
    'Pago asegurado en custodia',
    'Recojo, verificación y tránsito',
    'Entrega, conformidad y fondos liberados',
  ];

  const rewards = [
    { icon: TrendingUp, title: 'Recupera costo', text: 'Convierte sobrantes en ingresos.' },
    { icon: Leaf, title: 'Menos desperdicio', text: 'Evita que material útil termine en el relleno.' },
    { icon: Repeat, title: 'Economía circular', text: 'Cierra el ciclo de producción.' },
    { icon: HandHeart, title: 'Comunidad local', text: 'Conecta a productores de Trujillo y La Libertad.' },
  ];

  const faqs = [
    { q: '¿Tengo que pagar para publicar?', a: 'No. Publicar es gratis. La comisión es escalonada según volumen: 8% (lote pequeño), 6%, 4% y 3% (lote mayorista).' },
    { q: '¿Puedo comprar una parte del lote?', a: 'Sí. Cada publicación define un lote mínimo y un lote total; compras la cantidad que quieras dentro de ese rango.' },
    { q: '¿Cómo se ve el precio total?', a: 'En la ficha y en Mi pedido verás: Subtotal del lote + Flete compartido = Total final, sin sorpresas.' },
    { q: '¿Cómo se aseguran los pagos?', a: 'El pago queda en custodia (Pago Asegurado) hasta que el comprador da conformidad. Recién entonces se liberan los fondos al vendedor.' },
    { q: '¿Hay seguimiento del pedido?', a: 'Sí, un rastreador tipo Olva dentro de la web: Pago asegurado → Recojo → En tránsito → Entregado → Fondos liberados, con fecha y hora por hito.' },
    { q: '¿Puedo pedir ayuda por WhatsApp?', a: 'Sí. El botón flotante de WhatsApp conecta con asistencia, publicación asistida y soporte directo con tu código de pedido.' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-ink text-white dark:bg-brand-900 dark:border-b dark:border-brand-700">
        <div className="section py-16 sm:py-24">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-accent px-3 py-1 text-xs font-bold text-ink">
            Versión V3 · Verificación, transparencia y seguimiento
          </span>
          <h1 className="mt-4 font-sora text-3xl font-bold leading-tight sm:text-5xl">
            Descubre el valor en tus sobrantes
          </h1>
          <p className="mt-4 max-w-xl text-base text-brand-100 dark:text-brand-200">
            ReUsApp conecta a los productores de Trujillo y La Libertad que tienen retazos, recortes y descartes
            en buen estado con quienes pueden darles una segunda vida. Con vendedores verificados, pago asegurado
            y seguimiento en tiempo real.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {!isDemo && (
              <button onClick={() => { enterDemo(); onNavigate('market'); }} className="btn-accent">
                <PlayCircle className="h-4 w-4" /> Probar en Modo Demo (Sin registro)
              </button>
            )}
            <button onClick={() => onNavigate('auth')} className="btn-outline !border-brand-600 !bg-transparent !text-brand-50 hover:!bg-brand-800">
              Regístrate para comprar o vender <ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={() => onNavigate('auth')} className="btn-outline !border-brand-600 !bg-transparent !text-brand-50 hover:!bg-brand-800">
              Registrarse como transportista
            </button>
            <button onClick={() => onNavigate('market')} className="btn-ghost !text-brand-50 hover:!bg-brand-800">
              Explora el mercado
            </button>
          </div>
        </div>
      </section>

      {/* Demo en vivo: pestañas Vendedor/Comprador */}
      <section className="section py-12">
        <h2 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">Demostración en tiempo real</h2>
        <p className="mt-2 text-muted dark:text-brand-200">
          Cambia entre Vista Vendedor y Vista Comprador para ver cómo actúa cada rol con casos reales de Trujillo.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {([
            { r: 'vendedor' as const, label: 'Vista Vendedor (Demo en vivo)', icon: Store },
            { r: 'comprador' as const, label: 'Vista Comprador (Demo en vivo)', icon: ShoppingBag },
          ]).map((t) => (
            <button
              key={t.r}
              onClick={() => { setRole(t.r); onNavigate('orders'); }}
              className={`card text-left transition ${
                role === t.r ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-700/40' : ''
              }`}
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500 text-white">
                <t.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 font-sora font-semibold text-ink dark:text-brand-50">{t.label}</h3>
              <p className="mt-1 text-xs text-muted dark:text-brand-200">
                {t.r === 'vendedor' ? 'Taller de calzado/cuero vendiendo retazos por kg' : 'Agroexportadora/fundo vendiendo descarte de cosecha por jabas'}
              </p>
            </button>
          ))}
        </div>
        <div className="mt-4 card bg-brand-50/60 dark:bg-brand-700/40">
          <p className="text-sm font-semibold text-ink dark:text-brand-50">{demo.title}</p>
          <p className="text-xs text-muted dark:text-brand-200">{demo.org} · {demo.doc}</p>
          <p className="mt-1 text-xs text-muted dark:text-brand-200">{demo.liquidacion}</p>
        </div>
      </section>

      {/* Ejemplos/fotos por rubro */}
      <section className="section py-14">
        <h2 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">Ejemplos por rubro</h2>
        <p className="mt-2 text-muted dark:text-brand-200">Fotos reales de sobrantes en buen estado, con su unidad de venta.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RUBRO_EXAMPLES.map((r) => (
            <button
              key={r.material}
              onClick={() => onNavigate('market')}
              className="card group overflow-hidden !p-0 text-left transition hover:border-brand-300 dark:hover:border-brand-500"
            >
              <img src={r.photo} alt={r.title} className="h-36 w-full object-cover" loading="lazy" />
              <div className="p-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{MATERIAL_EMOJI[r.material]}</span>
                  <h3 className="font-sora font-semibold text-ink dark:text-brand-50">{r.title}</h3>
                </div>
                <p className="mt-1 text-sm text-muted dark:text-brand-200">{r.text}</p>
                <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-700 dark:text-brand-50">
                  Unidad: {r.unit}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* La forma antigua */}
      <section className="section py-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 dark:text-lime-accent">La forma antigua</p>
        <p className="mt-3 font-sora text-2xl font-bold text-muted dark:text-brand-200 sm:text-3xl">
          Producir. Acumular. Desechar.
        </p>
      </section>

      {/* El cambio */}
      <section className="section pb-14">
        <div className="rounded-2xl bg-brand-50 p-8 text-center dark:bg-brand-800/50">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 dark:text-lime-accent">El cambio</p>
          <p className="mt-3 font-sora text-xl font-semibold text-ink dark:text-brand-50 sm:text-2xl">
            Dejar de pasar por una línea y empezar a girar en un bucle.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3 text-brand-600 dark:text-lime-accent">
            <span className="font-sora text-sm font-medium">Producir</span>
            <ArrowRight className="h-4 w-4" />
            <span className="font-sora text-sm font-medium">Sobrante</span>
            <ArrowRight className="h-4 w-4" />
            <span className="font-sora text-sm font-medium">Reusa</span>
            <Repeat className="h-5 w-5" />
          </div>
        </div>
      </section>

      {/* Qué es ReUsApp */}
      <section className="section py-14">
        <h2 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">Qué es ReUsApp V3</h2>
        <p className="mt-2 text-muted dark:text-brand-200">El intermediario de confianza entre sobrantes e insumos.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-700 dark:text-lime-accent">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-sora font-semibold text-ink dark:text-brand-50">{f.title}</h3>
              <p className="mt-1 text-sm text-muted dark:text-brand-200">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contadores */}
      <section className="section py-14">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card text-center">
            <PackageSearch className="mx-auto h-7 w-7 text-brand-600 dark:text-lime-accent" />
            <p className="mt-3 font-sora text-4xl font-bold text-ink dark:text-brand-50">
              {loading ? '…' : listings.length}
            </p>
            <p className="text-sm text-muted dark:text-brand-200">Publicaciones activas</p>
          </div>
          <div className="card text-center">
            <MapPin className="mx-auto h-7 w-7 text-brand-600 dark:text-lime-accent" />
            <p className="mt-3 font-sora text-4xl font-bold text-ink dark:text-brand-50">
              {loading ? '…' : zones}
            </p>
            <p className="text-sm text-muted dark:text-brand-200">Zonas con oferta</p>
          </div>
          <div className="card text-center">
            <Layers className="mx-auto h-7 w-7 text-brand-600 dark:text-lime-accent" />
            <p className="mt-3 font-sora text-4xl font-bold text-ink dark:text-brand-50">
              {loading ? '…' : materials}
            </p>
            <p className="text-sm text-muted dark:text-brand-200">Tipos de material</p>
          </div>
        </div>
      </section>

      {/* Agro y cosecha con "disponible hasta" */}
      <section className="section py-14">
        <h2 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">Agro y cosecha</h2>
        <p className="mt-2 text-muted dark:text-brand-200">Descartes de cosecha disponibles por jabas o sacos, con fecha límite.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings
            .filter((l) => l.material === 'sandia' || l.material === 'cana' || l.material === 'arroz')
            .slice(0, 3)
            .map((l) => (
              <ListingCard key={l.id} listing={l} onClick={() => setSelected(l)} />
            ))}
        </div>
      </section>

      {/* De principio a fin */}
      <section className="section py-14">
        <h2 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">Un sobrante, de principio a fin</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {steps.map((s, i) => (
            <div key={s} className="card">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-500 font-sora text-sm font-bold text-white">
                {i + 1}
              </span>
              <p className="mt-3 text-sm font-medium text-ink dark:text-brand-50">{s}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recompensa */}
      <section className="section py-14">
        <h2 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">La recompensa</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rewards.map((r) => (
            <div key={r.title} className="card">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-lime-soft text-ink">
                <r.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-sora font-semibold text-ink dark:text-brand-50">{r.title}</h3>
              <p className="mt-1 text-sm text-muted dark:text-brand-200">{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ya a la venta */}
      <section className="section py-14">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">Ya a la venta</h2>
          <button onClick={() => onNavigate('market')} className="btn-ghost !px-2 text-sm">
            Ver todo <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        {loading ? (
          <p className="mt-6 text-muted dark:text-brand-200">Cargando publicaciones…</p>
        ) : listings.length === 0 ? (
          <p className="mt-6 text-muted dark:text-brand-200">Aún no hay publicaciones activas. ¡Sé el primero en publicar!</p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.slice(0, 6).map((l) => (
              <ListingCard key={l.id} listing={l} onClick={() => setSelected(l)} />
            ))}
          </div>
        )}
      </section>

      {/* Precio claro con flete compartido y comisión escalonada */}
      <section className="section py-14">
        <div className="card">
          <h2 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">Compra con el precio claro</h2>
          <p className="mt-2 text-sm text-muted dark:text-brand-200">Ejemplo de un pedido de S/ 120.00 (lote parcial)</p>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-edge text-left dark:border-brand-700">
                  <th className="pb-2 font-semibold text-ink dark:text-brand-50">Concepto</th>
                  <th className="pb-2 text-right font-semibold text-ink dark:text-brand-50">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-edge dark:divide-brand-700">
                <tr>
                  <td className="py-3 text-muted dark:text-brand-200">Subtotal del lote seleccionado</td>
                  <td className="py-3 text-right font-medium text-ink dark:text-brand-50">{formatSoles(12000)}</td>
                </tr>
                <tr>
                  <td className="py-3 text-muted dark:text-brand-200">Comisión ReUsApp ({feeTierLabel(12000)})</td>
                  <td className="py-3 text-right font-medium text-ink dark:text-brand-50">{formatSoles(tieredFeeCents(12000))}</td>
                </tr>
                <tr>
                  <td className="py-3 text-muted dark:text-brand-200">Flete compartido estimado</td>
                  <td className="py-3 text-right font-medium text-ink dark:text-brand-50">{formatSoles(1500)}</td>
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-ink dark:text-brand-50">Total con flete compartido</td>
                  <td className="py-3 text-right font-sora font-bold text-brand-600 dark:text-lime-accent">
                    {formatSoles(12000 + tieredFeeCents(12000) + 1500)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-lime-soft/60 px-3 py-1.5 text-xs font-semibold text-ink dark:bg-lime-accent/20 dark:text-brand-50">
            <Wallet className="h-3.5 w-3.5" /> Recibirás S/ {((12000 - tieredFeeCents(12000)) / 100).toFixed(2)} al liberarse el pago.
          </p>
        </div>
      </section>

      {/* Certeza de cobro */}
      <section className="section py-14">
        <div className="card">
          <h2 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">Certeza de cobro y comprobante</h2>
          <p className="mt-2 text-sm text-muted dark:text-brand-200">Tanto en la ficha como en Mi pedido.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="card">
              <ShieldCheck className="h-7 w-7 text-brand-600 dark:text-lime-accent" />
              <h3 className="mt-3 font-sora font-semibold text-ink dark:text-brand-50">Pago Asegurado</h3>
              <p className="mt-1 text-sm text-muted dark:text-brand-200">El pago queda en custodia hasta la conformidad.</p>
            </div>
            <div className="card">
              <Wallet className="h-7 w-7 text-brand-600 dark:text-lime-accent" />
              <h3 className="mt-3 font-sora font-semibold text-ink dark:text-brand-50">Depósito programado</h3>
              <p className="mt-1 text-sm text-muted dark:text-brand-200">Fecha exacta de depósito al vendedor.</p>
            </div>
            <div className="card">
              <FileText className="h-7 w-7 text-brand-600 dark:text-lime-accent" />
              <h3 className="mt-3 font-sora font-semibold text-ink dark:text-brand-50">Comprobante</h3>
              <p className="mt-1 text-sm text-muted dark:text-brand-200">Boleta, factura o constancia descargable.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Misión */}
      <section className="section py-14">
        <div className="rounded-2xl bg-brand-500 p-8 text-center text-white dark:bg-brand-600">
          <h2 className="font-sora text-2xl font-bold sm:text-3xl">Nuestra misión</h2>
          <p className="mx-auto mt-3 max-w-2xl text-brand-50">
            Reducir el desperdicio productivo en Trujillo y La Libertad dando valor económico y ambiental
            a los sobrantes en buen estado, con un marketplace transparente y seguro.
          </p>
        </div>
      </section>

      {/* Transportistas */}
      <section className="section py-14">
        <div className="card flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <TruckIcon className="h-8 w-8 text-brand-600 dark:text-lime-accent" />
            <h2 className="mt-3 font-sora text-2xl font-bold text-ink dark:text-brand-50">¿Tienes camioneta o camión?</h2>
            <p className="mt-2 max-w-xl text-sm text-muted dark:text-brand-200">
              Conéctate como transportista y lleva los pedidos de un punto a otro dentro de La Libertad.
              ReUsApp coordina las rutas y el pago del flete.
            </p>
          </div>
          <button onClick={() => onNavigate('auth')} className="btn-primary shrink-0">
            Registrarse como transportista <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* WhatsApp como canal */}
      <section className="section py-14">
        <div className="card flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <MessageCircle className="h-8 w-8 text-[#25D366]" />
            <h2 className="mt-3 font-sora text-2xl font-bold text-ink dark:text-brand-50">Ayuda y publicación asistida por WhatsApp</h2>
            <p className="mt-2 max-w-xl text-sm text-muted dark:text-brand-200">
              Asistencia, notificaciones automáticas y soporte directo. Usa el botón flotante verde o escríbenos ahora.
            </p>
          </div>
          <a
            href={waLink('Hola ReUsApp, necesito ayuda con la plataforma.')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary shrink-0"
            style={{ background: '#25D366' }}
          >
            <MessageCircle className="h-4 w-4" /> Abrir WhatsApp
          </a>
        </div>
      </section>

      {/* FAQ */}
      <section className="section py-14">
        <h2 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">Preguntas frecuentes</h2>
        <div className="mt-6 divide-y divide-edge dark:divide-brand-700">
          {faqs.map((f, i) => (
            <div key={f.q}>
              <button
                onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                className="flex w-full items-center justify-between gap-3 py-4 text-left"
              >
                <span className="font-medium text-ink dark:text-brand-50">{f.q}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-muted transition dark:text-brand-200 ${faqOpen === i ? 'rotate-180' : ''}`} />
              </button>
              {faqOpen === i && <p className="pb-4 text-sm text-muted dark:text-brand-200">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>

      {selected && (
        <ListingDetail listing={selected} onClose={() => setSelected(null)} onNavigate={onNavigate} />
      )}
    </div>
  );
}
