import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { categories } from '../config/categories';
import { site } from '../config/site';
export const prerender = true;
export const GET: APIRoute = async () => {
  const articles = await getCollection('articles');
  const urls = [
    { loc: `${site.url}/`, lastmod: new Date().toISOString() },
    ...Object.keys(categories).map((slug) => ({ loc: `${site.url}/${slug}/` })),
    ...articles.map((a) => ({ loc: `${site.url}/${a.data.category}/${a.id.split('/').pop()}/`, lastmod: (a.data.updatedDate || a.data.pubDate).toISOString() })),
    ...['about','contact','disclaimer','privacy-policy','terms','editorial-policy','fact-checking','dmca','advertise','search'].map((p) => ({ loc: `${site.url}/${p}/` })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
