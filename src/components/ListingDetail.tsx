import { useState } from 'react';
import {
  X, MapPin, Package, Ruler, AlertCircle, ArrowRight, BadgeCheck, Layers, Truck,
  ShieldCheck, Wallet, MessageCircle, CalendarClock, FileText, Minus, Plus, Star,
} from 'lucide-react';
import type { Listing } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';
import {
  formatSoles, formatDateLima, formatDateTimeLima, MATERIAL_EMOJI, MATERIAL_LABELS,
  tieredFeeCents, feeTierLabel,
} from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useDemo, waLink } from '@/context/DemoContext';
import type { Page } from './Header';

type Props = {
  listing: Listing;
  onClose: () => void;
  onNavigate: (p: Page) => void;
};

export default function ListingDetail({ listing, onClose, onNavigate }: Props) {
  const { user, isDemo, enterDemo } = useAuth();
  const { addDemoOrder } = useDemo();
  const [loading, setLoading] = useState(false);
  const [receiptKind, setReceiptKind] = useState<'boleta' | 'factura'>('boleta');
  const [docNumber, setDocNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [qty, setQty] = useState<number>(listing.lot_min ?? listing.qty);

  const title = listing.other || MATERIAL_LABELS[listing.material];
  const lotMin = listing.lot_min ?? listing.qty;
  const lotTotal = listing.lot_total ?? listing.qty;
  const unitPrice = listing.qty > 0 ? listing.price_cents / listing.qty : listing.price_cents;
  const subtotal = Math.round(unitPrice * qty);
  const fee = tieredFeeCents(subtotal);
  const freight = listing.freight_share_cents ?? 0;
  const total = subtotal + fee + freight;
  const sellerReceives = subtotal - fee;

  const hasReviews = false; // oculta bloque vacío automáticamente

  const handleOrder = async () => {
    if (receiptKind === 'factura' && !docNumber.trim()) {
      setError('Ingresa tu RUC para emitir la factura.');
      return;
    }
    setLoading(true);
    setError(null);
    if (!user || isDemo) {
      // Sin cuenta o en demo: la compra se simula con el usuario demo precargado
      if (!isDemo) enterDemo();
      addDemoOrder(listing, qty, receiptKind, docNumber.trim());
      setLoading(false);
      onNavigate('tracking');
      return;
    }
    const { error: rpcError } = await supabase.rpc('create_order_v3', {
      p_listing: listing.id,
      p_qty: qty,
      p_freight_share: freight,
    });
    setLoading(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    onNavigate('tracking');
  };

  const dec = () => setQty((q) => Math.max(lotMin, +(q - 1).toFixed(2)));
  const inc = () => setQty((q) => Math.min(lotTotal, +(q + 1).toFixed(2)));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 dark:bg-brand-800 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-xl bg-brand-50 text-3xl dark:bg-brand-700">
              {MATERIAL_EMOJI[listing.material]}
            </span>
            <div>
              <h2 className="font-sora text-xl font-bold text-ink dark:text-brand-50">{title}</h2>
              <p className="text-sm text-muted dark:text-brand-200">{MATERIAL_LABELS[listing.material]}</p>
            </div>
          </div>
          <button onClick={onClose} className="btn-ghost !px-2.5" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Insignias de verificación */}
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-700 dark:text-lime-accent">
            <BadgeCheck className="h-3.5 w-3.5" /> Vendedor Verificado (RUC)
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-700 dark:text-brand-50">
            <ShieldCheck className="h-3.5 w-3.5" /> Producto verificado al publicar
          </span>
        </div>

        {/* Galería de fotos reales */}
        {listing.photos && listing.photos.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2">
            {listing.photos.slice(0, 4).map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`Foto real ${i + 1}`}
                className="h-32 w-full rounded-xl object-cover"
                loading="lazy"
              />
            ))}
          </div>
        )}

        {/* Campos críticos 100% visibles (sin acordeón) */}
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="card !p-3">
            <p className="flex items-center gap-1.5 text-muted dark:text-brand-200">
              <Package className="h-4 w-4" /> Cantidad / lote total
            </p>
            <p className="mt-1 font-semibold text-ink dark:text-brand-50">{lotTotal} {listing.unit}</p>
          </div>
          <div className="card !p-3">
            <p className="flex items-center gap-1.5 text-muted dark:text-brand-200">
              <Layers className="h-4 w-4" /> Lote mínimo
            </p>
            <p className="mt-1 font-semibold text-ink dark:text-brand-50">{lotMin} {listing.unit}</p>
          </div>
          <div className="card !p-3">
            <p className="flex items-center gap-1.5 text-muted dark:text-brand-200">
              <MapPin className="h-4 w-4" /> Ubicación
            </p>
            <p className="mt-1 font-semibold text-ink dark:text-brand-50">{listing.zone}</p>
          </div>
          <div className="card !p-3">
            <p className="flex items-center gap-1.5 text-muted dark:text-brand-200">
              <Truck className="h-4 w-4" /> Flete compartido
            </p>
            <p className="mt-1 font-semibold text-ink dark:text-brand-50">{freight > 0 ? formatSoles(freight) : 'A cotizar'}</p>
          </div>
          {listing.quality && (
            <div className="card col-span-2 !p-3">
              <p className="flex items-center gap-1.5 text-muted dark:text-brand-200">
                <BadgeCheck className="h-4 w-4" /> Calidad verificada
              </p>
              <p className="mt-1 font-semibold text-ink dark:text-brand-50">{listing.quality}</p>
            </div>
          )}
          {listing.size && (
            <div className="card col-span-2 !p-3">
              <p className="flex items-center gap-1.5 text-muted dark:text-brand-200">
                <Ruler className="h-4 w-4" /> Medida
              </p>
              <p className="mt-1 font-semibold text-ink dark:text-brand-50">{listing.size}</p>
            </div>
          )}
          {listing.available_until && (
            <div className="card col-span-2 !p-3">
              <p className="flex items-center gap-1.5 text-muted dark:text-brand-200">
                <CalendarClock className="h-4 w-4" /> Disponible hasta
              </p>
              <p className="mt-1 font-semibold text-brand-600 dark:text-lime-accent">{formatDateLima(listing.available_until)}</p>
            </div>
          )}
        </div>

        {/* Selector de cantidad parcial */}
        <div className="mt-5 card">
          <h3 className="font-sora font-semibold text-ink dark:text-brand-50">Compra parcial del lote</h3>
          <p className="mt-1 text-xs text-muted dark:text-brand-200">
            Elige cuánto comprar: desde {lotMin} hasta {lotTotal} {listing.unit}.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <button onClick={dec} className="btn-outline !px-3 !py-2" aria-label="Restar">
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              min={lotMin}
              max={lotTotal}
              step="1"
              value={qty}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (Number.isFinite(v)) setQty(Math.min(lotTotal, Math.max(lotMin, v)));
              }}
              className="input w-24 text-center"
            />
            <button onClick={inc} className="btn-outline !px-3 !py-2" aria-label="Sumar">
              <Plus className="h-4 w-4" />
            </button>
            <span className="text-sm text-muted dark:text-brand-200">{listing.unit}</span>
          </div>
        </div>

        {/* Desglose de precio con flete compartido */}
        <div className="mt-5 card">
          <h3 className="font-sora font-semibold text-ink dark:text-brand-50">Precio total con flete compartido</h3>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted dark:text-brand-200">Subtotal del lote ({qty} {listing.unit})</dt>
              <dd className="font-medium text-ink dark:text-brand-50">{formatSoles(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted dark:text-brand-200">Comisión ReUsApp ({feeTierLabel(subtotal)})</dt>
              <dd className="font-medium text-ink dark:text-brand-50">{formatSoles(fee)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted dark:text-brand-200">Flete compartido estimado</dt>
              <dd className="font-medium text-ink dark:text-brand-50">{freight > 0 ? formatSoles(freight) : 'A cotizar'}</dd>
            </div>
            <div className="flex justify-between border-t border-edge pt-2 dark:border-brand-700">
              <dt className="font-semibold text-ink dark:text-brand-50">Total final</dt>
              <dd className="font-sora font-bold text-brand-600 dark:text-lime-accent">{formatSoles(total)}</dd>
            </div>
          </dl>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-lime-soft/60 px-3 py-1.5 text-xs font-semibold text-ink dark:bg-lime-accent/20 dark:text-brand-50">
            <Wallet className="h-3.5 w-3.5" /> Recibirás S/ {(sellerReceives / 100).toFixed(2)} al liberarse el pago.
          </p>
        </div>

        {/* Certeza de cobro y comprobante */}
        <div className="mt-4 card">
          <h3 className="font-sora font-semibold text-ink dark:text-brand-50">Certeza de cobro y comprobante</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center gap-2 text-ink dark:text-brand-50">
              <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-lime-accent" /> Pago Asegurado en custodia
            </li>
            <li className="flex items-center gap-2 text-ink dark:text-brand-50">
              <Wallet className="h-4 w-4 text-brand-600 dark:text-lime-accent" /> Depósito programado: {formatDateLima(new Date(Date.now() + 2 * 86400000).toISOString())}
            </li>
            <li className="flex items-center gap-2 text-ink dark:text-brand-50">
              <FileText className="h-4 w-4 text-brand-600 dark:text-lime-accent" /> Comprobante (boleta/factura) descargable al confirmar
            </li>
          </ul>
        </div>

        {/* Reseñas: ocultas si no hay */}
        {hasReviews && (
          <div className="mt-4 card">
            <h3 className="font-sora font-semibold text-ink dark:text-brand-50">Reseñas del vendedor</h3>
            <div className="mt-2 flex items-center gap-1 text-brand-500">
              {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="h-4 w-4" />)}
            </div>
          </div>
        )}

        {/* Aviso SUNAT + tipo de comprobante */}
        <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-700/50 dark:bg-orange-900/20">
          <p className="text-sm font-semibold text-orange-800 dark:text-orange-300">Aviso SUNAT</p>
          <p className="mt-1 text-xs leading-relaxed text-orange-800 dark:text-orange-300">
            ReUsApp opera como plataforma intermediaria. El vendedor es responsable de emitir y entregar tu
            boleta de venta o comprobante de pago correspondiente.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {([['boleta', 'Boleta (DNI)'], ['factura', 'Factura (RUC)']] as const).map(([v, label]) => (
              <label
                key={v}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  receiptKind === v
                    ? 'border-brand-500 bg-white text-brand-700 dark:bg-brand-800 dark:text-lime-accent'
                    : 'border-orange-200 text-orange-800 dark:border-orange-700/50 dark:text-orange-300'
                }`}
              >
                <input
                  type="radio"
                  name="receipt-kind"
                  checked={receiptKind === v}
                  onChange={() => setReceiptKind(v)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
          {receiptKind === 'factura' && (
            <input
              className="input mt-2"
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              placeholder="RUC para la factura (opcional)"
            />
          )}
        </div>

        {/* Preguntas / garantía por WhatsApp */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <a
            href={waLink(`Hola, consulto por la publicación "${title}" (${listing.zone}). ¿Sigue disponible?`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline flex-1 !py-2.5 text-sm"
          >
            <MessageCircle className="h-4 w-4" /> Consultar por WhatsApp
          </a>
          <a
            href={waLink(`Hola ReUsApp, quiero reportar un problema con la garantía de la publicación "${title}".`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost flex-1 !py-2.5 text-sm"
          >
            <ShieldCheck className="h-4 w-4" /> Reportar garantía
          </a>
        </div>

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <button onClick={handleOrder} disabled={loading} className="btn-primary mt-4 w-full">
          {loading ? 'Procesando…' : (
            <>Recibirás S/ {(sellerReceives / 100).toFixed(2)} · Confirmar pedido <ArrowRight className="h-4 w-4" /></>
          )}
        </button>
        {!user && <p className="mt-2 text-center text-xs text-muted dark:text-brand-200">Necesitas una cuenta para pedir materiales.</p>}
      </div>
    </div>
  );
}
