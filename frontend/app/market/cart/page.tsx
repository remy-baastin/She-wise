'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Trash2 } from 'lucide-react';
import { CartLine, getCart, inr, loadRazorpay, post, saveCart } from '@/lib/market';
import { useAccount } from '@/components/market/MarketShell';
import { Empty, ErrorNote, ProductArt } from '@/components/market/bits';

interface PaymentInfo { provider: 'razorpay' | 'demo'; order_id: string; amount: number; currency: string; key_id?: string }

export default function CartPage() {
  const router = useRouter();
  const account = useAccount();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState<{ orderId: string; amount: number } | null>(null);

  useEffect(() => setLines(getCart()), []);

  const update = (next: CartLine[]) => {
    setLines(next);
    saveCart(next);
  };
  const total = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const fee = total * 0.05;

  const finish = async (orderId: string, paymentId: string, signature: string) => {
    await post(`/orders/${orderId}/verify`, { payment_id: paymentId, signature });
    update([]);
    router.push(`/market/orders?placed=${orderId}`);
  };

  const checkout = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await post<{ order: { id: string; total: number }; payment: PaymentInfo }>('/orders', {
        buyer_id: account.id,
        address,
        items: lines.map((l) => ({ product_id: l.product.id, qty: l.qty })),
      });
      const { order, payment } = res;
      if (payment.provider === 'razorpay') {
        if (!(await loadRazorpay())) throw new Error('Could not load Razorpay Checkout');
        const rzp = new (window as any).Razorpay({
          key: payment.key_id,
          amount: payment.amount,
          currency: payment.currency,
          order_id: payment.order_id,
          name: 'WISE Market',
          description: `Order ${order.id}`,
          prefill: { name: account.name },
          theme: { color: '#9333ea' },
          handler: (r: any) => finish(order.id, r.razorpay_payment_id, r.razorpay_signature).catch((e) => setError(e.message)),
          modal: { ondismiss: () => setBusy(false) },
        });
        rzp.open();
      } else {
        setDemo({ orderId: order.id, amount: payment.amount / 100 });
      }
    } catch (e: any) {
      setError(e.message);
      setBusy(false);
    }
  };

  if (account.role !== 'buyer') return <Empty>Switch to a buyer account (top right) to use the cart.</Empty>;

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-3">
        <h1 className="text-2xl font-bold">Your cart</h1>
        {lines.length === 0 && <Empty>Your cart is empty. <Link href="/market" className="text-purple-700 underline">Browse the shop</Link></Empty>}
        {lines.map((l, i) => (
          <div key={l.product.id} className="bg-white border border-gray-200 rounded-xl flex items-center gap-4 p-3">
            <ProductArt category={l.product.category} className="w-20 h-20 rounded-lg text-3xl" />
            <div className="flex-1">
              <div className="font-semibold">{l.product.title}</div>
              <div className="text-xs text-gray-500">{l.product.city} · {inr(l.product.price)} / {l.product.unit}</div>
            </div>
            <input
              type="number"
              min={l.product.min_order}
              max={l.product.stock}
              value={l.qty}
              onChange={(e) => {
                const next = [...lines];
                next[i] = { ...l, qty: Math.max(l.product.min_order, parseInt(e.target.value) || 1) };
                update(next);
              }}
              className="w-16 border border-gray-300 rounded-lg px-2 py-1"
              aria-label={`Quantity of ${l.product.title}`}
            />
            <div className="w-24 text-right font-semibold">{inr(l.product.price * l.qty)}</div>
            <button onClick={() => update(lines.filter((_, j) => j !== i))} aria-label="Remove" className="text-gray-400 hover:text-red-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <aside className="bg-white border border-gray-200 rounded-xl p-4 h-fit space-y-3">
        <h2 className="font-bold">Checkout</h2>
        <label className="block text-sm text-gray-600">
          Delivery address
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={3} className="mt-1 w-full border border-gray-300 rounded-lg px-2 py-1" placeholder="House, street, city, PIN" />
        </label>
        <div className="text-sm flex justify-between"><span>Items</span><span>{inr(total)}</span></div>
        <div className="text-xs text-gray-500 flex justify-between"><span>of which goes to makers</span><span>{inr(total - fee)}</span></div>
        <div className="text-xs text-gray-500 flex justify-between"><span>platform fee (5%)</span><span>{inr(fee)}</span></div>
        <div className="font-bold text-lg flex justify-between border-t pt-2"><span>Total</span><span>{inr(total)}</span></div>
        <ErrorNote error={error} />
        <button
          disabled={!lines.length || busy}
          onClick={checkout}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-3 rounded-lg disabled:opacity-50"
        >
          <Lock className="w-4 h-4" /> {busy ? 'Processing…' : `Pay ${inr(total)}`}
        </button>
        <p className="text-[11px] text-gray-500">Payments are held by the platform and released to each maker when her part of the order is delivered.</p>
      </aside>

      {demo && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" role="dialog" aria-modal>
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-3">
            <div className="text-xs uppercase tracking-wide text-gray-500">Demo payment gateway</div>
            <div className="text-2xl font-bold">{inr(demo.amount)}</div>
            <p className="text-sm text-gray-600">
              No payment keys are configured, so this simulates a successful UPI/card payment. Set Razorpay test keys on
              the server to use the real Razorpay Checkout.
            </p>
            <button
              onClick={() => finish(demo.orderId, `demo_pay_${Date.now()}`, 'demo-signature').catch((e) => { setError(e.message); setDemo(null); setBusy(false); })}
              className="w-full bg-green-600 text-white font-semibold py-2 rounded-lg"
            >
              Simulate successful payment
            </button>
            <button onClick={() => { setDemo(null); setBusy(false); }} className="w-full text-sm text-gray-600">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
