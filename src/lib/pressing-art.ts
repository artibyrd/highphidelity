import type { PressingGenre } from '../data/pressings';

const SVG_NS = 'http://www.w3.org/2000/svg';

function addSvg(
  parent: SVGElement,
  tag: string,
  attrs: Record<string, string>,
): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  parent.appendChild(el);
  return el;
}

/**
 * Renders crisp genre-specific vector album art via safe SVG DOM APIs.
 * Serves as the vector baseline and fallback behind Milestone 6 raster covers.
 */
export function renderGenreAlbumArt(svg: SVGSVGElement, genre: PressingGenre): void {
  svg.replaceChildren();
  const defs = addSvg(svg, 'defs', {});

  if (genre === 'jazz') {
    addSvg(svg, 'rect', { x: '250', y: '0', width: '198', height: '448', fill: 'rgba(53, 88, 196, 0.28)' });
    addSvg(svg, 'rect', { x: '0', y: '278', width: '448', height: '8', fill: 'rgba(247, 194, 68, 0.55)' });
    addSvg(svg, 'circle', { cx: '355', cy: '335', r: '126', fill: 'rgba(247, 194, 68, 0.16)', stroke: 'rgba(247, 194, 68, 0.48)', 'stroke-width': '2' });
    addSvg(svg, 'circle', { cx: '355', cy: '335', r: '78', fill: 'none', stroke: 'rgba(224, 43, 64, 0.62)', 'stroke-width': '16' });
    addSvg(svg, 'line', { x1: '355', y1: '170', x2: '355', y2: '448', stroke: 'rgba(247, 194, 68, 0.65)', 'stroke-width': '6' });
    addSvg(svg, 'rect', { x: '312', y: '44', width: '98', height: '98', fill: 'none', stroke: 'rgba(255,255,255,0.16)', 'stroke-width': '1.5' });
  } else if (genre === 'synth') {
    const sunG = addSvg(defs, 'linearGradient', { id: 'art-synth-sun', x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
    addSvg(sunG, 'stop', { offset: '0%', 'stop-color': '#f7c244', 'stop-opacity': '0.55' });
    addSvg(sunG, 'stop', { offset: '100%', 'stop-color': '#e02b40', 'stop-opacity': '0.32' });
    addSvg(svg, 'circle', { cx: '224', cy: '198', r: '112', fill: 'url(#art-synth-sun)' });
    for (let y = 148; y <= 270; y += 14) {
      addSvg(svg, 'rect', { x: '90', y: String(y), width: '268', height: '4', fill: '#0c1336', opacity: '0.72' });
    }
    addSvg(svg, 'line', { x1: '0', y1: '274', x2: '448', y2: '274', stroke: 'rgba(247,194,68,0.65)', 'stroke-width': '1.5' });
    for (const gy of [292, 316, 348, 388, 434]) {
      addSvg(svg, 'line', { x1: '0', y1: String(gy), x2: '448', y2: String(gy), stroke: 'rgba(92,132,255,0.38)', 'stroke-width': '1' });
    }
    for (const dx of [-260, -140, -50, 50, 140, 260]) {
      addSvg(svg, 'line', { x1: '224', y1: '274', x2: String(224 + dx * 2), y2: '448', stroke: 'rgba(92,132,255,0.36)', 'stroke-width': '1' });
    }
  } else if (genre === 'classical') {
    const skyG = addSvg(defs, 'radialGradient', { id: 'art-ecm-moon', cx: '72%', cy: '24%', r: '46%' });
    addSvg(skyG, 'stop', { offset: '0%', 'stop-color': '#f5e7c4', 'stop-opacity': '0.35' });
    addSvg(skyG, 'stop', { offset: '100%', 'stop-color': '#121d42', 'stop-opacity': '0' });
    addSvg(svg, 'rect', { x: '0', y: '0', width: '448', height: '448', fill: 'url(#art-ecm-moon)' });
    addSvg(svg, 'circle', { cx: '322', cy: '112', r: '36', fill: 'rgba(247,194,68,0.22)', stroke: 'rgba(247,194,68,0.65)', 'stroke-width': '1.2' });
    addSvg(svg, 'path', { d: 'M0,210 Q110,148 224,188 T448,162 L448,265 L0,265 Z', fill: 'rgba(53,88,196,0.32)' });
    addSvg(svg, 'path', { d: 'M0,235 Q130,192 260,224 T448,205 L448,448 L0,448 Z', fill: 'rgba(9,13,30,0.62)' });
    addSvg(svg, 'rect', { x: '22', y: '22', width: '404', height: '404', fill: 'none', stroke: 'rgba(247,194,68,0.28)', 'stroke-width': '1' });
  } else if (genre === 'punk') {
    addSvg(svg, 'polygon', { points: '0,64 448,0 448,136 0,204', fill: 'rgba(53,88,196,0.36)' });
    addSvg(svg, 'polygon', { points: '0,310 448,218 448,274 0,366', fill: 'rgba(224,43,64,0.34)' });
    addSvg(svg, 'polygon', { points: '275,0 448,0 448,175', fill: 'rgba(247,194,68,0.22)' });
    for (let i = 0; i < 9; i++) {
      addSvg(svg, 'circle', { cx: String(330 + (i % 3) * 28), cy: String(68 + Math.floor(i / 3) * 28), r: '5', fill: 'rgba(247,194,68,0.45)' });
    }
    addSvg(svg, 'line', { x1: '0', y1: '204', x2: '448', y2: '136', stroke: 'rgba(255,255,255,0.35)', 'stroke-width': '1.5', 'stroke-dasharray': '8 6' });
  } else if (genre === 'funk') {
    const arcs = [
      { r: 325, col: 'rgba(247, 194, 68, 0.24)', w: 26 },
      { r: 282, col: 'rgba(234, 88, 12, 0.34)', w: 26 },
      { r: 239, col: 'rgba(224, 43, 64, 0.36)', w: 26 },
      { r: 196, col: 'rgba(92, 132, 255, 0.34)', w: 26 },
      { r: 153, col: 'rgba(247, 194, 68, 0.28)', w: 22 },
    ];
    for (const a of arcs) {
      addSvg(svg, 'circle', { cx: '32', cy: '418', r: String(a.r), fill: 'none', stroke: a.col, 'stroke-width': String(a.w) });
    }
    addSvg(svg, 'circle', { cx: '32', cy: '418', r: '108', fill: 'rgba(12, 16, 40, 0.55)', stroke: 'rgba(247,194,68,0.55)', 'stroke-width': '2' });
  } else if (genre === 'lofi') {
    addSvg(svg, 'rect', { x: '0', y: '0', width: '58', height: '448', fill: 'rgba(224, 43, 64, 0.36)' });
    addSvg(svg, 'line', { x1: '58', y1: '0', x2: '58', y2: '448', stroke: 'rgba(247, 194, 68, 0.65)', 'stroke-width': '1.5' });
    addSvg(svg, 'circle', { cx: '185', cy: '144', r: '62', fill: 'rgba(247, 194, 68, 0.42)' });
    addSvg(svg, 'line', { x1: '58', y1: '216', x2: '448', y2: '216', stroke: 'rgba(247, 194, 68, 0.48)', 'stroke-width': '1.2' });
    [228, 240, 254, 270].forEach((ry, idx) => {
      addSvg(svg, 'line', { x1: String(115 + idx * 14), y1: String(ry), x2: String(255 - idx * 14), y2: String(ry), stroke: 'rgba(247, 194, 68, 0.42)', 'stroke-width': '2.2', 'stroke-linecap': 'round' });
    });
    addSvg(svg, 'rect', { x: '58', y: '216', width: '390', height: '232', fill: 'rgba(8, 16, 42, 0.45)' });
  } else if (genre === 'krautrock') {
    addSvg(svg, 'rect', { x: '0', y: '0', width: '92', height: '448', fill: 'rgba(247, 194, 68, 0.18)' });
    addSvg(svg, 'line', { x1: '92', y1: '0', x2: '92', y2: '448', stroke: 'rgba(247, 194, 68, 0.72)', 'stroke-width': '2' });
    let wavePath = 'M 46 32';
    for (let y = 32; y <= 416; y += 12) {
      const x = 46 + Math.sin(y * 0.085) * 26;
      wavePath += ` L ${x.toFixed(1)} ${y}`;
    }
    addSvg(svg, 'path', { d: wavePath, fill: 'none', stroke: '#f7c244', 'stroke-width': '2.4' });
    for (const cy of [110, 224, 338]) {
      addSvg(svg, 'circle', { cx: '46', cy: String(cy), r: '8', fill: '#0b1433', stroke: '#e02b40', 'stroke-width': '2.5' });
    }
    addSvg(svg, 'rect', { x: '92', y: '0', width: '356', height: '108', fill: 'rgba(53, 88, 196, 0.22)' });
  } else {
    for (let x = -120; x <= 520; x += 48) {
      addSvg(svg, 'line', { x1: String(x), y1: '0', x2: String(x + 180), y2: '220', stroke: 'rgba(255,255,255,0.08)', 'stroke-width': '1.2' });
      addSvg(svg, 'line', { x1: String(x + 180), y1: '0', x2: String(x), y2: '220', stroke: 'rgba(255,255,255,0.06)', 'stroke-width': '1.2' });
    }
    addSvg(svg, 'line', { x1: '0', y1: '216', x2: '448', y2: '216', stroke: 'rgba(224, 43, 64, 0.72)', 'stroke-width': '2' });
    addSvg(svg, 'polygon', { points: '224,42 308,126 224,210 140,126', fill: 'rgba(247, 194, 68, 0.14)', stroke: 'rgba(247, 194, 68, 0.65)', 'stroke-width': '2' });
    addSvg(svg, 'circle', { cx: '224', cy: '126', r: '36', fill: 'none', stroke: 'rgba(224, 43, 64, 0.78)', 'stroke-width': '3' });
    addSvg(svg, 'line', { x1: '224', y1: '72', x2: '224', y2: '180', stroke: 'rgba(247, 194, 68, 0.85)', 'stroke-width': '3' });
  }

  const vig = addSvg(defs, 'radialGradient', { id: 'art-vig', cx: '50%', cy: '50%', r: '72%' });
  addSvg(vig, 'stop', { offset: '0%', 'stop-color': '#050814', 'stop-opacity': '0.16' });
  addSvg(vig, 'stop', { offset: '100%', 'stop-color': '#050814', 'stop-opacity': '0.54' });
  addSvg(svg, 'rect', { x: '0', y: '0', width: '448', height: '448', fill: 'url(#art-vig)' });
}
