import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getArticles, getArticleSummaries, saveArticles } from '@/data/db';
import { Article } from '@/types';
import { isSupabaseConfigured } from '@/lib/supabase';
import {
  getArticlesFromDB,
  overlayDBArticles,
  upsertArticleInDB,
  deleteArticleFromDB,
  unescapeDoubleEscapedHtml,
} from '@/lib/supabaseService';
import { getCategorySlug } from '@/data/categories';
import { stripArticleForCard } from '@/lib/articleSummary';
import { verifyAdminAuth } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

function revalidateArticleRoutes(article: Partial<Article>) {
  try {
    revalidatePath('/');
    revalidatePath('/blog');
    revalidatePath('/sitemap.xml');
    if (article.category) {
      const catSlug = getCategorySlug(article.category);
      revalidatePath(`/category/${catSlug}`);
      if (article.slug) {
        revalidatePath(`/${catSlug}/${article.slug}`);
      }
    }
  } catch (err) {
    console.warn('revalidatePath warning:', err);
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const summaryOnly = searchParams.get('summary') === '1';

  // Return local articles overlaid with any persisted Supabase edits
  const baseArticles = summaryOnly ? getArticleSummaries().map(stripArticleForCard) : getArticles();
  if (baseArticles && baseArticles.length > 0) {
    const articles = summaryOnly ? baseArticles : await overlayDBArticles(baseArticles);
    return NextResponse.json(articles, {
      headers: summaryOnly
        ? { 'Cache-Control': 'public, max-age=120, s-maxage=300, stale-while-revalidate=600' }
        : { 'Cache-Control': 'no-store' },
    });
  }

  // Fallback to Supabase if local is empty
  const dbArticles = await getArticlesFromDB();
  const safeDb = dbArticles || [];
  return NextResponse.json(summaryOnly ? safeDb.map(stripArticleForCard) : safeDb);
}

export async function POST(request: Request) {
  const auth = verifyAdminAuth(request);
  if (!auth.authenticated) {
    return NextResponse.json(
      { error: 'Unauthorized: Admin authentication required.' },
      { status: 401 }
    );
  }

  try {
    const newArticle: Article = await request.json();
    if (!newArticle.title) {
      return NextResponse.json({ error: 'Missing title' }, { status: 400 });
    }

    if (!newArticle.slug) {
      newArticle.slug =
        newArticle.title
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim() || `story-${Date.now()}`;
    }

    if (!newArticle.id) {
      newArticle.id = newArticle.slug;
    }

    if (newArticle.content) {
      newArticle.content = unescapeDoubleEscapedHtml(newArticle.content);
    }

    // 1. Save to Supabase
    const dbSaved = await upsertArticleInDB(newArticle);
    if (isSupabaseConfigured && !dbSaved) {
      return NextResponse.json(
        { error: 'Failed to persist article to Supabase database.' },
        { status: 500 }
      );
    }

    // 2. Backup to local JSON (best-effort in serverless)
    const articles = getArticles();
    const existingIndex = articles.findIndex(
      (art) => (newArticle.id && art.id === newArticle.id) || art.slug === newArticle.slug
    );

    let updated: Article[];
    if (existingIndex !== -1) {
      articles[existingIndex] = { ...articles[existingIndex], ...newArticle };
      updated = [...articles];
    } else {
      updated = [newArticle, ...articles];
    }
    saveArticles(updated);
    revalidateArticleRoutes(newArticle);

    return NextResponse.json(newArticle, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  const auth = verifyAdminAuth(request);
  if (!auth.authenticated) {
    return NextResponse.json(
      { error: 'Unauthorized: Admin authentication required.' },
      { status: 401 }
    );
  }

  try {
    const updatedArticle: Article = await request.json();
    if (!updatedArticle.title) {
      return NextResponse.json({ error: 'Missing article title' }, { status: 400 });
    }

    if (!updatedArticle.slug) {
      updatedArticle.slug =
        updatedArticle.title
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim() || `story-${Date.now()}`;
    }

    if (!updatedArticle.id) {
      updatedArticle.id = updatedArticle.slug;
    }

    if (updatedArticle.content) {
      updatedArticle.content = unescapeDoubleEscapedHtml(updatedArticle.content);
    }

    // 1. Save to Supabase
    const dbSaved = await upsertArticleInDB(updatedArticle);
    if (isSupabaseConfigured && !dbSaved) {
      return NextResponse.json(
        { error: 'Failed to persist article to Supabase database.' },
        { status: 500 }
      );
    }

    // 2. Backup to local JSON
    const articles = getArticles();
    const index = articles.findIndex(
      (art) => (updatedArticle.id && art.id === updatedArticle.id) || art.slug === updatedArticle.slug
    );

    let updatedList: Article[];
    if (index === -1) {
      updatedList = [updatedArticle, ...articles];
    } else {
      articles[index] = { ...articles[index], ...updatedArticle };
      updatedList = [...articles];
    }
    saveArticles(updatedList);
    revalidateArticleRoutes(updatedArticle);

    return NextResponse.json(updatedArticle);
  } catch (e) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const auth = verifyAdminAuth(request);
  if (!auth.authenticated) {
    return NextResponse.json(
      { error: 'Unauthorized: Admin authentication required.' },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const slug = searchParams.get('slug');

    const identifier = slug || id;
    if (!identifier) {
      return NextResponse.json({ error: 'Missing article identifier (id or slug)' }, { status: 400 });
    }

    // 1. Delete from Supabase
    await deleteArticleFromDB(identifier);

    // 2. Delete from local JSON backup
    const articles = getArticles();
    const filtered = articles.filter((art) => art.id !== id && art.slug !== slug);
    saveArticles(filtered);

    return NextResponse.json({ message: 'Article deleted successfully' });
  } catch (e) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
