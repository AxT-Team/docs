import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { site } from '@site';
import { Header } from '@/components/Header';
import { Behaviors } from '@/components/Behaviors';
import { themeScript } from '@/components/ThemeToggle';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: `${site.name} — ${site.tagline}`,
  description: site.description,
  applicationName: site.name,
  manifest: '/manifest.webmanifest',
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  openGraph: { type: 'website', siteName: site.name, locale: 'zh_CN' },
  twitter: { card: 'summary_large_image' },
  alternates: { types: { 'text/plain': [{ url: '/llms.txt', title: 'llms.txt' }] } },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
  ],
};

/** 访问统计：站点 ID 由构建环境变量 STATS_SITE_ID 提供，未设置时不加载脚本。 */
const statsSiteId = process.env.STATS_SITE_ID;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={site.locale} data-theme="dark" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {statsSiteId && <script src="https://stats.axtn.net/api/script.js" data-site-id={statsSiteId} defer />}
      </head>
      <body>
        <a className="skip" href="#_top">跳到正文</a>
        <Header />
        {children}
        <Behaviors />
      </body>
    </html>
  );
}
