'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api, post } from '@/lib/market';
import { ErrorNote } from '@/components/market/bits';

interface ModelInfo {
  trained: boolean;
  rows?: number;
  positive_rate?: number;
  test_auc?: number;
  hand_weights_auc?: number;
  weights?: Record<string, number>;
  reason?: string;
}

const LABELS: Record<string, string> = {
  text_sim: 'Interest / text similarity',
  locality: 'Nearby maker',
  price_fit: 'Within budget',
  popularity: 'Popular with buyers',
  rating: 'Maker rating',
};

const DIRECTIONS = [
  {
    title: 'Products → customers',
    how: 'Your interests and what you saved, carted or bought become a TF-IDF text profile. Each product is scored on text similarity, distance, price vs. budget, popularity and maker rating. A logistic-regression model trained on browse → save/buy logs weighs these signals.',
  },
  {
    title: 'Buyer requests → makers',
    how: 'A bulk request is matched against what each maker makes (skills + catalogue), whether she can produce the quantity before the deadline at her weekly capacity, her usual prices vs. the budget, distance and rating.',
  },
  {
    title: 'Investors / lenders → businesses',
    how: 'Sector focus, similarity to the investment thesis, business stage, ticket size vs. the funding need, geography, and a readiness score from revenue, ratings and completed orders.',
  },
  {
    title: 'Similar products',
    how: 'Cosine similarity between product descriptions and tags in the same TF-IDF space.',
  },
];

export default function HowMatchingWorks() {
  const [info, setInfo] = useState<ModelInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { api<ModelInfo>('/model').then(setInfo).catch((e) => setError(e.message)); }, []);

  const retrain = async () => {
    setBusy(true);
    try { setInfo(await post<ModelInfo>('/model/train', {})); } catch (e: any) { setError(e.message); }
    setBusy(false);
  };

  const maxW = info?.weights ? Math.max(...Object.values(info.weights).map(Math.abs)) : 1;

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold">How matching works</h1>
      <p className="text-gray-600">
        Every match on WISE comes with its reasons. The engine scores each pair on a few understandable signals instead of a
        black box, so a maker can see why she was shown to a buyer, and an investor why a business fits the mandate.
      </p>
      <div className="grid md:grid-cols-2 gap-3">
        {DIRECTIONS.map((d) => (
          <div key={d.title} className="bg-white border border-gray-200 rounded-xl p-4">
            <h2 className="font-bold">{d.title}</h2>
            <p className="text-sm text-gray-600 mt-1">{d.how}</p>
          </div>
        ))}
      </div>

      <section className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="flex items-center gap-2">
          <h2 className="font-bold">Learned product ranker</h2>
          <button onClick={retrain} disabled={busy} className="ml-auto flex items-center gap-1 text-sm border px-3 py-1 rounded-lg">
            <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} /> Retrain on latest activity
          </button>
        </div>
        <ErrorNote error={error} />
        {info && !info.trained && <p className="text-sm text-gray-500 mt-2">Not trained yet: {info.reason}</p>}
        {info?.trained && (
          <>
            <div className="grid grid-cols-3 gap-3 my-4 text-center">
              <div className="bg-gray-50 rounded-lg p-3"><div className="text-xl font-bold">{info.rows}</div><div className="text-xs text-gray-500">interactions used</div></div>
              <div className="bg-gray-50 rounded-lg p-3"><div className="text-xl font-bold text-green-700">{info.test_auc}</div><div className="text-xs text-gray-500">test AUC, learned weights</div></div>
              <div className="bg-gray-50 rounded-lg p-3"><div className="text-xl font-bold">{info.hand_weights_auc}</div><div className="text-xs text-gray-500">test AUC, hand-set weights</div></div>
            </div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">What drives a save or purchase (learned coefficients)</h3>
            <div className="space-y-1">
              {Object.entries(info.weights || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2 text-sm">
                  <span className="w-48">{LABELS[k] || k}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full ${v >= 0 ? 'bg-purple-500' : 'bg-red-400'}`} style={{ width: `${(Math.abs(v) / maxW) * 100}%` }} />
                  </div>
                  <span className="w-12 text-right font-mono text-xs">{v}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-3">
              The demo starts with simulated browsing sessions (marked synthetic) so the model has data to learn from. Real
              views, saves and orders are logged as you use the marketplace; retraining folds them in.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
