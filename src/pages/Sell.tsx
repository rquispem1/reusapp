import { useState } from 'react';
import {
  AlertCircle, CheckCircle2, ArrowRight, BadgeCheck, Camera, CalendarClock,
  Repeat, ShieldCheck, MessageCircle, FileText, PlayCircle,
} from 'lucide-react';
import { supabase, hasSupabase } from '@/lib/supabase';
import {
  MATERIAL_OPTIONS, UNITS_BY_RUBRO, QUALITY_OPTIONS, RECURRING_OPTIONS, QUALITY_CHECKLIST,
  formatSoles, tieredFeeCents, feeTierLabel,
} from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { waLink } from '@/context/DemoContext';
import type { Page } from '@/components/Header';

type Props = { onNavigate: (p: Page) => void };

const ZONES = ['Trujillo', 'La Esperanza', 'El Porvenir', 'Víctor Larco', 'Laredo', 'Moche', 'Huanchaco', 'Chicama', 'Virú', 'Paiján', 'Otros'];

const PHOTO_PLACEHOLDERS = [
  'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg',
  'https://images.pexels.com/photos/2529159/pexels-photo-2529159.jpeg',
  'https://images.pexels.com/photos/4750274/pexels-photo-4750274.jpeg',
];

export default function Sell({ onNavigate }: Props) {
  const { user, isDemo, enterDemo } = useAuth();
  const [material, setMaterial] = useState<string>('');
  const [other, setOther] = useState('');
  const [qty, setQty] = useState('');
  const [unit, setUnit] = useState('');
  const [size, setSize] = useState('');
  const [price, setPrice] = useState('');
  const [zone, setZone] = useState('');
  const [lotMin, setLotMin] = useState('');
  const [quality, setQuality] = useState('');
  const [freightShare, setFreightShare] = useState('');
  const [availableUntil, setAvailableUntil] = useState('');
  const [recurring, setRecurring] = useState('única');
  const [photos, setPhotos] = useState<string[]>([]);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [docType, setDocType] = useState<'DNI' | 'RUC'>('RUC');
  const [docNumber, setDocNumber] = useState('');
  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(false);
  const [sunatAccepted, setSunatAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!user) {
    return (
      <div className="section py-12">
        <div className="card mx-auto max-w-md text-center">
          <h1 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">Prueba como vendedor en Modo Demo</h1>
          <p className="mt-2 text-sm text-muted dark:text-brand-200">
            Publica sin crear cuenta: la publicación se simula localmente, sin contraseña ni registro.
          </p>
          <button onClick={enterDemo} className="btn-accent mt-5 w-full">
            <PlayCircle className="h-4 w-4" /> Probar en Modo Demo (Sin registro)
          </button>
          <button onClick={() => onNavigate('auth')} className="btn-ghost mt-2 w-full">
            O crea una cuenta real
          </button>
        </div>
      </div>
    );
  }

  const units = material ? UNITS_BY_RUBRO[material] ?? ['kg', 'piezas'] : [];
  const priceNum = parseFloat(price);
  const subtotalCents = Number.isFinite(priceNum) && priceNum > 0 ? Math.round(priceNum * 100) : 0;
  const fee = tieredFeeCents(subtotalCents);
  const sellerReceives = subtotalCents - fee;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!material) { setError('Selecciona un material.'); return; }
    if (material === 'otro' && !other.trim()) { setError('Describe el material.'); return; }
    const qtyNum = parseFloat(qty);
    if (!qtyNum || qtyNum <= 0) { setError('Ingresa una cantidad válida.'); return; }
    if (!unit.trim()) { setError('Selecciona la unidad específica del rubro.'); return; }
    if (!priceNum || priceNum <= 0) { setError('Ingresa un precio válido.'); return; }
    if (!zone) { setError('Selecciona una zona.'); return; }
    if (!quality) { setError('Declara la calidad del sobrante.'); return; }
    if (photos.length === 0) { setError('Sube al menos una foto real obligatoria.'); return; }
    const requiredChecks = QUALITY_CHECKLIST.filter((c) => ['fotos_reales', 'medidas_verificadas'].includes(c.key));
    if (!requiredChecks.every((c) => checklist[c.key])) {
      setError('Completa el checklist de verificación obligatorio (fotos reales y medidas).');
      return;
    }
    const lotMinNum = parseFloat(lotMin);
    if (lotMinNum && lotMinNum > qtyNum) { setError('El lote mínimo no puede ser mayor al total.'); return; }
    if (!docNumber.trim()) { setError('Ingresa tu DNI o RUC para verificar tu identidad.'); return; }
    if (!sunatAccepted) { setError('Debes aceptar la declaración de responsabilidad SUNAT para publicar.'); return; }

    setLoading(true);
    const priceCents = subtotalCents;
    if (isDemo || !hasSupabase) {
      // En Modo Demo (o sin base de datos) la publicación se simula sin escribir en la base
      setLoading(false);
      setSuccess(true);
      return;
    }
    const { error: insError } = await supabase.from('listings').insert({
      seller_id: user.id,
      material,
      other: material === 'otro' ? other.trim() : null,
      qty: qtyNum,
      unit: unit.trim(),
      size: size.trim() || null,
      price_cents: priceCents,
      zone,
      status: 'activa',
      lot_min: lotMinNum || qtyNum,
      lot_total: qtyNum,
      quality,
      freight_share_cents: Math.round((parseFloat(freightShare) || 0) * 100),
      available_until: availableUntil || null,
      recurring,
      photos,
      quality_check: checklist,
      unit_validated: true,
    });
    setLoading(false);

    if (insError) { setError(insError.message); return; }
    // Guardar datos de verificación del perfil
    await supabase.from('profiles').update({
      doc_type: docType, doc_number: docNumber.trim(), org_name: orgName.trim() || null,
      seller_verified: true,
    }).eq('id', user.id);
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="section py-12">
        <div className="card mx-auto max-w-md text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-brand-600 dark:text-lime-accent" />
          <h1 className="mt-3 font-sora text-2xl font-bold text-ink dark:text-brand-50">¡Publicación creada y verificada!</h1>
          <p className="mt-2 text-sm text-muted dark:text-brand-200">
            Tu sobrante ya está visible en el mercado con insignia de Vendedor Verificado.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <button onClick={() => onNavigate('market')} className="btn-primary w-full">Ir al mercado</button>
            <button
              onClick={() => {
                setSuccess(false); setMaterial(''); setOther(''); setQty(''); setUnit(''); setSize('');
                setPrice(''); setZone(''); setLotMin(''); setQuality(''); setFreightShare('');
                setAvailableUntil(''); setPhotos([]); setChecklist({});
              }}
              className="btn-ghost w-full"
            >
              Publicar otro
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-sora text-3xl font-bold text-ink dark:text-brand-50">Vender un sobrante</h1>
        <p className="mt-2 text-muted dark:text-brand-200">
          Comisión escalonada por volumen. Tú fijas el precio y recibes el monto menos comisión; el comprador ve el total con flete compartido.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-6">
          {/* Verificación del vendedor */}
          <fieldset className="card">
            <legend className="flex items-center gap-2 px-2 font-sora text-sm font-semibold text-ink dark:text-brand-50">
              <BadgeCheck className="h-4 w-4 text-brand-600 dark:text-lime-accent" /> Verificación del vendedor
            </legend>
            <p className="mt-1 text-xs text-muted dark:text-brand-200">Validamos tu identidad para mostrar la insignia Vendedor Verificado.</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Tipo de documento</label>
                <select className="input" value={docType} onChange={(e) => setDocType(e.target.value as 'DNI' | 'RUC')}>
                  <option value="RUC">RUC (empresa/taller)</option>
                  <option value="DNI">DNI (persona natural)</option>
                </select>
              </div>
              <div>
                <label className="label">Número</label>
                <input className="input" value={docNumber} onChange={(e) => setDocNumber(e.target.value)} placeholder={docType === 'RUC' ? '20481234567' : '12345678'} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Taller / empresa (opcional)</label>
                <input className="input" value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Ej: Taller Cueros del Norte" />
              </div>
            </div>
          </fieldset>

          {/* Datos del material */}
          <fieldset className="card">
            <legend className="px-2 font-sora text-sm font-semibold text-ink dark:text-brand-50">Datos del sobrante</legend>
            <div className="mt-3 space-y-4">
              <div>
                <label className="label">Material / rubro</label>
                <select className="input" value={material} onChange={(e) => { setMaterial(e.target.value); setUnit(''); }}>
                  <option value="">Selecciona un rubro…</option>
                  {MATERIAL_OPTIONS.map((m) => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </div>

              {material === 'otro' && (
                <div>
                  <label className="label">Describe el material</label>
                  <input className="input" value={other} onChange={(e) => setOther(e.target.value)} placeholder="Ej: Retazos de tela de algodón" />
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Cantidad total (lote)</label>
                  <input className="input" type="number" min="0" step="any" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Ej: 80" />
                </div>
                <div>
                  <label className="label">Unidad específica</label>
                  <select className="input" value={unit} onChange={(e) => setUnit(e.target.value)} disabled={!material}>
                    <option value="">{material ? 'Selecciona unidad…' : 'Primero elige rubro'}</option>
                    {units.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Lote mínimo comprable</label>
                  <input className="input" type="number" min="0" step="any" value={lotMin} onChange={(e) => setLotMin(e.target.value)} placeholder="Ej: 10 (permite compras parciales)" />
                </div>
                <div>
                  <label className="label">Medida (opcional)</label>
                  <input className="input" value={size} onChange={(e) => setSize(e.target.value)} placeholder="Ej: Hasta 80 x 60 cm" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Precio total en S/</label>
                  <input className="input" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Ej: 120.00" />
                </div>
                <div>
                  <label className="label">Zona</label>
                  <select className="input" value={zone} onChange={(e) => setZone(e.target.value)}>
                    <option value="">Selecciona una zona…</option>
                    {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Calidad</label>
                  <select className="input" value={quality} onChange={(e) => setQuality(e.target.value)}>
                    <option value="">Selecciona calidad…</option>
                    {QUALITY_OPTIONS.map((q) => <option key={q} value={q}>{q}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Flete compartido estimado (S/)</label>
                  <input className="input" type="number" min="0" step="0.01" value={freightShare} onChange={(e) => setFreightShare(e.target.value)} placeholder="Ej: 15.00" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label flex items-center gap-1.5"><CalendarClock className="h-4 w-4" /> Disponible hasta (opcional)</label>
                  <input className="input" type="date" value={availableUntil} onChange={(e) => setAvailableUntil(e.target.value)} />
                </div>
                <div>
                  <label className="label flex items-center gap-1.5"><Repeat className="h-4 w-4" /> Publicación recurrente</label>
                  <select className="input" value={recurring} onChange={(e) => setRecurring(e.target.value)}>
                    {RECURRING_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </fieldset>

          {/* Verificación del producto al publicar */}
          <fieldset className="card">
            <legend className="flex items-center gap-2 px-2 font-sora text-sm font-semibold text-ink dark:text-brand-50">
              <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-lime-accent" /> Verificación del producto al publicar
            </legend>
            <p className="mt-1 text-xs text-muted dark:text-brand-200">Checklist obligatorio para asegurar la calidad y unidad declarada.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {QUALITY_CHECKLIST.map((c) => (
                <label key={c.key} className="flex items-center gap-2 rounded-lg border border-edge px-3 py-2 text-sm text-ink dark:border-brand-700 dark:text-brand-50">
                  <input
                    type="checkbox"
                    checked={!!checklist[c.key]}
                    onChange={(e) => setChecklist({ ...checklist, [c.key]: e.target.checked })}
                    className="h-4 w-4 accent-brand-500"
                  />
                  {c.label}
                </label>
              ))}
            </div>

            {/* Fotos reales obligatorias */}
            <div className="mt-4">
              <p className="label flex items-center gap-1.5"><Camera className="h-4 w-4" /> Fotos reales obligatorias (mín. 1)</p>
              <div className="grid grid-cols-3 gap-2">
                {PHOTO_PLACEHOLDERS.map((p, i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => setPhotos((prev) => prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p])}
                    className={`relative overflow-hidden rounded-xl border-2 transition ${
                      photos.includes(p) ? 'border-brand-500' : 'border-edge dark:border-brand-700'
                    }`}
                  >
                    <img src={p} alt={`Foto ${i + 1}`} className="h-20 w-full object-cover" loading="lazy" />
                    {photos.includes(p) && (
                      <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-brand-500 text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[11px] text-muted dark:text-brand-200">Toca para agregar/quitar fotos de ejemplo. En producción se suben fotos reales.</p>
            </div>
          </fieldset>

          {/* Cálculo previo Recibirás S/ X */}
          {subtotalCents > 0 && (
            <div className="card bg-brand-50/60 dark:bg-brand-700/40">
              <p className="text-sm font-semibold text-ink dark:text-brand-50">Cálculo previo</p>
              <dl className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted dark:text-brand-200">Subtotal del lote</dt>
                  <dd className="font-medium text-ink dark:text-brand-50">{formatSoles(subtotalCents)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted dark:text-brand-200">Comisión ({feeTierLabel(subtotalCents)})</dt>
                  <dd className="font-medium text-ink dark:text-brand-50">−{formatSoles(fee)}</dd>
                </div>
                <div className="flex justify-between border-t border-edge pt-1 dark:border-brand-600">
                  <dt className="font-semibold text-ink dark:text-brand-50">Recibirás S/</dt>
                  <dd className="font-sora font-bold text-brand-600 dark:text-lime-accent">{(sellerReceives / 100).toFixed(2)}</dd>
                </div>
              </dl>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          {/* Aviso y declaración SUNAT (obligatoria) */}
          <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-700/50 dark:bg-orange-900/20">
            <p className="flex items-center gap-2 text-sm font-semibold text-orange-800 dark:text-orange-300">
              <FileText className="h-4 w-4" /> Compromiso SUNAT del vendedor
            </p>
            <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-sm text-orange-800 dark:text-orange-300">
              <input
                type="checkbox"
                checked={sunatAccepted}
                onChange={(e) => setSunatAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand-500"
              />
              Declaro que, como vendedor, asumo la responsabilidad de emitir el comprobante de pago correspondiente (boleta de venta o factura) ante la SUNAT por cada venta concretada a través de la plataforma.
            </label>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? 'Publicando…' : 'Publicar y verificar sobrante'}
            </button>
            <a
              href={waLink('Hola ReUsApp, quiero publicar un sobrante de forma asistida. ¿Me orientan?')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline !py-3 text-sm"
            >
              <MessageCircle className="h-4 w-4" /> Publicación asistida
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
