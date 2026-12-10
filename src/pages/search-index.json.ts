import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
export const prerender = true;
export const GET: APIRoute = async () => {
  const articles = await getCollection('articles');
  const index = articles.map((article) => ({
    title: article.data.title,
    description: article.data.description,
    category: article.data.category,
    url: `/${article.data.category}/${article.id.split('/').slice(1).join('/')}/`,
    tags: article.data.tags,
  }));
  return new Response(JSON.stringify(index), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
