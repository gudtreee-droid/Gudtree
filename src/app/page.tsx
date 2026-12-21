import React from 'react';
import { Metadata } from 'next';
import { getArticleSummaries } from '@/data/db';
import { overlayDBArticles } from '@/lib/supabaseService';
import { stripArticleForCard } from '@/lib/articleSummary';

export const revalidate = 300;
import { BLOG_SHELF_TABS } from '@/data/blogShelfTabs';
import { getSiteBaseUrl } from '@/lib/siteUrl';
import GudTreeHomeView from '@/components/gudtree/GudTreeHomeView';
import { Article } from '@/types';

const baseUrl = getSiteBaseUrl();

export const metadata: Metadata = {
  title: {
    absolute: 'GudTree | Clean Eating, Healthy Snacking & Nutrition for India',
  },
  description:
    'GudTree is India’s clean snacking and food label audit publication—delivering zero-palm-oil swaps, low-GI diabetes guides, PCOS nutrition, and gut health reviews.',
  alternates: { canonical: baseUrl },
  openGraph: {
    title: 'GudTree | Clean Eating, Healthy Snacking & Nutrition for India',
    description:
      'Independent food label audits, zero-palm-oil snack swaps, low-GI diabetes guides, and desi nutrition frameworks for Indian households.',
    url: baseUrl,
    siteName: 'GudTree',
    type: 'website',
    images: [{ url: `${baseUrl}/icon.png`, width: 1200, height: 630, alt: 'GudTree' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GudTree | Clean Eating, Healthy Snacking & Nutrition for India',
    description:
      'Independent food label audits, zero-palm-oil snack swaps, and desi nutrition frameworks for Indian households.',
    images: [`${baseUrl}/icon.png`],
  },
};

function selectInitialHomeArticles(allArticles: Article[]): Article[] {
  const picked = new Map<string, Article>();
  const addAll = (list: Article[]) => {
    for (const a of list) {
      if (!picked.has(a.slug)) picked.set(a.slug, a);
    }
  };

  // 1. Articles needed by the 9 BlogDiscoveryTabsShelf tabs (top 6 each)
  for (const tab of BLOG_SHELF_TABS) {
    const matched = allArticles.filter((a) => {
      const hay = `${a.title} ${a.category} ${a.excerpt || ''} ${a.tag || ''}`.toLowerCase();
      return tab.keywords.some((kw) => hay.includes(kw));
    });
    if (matched.length >= 6) {
      addAll(matched.slice(0, 6));
    } else {
      const used = new Set(matched.map((m) => m.slug));
      const offsetSlice = allArticles
        .slice(tab.fallbackOffset)
        .concat(allArticles.slice(0, tab.fallbackOffset))
        .filter((a) => !used.has(a.slug));
      addAll([...matched, ...offsetSlice].slice(0, 6));
    }
  }

  // 2. Articles needed by the 7 category showcase sections on home (top 4 each)
  const snacks = allArticles.filter((a) => {
    const c = (a.category || '').toLowerCase();
    return c.includes('snack') || c.includes('label') || c.includes('pantry');
  });
  const snacksSlice = (snacks.length >= 4 ? snacks : allArticles).slice(0, 4);
  addAll(snacksSlice);

  const usedSnackSlugs = new Set(snacksSlice.map((a) => a.slug));
  const health = allArticles.filter(
    (a) =>
      !usedSnackSlugs.has(a.slug) &&
      ((a.category || '').toLowerCase().includes('gut') ||
        (a.category || '').toLowerCase().includes('diabet') ||
        (a.category || '').toLowerCase().includes('pcos') ||
        (a.category || '').toLowerCase().includes('heart'))
  );
  addAll((health.length >= 4 ? health : allArticles.filter((a) => !usedSnackSlugs.has(a.slug))).slice(0, 4));

  for (const kw of ['kid', 'gym', 'drink', 'market', 'women']) {
    addAll(allArticles.filter((a) => (a.category || '').toLowerCase().includes(kw)).slice(0, 4));
  }

  return Array.from(picked.values());
}

export default async function HomePage() {
  const rawArticles = (await overlayDBArticles(getArticleSummaries(), { summaryOnly: true }))
    .filter((a) => (a.status || 'Published').toLowerCase() === 'published');
  const slimArticles = selectInitialHomeArticles(rawArticles).map(stripArticleForCard);

  return (
    <div id="main" className="flex flex-col w-full max-w-full overflow-x-clip bg-[#FFF9EC] text-[#102A56]">
      <GudTreeHomeView articles={slimArticles} />
    </div>
  );
}
