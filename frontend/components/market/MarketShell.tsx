'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ShoppingCart, Store, ClipboardList, Briefcase, Package, Brain, Home } from 'lucide-react';
import { Account, api, getAccount, getCart, setAccount, Role } from '@/lib/market';

interface Accounts {
  buyers: { id: string; name: string; type: string; city: string }[];
  producers: { id: string; name: string; city: string; category: string }[];
  investors: { id: string; name: string; type: string }[];
}

const NAV: { href: string; label: string; icon: any; roles: Role[] }[] = [
  { href: '/market', label: 'Shop', icon: Store, roles: ['buyer', 'producer', 'investor'] },
  { href: '/market/requests', label: 'Bulk requests', icon: ClipboardList, roles: ['buyer', 'producer'] },
  { href: '/market/sell', label: 'My shop', icon: Package, roles: ['producer'] },
  { href: '/market/invest', label: 'Invest', icon: Briefcase, roles: ['investor'] },
  { href: '/market/orders', label: 'Orders', icon: ClipboardList, roles: ['buyer', 'producer'] },
  { href: '/market/how-matching-works', label: 'How matching works', icon: Brain, roles: ['buyer', 'producer', 'investor'] },
];

export function useAccount(): Account {
  const [acc, setAcc] = useState<Account>({ role: 'buyer', id: 'b001', name: 'Arun' });
  useEffect(() => {
    const update = () => setAcc(getAccount());
    update();
    window.addEventListener('wise-account', update);
    return () => window.removeEventListener('wise-account', update);
  }, []);
  return acc;
}

export default function MarketShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const account = useAccount();
  const [accounts, setAccounts] = useState<Accounts | null>(null);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    api<Accounts>('/accounts').then(setAccounts).catch(() => {});
    const update = () => setCartCount(getCart().reduce((n, l) => n + l.qty, 0));
    update();
    window.addEventListener('wise-cart', update);
    return () => window.removeEventListener('wise-cart', update);
  }, []);

  const onSwitch = (value: string) => {
    const [role, id] = value.split(':') as [Role, string];
    const list: any[] =
      role === 'buyer' ? accounts?.buyers || [] : role === 'producer' ? accounts?.producers || [] : accounts?.investors || [];
    const found = list.find((x) => x.id === id);
    if (found) setAccount({ role, id, name: found.name });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-4">
          <Link href="/" className="flex items-center gap-2">
            <Home className="w-4 h-4 text-gray-400" />
            <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              WISE Market
            </span>
          </Link>
          <nav className="flex flex-wrap gap-1 text-sm">
            {NAV.filter((n) => n.roles.includes(account.role)).map(({ href, label, icon: Icon }) => {
              const active = href === '/market' ? pathname === href || pathname?.startsWith('/market/product') : pathname?.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium ${
                    active ? 'bg-purple-100 text-purple-700' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <label className="text-xs text-gray-500 hidden md:block">Acting as</label>
            <select
              value={`${account.role}:${account.id}`}
              onChange={(e) => onSwitch(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white max-w-[230px]"
              aria-label="Switch demo account"
            >
              <optgroup label="Buyers">
                {accounts?.buyers.map((b) => (
                  <option key={b.id} value={`buyer:${b.id}`}>{b.name} · {b.type}, {b.city}</option>
                ))}
              </optgroup>
              <optgroup label="Producers (women-led businesses)">
                {accounts?.producers.map((p) => (
                  <option key={p.id} value={`producer:${p.id}`}>{p.name} · {p.city}</option>
                ))}
              </optgroup>
              <optgroup label="Investors / lenders">
                {accounts?.investors.map((i) => (
                  <option key={i.id} value={`investor:${i.id}`}>{i.name} · {i.type}</option>
                ))}
              </optgroup>
              {!accounts && <option value={`${account.role}:${account.id}`}>{account.name}</option>}
            </select>
            {account.role === 'buyer' && (
              <Link href="/market/cart" className="relative p-2 rounded-lg hover:bg-gray-100" aria-label="Cart">
                <ShoppingCart className="w-5 h-5 text-gray-700" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-pink-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
      <footer className="max-w-7xl mx-auto px-4 pb-8 text-xs text-gray-400">
        Demo marketplace: all businesses, buyers and investors are fictional. Payments run in test mode.
      </footer>
    </div>
  );
}
