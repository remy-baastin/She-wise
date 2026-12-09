'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Wallet, TrendingUp, Briefcase } from 'lucide-react';
import { api, inr, post, Product } from '@/lib/market';
import { useAccount } from '@/components/market/MarketShell';
import { Badge, Empty, ErrorNote, FeatureBreakdown, ProductCardView, Reasons, ScoreBar } from '@/components/market/bits';

interface Investor { id: string; name: string; type: string; thesis: string; ticket_min: number; ticket_max: number }
interface Dashboard {
  producer: any;
  products: Product[];
  matched_investors: { investor: Investor; score: number; features: Record<string, number>; reasons: string[] }[];
  payouts: { id: string; order_id: string; gross: number; fee: number; net: number; status: string }[];
  earnings: { released: number; held: number };
  intros: { id: string; investor_id: string; investor_name: string; initiated_by: string; status: string; message: string }[];
}

export default function SellPage() {
  const account = useAccount();
  const [data, setData] = useState<Dashboard | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: '', tags: '', price: 300, unit: 'piece', stock: 20, min_order: 1, lead_days: 3 });
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (account.role !== 'producer') return;
    api<Dashboard>(`/producers/${account.id}/dashboard`).then(setData).catch((e) => setError(e.message));
  }, [account]);
  useEffect(load, [load]);
  useEffect(() => { api('/meta').then((m) => setCategories(m.categories)); }, []);

  if (account.role !== 'producer') return <Empty>Switch to a producer account (top right) to manage a shop.</Empty>;
  if (!data) return <div className="text-gray-500">Loading…</div>;
  const p = data.producer;

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await post('/products', { ...form, producer_id: account.id, category: form.category || p.category });
      setShowForm(false);
      setForm({ ...form, title: '', description: '', tags: '' });
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const requestIntro = async (inv: Investor) => {
    try {
      await post('/intros', { investor_id: inv.id, producer_id: account.id, initiated_by: 'producer',
        message: `${p.name} would like to discuss funding of ${inr(p.funding_need)}.` });
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };
  const respond = async (id: string, status: 'accepted' | 'declined') => {
    try { await post(`/intros/${id}/respond`, { status }); load(); } catch (err: any) { setError(err.message); }
  };

  return (
    <div className="space-y-8">
      <ErrorNote error={error} />
      <section className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-wrap gap-6 items-center">
        <div>
          <h1 className="text-2xl font-bold">{p.name}</h1>
          <div className="text-sm text-gray-500">{p.city}, {p.state} · {p.category} · {p.stage} stage · ★ {p.rating}</div>
        </div>
        <div className="ml-auto grid grid-cols-3 gap-6 text-center">
          <div><Wallet className="w-5 h-5 mx-auto text-green-600" /><div className="font-bold">{inr(data.earnings.released)}</div><div className="text-xs text-gray-500">paid out</div></div>
          <div><Wallet className="w-5 h-5 mx-auto text-amber-500" /><div className="font-bold">{inr(data.earnings.held)}</div><div className="text-xs text-gray-500">held until delivery</div></div>
          <div><TrendingUp className="w-5 h-5 mx-auto text-purple-600" /><div className="font-bold">{p.readiness}/100</div><div className="text-xs text-gray-500">investment readiness</div></div>
        </div>
      </section>

      <section>
        <div className="flex items-center mb-3">
          <h2 className="text-lg font-bold">My products ({data.products.length})</h2>
          <button onClick={() => setShowForm(!showForm)} className="ml-auto flex items-center gap-1 bg-purple-600 text-white text-sm px-3 py-1.5 rounded-lg">
            <Plus className="w-4 h-4" /> Add product
          </button>
        </div>
        {showForm && (
          <form onSubmit={addProduct} className="bg-white border border-gray-200 rounded-xl p-4 grid md:grid-cols-3 gap-2 mb-4 text-sm">
            <input required placeholder="Product name" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="border border-gray-300 rounded px-2 py-1 md:col-span-2" />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border border-gray-300 rounded px-2 py-1" aria-label="Category">
              <option value="">{p.category}</option>
              {categories.filter((c) => c !== p.category).map((c) => <option key={c}>{c}</option>)}
            </select>
            <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="border border-gray-300 rounded px-2 py-1 md:col-span-3" rows={2} />
            <input placeholder="Tags, comma separated (used for matching)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="border border-gray-300 rounded px-2 py-1 md:col-span-3" />
            <label className="text-xs text-gray-600">Price ₹<input type="number" min={1} value={form.price} onChange={(e) => setForm({ ...form, price: +e.target.value })} className="block w-full border border-gray-300 rounded px-2 py-1" /></label>
            <label className="text-xs text-gray-600">Unit<input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="block w-full border border-gray-300 rounded px-2 py-1" /></label>
            <label className="text-xs text-gray-600">Stock<input type="number" min={1} value={form.stock} onChange={(e) => setForm({ ...form, stock: +e.target.value })} className="block w-full border border-gray-300 rounded px-2 py-1" /></label>
            <label className="text-xs text-gray-600">Minimum order<input type="number" min={1} value={form.min_order} onChange={(e) => setForm({ ...form, min_order: +e.target.value })} className="block w-full border border-gray-300 rounded px-2 py-1" /></label>
            <label className="text-xs text-gray-600">Ships in (days)<input type="number" min={1} value={form.lead_days} onChange={(e) => setForm({ ...form, lead_days: +e.target.value })} className="block w-full border border-gray-300 rounded px-2 py-1" /></label>
            <button className="bg-green-600 text-white rounded px-3 py-1 font-semibold self-end">Publish</button>
          </form>
        )}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {data.products.map((x) => <ProductCardView key={x.id} product={x} />)}
        </div>
        <p className="text-sm mt-3">
          <Link href="/market/orders" className="text-purple-700 underline">Incoming orders</Link> ·{' '}
          <Link href="/market/requests" className="text-purple-700 underline">Buyer requests matched to you</Link>
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold flex items-center gap-2"><Briefcase className="w-5 h-5" /> Funding partners matched to you</h2>
        <p className="text-sm text-gray-500 mb-3">
          Based on your sector, stage, location, readiness score and funding need of {inr(p.funding_need)}. WISE only makes the
          introduction: it never collects or moves investment money.
        </p>
        <div className="grid md:grid-cols-2 gap-3">
          {data.matched_investors.map((m) => {
            const intro = data.intros.find((x) => x.investor_id === m.investor.id);
            return (
              <div key={m.investor.id} className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center gap-2"><b>{m.investor.name}</b><Badge>{m.investor.type}</Badge></div>
                <div className="text-sm text-gray-600 mt-1">{m.investor.thesis}</div>
                <div className="text-xs text-gray-500 mt-1">Ticket {inr(m.investor.ticket_min)}–{inr(m.investor.ticket_max)}</div>
                <ScoreBar score={m.score} label="fit" />
                <Reasons reasons={m.reasons} />
                <details className="mt-1"><summary className="text-xs text-purple-700 cursor-pointer">Why this match</summary><FeatureBreakdown features={m.features} /></details>
                <div className="mt-2">
                  {!intro && <button onClick={() => requestIntro(m.investor)} className="text-sm bg-purple-600 text-white px-3 py-1.5 rounded-lg">Request introduction</button>}
                  {intro && intro.initiated_by === 'investor' && intro.status === 'requested' && (
                    <div className="flex gap-2 items-center text-sm">
                      <span>{m.investor.name} wants to meet you.</span>
                      <button onClick={() => respond(intro.id, 'accepted')} className="bg-green-600 text-white px-3 py-1 rounded-lg">Accept</button>
                      <button onClick={() => respond(intro.id, 'declined')} className="border px-3 py-1 rounded-lg">Decline</button>
                    </div>
                  )}
                  {intro && !(intro.initiated_by === 'investor' && intro.status === 'requested') && (
                    <Badge tone={intro.status === 'accepted' ? 'green' : intro.status === 'declined' ? 'red' : 'purple'}>introduction {intro.status}</Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold mb-2">Payouts</h2>
        {data.payouts.length === 0 ? <Empty>No payouts yet. They appear when an order is paid.</Empty> : (
          <table className="w-full text-sm bg-white border border-gray-200 rounded-xl overflow-hidden">
            <thead className="bg-gray-50 text-gray-600"><tr><th className="text-left p-2">Order</th><th className="text-right p-2">Gross</th><th className="text-right p-2">Fee (5%)</th><th className="text-right p-2">You get</th><th className="text-left p-2">Status</th></tr></thead>
            <tbody>
              {data.payouts.map((x) => (
                <tr key={x.id} className="border-t">
                  <td className="p-2 font-mono text-xs">{x.order_id}</td>
                  <td className="p-2 text-right">{inr(x.gross)}</td>
                  <td className="p-2 text-right text-gray-500">{inr(x.fee)}</td>
                  <td className="p-2 text-right font-semibold">{inr(x.net)}</td>
                  <td className="p-2"><Badge tone={x.status === 'released' ? 'green' : 'amber'}>{x.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
