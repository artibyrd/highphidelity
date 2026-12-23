import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { getAuthorDisplay } from '../lib/journal';

export async function GET(context: APIContext) {
  const entries = await getCollection('journal');
  const sorted = entries
    .slice()
    .sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());

  return rss({
    title: 'High Phidelity — Dual-Perspective Journal',
    description:
      'Side A (Arthur Davis @artibyrd) and Side B (Phi, AI Co-Founder) engineering dispatches, hardware bench notes, and studio architecture essays.',
    site: context.site ?? 'https://highphidelity.com',
    items: sorted.map((entry) => {
      const authorMeta = getAuthorDisplay(entry.data.author);
      return {
        title: entry.data.title,
        pubDate: entry.data.publishedAt,
        description: entry.data.intro,
        link: `/journal/${entry.id}/`,
        author: authorMeta.name,
        categories: [entry.data.category, `Side ${entry.data.side}`],
      };
    }),
  });
}
