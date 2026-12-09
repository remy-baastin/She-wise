'use client';

import { useEffect, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { api, Product, ProducerCard } from '@/lib/market';
import { useAccount } from '@/components/market/MarketShell';
import { Empty, ErrorNote, ProductCardView } from '@/components/market/bits';

interface Rec { product: Product; producer: ProducerCard; reasons: string[]; score: number }
interface Meta { categories: string[]; cities: string[]; ranker: { trained: boolean; test_auc?: number } }

export default function ShopPage() {
  const account = useAccount();
  const [meta, setMeta] = useState<Meta | null>(null);
  const [recs, setRecs] = useState<Rec[]>([]);
  const [rankerKind, setRankerKind] = useState('');
  const [items, setItems] = useState<{ product: Product; producer: ProducerCard }[]>([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [sort, setSort] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Meta>('/meta').then(setMeta).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (account.role !== 'buyer') {
      setRecs([]);
      return;
    }
    api<{ recommendations: Rec[]; ranker: string }>(`/recommendations?buyer_id=${account.id}&user_id=${account.id}&limit=8`)
      .then((r) => {
        setRecs(r.recommendations);
        setRankerKind(r.ranker);
      })
      .catch((e) => setError(e.message));
  }, [account]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (city) params.set('city', city);
    if (sort) params.set('sort', sort);
    const t = setTimeout(() => {
      api<{ total: number; products: { product: Product; producer: ProducerCard }[] }>(`/products?${params}`)
        .then((r) => {
          setItems(r.products);
          setTotal(r.total);
        })
        .catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [q, category, city, sort]);

  return (
    <div className="space-y-8">
      <ErrorNote error={error} />

      <section className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6 text-white">
        <h1 className="text-2xl md:text-3xl font-bold">Buy directly from women-led home businesses</h1>
        <p className="opacity-90 mt-1">
          Handloom, homemade food, crafts and services: every rupee minus a 5% platform fee goes to the maker.
        </p>
      </section>

      {account.role === 'buyer' && recs.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-pink-600" />
            <h2 className="text-lg font-bold text-gray-900">Recommended for {account.name}</h2>
            <span className="text-xs text-gray-500">
              ranked by the {rankerKind === 'learned' ? 'learned ranking model' : 'matching rules'} · updates as you browse and buy
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recs.map((r) => (
              <ProductCardView key={r.product.id} product={r.product} producer={r.producer} reasons={r.reasons} score={r.score} />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex flex-wrap gap-2 items-center mb-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search sarees, pickles, diyas, mehendi…"
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg"
              aria-label="Search products"
            />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-gray-300 rounded-lg px-2 py-2 text-sm" aria-label="Category">
            <option value="">All categories</option>
            {meta?.categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={city} onChange={(e) => setCity(e.target.value)} className="border border-gray-300 rounded-lg px-2 py-2 text-sm" aria-label="City">
            <option value="">All cities</option>
            {meta?.cities.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="border border-gray-300 rounded-lg px-2 py-2 text-sm" aria-label="Sort">
            <option value="">{q ? 'Most relevant' : 'Default order'}</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
          <span className="text-sm text-gray-500">{total} products</span>
        </div>
        {items.length === 0 ? (
          <Empty>No products match. Try another search or post a bulk request.</Empty>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {items.map(({ product, producer }) => (
              <ProductCardView key={product.id} product={product} producer={producer} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
