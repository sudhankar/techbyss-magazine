import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config/site';
export const prerender = true;
const escapeXml = (s: string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
export const GET: APIRoute = async () => {
  const articles = (await getCollection('articles')).sort((a,b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  const items = articles.map((a) => {
    const url = `${site.url}/${a.data.category}/${a.id.split('/').pop()}/`;
    return `<item><title>${escapeXml(a.data.title)}</title><link>${url}</link><guid>${url}</guid><description>${escapeXml(a.data.description)}</description><pubDate>${a.data.pubDate.toUTCString()}</pubDate></item>`;
  }).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${site.name}</title><link>${site.url}</link><description>${escapeXml(site.description)}</description><language>hi-IN</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
