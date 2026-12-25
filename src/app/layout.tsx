import type { Metadata, Viewport } from 'next';
import { Manrope, Playfair_Display } from 'next/font/google';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-manrope',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-playfair',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

const themeInitScript = `(function(){try{var t=localStorage.getItem('mir-theme');if(t!=='dark'&&t!=='light'){t='light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'СК «МИР» — квартиры в новостройках Петрозаводска',
    template: '%s | СК «МИР»',
  },
  description:
    'Жилой дом «Виданский» в Петрозаводске: 17 квартир, офис и 10 кладовых. Малоквартирный кирпично-монолитный дом, введён в эксплуатацию 6 декабря 2021 года.',
  keywords: ['купить квартиру Петрозаводск', 'новостройка Петрозаводск', 'СК МИР', 'квартиры от застройщика'],
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    siteName: 'СК «МИР»',
    title: 'СК «МИР» — квартиры в новостройках Петрозаводска',
    description: '17 квартир, офис и 10 кладовых в малоквартирном кирпично-монолитном доме. Введён в эксплуатацию 6 декабря 2021 года.',
    url: '/',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Жилой дом «Виданский» — СК «МИР»' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'СК «МИР» — квартиры в новостройках Петрозаводска',
    description: '17 квартир, офис и 10 кладовых в малоквартирном доме. Введён в эксплуатацию 6 декабря 2021 года.',
    images: ['/og-image.jpg'],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f4ee' },
    { media: '(prefers-color-scheme: dark)', color: '#12110f' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru" data-theme="light" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${manrope.variable} ${playfair.variable}`}>{children}</body>
    </html>
  );
}
