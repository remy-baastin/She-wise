import MarketShell from '@/components/market/MarketShell';

export const metadata = { title: 'WISE Market | Buy from women-led businesses' };

export default function MarketLayout({ children }: { children: React.ReactNode }) {
  return <MarketShell>{children}</MarketShell>;
}
