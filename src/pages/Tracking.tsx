import { useState } from 'react';
import {
  Package, FileText, Truck, CheckCircle2, MapPin, Clock, PlayCircle, MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import { useDemo, waLink } from '@/context/DemoContext';
import { formatSoles, formatDateLima } from '@/lib/format';
import type { Page } from '@/components/Header';

type Props = { onNavigate: (p: Page) => void };

const STEPS = [
  { step: 1, label: 'Pedido confirmado', sub: 'Pago recibido', icon: Package },
  { step: 2, label: 'En preparación', sub: 'Empaquetando y emitiendo boleta SUNAT', icon: FileText },
  { step: 3, label: 'En camino', sub: 'Despachado hacia el comprador', icon: Truck },
  { step: 4, label: 'Entregado', sub: 'Pedido recibido conforme', icon: CheckCircle2 },
];

export default function Tracking({ onNavigate }: Props) {
  const { demoOrders, advanceDemoOrder, role, setRole } = useDemo();
  const [selectedCode, setSelectedCode] = useState<string>(demoOrders[0]?.code ?? '');

  const order = demoOrders.find((o) => o.code === selectedCode) ?? demoOrders[0];

  if (!order) {
    return (
      <div className="section py-12">
        <div className="card mx-auto max-w-md text-center">
          <Package className="mx-auto h-10 w-10 text-muted dark:text-brand-200" />
          <p className="mt-3 font-medium text-ink dark:text-brand-50">No hay pedidos para seguir</p>
          <button onClick={() => onNavigate('market')} className="btn-primary mt-4">Ir al mercado</button>
        </div>
      </div>
    );
  }

  return (
    <div className="section py-8 sm:py-12">
      <h1 className="font-sora text-3xl font-bold text-ink dark:text-brand-50">Seguimiento de pedido</h1>
      <p className="mt-2 text-muted dark:text-brand-200">
        Sigue el recorrido de tu pedido del vendedor al comprador, en tiempo real.
      </p>

      {/* Selector de pedidos de ejemplo */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {demoOrders.map((o) => (
          <button
            key={o.code}
            onClick={() => setSelectedCode(o.code)}
            className={`card flex items-center gap-3 text-left transition ${
              o.code === order.code ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-700/40' : ''
            }`}
          >
            <img src={o.photo} alt={o.title} className="h-14 w-14 rounded-xl object-cover" loading="lazy" />
            <div className="flex-1">
              <p className="font-sora text-sm font-bold text-ink dark:text-brand-50">{o.code}</p>
              <p className="text-xs text-muted dark:text-brand-200">{o.title}</p>
              <p className="text-[11px] text-muted dark:text-brand-200">
                Vendedor: {o.seller} · Llega: {formatDateLima(o.eta)}
              </p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
              o.step >= 4
                ? 'bg-brand-500 text-white'
                : 'bg-lime-soft text-ink dark:bg-lime-accent/20 dark:text-brand-50'
            }`}>
              {STEPS[o.step - 1].label}
            </span>
          </button>
        ))}
      </div>

      {/* Botón de simulación en vivo */}
      <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl bg-brand-50 p-4 dark:bg-brand-800/50 sm:flex-row sm:items-center">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-white p-1 dark:bg-brand-900">
          {(['vendedor', 'comprador'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${role === r
                ? 'bg-brand-500 text-white shadow-sm'
                : 'text-muted hover:bg-brand-50 dark:text-brand-200 dark:hover:bg-brand-800'}`}
            >
              Vista {r === 'vendedor' ? 'Vendedor' : 'Comprador'}
            </button>
          ))}
        </div>
        <button
          onClick={() => advanceDemoOrder(order.code)}
          disabled={order.step >= 4}
          className="btn-primary shrink-0"
        >
          <PlayCircle className="h-4 w-4" />
          {order.step >= 4 ? 'Pedido entregado' : 'Simular avance de estado'}
        </button>
      </div>

      {/* Detalle del pedido */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {/* Card del pedido */}
        <div className="card">
          <img src={order.photo} alt={order.title} className="h-40 w-full rounded-xl object-cover" loading="lazy" />
          <h3 className="mt-3 font-sora font-bold text-ink dark:text-brand-50">{order.title}</h3>
          <p className="text-sm text-muted dark:text-brand-200">Vendedor: {order.seller}</p>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted dark:text-brand-200">Cantidad</dt>
              <dd className="font-medium text-ink dark:text-brand-50">{order.qty} {order.unit}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted dark:text-brand-200">Subtotal</dt>
              <dd className="font-medium text-ink dark:text-brand-50">{formatSoles(order.subtotal_cents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted dark:text-brand-200">Flete compartido</dt>
              <dd className="font-medium text-ink dark:text-brand-50">{formatSoles(order.freight_cents)}</dd>
            </div>
            <div className="flex justify-between border-t border-edge pt-1.5 dark:border-brand-700">
              <dt className="font-semibold text-ink dark:text-brand-50">Total</dt>
              <dd className="font-sora font-bold text-brand-600 dark:text-lime-accent">{formatSoles(order.total_cents)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-muted dark:text-brand-200">
            <Clock className="mr-1 inline h-3.5 w-3.5" /> Llega estimado: {formatDateLima(order.eta)}
          </p>
        </div>

        {/* Stepper + timeline */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="font-sora text-sm font-semibold text-ink dark:text-brand-50">Recorrido del pedido {order.code}</p>
            <span className="badge">{STEPS[order.step - 1].label}</span>
          </div>

          {/* Stepper horizontal (escritorio) */}
          <div className="mt-6 hidden md:block">
            <div className="flex items-start">
              {STEPS.map((s, i) => (
                <div key={s.step} className="flex flex-1 items-start">
                  <div className="flex flex-col items-center">
                    <span
                      className={`grid h-12 w-12 place-items-center rounded-full transition ${
                        s.step <= order.step
                          ? 'bg-brand-500 text-white shadow-md'
                          : 'bg-brand-50 text-muted dark:bg-brand-700 dark:text-brand-200'
                      }`}
                    >
                      <s.icon className="h-5 w-5" />
                    </span>
                    <p className={`mt-2 text-center text-[11px] font-semibold leading-tight ${s.step <= order.step ? 'text-ink dark:text-brand-50' : 'text-muted dark:text-brand-200'}`}>
                      {s.label}
                    </p>
                    <p className="max-w-[120px] text-center text-[10px] leading-tight text-muted dark:text-brand-200">{s.sub}</p>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`mx-1 mt-6 h-1 flex-1 rounded-full ${s.step < order.step ? 'bg-brand-500' : 'bg-edge dark:bg-brand-700'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Stepper vertical (móvil) */}
          <div className="mt-4 md:hidden">
            <ol className="relative space-y-5 border-l-2 border-brand-100 pl-6 dark:border-brand-700">
              {STEPS.map((s) => {
                const done = s.step <= order.step;
                return (
                  <li key={s.step} className="relative">
                    <span
                      className={`absolute -left-[34px] grid h-8 w-8 place-items-center rounded-full ${
                        done ? 'bg-brand-500 text-white' : 'bg-brand-50 text-muted dark:bg-brand-700 dark:text-brand-200'
                      }`}
                    >
                      <s.icon className="h-4 w-4" />
                    </span>
                    <p className={`text-sm font-semibold ${done ? 'text-ink dark:text-brand-50' : 'text-muted dark:text-brand-200'}`}>
                      {s.label}
                    </p>
                    <p className="text-[11px] text-muted dark:text-brand-200">{s.sub}</p>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Insignia del comprobante */}
          <div className="mt-6">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                order.receiptStatus === 'adjuntada'
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-700 dark:text-lime-accent'
                  : 'bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              {order.receiptStatus === 'adjuntada'
                ? `${order.receiptKind} SUNAT adjuntada por el vendedor`
                : `${order.receiptKind} pendiente de adjuntar por el vendedor`}
            </span>
          </div>

          {/* Detalle de actualizaciones */}
          <div className="mt-4">
            <p className="font-sora text-sm font-semibold text-ink dark:text-brand-50">Detalle de actualizaciones</p>
            <ul className="mt-3 space-y-3">
              {[...order.updates].reverse().map((u, i) => (
                <li key={i} className="flex items-start gap-3 rounded-xl bg-brand-50/60 p-3 dark:bg-brand-700/40">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-lime-accent" />
                  <div>
                    <p className="text-sm font-semibold text-ink dark:text-brand-50">{u.state}</p>
                    <p className="text-xs text-muted dark:text-brand-200">{u.note} · {u.location}</p>
                    <p className="text-[11px] text-muted dark:text-brand-200">{u.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* WhatsApp contextual */}
          <a
            href={waLink(`Hola ReUsApp, consulto por mi pedido ${order.code}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline mt-4 w-full !py-2.5 text-sm"
          >
            <MessageCircle className="h-4 w-4" /> Consultar pedido por WhatsApp
          </a>
        </div>
      </div>

      {/* Acceso a comprar de nuevo */}
      <div className="mt-8 card flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500 text-white">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <p className="text-sm text-muted dark:text-brand-200">
            <strong className="text-ink dark:text-brand-50">¿Quieres simular otra compra?</strong> Al confirmar un pedido en el mercado volverás aquí automáticamente.
          </p>
        </div>
        <button onClick={() => onNavigate('market')} className="btn-primary shrink-0">
          Ir al mercado
        </button>
      </div>
    </div>
  );
}
