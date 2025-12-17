import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('http://localhost:3000'),
  title: 'SHE-AGENT | Turn Your Skills into Income',
  description: 'AI-powered platform helping women monetize their skills from home. Get personalized income plans, business guidance, and automated marketing support.',
  keywords: 'women empowerment, home business, skills, income, AI assistant, tailoring, cooking, handicrafts',
  authors: [{ name: 'SHE-AGENT Team' }],
  openGraph: {
    title: 'SHE-AGENT | Turn Your Skills into Income',
    description: 'AI-powered platform helping women monetize their skills from home.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
