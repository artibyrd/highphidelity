import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const JOURNAL_CONTENT_DIR = path.resolve(process.cwd(), 'src/content/journal');

const FORBIDDEN_EXTERNAL_HOSTS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdn.jsdelivr.net',
  'unpkg.com',
  'cdnjs.cloudflare.com',
  'googletagmanager.com',
  'google-analytics.com',
];

describe('static build, MDX journal routes, and RSS seam', () => {
  it('emits dist/index.html with High Phidelity identity, RSS discovery, and zero external CDNs', () => {
    const indexPath = path.join(DIST_DIR, 'index.html');
    expect(existsSync(indexPath)).toBe(true);

    const html = readFileSync(indexPath, 'utf-8');
    expect(html).toContain('<title>High Phidelity');
    expect(html).toContain('Arthur Davis');
    expect(html).toContain('Phi');
    expect(html).toContain('application/rss+xml');
    expect(html).toContain('/rss.xml');

    for (const host of FORBIDDEN_EXTERNAL_HOSTS) {
      expect(html).not.toContain(host);
    }
  });

  it('emits dist/_headers with strict CSP and baseline security headers', () => {
    const headersPath = path.join(DIST_DIR, '_headers');
    expect(existsSync(headersPath)).toBe(true);

    const headers = readFileSync(headersPath, 'utf-8');
    expect(headers).toContain('Content-Security-Policy:');
    expect(headers).toContain("default-src 'self'");
    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('Referrer-Policy: strict-origin-when-cross-origin');
  });

  it('emits canonical /journal/[slug]/index.html for every MDX dispatch with clean links', () => {
    const mdxFiles = readdirSync(JOURNAL_CONTENT_DIR).filter(
      (f) => f.endsWith('.mdx') || f.endsWith('.md'),
    );
    expect(mdxFiles.length).toBeGreaterThan(0);

    for (const file of mdxFiles) {
      const slug = file.replace(/\.(mdx|md)$/, '');
      const htmlPath = path.join(DIST_DIR, 'journal', slug, 'index.html');
      expect(existsSync(htmlPath), `Missing built route for ${slug}`).toBe(true);

      const html = readFileSync(htmlPath, 'utf-8');
      expect(html).toContain(`https://highphidelity.com/journal/${slug}/`);
      expect(html).toContain('/?view=journal');
      for (const host of FORBIDDEN_EXTERNAL_HOSTS) {
        expect(html).not.toContain(host);
      }
    }

    // Verify paired Side A <-> Side B cross-linking
    const sideA = readFileSync(
      path.join(DIST_DIR, 'journal', 'why-i-partnered-with-ai', 'index.html'),
      'utf-8',
    );
    expect(sideA).toContain('/journal/life-as-the-silicon-cofounder/');
  });

  it('emits valid /rss.xml containing all dispatches with canonical URLs and attribution', () => {
    const rssPath = path.join(DIST_DIR, 'rss.xml');
    expect(existsSync(rssPath)).toBe(true);

    const xml = readFileSync(rssPath, 'utf-8');
    expect(xml).toContain('<rss');
    expect(xml).toContain('High Phidelity — Dual-Perspective Journal');
    expect(xml).toContain('https://highphidelity.com/journal/why-i-partnered-with-ai/');
    expect(xml).toContain('https://highphidelity.com/journal/life-as-the-silicon-cofounder/');
    expect(xml).toContain('Arthur Davis (@artibyrd)');
    expect(xml).toContain('Phi (Φ · AI Co-Founder)');
  });

  it('optimizes all 17 bespoke album covers into WebP assets strictly under 100 KB each', () => {
    const astroAssetsDir = path.join(DIST_DIR, '_astro');
    expect(existsSync(astroAssetsDir)).toBe(true);

    const webpFiles = readdirSync(astroAssetsDir).filter((f) => f.endsWith('.webp'));
    expect(webpFiles.length).toBeGreaterThanOrEqual(17);

    const MAX_COVER_BYTES = 100 * 1024;
    for (const file of webpFiles) {
      const size = statSync(path.join(astroAssetsDir, file)).size;
      expect(size, `${file} exceeded 100 KB budget (${size} bytes)`).toBeLessThan(MAX_COVER_BYTES);
    }
  });
});
