'use client';

import Link from 'next/link';
import { MapPin, Star, Sparkles } from 'lucide-react';
import { inr, Product, ProducerCard } from '@/lib/market';

const CATEGORY_STYLE: Record<string, { emoji: string; bg: string }> = {
  'Handloom & Apparel': { emoji: '🧵', bg: 'from-rose-100 to-pink-200' },
  'Food & Snacks': { emoji: '🍯', bg: 'from-amber-100 to-orange-200' },
  'Handicrafts & Decor': { emoji: '🏺', bg: 'from-orange-100 to-red-200' },
  'Beauty & Wellness': { emoji: '🌿', bg: 'from-emerald-100 to-teal-200' },
  Jewellery: { emoji: '📿', bg: 'from-violet-100 to-purple-200' },
  Services: { emoji: '💻', bg: 'from-sky-100 to-blue-200' },
};

export function ProductArt({ category, className = 'h-32' }: { category: string; className?: string }) {
  const s = CATEGORY_STYLE[category] || { emoji: '🛍️', bg: 'from-gray-100 to-gray-200' };
  return (
    <div className={`bg-gradient-to-br ${s.bg} flex items-center justify-center text-5xl ${className}`} aria-hidden>
      {s.emoji}
    </div>
  );
}

export function ProductCardView({
  product,
  producer,
  reasons,
  score,
}: {
  product: Product;
  producer?: ProducerCard;
  reasons?: string[];
  score?: number;
}) {
  return (
    <Link
      href={`/market/product?id=${product.id}`}
      className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col"
    >
      <ProductArt category={product.category} />
      <div className="p-3 flex flex-col gap-1 flex-1">
        <div className="font-semibold text-gray-900 leading-snug">{product.title}</div>
        <div className="text-xs text-gray-500 flex items-center gap-1">
          <MapPin className="w-3 h-3" /> {producer?.name || ''} · {product.city}
          {producer?.rating && (
            <span className="ml-auto flex items-center gap-0.5 text-amber-600">
              <Star className="w-3 h-3 fill-current" /> {producer.rating}
            </span>
          )}
        </div>
        <div className="mt-1 font-bold text-purple-700">
          {inr(product.price)} <span className="text-xs font-normal text-gray-500">/ {product.unit}</span>
        </div>
        {reasons && reasons.length > 0 && (
          <div className="mt-auto pt-2 flex flex-wrap gap-1">
            {reasons.slice(0, 3).map((r) => (
              <span key={r} className="text-[11px] bg-purple-50 text-purple-700 rounded-full px-2 py-0.5">
                {r}
              </span>
            ))}
          </div>
        )}
        {score !== undefined && <ScoreBar score={score} />}
      </div>
    </Link>
  );
}

export function ScoreBar({ score, label = 'match' }: { score: number; label?: string }) {
  const pct = Math.round(Math.min(Math.max(score, 0), 1) * 100);
  return (
    <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-1">
      <Sparkles className="w-3 h-3 text-pink-500" />
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500" style={{ width: `${pct}%` }} />
      </div>
      {pct}% {label}
    </div>
  );
}

const FEATURE_LABELS: Record<string, string> = {
  text_sim: 'what they make vs. what you need',
  category: 'same category',
  capacity_fit: 'capacity by deadline',
  price_fit: 'price vs. budget',
  locality: 'distance',
  rating: 'rating',
  sector: 'sector focus',
  thesis_sim: 'investment thesis fit',
  stage: 'business stage',
  ticket_fit: 'ticket size vs. funding need',
  geography: 'geography',
  readiness: 'readiness score',
  popularity: 'popularity',
};

export function FeatureBreakdown({ features }: { features: Record<string, number> }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-gray-600 mt-2">
      {Object.entries(features).map(([k, v]) => (
        <div key={k} className="flex items-center gap-2">
          <span className="w-36 truncate" title={FEATURE_LABELS[k] || k}>{FEATURE_LABELS[k] || k}</span>
          <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-purple-400" style={{ width: `${Math.round(Math.min(Math.max(v, 0), 1) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Reasons({ reasons }: { reasons: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1 mt-1">
      {reasons.map((r) => (
        <li key={r} className="text-xs bg-green-50 text-green-700 rounded-full px-2 py-0.5">✓ {r}</li>
      ))}
    </ul>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="text-sm text-gray-500 bg-white border border-dashed border-gray-300 rounded-xl p-6 text-center">{children}</div>;
}

export function ErrorNote({ error }: { error: string | null }) {
  if (!error) return null;
  return <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>;
}

export function Badge({ children, tone = 'gray' }: { children: React.ReactNode; tone?: 'gray' | 'green' | 'amber' | 'purple' | 'red' }) {
  const tones = {
    gray: 'bg-gray-100 text-gray-700',
    green: 'bg-green-100 text-green-700',
    amber: 'bg-amber-100 text-amber-700',
    purple: 'bg-purple-100 text-purple-700',
    red: 'bg-red-100 text-red-700',
  };
  return <span className={`text-xs rounded-full px-2 py-0.5 font-medium ${tones[tone]}`}>{children}</span>;
}
