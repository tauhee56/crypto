import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CryptoWallet — Secure Crypto On-Ramp',
  description: 'The fastest and most secure way to convert fiat to crypto. Send USDT globally with ease.',
  keywords: 'crypto wallet, USDT, fiat to crypto, on-ramp, send crypto',
  openGraph: {
    title: 'CryptoWallet — Secure Crypto On-Ramp',
    description: 'Convert fiat to crypto and send USDT globally.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} dark`}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1a1a3e',
                color: '#fff',
                border: '1px solid rgba(99,102,241,0.3)',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
