import { NextResponse } from 'next/server';
import { getArticles, getCategories } from '@/data/db';
import { getArticlesFromDB } from '@/lib/supabaseService';
import { getBlogUrl } from '@/lib/blogUrl';
import { getSiteBaseUrl } from '@/lib/siteUrl';
import { FOCUS_SLUGS } from '@/data/focusPagesData';

export const dynamic = 'force-dynamic';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoDate(raw?: string, fallback = '2026-11-25T00:00:00.000Z'): string {
  if (!raw) return fallback;
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return fallback;
  return new Date(parsed).toISOString();
}

export async function GET() {
  const baseUrl = getSiteBaseUrl();

  const dbArticles = await getArticlesFromDB().catch(() => null);
  const articles = dbArticles && dbArticles.length > 0 ? dbArticles : getArticles();
  const categories = getCategories();

  const publishedArticles = articles.filter((article) => {
    const status = (article.status || 'Published').toLowerCase();
    return status === 'published' && !article.noIndex;
  });

  const latestArticleDate = publishedArticles.reduce((latest, art) => {
    const iso = toIsoDate(art.updatedDate || art.publishDate || art.date);
    return iso > latest ? iso : latest;
  }, '2026-11-25T00:00:00.000Z');

  interface SitemapEntry {
    loc: string;
    lastmod: string;
    changefreq: string;
    priority: string;
    image?: string;
    imageTitle?: string;
  }

  const staticPages: SitemapEntry[] = [
    { loc: baseUrl, lastmod: latestArticleDate, changefreq: 'daily', priority: '1.0' },
    { loc: `${baseUrl}/blog`, lastmod: latestArticleDate, changefreq: 'daily', priority: '0.9' },
    { loc: `${baseUrl}/category`, lastmod: latestArticleDate, changefreq: 'daily', priority: '0.8' },
    { loc: `${baseUrl}/editorial-policy`, lastmod: '2026-11-25T00:00:00.000Z', changefreq: 'monthly', priority: '0.75' },
    { loc: `${baseUrl}/write-for-us`, lastmod: '2026-11-25T00:00:00.000Z', changefreq: 'monthly', priority: '0.65' },
    { loc: `${baseUrl}/contact`, lastmod: '2026-11-25T00:00:00.000Z', changefreq: 'monthly', priority: '0.5' },
    { loc: `${baseUrl}/privacy`, lastmod: '2026-11-25T00:00:00.000Z', changefreq: 'monthly', priority: '0.4' },
    { loc: `${baseUrl}/terms`, lastmod: '2026-11-25T00:00:00.000Z', changefreq: 'monthly', priority: '0.4' },
  ];

  const focusPages: SitemapEntry[] = FOCUS_SLUGS.map((slug) => ({
    loc: `${baseUrl}/focus/${slug}`,
    lastmod: latestArticleDate,
    changefreq: 'weekly',
    priority: '0.85',
  }));

  const categoryPages: SitemapEntry[] = categories
    .filter((cat) => cat.slug !== 'home' && cat.isVisible !== false)
    .map((cat) => ({
      loc: `${baseUrl}/category/${cat.slug}`,
      lastmod: latestArticleDate,
      changefreq: 'daily',
      priority: '0.75',
    }));

  const articlePages: SitemapEntry[] = publishedArticles.map((article) => {
    const imageUrl = article.image
      ? article.image.startsWith('http')
        ? article.image
        : `${baseUrl}${article.image.startsWith('/') ? '' : '/'}${article.image}`
      : undefined;

    return {
      loc: `${baseUrl}${getBlogUrl(article)}`,
      lastmod: toIsoDate(article.updatedDate || article.publishDate || article.date),
      changefreq: 'weekly',
      priority: '0.85',
      image: imageUrl,
      imageTitle: article.title,
    };
  });

  const allEntries = [...staticPages, ...focusPages, ...categoryPages, ...articlePages];

  const urlNodes = allEntries
    .map((entry) => {
      const imageXml = entry.image
        ? `\n    <image:image>\n      <image:loc>${escapeXml(entry.image)}</image:loc>${
            entry.imageTitle ? `\n      <image:title>${escapeXml(entry.imageTitle)}</image:title>` : ''
          }\n    </image:image>`
        : '';

      return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>${imageXml}\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urlNodes}\n</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
