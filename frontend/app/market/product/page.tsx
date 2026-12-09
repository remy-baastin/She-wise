'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Bookmark, Clock, MapPin, Package, ShoppingCart, Star } from 'lucide-react';
import { addToCart, api, inr, logEvent, Product, ProducerCard } from '@/lib/market';
import { useAccount } from '@/components/market/MarketShell';
import { ErrorNote, ProductArt, ProductCardView } from '@/components/market/bits';

interface Detail {
  product: Product;
  producer: ProducerCard;
  similar: { product: Product; producer: ProducerCard; score: number }[];
}

function ProductInner() {
  const id = useSearchParams().get('id') || '';
  const router = useRouter();
  const account = useAccount();
  const [data, setData] = useState<Detail | null>(null);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Detail>(`/products/${id}`)
      .then((d) => {
        setData(d);
        setQty(d.product.min_order);
        logEvent('view', d.product.id);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <ErrorNote error={error} />;
  if (!data) return <div className="text-gray-500">Loading…</div>;
  const { product: p, producer } = data;

  const add = () => {
    addToCart(p, qty);
    logEvent('cart', p.id);
    setNote(`Added ${qty} to cart.`);
  };

  return (
    <div className="space-y-8">
      <div className="grid md:grid-cols-2 gap-6 bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <ProductArt category={p.category} className="h-72 md:h-full text-8xl" />
        <div className="p-6 space-y-3">
          <div className="text-sm text-purple-700 font-medium">{p.category}</div>
          <h1 className="text-2xl font-bold text-gray-900">{p.title}</h1>
          <div className="text-3xl font-bold text-purple-700">
            {inr(p.price)} <span className="text-base font-normal text-gray-500">/ {p.unit}</span>
          </div>
          <p className="text-gray-700">{p.description}</p>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1"><Package className="w-4 h-4" /> {p.stock} in stock</span>
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> ships in {p.lead_days} day{p.lead_days > 1 ? 's' : ''}</span>
            {p.min_order > 1 && <span>minimum order {p.min_order}</span>}
          </div>
          <div className="flex flex-wrap gap-1">
            {p.tags.map((t) => <span key={t} className="text-xs bg-gray-100 rounded-full px-2 py-0.5">#{t}</span>)}
          </div>

          {account.role === 'buyer' ? (
            <div className="flex items-center gap-2 pt-2">
              <input
                type="number"
                min={p.min_order}
                max={p.stock}
                value={qty}
                onChange={(e) => setQty(Math.max(p.min_order, Math.min(p.stock, parseInt(e.target.value) || p.min_order)))}
                className="w-20 border border-gray-300 rounded-lg px-2 py-2"
                aria-label="Quantity"
              />
              <button onClick={add} className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold px-5 py-2 rounded-lg">
                <ShoppingCart className="w-4 h-4" /> Add to cart
              </button>
              <button
                onClick={() => { logEvent('save', p.id); setNote('Saved: your recommendations will use this.'); }}
                className="flex items-center gap-1 border border-gray-300 px-3 py-2 rounded-lg text-gray-700"
              >
                <Bookmark className="w-4 h-4" /> Save
              </button>
            </div>
          ) : (
            <p className="text-sm text-gray-500 pt-2">Switch to a buyer account (top right) to order.</p>
          )}
          {note && (
            <div className="text-sm text-green-700">
              {note} {note.startsWith('Added') && <button onClick={() => router.push('/market/cart')} className="underline">Go to cart</button>}
            </div>
          )}

          <div className="border-t pt-4 mt-4">
            <div className="text-xs text-gray-500 mb-1">Made by</div>
            <div className="font-semibold">{producer.name}</div>
            <div className="text-sm text-gray-600 flex items-center gap-3">
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {producer.city}, {producer.state}</span>
              <span className="flex items-center gap-1 text-amber-600"><Star className="w-3 h-3 fill-current" /> {producer.rating}</span>
            </div>
            <div className="text-sm text-gray-600 mt-1">Skills: {producer.skills.join(', ')}</div>
          </div>
        </div>
      </div>

      {data.similar.length > 0 && (
        <section>
          <h2 className="text-lg font-bold mb-3">Similar products</h2>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
            {data.similar.map((s) => <ProductCardView key={s.product.id} product={s.product} producer={s.producer} />)}
          </div>
        </section>
      )}
      <Link href="/market" className="text-sm text-purple-700">← Back to shop</Link>
    </div>
  );
}

export default function ProductPage() {
  return (
    <Suspense fallback={<div className="text-gray-500">Loading…</div>}>
      <ProductInner />
    </Suspense>
  );
}
