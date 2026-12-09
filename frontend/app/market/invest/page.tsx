'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, inr, post, ProducerCard } from '@/lib/market';
import { useAccount } from '@/components/market/MarketShell';
import { Badge, Empty, ErrorNote, FeatureBreakdown, Reasons, ScoreBar } from '@/components/market/bits';

interface Investor { id: string; name: string; type: string; sectors: string[]; stages: string[]; ticket_min: number; ticket_max: number; states: string[]; thesis: string }
interface Match { producer: ProducerCard; score: number; features: Record<string, number>; reasons: string[] }
interface Intro { id: string; producer_id: string; producer_name: string; initiated_by: string; status: string; message: string }

export default function InvestPage() {
  const account = useAccount();
  const [inv, setInv] = useState<Investor | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [intros, setIntros] = useState<Intro[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (account.role !== 'investor') return;
    api<{ investor: Investor; matches: Match[]; intros: Intro[] }>(`/investors/${account.id}/matches`)
      .then((r) => { setInv(r.investor); setMatches(r.matches); setIntros(r.intros); })
      .catch((e) => setError(e.message));
  }, [account]);
  useEffect(load, [load]);

  if (account.role !== 'investor') return <Empty>Switch to an investor / lender account (top right).</Empty>;
  if (!inv) return <div className="text-gray-500">Loading…</div>;

  const request = async (m: Match) => {
    try {
      await post('/intros', { investor_id: inv.id, producer_id: m.producer.id, initiated_by: 'investor',
        message: `${inv.name} would like to learn more about ${m.producer.name}.` });
      load();
    } catch (e: any) { setError(e.message); }
  };
  const respond = async (id: string, status: 'accepted' | 'declined') => {
    try { await post(`/intros/${id}/respond`, { status }); load(); } catch (e: any) { setError(e.message); }
  };

  return (
    <div className="space-y-6">
      <ErrorNote error={error} />
      <section className="bg-white border border-gray-200 rounded-2xl p-5">
        <div className="flex items-center gap-2"><h1 className="text-2xl font-bold">{inv.name}</h1><Badge>{inv.type}</Badge></div>
        <p className="text-gray-600 mt-1">{inv.thesis}</p>
        <div className="text-sm text-gray-500 mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <span>Sectors: {inv.sectors.join(', ')}</span>
          <span>Stages: {inv.stages.join(', ')}</span>
          <span>Ticket: {inr(inv.ticket_min)}–{inr(inv.ticket_max)}</span>
          <span>Regions: {inv.states.length ? inv.states.join(', ') : 'all India'}</span>
        </div>
      </section>

      {intros.some((x) => x.initiated_by === 'producer' && x.status === 'requested') && (
        <section className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
          <h2 className="font-bold">Businesses asking to meet you</h2>
          {intros.filter((x) => x.initiated_by === 'producer' && x.status === 'requested').map((x) => (
            <div key={x.id} className="flex items-center gap-2 text-sm">
              <span className="flex-1">{x.message}</span>
              <button onClick={() => respond(x.id, 'accepted')} className="bg-green-600 text-white px-3 py-1 rounded-lg">Accept</button>
              <button onClick={() => respond(x.id, 'declined')} className="border px-3 py-1 rounded-lg bg-white">Decline</button>
            </div>
          ))}
        </section>
      )}

      <section>
        <h2 className="text-lg font-bold">Women-led businesses that fit your mandate</h2>
        <p className="text-sm text-gray-500 mb-3">
          Ranked on sector, thesis, stage, ticket size vs funding need, geography and a readiness score built from revenue,
          ratings and order history. WISE makes introductions only; terms and money are agreed directly between the parties.
        </p>
        <div className="grid md:grid-cols-2 gap-3">
          {matches.map((m, i) => {
            const intro = intros.find((x) => x.producer_id === m.producer.id);
            return (
              <div key={m.producer.id} className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-sm">#{i + 1}</span>
                  <b>{m.producer.name}</b>
                  <Badge tone="purple">{m.producer.stage}</Badge>
                </div>
                <div className="text-sm text-gray-500">{m.producer.category} · {m.producer.city}, {m.producer.state} · ★ {m.producer.rating}</div>
                <div className="grid grid-cols-3 gap-2 text-center text-sm my-2">
                  <div className="bg-gray-50 rounded p-1"><div className="font-bold">{inr(m.producer.funding_need || 0)}</div><div className="text-[11px] text-gray-500">funding need</div></div>
                  <div className="bg-gray-50 rounded p-1"><div className="font-bold">{inr(m.producer.monthly_revenue || 0)}</div><div className="text-[11px] text-gray-500">monthly revenue</div></div>
                  <div className="bg-gray-50 rounded p-1"><div className="font-bold">{m.producer.readiness}/100</div><div className="text-[11px] text-gray-500">readiness</div></div>
                </div>
                <ScoreBar score={m.score} label="fit" />
                <Reasons reasons={m.reasons} />
                <details className="mt-1"><summary className="text-xs text-purple-700 cursor-pointer">Why this match</summary><FeatureBreakdown features={m.features} /></details>
                <div className="mt-2">
                  {intro
                    ? <Badge tone={intro.status === 'accepted' ? 'green' : intro.status === 'declined' ? 'red' : 'purple'}>introduction {intro.status}</Badge>
                    : <button onClick={() => request(m)} className="text-sm bg-purple-600 text-white px-3 py-1.5 rounded-lg">Request introduction</button>}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
