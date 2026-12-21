import React from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import { Metadata } from 'next';
import { getArticles, getArticleBySlug, getSiteConfig } from '@/data/db';
import { getArticlesFromDB, overlaySingleDBArticle } from '@/lib/supabaseService';
import { getCategorySlug } from '@/data/categories';
import { stripArticleForCard } from '@/lib/articleSummary';
import GudTreeArticleView from '@/components/gudtree/GudTreeArticleView';
import {
  getSiteBaseUrl,
  buildArticleMetadata,
  buildArticleJsonLd,
  selectArticleRecommendations,
} from '@/lib/articlePageHelpers';

export const revalidate = 300;

interface PageProps {
  params: Promise<{
    category: string;
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const dbArticles = await getArticlesFromDB();
  const articles = dbArticles && dbArticles.length > 0 ? dbArticles : getArticles();
  return articles.map((article) => ({
    category: getCategorySlug(article.category),
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const baseArticle = getArticleBySlug(slug);
  const article = await overlaySingleDBArticle(slug, baseArticle);
  return buildArticleMetadata(article);
}

export default async function CategoryArticleDetailPage({ params }: PageProps) {
  const { category, slug } = await params;
  const dbArticles = await getArticlesFromDB();
  const baseArticle =
    dbArticles?.find((a) => a.slug === slug || a.id === slug) || getArticleBySlug(slug);
  const article = await overlaySingleDBArticle(slug, baseArticle);

  if (!article) {
    notFound();
  }

  const expectedCatSlug = getCategorySlug(article.category);
  if (category.toLowerCase() !== expectedCatSlug.toLowerCase()) {
    permanentRedirect(`/${expectedCatSlug}/${article.slug}`);
  }

  const siteConfig = getSiteConfig();
  const baseUrl = getSiteBaseUrl();
  const allArticles = dbArticles && dbArticles.length > 0 ? dbArticles : getArticles();
  const { relatedArticles, topSidebarArticles } = selectArticleRecommendations(
    allArticles,
    article
  );
  const currentIdx = allArticles.findIndex((a) => a.slug === article.slug);
  const prevArticle = currentIdx > 0 ? allArticles[currentIdx - 1] : null;
  const nextArticle =
    currentIdx >= 0 && currentIdx < allArticles.length - 1
      ? allArticles[currentIdx + 1]
      : null;

  const shouldShowFeaturedImage =
    article.showFeaturedImage !== false &&
    article.showFeaturedImage !== 'No' &&
    article.showFeaturedImage !== 'no';
  const shouldShowPopularPosts = !article.disablePopularPostsDisplay;
  const articleUrl = `${baseUrl}/${expectedCatSlug}/${article.slug}`;
  const jsonLd = buildArticleJsonLd(article, articleUrl);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GudTreeArticleView
        article={article}
        relatedArticles={relatedArticles.map(stripArticleForCard)}
        topSidebarArticles={topSidebarArticles.map(stripArticleForCard)}
        prevArticle={prevArticle ? stripArticleForCard(prevArticle) : null}
        nextArticle={nextArticle ? stripArticleForCard(nextArticle) : null}
        showFeaturedImage={shouldShowFeaturedImage}
        shouldShowPopularPosts={shouldShowPopularPosts}
        siteName={siteConfig.name}
      />
    </>
  );
}
