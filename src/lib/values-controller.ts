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

  if (kind === 'wave') {
    addSvg(svg, 'path', { d: 'M3 16 C7 5, 11 5, 16 16 C21 27, 25 27, 29 16' });
  } else if (kind === 'phi') {
    addSvg(svg, 'circle', { cx: '16', cy: '16', r: '8' });
    addSvg(svg, 'line', { x1: '16', y1: '4', x2: '16', y2: '28' });
  } else if (kind === 'eye') {
    addSvg(svg, 'path', {
      d: 'M3 16 C7.5 8.5, 24.5 8.5, 29 16 C24.5 23.5, 7.5 23.5, 3 16 Z',
    });
    addSvg(svg, 'circle', { cx: '16', cy: '16', r: '4.5' });
  } else if (kind === 'key') {
    addSvg(svg, 'circle', { cx: '11', cy: '16', r: '6' });
    addSvg(svg, 'path', { d: 'M17 16 L29 16 M24 16 L24 21 M28 16 L28 20' });
  } else if (kind === 'lantern') {
    addSvg(svg, 'path', { d: 'M12 7 L20 7 M10 11 L22 11 L20 24 L12 24 Z M16 14 L16 20' });
  } else if (kind === 'prism') {
    addSvg(svg, 'polygon', { points: '16,5 28,25 4,25' });
  } else if (kind === 'shield') {
    addSvg(svg, 'path', {
      d: 'M16 4 L27 8.5 V16 C27 22.5 22.2 26.8 16 29 C9.8 26.8 5 22.5 5 16 V8.5 Z',
    });
    addSvg(svg, 'path', { d: 'M11 10 L17 15 L14 20 L21 25', stroke: '#ff295b' });
  } else {
    addSvg(svg, 'circle', { cx: '16', cy: '16', r: '5.5' });
    addSvg(svg, 'path', { d: 'M16 4 V7 M16 25 V28 M4 16 H7 M25 16 H28' });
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

    const ratioEl = document.getElementById('liss-ratio-label');
    if (ratioEl) ratioEl.textContent = v.ratioLabel;

    const gateBadgeEl = document.getElementById('liss-gate-badge');
    if (gateBadgeEl) {
      gateBadgeEl.textContent = lissNoise ? '⚡ UNFILTERED' : 'FILTERED';
    }

    const statusEl = document.getElementById('liss-status-val');
    if (statusEl) {
      statusEl.textContent = lissNoise ? 'CLIPPING / NOISE' : 'PHASE LOCKED';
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
