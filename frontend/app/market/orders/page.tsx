'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Truck } from 'lucide-react';
import { api, inr, post } from '@/lib/market';
import { useAccount } from '@/components/market/MarketShell';
import { Badge, Empty, ErrorNote } from '@/components/market/bits';

const STEPS = ['paid', 'accepted', 'shipped', 'delivered'];
const NEXT_LABEL: Record<string, string> = { paid: 'Accept order', accepted: 'Mark shipped', shipped: 'Mark delivered' };

interface Order {
  id: string;
  buyer_name: string;
  address: string;
  items: { product_id: string; title: string; qty: number; price: number; amount: number; producer_id: string }[];
  total: number;
  status: string;
  fulfilment: Record<string, string>;
  created_at: string;
  producer_total?: number;
  my_status?: string;
}

function Timeline({ status }: { status: string }) {
  const idx = STEPS.indexOf(status);
  return (
    <div className="flex items-center gap-1 text-[11px]">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center gap-1">
          <span className={`px-2 py-0.5 rounded-full ${i <= idx ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>{s}</span>
          {i < STEPS.length - 1 && <span className="text-gray-300">→</span>}
        </div>
      ))}
    </div>
  );
}

function OrdersInner() {
  const account = useAccount();
  const placed = useSearchParams().get('placed');
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const q = account.role === 'producer' ? `producer_id=${account.id}` : `buyer_id=${account.id}`;
    api<{ orders: Order[] }>(`/orders?${q}`).then((r) => setOrders(r.orders)).catch((e) => setError(e.message));
  }, [account]);

  useEffect(load, [load]);

  const advance = async (o: Order) => {
    const next = STEPS[STEPS.indexOf(o.my_status || '') + 1];
    try {
      await post(`/orders/${o.id}/status`, { producer_id: account.id, status: next });
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  if (account.role === 'investor') return <Empty>Orders are for buyers and producers.</Empty>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{account.role === 'producer' ? 'Incoming orders' : 'My orders'}</h1>
      {placed && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-3">
          <CheckCircle2 className="w-5 h-5" /> Payment received: order {placed} placed. Each maker now sees it under her incoming orders.
        </div>
      )}
      <ErrorNote error={error} />
      {orders.length === 0 && <Empty>No orders yet.</Empty>}
      {orders.map((o) => (
        <div key={o.id} className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-sm text-gray-500">{o.id}</span>
            <span className="text-sm text-gray-500">{new Date(o.created_at).toLocaleString()}</span>
            {account.role === 'producer' && <span className="text-sm">for <b>{o.buyer_name}</b> · {o.address}</span>}
            <span className="ml-auto font-bold">{inr(account.role === 'producer' ? o.producer_total || 0 : o.total)}</span>
          </div>
          <ul className="text-sm text-gray-700">
            {o.items.map((l) => (
              <li key={l.product_id}>{l.qty} × {l.title} <span className="text-gray-500">({inr(l.amount)})</span></li>
            ))}
          </ul>
          {o.status === 'pending_payment' ? (
            <Badge tone="amber">awaiting payment</Badge>
          ) : account.role === 'producer' ? (
            <div className="flex flex-wrap items-center gap-3">
              <Timeline status={o.my_status || 'paid'} />
              {o.my_status && NEXT_LABEL[o.my_status] && (
                <button onClick={() => advance(o)} className="flex items-center gap-1 text-sm bg-purple-600 text-white px-3 py-1.5 rounded-lg">
                  <Truck className="w-4 h-4" /> {NEXT_LABEL[o.my_status]}
                </button>
              )}
              {o.my_status === 'delivered' && <Badge tone="green">payout released</Badge>}
            </div>
          ) : (
            <div className="space-y-1">
              {Object.entries(o.fulfilment).map(([pid, st]) => (
                <div key={pid} className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="w-28 truncate">{o.items.find((l) => l.producer_id === pid)?.title}</span>
                  <Timeline status={st} />
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="text-gray-500">Loading…</div>}>
      <OrdersInner />
    </Suspense>
  );
}
