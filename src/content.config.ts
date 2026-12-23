import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const journal = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/journal' }),
  schema: z.object({
    title: z.string().min(1),
    code: z.string().regex(/^[AB][1-3]$/, 'Track code must be A1-A3 or B1-B3'),
    side: z.enum(['A', 'B']),
    author: z.enum(['arthur', 'phi']),
    volumeId: z.string().min(1),
    dateLabel: z.string().min(1),
    publishedAt: z.coerce.date(),
    readTime: z.string().min(1),
    category: z.string().min(1),
    pairedSlug: z.string().nullable().default(null),
    intro: z.string().min(1),
  }),
});

export const collections = { journal };
