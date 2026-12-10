import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().min(12).max(110),
    description: z.string().min(45).max(180),
    category: z.enum([
      'mobile-apps',
      'mobile-tips',
      'pc-tips',
      'technology',
      'cyber-security',
      'gadgets',
      'internet-services',
      'ai-technology',
    ]),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author: z.string().default('TechByss Editorial Desk'),
    tags: z.array(z.string()).default([]),
    readingTime: z.number().int().positive().default(4),
    illustration: z.string().default('technology'),
    status: z.literal('published'),
    topicId: z.string().optional(),
    sources: z.array(z.object({ label: z.string(), url: z.string().url() })).min(1),
  }),
});

export const collections = { articles };
