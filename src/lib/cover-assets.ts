import { statSync } from 'node:fs';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import type { PressingGenre } from '../data/pressings';
import type { StudioRelease } from '../data/releases';

import relAgy from '../assets/covers/releases/agy.jpg';
import relBadges from '../assets/covers/releases/badges.jpg';
import relCredence from '../assets/covers/releases/credence.jpg';
import relHighphidelity from '../assets/covers/releases/highphidelity.jpg';
import relPowercord from '../assets/covers/releases/powercord.jpg';
import relTrycycle from '../assets/covers/releases/trycycle.jpg';

import pressClassical from '../assets/covers/pressings/classical.jpg';
import pressFunk from '../assets/covers/pressings/funk.jpg';
import pressIndustrial from '../assets/covers/pressings/industrial.jpg';
import pressJazz from '../assets/covers/pressings/jazz.jpg';
import pressKrautrock from '../assets/covers/pressings/krautrock.jpg';
import pressLofi from '../assets/covers/pressings/lofi.jpg';
import pressPunk from '../assets/covers/pressings/punk.jpg';
import pressSynth from '../assets/covers/pressings/synth.jpg';

import vol01 from '../assets/covers/volumes/vol-01.jpg';
import vol02 from '../assets/covers/volumes/vol-02.jpg';
import vol03 from '../assets/covers/volumes/vol-03.jpg';

const RELEASE_RAW: Record<StudioRelease['id'], ImageMetadata> = {
  trycycle: relTrycycle,
  credence: relCredence,
  agy: relAgy,
  powercord: relPowercord,
  badges: relBadges,
  highphidelity: relHighphidelity,
};

const PRESSING_RAW: Record<PressingGenre, ImageMetadata> = {
  jazz: pressJazz,
  synth: pressSynth,
  classical: pressClassical,
  punk: pressPunk,
  funk: pressFunk,
  lofi: pressLofi,
  krautrock: pressKrautrock,
  industrial: pressIndustrial,
};

const VOLUME_RAW: Record<string, ImageMetadata> = {
  'vol-01': vol01,
  'vol-02': vol02,
  'vol-03': vol03,
};

function devAssetVersion(src: ImageMetadata): string {
  const raw = src.src.split('?')[0] ?? '';
  if (raw.startsWith('/@fs/')) {
    try {
      const fsPath = decodeURIComponent(raw.slice('/@fs'.length));
      return String(Math.trunc(statSync(fsPath).mtimeMs));
    } catch {
      // Fall back to current timestamp if statSync is unavailable.
    }
  }
  return String(Date.now());
}

async function optimizeSquareCover(
  src: ImageMetadata,
  size: number,
  quality = 78,
): Promise<string> {
  const result = await getImage({
    src,
    width: size,
    height: size,
    format: 'webp',
    quality,
  });
  if (import.meta.env.DEV && result.src.startsWith('/_image?')) {
    return `${result.src}&v=${devAssetVersion(src)}`;
  }
  return result.src;
}

export async function getOptimizedReleaseCovers(): Promise<Record<StudioRelease['id'], string>> {
  const entries = await Promise.all(
    (Object.entries(RELEASE_RAW) as Array<[StudioRelease['id'], ImageMetadata]>).map(
      async ([id, meta]) => [id, await optimizeSquareCover(meta, 640, 80)] as const,
    ),
  );
  return Object.fromEntries(entries) as Record<StudioRelease['id'], string>;
}

export async function getOptimizedPressingCovers(): Promise<Record<PressingGenre, string>> {
  const entries = await Promise.all(
    (Object.entries(PRESSING_RAW) as Array<[PressingGenre, ImageMetadata]>).map(
      async ([genre, meta]) => [genre, await optimizeSquareCover(meta, 760, 78)] as const,
    ),
  );
  return Object.fromEntries(entries) as Record<PressingGenre, string>;
}

export async function getOptimizedVolumeCovers(): Promise<Record<string, string>> {
  const entries = await Promise.all(
    Object.entries(VOLUME_RAW).map(
      async ([id, meta]) => [id, await optimizeSquareCover(meta, 560, 78)] as const,
    ),
  );
  return Object.fromEntries(entries);
}
