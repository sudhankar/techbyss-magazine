
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { categories } from '../config/categories';
import { site } from '../config/site';

export const prerender = true;

type SitemapUrl = {
  loc: string;
  lastmod?: string;
};

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const GET: APIRoute = async () => {
  const articles = await getCollection('articles');

  const urls: SitemapUrl[] = [
    { loc: `${site.url}/` },

    ...Object.keys(categories).map((slug) => ({
      loc: `${site.url}/${slug}/`,
    })),

    ...articles.map((article) => {
      const lastModified =
        article.data.updatedDate ?? article.data.pubDate;

      const slug = article.id.split('/').pop() ?? article.id;

      return {
        loc: `${site.url}/${article.data.category}/${slug}/`,
        lastmod: lastModified.toISOString(),
      };
    }),

    ...[
      'about',
      'contact',
      'disclaimer',
      'privacy-policy',
      'terms',
      'editorial-policy',
      'fact-checking',
      'dmca',
      'advertise',
      'search',
    ].map((page) => ({
      loc: `${site.url}/${page}/`,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls
    .map((url) => {
      const lastmod = url.lastmod
        ? `<lastmod>${escapeXml(url.lastmod)}</lastmod>`
        : '';

      return `<url><loc>${escapeXml(url.loc)}</loc>${lastmod}</url>`;
    })
    .join('')}</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
