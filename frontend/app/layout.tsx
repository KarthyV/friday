import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import StoreProvider from '@/components/layout/StoreProvider';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Friday – AI Assistant',
  description: 'Friday is your personal AI assistant powered by advanced language models.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="h-full bg-[#1a1a1a] text-[#f5f5f5] font-sans">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
