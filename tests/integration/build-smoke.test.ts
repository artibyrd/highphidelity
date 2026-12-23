import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

const FORBIDDEN_EXTERNAL_HOSTS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdn.jsdelivr.net',
  'unpkg.com',
  'cdnjs.cloudflare.com',
  'googletagmanager.com',
  'google-analytics.com',
];

describe('static build tracer-bullet seam', () => {
  it('emits dist/index.html with High Phidelity identity and zero external CDNs or trackers', () => {
    const indexPath = path.join(DIST_DIR, 'index.html');
    expect(existsSync(indexPath)).toBe(true);

    const html = readFileSync(indexPath, 'utf-8');
    expect(html).toContain('<title>High Phidelity');
    expect(html).toContain('Arthur Davis');
    expect(html).toContain('Phi');

    for (const host of FORBIDDEN_EXTERNAL_HOSTS) {
      expect(html).not.toContain(host);
    }
  });

  it('emits dist/_headers with strict CSP and baseline security headers', () => {
    const headersPath = path.join(DIST_DIR, '_headers');
    expect(existsSync(headersPath)).toBe(true);

    const headers = readFileSync(headersPath, 'utf-8');
    expect(headers).toContain("Content-Security-Policy:");
    expect(headers).toContain("default-src 'self'");
    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('Referrer-Policy: strict-origin-when-cross-origin');
  });
});
