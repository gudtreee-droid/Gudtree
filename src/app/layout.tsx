import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Inter, Lilita_One, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import './gudtree.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-editorial',
  display: 'swap',
});

const lilitaOne = Lilita_One({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-lilita',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});
import NavigationProgress from '@/components/gudtree/NavigationProgress';
import FloatingNavbar from '@/components/gudtree/FloatingNavbar';
import GudTreeFooter from '@/components/gudtree/GudTreeFooter';
import Analytics from '@/components/Analytics';
import MainWrapper from '@/components/MainWrapper';
import FaviconManager from '@/components/FaviconManager';
import { getSiteBaseUrl } from '@/lib/siteUrl';

const siteBaseUrl = getSiteBaseUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteBaseUrl),
  title: {
    default: 'GudTree | Clean Eating, Healthy Snacking & Nutrition for India',
    template: '%s | GudTree',
  },
  description:
    'GudTree is India’s premier clean snacking and nutrition publication, delivering honest packed food audits, desi diet frameworks, and health-first wellness guides.',
  keywords: [
    'GudTree',
    'Healthy Snacking',
    'Clean Eating',
    'Diet and Nutrition India',
    'Healthy Indian Snacks',
    'Makhana Snacks',
    'Jaggery Gud Snacks',
    'Diabetic Friendly Indian Snacks',
    'PCOS Clean Diet',
    'Weight Loss Snacks India',
    'Zero Palm Oil Snacks',
  ],
  authors: [{ name: 'GudTree Editorial Team', url: 'https://www.gudtree.in' }],
  creator: 'GudTree',
  publisher: 'GudTree',
  applicationName: 'GudTree',
  alternates: {
    canonical: '/',
    languages: {
      'en-IN': '/',
      'hi-IN': '/',
      'x-default': '/',
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icon.png', type: 'image/png' },
      { url: '/favicon.png', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: 'GudTree | Clean Eating, Healthy Snacking & Nutrition for India',
    description:
      'GudTree is India’s premier clean snacking and nutrition publication, delivering honest packed food audits, desi diet frameworks, and health-first wellness guides.',
    url: 'https://www.gudtree.in',
    siteName: 'GudTree',
    images: [
      {
        url: '/icon.png',
        width: 1200,
        height: 630,
        alt: 'GudTree | Clean Eating, Healthy Snacking & Nutrition for India',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GudTree | Clean Eating, Healthy Snacking & Nutrition for India',
    description:
      'GudTree is India’s premier clean snacking and nutrition publication, delivering honest packed food audits, desi diet frameworks, and health-first wellness guides.',
    site: '@gudtree',
    creator: '@gudtree',
    images: ['/icon.png'],
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      'XbdogzVlqPujsbAEZX1QSarWva7vIEic91ks8pvqLok',
    other: {
      'msvalidate.01':
        process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ||
        '05EC8B509B0D975AE359C78A006A2A8F',
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'NewsMediaOrganization',
  '@id': 'https://www.gudtree.in/#organization',
  name: 'GudTree',
  alternateName: ['GudTree India', 'Gud Tree', 'GudTree Nutrition Desk'],
  url: 'https://www.gudtree.in/',
  logo: {
    '@type': 'ImageObject',
    url: 'https://www.gudtree.in/icon.png',
    width: 512,
    height: 512,
  },
  description:
    'GudTree is India’s premier healthy eating and snacking publication, delivering honest food label audits, clean snacking reviews, and clinical nutrition frameworks.',
  areaServed: {
    '@type': 'Country',
    name: 'India',
  },
  knowsAbout: [
    'Clean Eating India',
    'Healthy Snacking',
    'Food Label Audits',
    'Zero Palm Oil Foods',
    'Low Glycemic Index Diets',
    'Diabetic Friendly Snacks',
    'PCOS Nutrition',
    'Gut Health & Microbiome',
    'Makhana & Millets Nutrition',
    'Desi Superfoods',
  ],
  sameAs: [
    'https://twitter.com/gudtree',
    'https://www.instagram.com/gudtree',
    'https://www.linkedin.com/company/gudtree',
    'https://www.youtube.com/@gudtree',
  ],
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://www.gudtree.in/#website',
  url: 'https://www.gudtree.in/',
  name: 'GudTree',
  description: 'Clean Eating, Healthy Snacking & Nutrition for India.',
  publisher: {
    '@id': 'https://www.gudtree.in/#organization',
  },
  inLanguage: 'en-IN',
  potentialAction: {
    '@type': 'SearchAction',
    target: 'https://www.gudtree.in/category?q={search_term_string}',
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakartaSans.variable} ${lilitaOne.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://ik.imagekit.io" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://ik.imagekit.io" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col gt-font-sans bg-[#FFF9EC] text-[#102A56]"
      >
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NHHRH6MQ"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        <FloatingNavbar />
        <MainWrapper>{children}</MainWrapper>
        <GudTreeFooter />
        <Analytics />
        <FaviconManager />
      </body>
    </html>
  );
}
