import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || 'https://docuparse.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'DocuParse | AI Tender Processing Pipeline',
    template: '%s | DocuParse',
  },
  description:
      'Serverless architecture for extracting BOQ line items from 300+ page PDFs with 93% accuracy using Cloudflare Workers and Gemini API.',
  keywords: [
    'AI Document Extraction',
    'Tender Pricing',
    'Cloudflare Workers',
    'Gemini API',
    'BOQ Automation',
  ],
  authors: [{ name: 'Lesego Makweya' }],
  openGraph: {
    title: 'DocuParse | Intelligent Document Extraction',
    description:
        'Automate tender pricing with serverless AI. Extract structured financial data from complex PDFs in seconds.',
    url: '/',
    siteName: 'DocuParse',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'DocuParse Dashboard Preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DocuParse | AI Tender Processing',
    description: 'Serverless pipeline for BOQ extraction with 93% accuracy.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
      <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
      <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
      >
        <div className="relative flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
        <Toaster position="bottom-right" />
      </ThemeProvider>
      </body>
      </html>
  );
}