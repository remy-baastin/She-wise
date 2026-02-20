import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { AccessibilityProvider } from '@/components/AccessibilityProvider';

export const metadata: Metadata = {
  metadataBase: new URL('http://localhost:3000'),
  title: 'WISE | Turn Your Skills into Income',
  description: 'AI-powered platform helping women monetize their skills from home. Get personalized income plans, business guidance, and automated marketing support.',
  keywords: 'women empowerment, home business, skills, income, AI assistant, tailoring, cooking, handicrafts',
  authors: [{ name: 'SHE-AGENT Team' }],
  openGraph: {
    title: 'WISE | Turn Your Skills into Income',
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
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <AccessibilityProvider>
            {children}
          </AccessibilityProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
