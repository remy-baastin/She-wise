'use client';

import { useCallback, useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { api, inr, post, ProducerCard } from '@/lib/market';
import { useAccount } from '@/components/market/MarketShell';
import { Badge, Empty, ErrorNote, FeatureBreakdown, Reasons, ScoreBar } from '@/components/market/bits';

interface Need {
  id: string;
  buyer_id: string;
  text: string;
  category: string;
  quantity: number;
  budget_per_unit: number | null;
  deadline_days: number;
  status: string;
}
interface Quote { id: string; need_id: string; need_text: string; producer_id: string; producer_name: string; price_per_unit: number; days: number; note: string; status: string }
interface ProducerMatch { producer: ProducerCard; score: number; features: Record<string, number>; reasons: string[] }
interface NeedMatch { need: Need; buyer: { name: string; type: string; city: string }; score: number; features: Record<string, number>; reasons: string[] }

// ------------------------------------------------------------------ buyer view

function BuyerRequests({ buyerId }: { buyerId: string }) {
  const [meta, setMeta] = useState<{ categories: string[] } | null>(null);
  const [needs, setNeeds] = useState<Need[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [matches, setMatches] = useState<ProducerMatch[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [form, setForm] = useState({ text: '', category: '', quantity: 50, budget_per_unit: 200, deadline_days: 14 });
  const [error, setError] = useState<string | null>(null);

  const loadNeeds = useCallback(() => {
    api<{ needs: Need[] }>(`/needs?buyer_id=${buyerId}`).then((r) => {
      setNeeds(r.needs);
      setSelected((s) => s && r.needs.some((n) => n.id === s) ? s : r.needs[0]?.id || null);
    }).catch((e) => setError(e.message));
  }, [buyerId]);

  useEffect(() => { api('/meta').then(setMeta); }, []);
  useEffect(loadNeeds, [loadNeeds]);

  const loadMatches = useCallback(() => {
    if (!selected) { setMatches([]); setQuotes([]); return; }
    api<{ matches: ProducerMatch[]; quotes: Quote[] }>(`/needs/${selected}/matches`)
      .then((r) => { setMatches(r.matches); setQuotes(r.quotes); })
      .catch((e) => setError(e.message));
  }, [selected]);
  useEffect(loadMatches, [loadMatches]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const r = await post<{ need: Need }>('/needs', { ...form, buyer_id: buyerId });
      setForm({ ...form, text: '' });
      loadNeeds();
      setSelected(r.need.id);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const accept = async (q: Quote) => {
    try { await post(`/quotes/${q.id}/accept`, {}); loadNeeds(); loadMatches(); } catch (e: any) { setError(e.message); }
  };

  const current = needs.find((n) => n.id === selected);

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="space-y-4">
        <form onSubmit={submit} className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
          <h2 className="font-bold">Post a bulk / custom request</h2>
          <textarea required minLength={5} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} rows={3}
            placeholder="e.g. 150 jute gift bags with our logo for a conference" className="w-full border border-gray-300 rounded-lg px-2 py-1 text-sm" aria-label="What do you need" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full border border-gray-300 rounded-lg px-2 py-1 text-sm" aria-label="Category">
            <option value="">Category (optional)</option>
            {meta?.categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <div className="grid grid-cols-3 gap-2 text-xs text-gray-600">
            <label>Quantity<input type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: +e.target.value })} className="w-full border border-gray-300 rounded px-1 py-1" /></label>
            <label>Budget/unit ₹<input type="number" min={0} value={form.budget_per_unit} onChange={(e) => setForm({ ...form, budget_per_unit: +e.target.value })} className="w-full border border-gray-300 rounded px-1 py-1" /></label>
            <label>Needed in (days)<input type="number" min={1} value={form.deadline_days} onChange={(e) => setForm({ ...form, deadline_days: +e.target.value })} className="w-full border border-gray-300 rounded px-1 py-1" /></label>
          </div>
          <button className="w-full bg-purple-600 text-white rounded-lg py-2 font-semibold text-sm">Find makers</button>
        </form>
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-gray-600">My requests</h3>
          {needs.length === 0 && <Empty>No requests yet.</Empty>}
          {needs.map((n) => (
            <button key={n.id} onClick={() => setSelected(n.id)}
              className={`w-full text-left bg-white border rounded-lg p-3 text-sm ${n.id === selected ? 'border-purple-500 ring-1 ring-purple-300' : 'border-gray-200'}`}>
              <div className="font-medium">{n.text}</div>
              <div className="text-xs text-gray-500 mt-1 flex gap-2">
                {n.quantity} units · {n.budget_per_unit ? `${inr(n.budget_per_unit)}/unit` : 'no budget set'} · {n.deadline_days} days
                <Badge tone={n.status === 'open' ? 'purple' : 'green'}>{n.status}</Badge>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <ErrorNote error={error} />
        {current && (
          <>
            {quotes.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h2 className="font-bold mb-2">Quotes received</h2>
                {quotes.map((q) => (
                  <div key={q.id} className="flex flex-wrap items-center gap-3 border-t first:border-0 py-2 text-sm">
                    <b>{q.producer_name}</b>
                    <span>{inr(q.price_per_unit)}/unit · {q.days} days</span>
                    <span className="text-gray-500">{q.note}</span>
                    <span className="ml-auto">
                      {q.status === 'sent' && current.status === 'open'
                        ? <button onClick={() => accept(q)} className="bg-green-600 text-white px-3 py-1 rounded-lg">Accept</button>
                        : <Badge tone={q.status === 'accepted' ? 'green' : 'gray'}>{q.status}</Badge>}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <h2 className="font-bold">Best-matched makers for “{current.text}”</h2>
            {matches.map((m, i) => (
              <div key={m.producer.id} className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-400">#{i + 1}</span>
                  <b>{m.producer.name}</b>
                  <span className="text-sm text-gray-500">{m.producer.city} · {m.producer.category} · ★ {m.producer.rating}</span>
                </div>
                <ScoreBar score={m.score} />
                <Reasons reasons={m.reasons} />
                <details className="mt-1">
                  <summary className="text-xs text-purple-700 cursor-pointer">Why this match</summary>
                  <FeatureBreakdown features={m.features} />
                </details>
              </div>
            ))}
            <p className="text-xs text-gray-500">Matched makers can see your request and send a quote.</p>
          </>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ producer view

function ProducerRequests({ producerId }: { producerId: string }) {
  const [matches, setMatches] = useState<NeedMatch[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [drafts, setDrafts] = useState<Record<string, { price: number; days: number; note: string }>>({});
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api<{ matched_needs: NeedMatch[]; quotes: Quote[] }>(`/producers/${producerId}/dashboard`)
      .then((r) => { setMatches(r.matched_needs); setQuotes(r.quotes); })
      .catch((e) => setError(e.message));
  }, [producerId]);
  useEffect(load, [load]);

  const send = async (n: Need) => {
    const d = drafts[n.id] || { price: n.budget_per_unit || 100, days: n.deadline_days, note: '' };
    try {
      await post(`/needs/${n.id}/quotes`, { producer_id: producerId, price_per_unit: d.price, days: d.days, note: d.note });
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="space-y-4">
      <ErrorNote error={error} />
      <p className="text-sm text-gray-600">Open buyer requests ranked by how well they fit your skills, capacity, prices and location.</p>
      {matches.length === 0 && <Empty>No open requests right now.</Empty>}
      {matches.map((m) => {
        const sent = quotes.find((q) => q.need_id === m.need.id);
        const d = drafts[m.need.id] || { price: m.need.budget_per_unit || 100, days: m.need.deadline_days, note: '' };
        return (
          <div key={m.need.id} className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
            <div className="font-semibold">{m.need.text}</div>
            <div className="text-sm text-gray-500">
              {m.buyer.name} ({m.buyer.type}, {m.buyer.city}) · {m.need.quantity} units ·{' '}
              {m.need.budget_per_unit ? `budget ${inr(m.need.budget_per_unit)}/unit` : 'no budget'} · needed in {m.need.deadline_days} days
            </div>
            <ScoreBar score={m.score} label="fit" />
            <Reasons reasons={m.reasons} />
            {sent ? (
              <Badge tone={sent.status === 'accepted' ? 'green' : 'purple'}>quote {sent.status}: {inr(sent.price_per_unit)}/unit</Badge>
            ) : (
              <div className="flex flex-wrap items-end gap-2 text-xs text-gray-600">
                <label>Your price/unit ₹<input type="number" value={d.price} onChange={(e) => setDrafts({ ...drafts, [m.need.id]: { ...d, price: +e.target.value } })} className="block w-24 border border-gray-300 rounded px-1 py-1" /></label>
                <label>Days<input type="number" value={d.days} onChange={(e) => setDrafts({ ...drafts, [m.need.id]: { ...d, days: +e.target.value } })} className="block w-16 border border-gray-300 rounded px-1 py-1" /></label>
                <label className="flex-1">Note<input value={d.note} onChange={(e) => setDrafts({ ...drafts, [m.need.id]: { ...d, note: e.target.value } })} className="block w-full border border-gray-300 rounded px-1 py-1" placeholder="Samples available, can print logo…" /></label>
                <button onClick={() => send(m.need)} className="flex items-center gap-1 bg-purple-600 text-white px-3 py-1.5 rounded-lg text-sm"><Send className="w-4 h-4" /> Send quote</button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function RequestsPage() {
  const account = useAccount();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Bulk & custom requests</h1>
      {account.role === 'buyer' && <BuyerRequests buyerId={account.id} />}
      {account.role === 'producer' && <ProducerRequests producerId={account.id} />}
      {account.role === 'investor' && <Empty>Switch to a buyer or producer account.</Empty>}
    </div>
  );
}
