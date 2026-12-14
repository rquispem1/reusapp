import { useCallback, useEffect, useState } from 'react';
import {
  Package, AlertCircle, CheckCircle2, Truck, Wallet, ShieldCheck, MessageCircle,
  FileText, MapPin, Store, ShoppingBag,
} from 'lucide-react';
import { supabase, hasSupabase, type Order, type OrderEvent } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useDemo, DEMO_SCENARIOS } from '@/context/DemoContext';
import {
  formatSoles, formatDateTimeLima, formatDateLima, ORDER_STATUS_LABEL, TRACKING_STEPS,
} from '@/lib/format';
import { waLink } from '@/context/DemoContext';
import type { Page } from '@/components/Header';

type Props = { onNavigate: (p: Page) => void };

export default function Orders({ onNavigate }: Props) {
  const { user, isAdmin, isDemo } = useAuth();
  const { role, demoOrders } = useDemo();
  const [orders, setOrders] = useState<Order[]>([]);
  const [events, setEvents] = useState<Record<string, OrderEvent[]>>({});
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!hasSupabase) { setLoading(false); return; }
    setLoading(true);
    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    const ords = (data as Order[]) ?? [];
    setOrders(ords);
    // carga eventos por pedido
    const evMap: Record<string, OrderEvent[]> = {};
    await Promise.all(ords.map(async (o) => {
      const { data: ev } = await supabase
        .from('order_events')
        .select('id, order_id, step, label, occurred_at, note')
        .eq('order_id', o.id)
        .order('occurred_at', { ascending: true });
      evMap[o.id] = (ev as OrderEvent[]) ?? [];
    }));
    setEvents(evMap);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    if (!isDemo) load();
  }, [user, isDemo, load]);

  if (!user) {
    return (
      <div className="section py-12">
        <div className="card mx-auto max-w-md text-center">
          <h1 className="font-sora text-2xl font-bold text-ink dark:text-brand-50">Inicia sesión para ver tus pedidos</h1>
          <button onClick={() => onNavigate('auth')} className="btn-primary mt-5 w-full">Crear cuenta o entrar</button>
        </div>
      </div>
    );
  }

  if (isDemo) {
    return (
      <div className="section py-8 sm:py-12">
        <h1 className="font-sora text-3xl font-bold text-ink dark:text-brand-50">Mis pedidos (Demo)</h1>
        <p className="mt-2 text-muted dark:text-brand-200">
          Estás viendo pedidos de ejemplo del Modo Demo. Para seguimiento interactivo, abre la pestaán Seguimiento.
        </p>
        <div className="mt-6 space-y-4">
          {demoOrders.map((o) => (
            <div key={o.code} className="card flex flex-wrap items-center gap-4">
              <img src={o.photo} alt={o.title} className="h-16 w-16 rounded-xl object-cover" loading="lazy" />
              <div className="min-w-[180px] flex-1">
                <p className="font-sora font-bold text-ink dark:text-brand-50">{o.code} · {o.title}</p>
                <p className="text-xs text-muted dark:text-brand-200">
                  Vendedor: {o.seller} · {o.qty} {o.unit} · Llega: {formatDateLima(o.eta)}
                </p>
              </div>
              <span className="badge">{o.step >= 4 ? 'Entregado' : 'En proceso'}</span>
              <button onClick={() => onNavigate('tracking')} className="btn-primary !py-2 text-sm">Ver seguimiento</button>
            </div>
          ))}
        </div>
        <button onClick={() => onNavigate('market')} className="btn-outline mt-6">Ir al mercado</button>
      </div>
    );
  }

  const runAction = async (orderId: string, action: string, payload?: Record<string, unknown>) => {
    setActionLoading(orderId + action);
    setError(null);
    const { error: rpcError } = await supabase.rpc('advance_order_v3', {
      p_order: orderId,
      p_action: action,
      p_payload: payload ?? {},
    });
    setActionLoading(null);
    if (rpcError) { setError(rpcError.message); return; }
    await load();
  };

  const demo = DEMO_SCENARIOS[role];

  return (
    <div className="section py-8 sm:py-12">
      <h1 className="font-sora text-3xl font-bold text-ink dark:text-brand-50">Mi pedido</h1>
      <p className="mt-2 text-muted dark:text-brand-200">
        Sigue tu pedido en tiempo real, estilo Olva Courier. Los pagos son simulados en este prototipo.
      </p>

      {/* Caso demo según rol */}
      <div className="mt-4 card bg-brand-50/60 dark:bg-brand-700/40">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500 text-white">
            {role === 'vendedor' ? <Store className="h-5 w-5" /> : <ShoppingBag className="h-5 w-5" />}
          </span>
          <div className="flex-1">
            <p className="font-sora text-sm font-semibold text-ink dark:text-brand-50">
              {role === 'vendedor' ? 'Vista Vendedor (Demo en vivo)' : 'Vista Comprador (Demo en vivo)'}
            </p>
            <p className="text-xs text-muted dark:text-brand-200">{demo.title} · {demo.org} · {demo.doc}</p>
            <p className="mt-1 text-xs text-muted dark:text-brand-200">{demo.rubro} — {demo.liquidacion}</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-muted dark:text-brand-200">Cargando pedidos…</p>
      ) : orders.length === 0 ? (
        <div className="card mt-6 text-center">
          <Package className="mx-auto h-10 w-10 text-muted dark:text-brand-200" />
          <p className="mt-3 font-medium text-ink dark:text-brand-50">Aún no tienes pedidos</p>
          <p className="mt-1 text-sm text-muted dark:text-brand-200">Explora el mercado y pide un material para verlo aquí.</p>
          <button onClick={() => onNavigate('market')} className="btn-primary mt-4">Ir al mercado</button>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {orders.map((o) => {
            const isBuyer = o.buyer_id === user.id;
            const isSeller = o.seller_id === user.id;
            const sellerReceives = (o.subtotal_cents ?? o.price_cents) - o.fee_cents;
            const evs = events[o.id] ?? [];
            const reachedStep = evs.reduce((m, e) => Math.max(m, e.step), 1);
            const isLoading = (a: string) => actionLoading === o.id + a;

            return (
              <div key={o.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-sora text-lg font-bold text-ink dark:text-brand-50">{o.title}</h3>
                    <p className="text-xs text-muted dark:text-brand-200">
                      {isBuyer ? 'Eres el comprador' : isSeller ? 'Eres el vendedor' : 'Pedido'}
                      {' · '}
                      {new Date(o.created_at).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {' · '}
                      {o.qty_sold ? `${o.qty_sold} unidades` : ''}
                    </p>
                  </div>
                  <span className="badge">{ORDER_STATUS_LABEL[o.status]}</span>
                </div>

                {/* Código de seguimiento */}
                {o.tracking_code && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 dark:bg-brand-700 dark:text-lime-accent">
                    <Truck className="h-3.5 w-3.5" /> Código: {o.tracking_code}
                  </p>
                )}

                {/* Rastreador estilo Olva */}
                <div className="mt-4 rounded-xl border border-edge p-4 dark:border-brand-700">
                  <p className="mb-3 font-sora text-sm font-semibold text-ink dark:text-brand-50">Seguimiento en tiempo real</p>
                  <ol className="relative space-y-4 border-l-2 border-brand-100 pl-6 dark:border-brand-700">
                    {TRACKING_STEPS.map((s) => {
                      const done = s.step <= reachedStep;
                      const ev = evs.find((e) => e.step === s.step);
                      return (
                        <li key={s.step} className="relative">
                          <span
                            className={`absolute -left-[31px] grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${
                              done ? 'bg-brand-500 text-white' : 'bg-brand-50 text-muted dark:bg-brand-700 dark:text-brand-200'
                            }`}
                          >
                            {done ? <CheckCircle2 className="h-4 w-4" /> : s.step}
                          </span>
                          <p className={`text-sm ${done ? 'font-semibold text-ink dark:text-brand-50' : 'text-muted dark:text-brand-200'}`}>
                            {s.label}
                          </p>
                          {ev && (
                            <p className="text-[11px] text-muted dark:text-brand-200">
                              {formatDateTimeLima(ev.occurred_at)} · {ev.note}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Desglose de precio con flete compartido */}
                <dl className="mt-4 space-y-2 rounded-xl bg-brand-50 p-4 text-sm dark:bg-brand-700/40">
                  <div className="flex justify-between">
                    <dt className="text-muted dark:text-brand-200">Subtotal del lote</dt>
                    <dd className="font-medium text-ink dark:text-brand-50">{formatSoles(o.subtotal_cents ?? o.price_cents)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted dark:text-brand-200">Comisión ReUsApp</dt>
                    <dd className="font-medium text-ink dark:text-brand-50">{formatSoles(o.fee_cents)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted dark:text-brand-200">Flete compartido</dt>
                    <dd className="font-medium text-ink dark:text-brand-50">
                      {o.freight_cents > 0 ? formatSoles(o.freight_cents) : 'Por cotizar'}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-edge pt-2 dark:border-brand-600">
                    <dt className="font-semibold text-ink dark:text-brand-50">Total final</dt>
                    <dd className="font-sora font-bold text-brand-600 dark:text-lime-accent">{formatSoles(o.total_cents)}</dd>
                  </div>
                </dl>

                {/* Liquidación "Recibirás S/ X" */}
                {isSeller && (
                  <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-lime-soft/60 px-3 py-2 text-sm text-ink dark:bg-lime-accent/20 dark:text-brand-50">
                    <Wallet className="h-4 w-4" /> Recibirás {formatSoles(sellerReceives)} al liberarse el pago.
                  </p>
                )}

                {/* Certeza de cobro y comprobante */}
                <div className="mt-3 card !p-4">
                  <p className="font-sora text-sm font-semibold text-ink dark:text-brand-50">Certeza de cobro y comprobante</p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    <li className="flex items-center gap-2 text-ink dark:text-brand-50">
                      <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-lime-accent" /> Pago Asegurado en custodia
                    </li>
                    <li className="flex items-center gap-2 text-ink dark:text-brand-50">
                      <Wallet className="h-4 w-4 text-brand-600 dark:text-lime-accent" /> Depósito programado: {formatDateLima(o.deposit_at)}
                    </li>
                    <li className="flex items-center gap-2 text-ink dark:text-brand-50">
                      <FileText className="h-4 w-4 text-brand-600 dark:text-lime-accent" /> Comprobante: {o.receipt_kind ?? 'boleta'} · {o.receipt_url ? 'Disponible' : 'Se emitirá al confirmar'}
                    </li>
                  </ul>
                  {o.receipt_url && (
                    <a href={o.receipt_url} target="_blank" rel="noopener noreferrer" className="btn-outline mt-3 !py-2 text-sm">
                      <FileText className="h-4 w-4" /> Ver comprobante
                    </a>
                  )}
                </div>

                {/* Botones contextuales WhatsApp */}
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <a
                    href={waLink(`Hola ReUsApp, consulto por mi pedido ${o.tracking_code ?? o.id}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline flex-1 !py-2 text-sm"
                  >
                    <MessageCircle className="h-4 w-4" /> Consultar por WhatsApp
                  </a>
                  <a
                    href={waLink(`Hola ReUsApp, reporto un problema con la garantía del pedido ${o.tracking_code ?? o.id}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost flex-1 !py-2 text-sm"
                  >
                    <ShieldCheck className="h-4 w-4" /> Reportar garantía
                  </a>
                </div>

                {/* Acciones por estado */}
                <div className="mt-4 space-y-3">
                  {o.status === 'pagado' && (isSeller || isAdmin) && (
                    <button onClick={() => runAction(o.id, 'verify', { note: 'Recojo confirmado' })} disabled={isLoading('verify')} className="btn-primary w-full">
                      <CheckCircle2 className="h-4 w-4" /> {isLoading('verify') ? 'Verificando…' : 'Verificar y confirmar recojo'}
                    </button>
                  )}

                  {o.status === 'cotizado' && isAdmin && (
                    <button onClick={() => runAction(o.id, 'ship', { carrier: 'Transportista ReUsApp' })} disabled={isLoading('ship')} className="btn-primary w-full">
                      <Truck className="h-4 w-4" /> {isLoading('ship') ? 'Asignando…' : 'Asignar transportista y despachar'}
                    </button>
                  )}

                  {o.status === 'transporte' && isAdmin && (
                    <button onClick={() => runAction(o.id, 'deliv', { note: 'Entrega confirmada' })} disabled={isLoading('deliv')} className="btn-primary w-full">
                      <CheckCircle2 className="h-4 w-4" /> {isLoading('deliv') ? 'Marcando…' : 'Marcar entregado'}
                    </button>
                  )}

                  {o.status === 'entregado' && isBuyer && (
                    <button onClick={() => runAction(o.id, 'conf', { receipt_kind: 'boleta' })} disabled={isLoading('conf')} className="btn-primary w-full">
                      <ShieldCheck className="h-4 w-4" /> {isLoading('conf') ? 'Confirmando…' : 'Confirmar recepción'}
                    </button>
                  )}

                  {o.status === 'confirmado' && isAdmin && (
                    <button onClick={() => runAction(o.id, 'rel')} disabled={isLoading('rel')} className="btn-accent w-full">
                      <Wallet className="h-4 w-4" /> {isLoading('rel') ? 'Liberando…' : 'Liberar pago al vendedor'}
                    </button>
                  )}

                  {o.status === 'liberado' && (
                    <p className="flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-lime-accent">
                      <CheckCircle2 className="h-4 w-4" /> Pedido completado. Fondos liberados al vendedor.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
