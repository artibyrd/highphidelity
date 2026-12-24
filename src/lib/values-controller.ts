import { CORE_VALUES, type ValueIconKind } from '../data/values';
import {
  computeOrbitalNodePosition,
  sampleLissajousCurve,
  stepValueIndex,
} from './lissajous';

const SVG_NS = 'http://www.w3.org/2000/svg';

function addSvg(parent: SVGElement, tag: string, attrs: Record<string, string>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  parent.appendChild(el);
  return el;
}

function createValueIcon(kind: ValueIconKind): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '26');
  svg.setAttribute('height', '26');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  if (kind === 'signal') {
    // 01 High-Fidelity Truth: pure sine wave aligned cleanly across reference axis
    addSvg(svg, 'line', {
      x1: '3',
      y1: '16',
      x2: '29',
      y2: '16',
      'stroke-width': '1.2',
      'stroke-dasharray': '2.5 3',
      opacity: '0.55',
    });
    addSvg(svg, 'path', { d: 'M3 16 C7 5, 11 5, 16 16 C21 27, 25 27, 29 16' });
  } else if (kind === 'compass') {
    // 02 Built With Intention: precision drafting compass & calibration arc
    addSvg(svg, 'circle', { cx: '16', cy: '7', r: '2.6' });
    addSvg(svg, 'path', { d: 'M14.5 9.5 L8 27 M17.5 9.5 L24 27' });
    addSvg(svg, 'path', { d: 'M10.5 20.5 Q16 23.5 21.5 20.5', 'stroke-width': '1.8' });
    addSvg(svg, 'line', { x1: '16', y1: '3', x2: '16', y2: '4.4' });
  } else if (kind === 'duet') {
    // 03 Open Human-AI Partnership: interlocking twin circles joined by a Phi stem
    addSvg(svg, 'circle', { cx: '11.5', cy: '16', r: '6.8' });
    addSvg(svg, 'circle', { cx: '20.5', cy: '16', r: '6.8' });
    addSvg(svg, 'line', { x1: '16', y1: '5.5', x2: '16', y2: '26.5', 'stroke-width': '2.1' });
  } else if (kind === 'openlock') {
    // 04 Software Without Strings: unlocked padlock with lifted shackle
    addSvg(svg, 'rect', { x: '7', y: '14', width: '18', height: '13', rx: '2.5' });
    addSvg(svg, 'path', { d: 'M11 14 V10 A5 5 0 0 1 20.5 7.8' });
    addSvg(svg, 'circle', { cx: '16', cy: '20.5', r: '1.8', fill: 'currentColor' });
  } else if (kind === 'openbook') {
    // 05 Shared Curiosity: open notebook spreads with rising discovery spark
    addSvg(svg, 'path', { d: 'M16 12.5 C12.5 10.5 8 10.5 4.5 12 V25 C8 23.6 12.5 23.8 16 25.5' });
    addSvg(svg, 'path', { d: 'M16 12.5 C19.5 10.5 24 10.5 27.5 12 V25 C24 23.6 19.5 23.8 16 25.5' });
    addSvg(svg, 'line', { x1: '16', y1: '12.5', x2: '16', y2: '25.5' });
    addSvg(svg, 'path', { d: 'M16 3.5 V7.5 M14 5.5 H18', 'stroke-width': '1.8' });
  } else if (kind === 'balance') {
    // 06 Frugal Elegance: minimalist balanced fulcrum beam
    addSvg(svg, 'line', { x1: '5', y1: '12', x2: '27', y2: '12' });
    addSvg(svg, 'polygon', { points: '16,13 11.5,25 20.5,25' });
    addSvg(svg, 'path', { d: 'M5 12 L7.5 18 H2.5 Z M27 12 L29.5 18 H24.5 Z', 'stroke-width': '1.6' });
  } else if (kind === 'kintsugi') {
    // 07 Stronger at the Seam: ceramic vessel mended with a golden Kintsugi seam
    addSvg(svg, 'path', { d: 'M5 11 H27 L24.5 22.5 C23.5 26 20 27.5 16 27.5 C12 27.5 8.5 26 7.5 22.5 Z' });
    addSvg(svg, 'path', {
      d: 'M15 11 L17.8 15.8 L13.8 20.5 L17 27.2',
      stroke: '#ffd15c',
      'stroke-width': '2.5',
    });
  } else {
    // 08 Serious Tools, Playful Heart: crisp geometric heart with an engineering spark
    addSvg(svg, 'path', {
      d: 'M15.5 26.5 C9 21.8 5 18.2 5 13.5 A5.2 5.2 0 0 1 15.5 10.8 A5.2 5.2 0 0 1 26 13.5 C26 18.2 22 21.8 15.5 26.5 Z',
    });
    addSvg(svg, 'path', { d: 'M25.5 4 V8 M23.5 6 H27.5', 'stroke-width': '1.8' });
  }
  return svg;
}

export interface ValuesRoomHandle {
  renderFrame: (phase: number) => void;
}

export function initValuesRoom(): ValuesRoomHandle | null {
  const valuesTriptych = document.getElementById('values-triptych');
  const orbitalBezel = document.getElementById('orbital-bezel');
  const scopeAperture = document.getElementById('scope-aperture');
  const lissCanvas = document.getElementById('liss-canvas') as HTMLCanvasElement | null;
  const gateSignalBtn = document.getElementById('gate-signal');
  const gateNoiseBtn = document.getElementById('gate-noise');
  const prevBtn = document.getElementById('liss-prev');
  const nextBtn = document.getElementById('liss-next');

  if (
    !valuesTriptych ||
    !orbitalBezel ||
    !scopeAperture ||
    !lissCanvas ||
    !gateSignalBtn ||
    !gateNoiseBtn
  ) {
    return null;
  }

  const triptychEl = valuesTriptych;
  const bezelEl = orbitalBezel;
  const apertureEl = scopeAperture;
  const canvasEl = lissCanvas;
  const ctx = canvasEl.getContext('2d');
  const sigBtn = gateSignalBtn;
  const noiseBtn = gateNoiseBtn;

  let lissIdx = 0;
  let lissNoise = false;
  let curFx = CORE_VALUES[0].fx;
  let curFy = CORE_VALUES[0].fy;
  const orbitalNodes: HTMLButtonElement[] = [];

  // Precision outer-rim calibration hashmarks (strictly outside the sunken orbital nodes)
  const tickSvg = document.createElementNS(SVG_NS, 'svg');
  tickSvg.setAttribute('viewBox', '0 0 300 300');
  tickSvg.setAttribute('aria-hidden', 'true');
  tickSvg.classList.add('orbital-ticks');
  for (let i = 0; i < 48; i++) {
    const angle = ((i * 360) / 48 - 90) * (Math.PI / 180);
    const major = i % 6 === 0;
    const r1 = major ? 137 : 140.5;
    const r2 = 146.5;
    addSvg(tickSvg, 'line', {
      x1: (150 + Math.cos(angle) * r1).toFixed(1),
      y1: (150 + Math.sin(angle) * r1).toFixed(1),
      x2: (150 + Math.cos(angle) * r2).toFixed(1),
      y2: (150 + Math.sin(angle) * r2).toFixed(1),
      class: major ? 'orbital-tick-major' : 'orbital-tick-minor',
    });
  }
  bezelEl.prepend(tickSvg);

  CORE_VALUES.forEach((v, i) => {
    const pos = computeOrbitalNodePosition(i, CORE_VALUES.length, 37.2);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'orbital-node';
    btn.style.insetInlineStart = `${pos.xPct}%`;
    btn.style.insetBlockStart = `${pos.yPct}%`;
    btn.textContent = v.num;
    btn.dataset.valueIndex = String(i);
    btn.setAttribute('aria-label', `Value ${v.num}: ${v.title}`);
    btn.addEventListener('click', () => selectLiss(i));
    bezelEl.appendChild(btn);
    orbitalNodes.push(btn);
  });

  function selectLiss(idx: number): void {
    lissIdx = stepValueIndex(idx, 0, CORE_VALUES.length);
    const v = CORE_VALUES[lissIdx];

    orbitalNodes.forEach((node, i) => {
      node.setAttribute('aria-selected', String(i === lissIdx));
    });
    triptychEl.classList.toggle('is-noise', lissNoise);
    bezelEl.classList.toggle('is-noise', lissNoise);
    apertureEl.classList.toggle('is-noise', lissNoise);
    sigBtn.setAttribute('aria-pressed', String(!lissNoise));
    noiseBtn.setAttribute('aria-pressed', String(lissNoise));

    const scopeFreqEl = document.getElementById('liss-scope-freq');
    if (scopeFreqEl) {
      scopeFreqEl.textContent = lissNoise ? 'NOISE FLOOR' : `RATIO ${v.fx}:${v.fy}`;
    }

    const indexEl = document.getElementById('liss-index-label');
    if (indexEl) indexEl.textContent = `${v.num} / 0${CORE_VALUES.length}`;

    const embEl = document.getElementById('liss-emblem');
    if (embEl) {
      embEl.replaceChildren(createValueIcon(v.icon));
      embEl.style.color = lissNoise ? 'var(--obsidian-muted)' : 'var(--cyan)';
    }

    const titleEl = document.getElementById('liss-title');
    if (titleEl) titleEl.textContent = v.title;

    const bodyEl = document.getElementById('liss-body');
    if (bodyEl) bodyEl.textContent = v.signal;

    const proofEl = document.getElementById('liss-proof-text');
    if (proofEl) proofEl.textContent = v.proof;

    const noiseTitleEl = document.getElementById('liss-noise-title');
    if (noiseTitleEl) noiseTitleEl.textContent = v.noiseTitle;

    const noiseBodyEl = document.getElementById('liss-noise-body');
    if (noiseBodyEl) noiseBodyEl.textContent = v.noise;

    const noiseCostEl = document.getElementById('liss-noise-cost');
    if (noiseCostEl) noiseCostEl.textContent = v.noiseCost;

    const gateBadgeEl = document.getElementById('liss-gate-badge');
    if (gateBadgeEl) {
      gateBadgeEl.textContent = lissNoise ? '⚡ UNFILTERED' : 'FILTERED';
    }
  }

  sigBtn.addEventListener('click', () => {
    lissNoise = false;
    selectLiss(lissIdx);
  });
  noiseBtn.addEventListener('click', () => {
    lissNoise = true;
    selectLiss(lissIdx);
  });
  prevBtn?.addEventListener('click', () => selectLiss(stepValueIndex(lissIdx, -1, CORE_VALUES.length)));
  nextBtn?.addEventListener('click', () => selectLiss(stepValueIndex(lissIdx, 1, CORE_VALUES.length)));

  selectLiss(0);

  return {
    renderFrame: (phase: number) => {
      if (!ctx) return;
      const target = CORE_VALUES[lissIdx];
      curFx += (target.fx - curFx) * 0.09;
      curFy += (target.fy - curFy) * 0.09;

      const points = sampleLissajousCurve({
        fx: curFx,
        fy: curFy,
        phase,
        width: canvasEl.width,
        height: canvasEl.height,
        noise: lissNoise,
      });

      const w = canvasEl.width;
      const h = canvasEl.height;
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      const cs = getComputedStyle(document.documentElement);
      const scSig = cs.getPropertyValue('--scope-signal').trim() || '#f7c244';
      const scNoi = cs.getPropertyValue('--scope-noise').trim() || '#ff4a66';
      const traceCol = lissNoise ? scNoi : scSig;
      const coreCol = lissNoise ? '#ffd6de' : '#fff5d1';
      const gratCol = lissNoise ? 'rgba(255, 110, 134, 0.2)' : 'rgba(247, 194, 68, 0.18)';

      // Recessed CRT calibration graticule (axes + division ticks + reference ring)
      ctx.save();
      ctx.strokeStyle = gratCol;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(w, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, h);
      const step = w / 10;
      for (let i = 1; i < 10; i++) {
        const p = i * step;
        ctx.moveTo(p, cy - 4);
        ctx.lineTo(p, cy + 4);
        ctx.moveTo(cx - 4, p);
        ctx.lineTo(cx + 4, p);
      }
      ctx.stroke();

      ctx.strokeStyle = lissNoise ? 'rgba(255, 110, 134, 0.13)' : 'rgba(247, 194, 68, 0.12)';
      ctx.beginPath();
      ctx.arc(cx, cy, w * 0.37, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const tracePath = new Path2D();
      points.forEach((pt, idx) => {
        if (idx === 0) tracePath.moveTo(pt.x, pt.y);
        else tracePath.lineTo(pt.x, pt.y);
      });

      // Soft outer CRT phosphor bloom pass
      ctx.save();
      ctx.strokeStyle = traceCol;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 6.5;
      ctx.shadowColor = traceCol;
      ctx.shadowBlur = 18;
      ctx.stroke(tracePath);
      ctx.restore();

      // Main glowing phosphor trace + bright hot core
      ctx.save();
      ctx.strokeStyle = traceCol;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = traceCol;
      ctx.shadowBlur = 12;
      ctx.stroke(tracePath);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = coreCol;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 1;
      ctx.stroke(tracePath);
      ctx.restore();
    },
  };
}
