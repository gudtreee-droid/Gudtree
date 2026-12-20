export const PRODUCTION_SITE_URL = 'https://www.gudtree.in';

export function getSiteBaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  const isProd =
    process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';

  if (!raw) {
    return PRODUCTION_SITE_URL;
  }

  // Never allow localhost / 127.0.0.1 in production builds
  if (isProd && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(raw)) {
    return PRODUCTION_SITE_URL;
  }

  return raw;
}
