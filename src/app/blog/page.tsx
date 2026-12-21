import React from 'react';
import { Metadata } from 'next';
import { getArticleSummaries, getCategories, getSiteConfig } from '@/data/db';
import { overlayDBArticles } from '@/lib/supabaseService';
import { stripArticleForCard } from '@/lib/articleSummary';
import { getSiteBaseUrl } from '@/lib/articlePageHelpers';
import GudTreeArchiveClient from '@/components/gudtree/GudTreeArchiveClient';

export const revalidate = 300;

export function generateMetadata(): Metadata {
  const siteConfig = getSiteConfig();
  const baseUrl = getSiteBaseUrl();
  const archiveUrl = `${baseUrl}/blog`;
  const defaultTitle = `Clean Food, Snacking & Nutrition Blog | ${siteConfig.name}`;
  const defaultDescription =
    'Honest food label audits, zero-palm-oil snack reviews, diabetic-friendly munching guides, and desi pantry swaps on GudTree.';

  return {
    title: { absolute: defaultTitle },
    description: defaultDescription,
    alternates: { canonical: archiveUrl },
    openGraph: {
      title: defaultTitle,
      description: defaultDescription,
      url: archiveUrl,
      siteName: siteConfig.name,
      type: 'website',
      images: [{ url: `${baseUrl}/icon.png`, width: 1200, height: 630, alt: defaultTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: defaultTitle,
      description: defaultDescription,
      images: [`${baseUrl}/icon.png`],
    },
  };
}

export default async function BlogPage() {
  const siteConfig = getSiteConfig();
  const baseUrl = getSiteBaseUrl();
  const allArticles = (await overlayDBArticles(getArticleSummaries(), { summaryOnly: true }))
    .filter((a) => (a.status || 'Published').toLowerCase() === 'published')
    .map(stripArticleForCard);

  const pageTitle = `Clean Food & Snacking Blog | ${siteConfig.name}`;
  const pageDescription =
    'Honest food label audits, zero-palm-oil snack reviews, diabetic-friendly munching guides, and desi pantry swaps on GudTree.';
  const pageUrl = `${baseUrl}/blog`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#collection`,
        url: pageUrl,
        name: pageTitle,
        description: pageDescription,
        isPartOf: {
          '@type': 'WebSite',
          '@id': `${baseUrl}/#website`,
          name: siteConfig.name,
          url: baseUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: pageUrl },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GudTreeArchiveClient
        initialArticles={allArticles}
        initialCategories={getCategories()}
      />
    </>
  );
}
