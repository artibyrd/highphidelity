import {
  CANONICAL_PATCH,
  FOUNDER_STAGES,
  PATCH_SOURCES,
  PATCH_TARGETS,
  type PatchSource,
  type PatchTarget,
} from '../data/founders';
import {
  applyPatchConnection,
  computeLedLevels,
  computeStageHealth,
  isPatchCompatible,
  type PatchConnections,
  type StageHealth,
} from './patchbay';

const SVG_NS = 'http://www.w3.org/2000/svg';

function addSvg(parent: SVGElement, tag: string, attrs: Record<string, string>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  parent.appendChild(el);
  return el;
}

export interface FoundersRoomHandle {
  redrawCables: () => void;
  renderLedDrift: (shimmer: number) => void;
}

export function initFoundersRoom(): FoundersRoomHandle | null {
  const pbBoardEl = document.getElementById('pb-board');
  const pbSvgEl = document.getElementById('pb-svg') as SVGSVGElement | null;
  const pbLcdBadgeEl = document.getElementById('pb-lcd-badge');
  const pbLcdTextEl = document.getElementById('pb-lcd-text');
  const pbCounterEl = document.getElementById('pb-counter');
  const pbHumanJacksEl = document.getElementById('pb-human-jacks');
  const pbAiJacksEl = document.getElementById('pb-ai-jacks');
  const pbTargetsEl = document.getElementById('pb-targets');
  const pbLedHumanEl = document.getElementById('pb-led-human');
  const pbLedAiEl = document.getElementById('pb-led-ai');

  if (
    !pbBoardEl ||
    !pbSvgEl ||
    !pbLcdBadgeEl ||
    !pbLcdTextEl ||
    !pbCounterEl ||
    !pbHumanJacksEl ||
    !pbAiJacksEl ||
    !pbTargetsEl ||
    !pbLedHumanEl ||
    !pbLedAiEl
  ) {
    return null;
  }

  const pbBoard: HTMLElement = pbBoardEl;
  const pbSvg: SVGSVGElement = pbSvgEl;
  const pbLcdBadge: HTMLElement = pbLcdBadgeEl;
  const pbLcdText: HTMLElement = pbLcdTextEl;
  const pbCounter: HTMLElement = pbCounterEl;

  const ledHSegs: HTMLSpanElement[] = [];
  const ledASegs: HTMLSpanElement[] = [];
  for (let i = 0; i < 12; i++) {
    const sh = document.createElement('span');
    sh.className = 'led-seg';
    pbLedHumanEl.appendChild(sh);
    ledHSegs.push(sh);

    const sa = document.createElement('span');
    sa.className = 'led-seg';
    pbLedAiEl.appendChild(sa);
    ledASegs.push(sa);
  }

  let pbConn: PatchConnections = { ...CANONICAL_PATCH };
  let pbSelSrc: string | null = null;
  let pbDrag: { sourceId: string; x: number; y: number } | null = null;
  let pbFocusStage = 1;
  let pbGuided = false;
  let pbHoverId: string | null = null;
  let pbHoverStage: number | null = null;
  let pbBaseMsg = {
    badge: 'STUDIO SIGNAL',
    tone: 'win',
    text: 'Hover any jack or stage to see what Arthur & Phi do there—or hit Rewire Mode to wire the studio yourself.',
  };
  let pbHealth: StageHealth = { hPct: 50, aPct: 50, live: true };

  const pbJackDom: Record<string, HTMLButtonElement> = {};
  const pbBayEls: HTMLDivElement[] = [];

  function renderLcd(badge: string, tone: string, text: string): void {
    pbLcdBadge.textContent = badge;
    pbLcdBadge.className =
      'lcd-badge' +
      (tone === 'human'
        ? ' is-human'
        : tone === 'gate' || tone === 'error'
          ? ' is-gate'
          : tone === 'win'
            ? ' is-win'
            : '');
    pbLcdText.textContent = text;
  }

  function setPbMsg(text: string, tone: 'normal' | 'error' | 'win'): void {
    const badge = tone === 'error' ? 'SIGNAL CLIP' : tone === 'win' ? 'LOCKED 6/6' : 'PATCH STATUS';
    pbBaseMsg = { badge, tone, text };
    renderLcd(badge, tone, text);
  }

  function renderStageHoverLcd(stageIdx: number): void {
    const st = FOUNDER_STAGES[stageIdx];
    if (!st) return;
    renderLcd(
      `STAGE ${st.num} · ${st.name.toUpperCase()}`,
      'normal',
      `Arthur ${st.humanPct}% / Phi ${st.aiPct}% — ${st.hHead} + ${st.aHead}. Click to inspect balance below.`,
    );
  }

  function inspectJack(item: PatchSource | PatchTarget, hoverKey: string): void {
    if (pbHoverId === hoverKey) return;
    pbHoverId = hoverKey;
    const tone = item.ring === 'gate' ? 'gate' : item.ring === 'human' ? 'human' : 'ai';
    renderLcd(item.badge, tone, item.info);
  }

  function clearInspect(): void {
    if (pbHoverId === null) return;
    pbHoverId = null;
    if (pbHoverStage !== null) {
      renderStageHoverLcd(pbHoverStage);
    } else {
      renderLcd(pbBaseMsg.badge, pbBaseMsg.tone, pbBaseMsg.text);
    }
  }

  /* 3D-Transform-Invariant local coordinates inside pbBoard */
  function localCenterInBoard(btn: HTMLElement): { x: number; y: number } {
    const sock = btn.querySelector<HTMLElement>('.jack-socket') ?? btn;
    let x = sock.offsetWidth / 2;
    let y = sock.offsetHeight / 2;
    let cur: HTMLElement | null = sock;
    while (cur && cur !== pbBoard) {
      x += cur.offsetLeft;
      y += cur.offsetTop;
      cur = cur.offsetParent as HTMLElement | null;
    }
    return { x, y };
  }

  function drawPbCables(): void {
    pbSvg.replaceChildren();
    if (pbBoard.offsetWidth === 0) return;

    const cs = getComputedStyle(document.documentElement);
    const cHuman = cs.getPropertyValue('--cable-human').trim() || '#85abff';
    const cAi = cs.getPropertyValue('--cable-ai').trim() || '#f7c244';
    const cGate = cs.getPropertyValue('--cable-gate').trim() || '#ff4a66';

    for (const [tId, sId] of Object.entries(pbConn)) {
      const srcBtn = pbJackDom[sId];
      const tgtBtn = pbJackDom[tId];
      const src = PATCH_SOURCES.find((s) => s.id === sId);
      const tgt = PATCH_TARGETS.find((t) => t.id === tId);
      if (!srcBtn || !tgtBtn || !src || !tgt) continue;

      const p1 = localCenterInBoard(srcBtn);
      const p2 = localCenterInBoard(tgtBtn);
      const focus = tgt.stageIdx === pbFocusStage;
      const col =
        src.ring === 'gate'
          ? cGate
          : src.owner === 'human'
            ? cHuman
            : cAi;

      const mx = (p1.x + p2.x) / 2;
      const my = Math.max(p1.y, p2.y) + Math.max(38, Math.abs(p2.x - p1.x) * 0.2 + 34) * 0.3;
      const d = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;

      addSvg(pbSvg, 'path', {
        d,
        fill: 'none',
        stroke: 'rgba(10, 18, 42, 0.62)',
        'stroke-width': focus ? '8' : '6.2',
        'stroke-linecap': 'round',
        transform: 'translate(0 2)',
      });
      addSvg(pbSvg, 'path', {
        d,
        fill: 'none',
        stroke: '#101a38',
        'stroke-width': focus ? '6.4' : '5',
        'stroke-linecap': 'round',
      });
      addSvg(pbSvg, 'path', {
        d,
        fill: 'none',
        stroke: col,
        'stroke-width': focus ? '4.4' : '3.4',
        'stroke-opacity': '1',
        'stroke-linecap': 'round',
        'data-cable': `${sId}->${tId}`,
      });
      if (focus) {
        addSvg(pbSvg, 'path', {
          d,
          fill: 'none',
          stroke: '#ffffff',
          'stroke-width': '2',
          class: 'cable-pulse',
        });
      }
      for (const pt of [p1, p2]) {
        addSvg(pbSvg, 'circle', {
          cx: pt.x.toFixed(1),
          cy: pt.y.toFixed(1),
          r: focus ? '4.8' : '4',
          fill: col,
          stroke: '#101a38',
          'stroke-width': '1.5',
        });
      }
    }

    if (pbDrag && pbJackDom[pbDrag.sourceId]) {
      const p1 = localCenterInBoard(pbJackDom[pbDrag.sourceId]);
      const p2 = { x: pbDrag.x, y: pbDrag.y };
      const d = `M ${p1.x} ${p1.y} Q ${(p1.x + p2.x) / 2} ${Math.max(p1.y, p2.y) + 30} ${p2.x} ${p2.y}`;
      addSvg(pbSvg, 'path', {
        d,
        fill: 'none',
        stroke: '#f59e0b',
        'stroke-width': '4.5',
        'stroke-dasharray': '6 5',
        'stroke-linecap': 'round',
      });
    }
  }

  function renderLedLadder(shimmer: number): void {
    const { litHuman, litAi } = computeLedLevels(pbHealth, shimmer);
    for (let i = 0; i < 12; i++) {
      const distFromCenter = 11 - i;
      ledHSegs[i].classList.toggle('is-lit-human', distFromCenter < litHuman);
      ledHSegs[i].classList.toggle('is-peak', distFromCenter < litHuman && distFromCenter >= 9);
      ledASegs[i].classList.toggle('is-lit-ai', i < litAi);
      ledASegs[i].classList.toggle('is-peak', i < litAi && i >= 9);
    }
  }

  function refreshPb(): void {
    const used = new Set(Object.values(pbConn));
    const activeSrc = pbSelSrc ? (PATCH_SOURCES.find((s) => s.id === pbSelSrc) ?? null) : null;
    const nextOpen = pbGuided ? (PATCH_TARGETS.find((t) => !pbConn[t.id]) ?? null) : null;

    for (const s of PATCH_SOURCES) {
      const el = pbJackDom[s.id];
      if (!el) continue;
      el.classList.toggle('is-selected', pbSelSrc === s.id);
      el.classList.toggle('is-patched-human', s.ring === 'human' && used.has(s.id));
      el.classList.toggle('is-patched-ai', s.ring === 'ai' && used.has(s.id));
      el.classList.toggle('is-patched-gate', s.ring === 'gate' && used.has(s.id));
      el.classList.toggle(
        'is-invited',
        Boolean(!activeSrc && nextOpen && !used.has(s.id) && isPatchCompatible(s, nextOpen)),
      );
    }

    for (const t of PATCH_TARGETS) {
      const el = pbJackDom[t.id];
      if (!el) continue;
      const src = pbConn[t.id] ? (PATCH_SOURCES.find((s) => s.id === pbConn[t.id]) ?? null) : null;
      el.classList.toggle('is-patched-human', Boolean(src && src.ring === 'human'));
      el.classList.toggle('is-patched-ai', Boolean(src && src.ring === 'ai'));
      el.classList.toggle('is-patched-gate', Boolean(src && src.ring === 'gate'));
      el.classList.toggle('can-unplug', Boolean(src));
      el.classList.toggle(
        'is-invited',
        Boolean(
          (activeSrc && !src && isPatchCompatible(activeSrc, t)) ||
            (!activeSrc && nextOpen && nextOpen.id === t.id),
        ),
      );
    }

    pbBayEls.forEach((bay, i) => {
      bay.classList.toggle('is-focused', i === pbFocusStage);
      bay.classList.toggle(
        'is-complete',
        PATCH_TARGETS.filter((t) => t.stageIdx === i).every((t) => Boolean(pbConn[t.id])),
      );
    });

    const patchedCount = Object.keys(pbConn).length;
    pbCounter.textContent = `PATCHED: ${patchedCount} / ${PATCH_TARGETS.length}`;

    const autoBtn = document.getElementById('pb-auto');
    const unplugBtn = document.getElementById('pb-unplug');
    const isRewiring = pbGuided || patchedCount < PATCH_TARGETS.length;
    if (autoBtn) {
      autoBtn.setAttribute('aria-pressed', String(!isRewiring));
      autoBtn.textContent = isRewiring ? '↺ Reset Cables' : '◉ Studio Patch';
    }
    if (unplugBtn) {
      unplugBtn.setAttribute('aria-pressed', String(isRewiring));
    }

    const st = FOUNDER_STAGES[pbFocusStage];
    pbHealth = computeStageHealth(pbFocusStage, pbConn);

    const hLbl = document.getElementById('pb-led-h-lbl');
    const aLbl = document.getElementById('pb-led-a-lbl');
    const kicker = document.getElementById('pb-stage-kicker');
    const titleH = document.getElementById('pb-title-h');
    const descH = document.getElementById('pb-desc-h');
    const titleA = document.getElementById('pb-title-a');
    const descA = document.getElementById('pb-desc-a');

    if (hLbl) {
      hLbl.textContent = pbHealth.live
        ? `◀ ARTHUR DAVIS · ${pbHealth.hPct}%`
        : '◀ ARTHUR · UNPATCHED';
    }
    if (aLbl) {
      aLbl.textContent = pbHealth.live ? `PHI (AI) · ${pbHealth.aPct}% ▶` : 'PHI · UNPATCHED ▶';
    }
    if (kicker) {
      kicker.textContent = `STAGE ${st.num} · ${st.name.toUpperCase()} · STEREO BALANCE`;
    }
    if (titleH) titleH.textContent = st.hHead;
    if (descH) descH.textContent = st.hRole;
    if (titleA) titleA.textContent = st.aHead;
    if (descA) descA.textContent = st.aRole;

    renderLedLadder(0);
    drawPbCables();
  }

  function attemptPbPatch(srcId: string, tgtId: string): void {
    const result = applyPatchConnection(pbConn, srcId, tgtId);
    if (!result.ok) {
      const tgtEl = pbJackDom[tgtId];
      tgtEl?.classList.add('is-error');
      setTimeout(() => tgtEl?.classList.remove('is-error'), 650);
      setPbMsg(result.message, 'error');
      pbSelSrc = null;
      refreshPb();
      return;
    }

    pbConn = result.connections;
    pbSelSrc = null;
    pbFocusStage = result.stageIdx;
    if (result.isComplete) {
      pbGuided = false;
      setPbMsg(result.message, 'win');
    } else {
      setPbMsg(result.message, 'normal');
    }
    refreshPb();
  }

  // Mount Source Jacks (Arthur Human + Phi AI)
  for (const src of PATCH_SOURCES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `jack-unit ring-${src.ring}`;
    btn.dataset.sourceId = src.id;

    const sock = document.createElement('span');
    sock.className = 'jack-socket';
    const lbl = document.createElement('span');
    lbl.className = 'jack-lbl';
    lbl.textContent = src.label;
    btn.append(sock, lbl);

    btn.addEventListener('mouseenter', () => inspectJack(src, src.id));
    btn.addEventListener('focus', () => inspectJack(src, src.id));
    btn.addEventListener('mouseleave', clearInspect);
    btn.addEventListener('blur', clearInspect);
    btn.addEventListener('pointerdown', (e) => {
      pbSelSrc = src.id;
      const rect = pbBoard.getBoundingClientRect();
      pbDrag = { sourceId: src.id, x: e.clientX - rect.left, y: e.clientY - rect.top };
      try {
        pbBoard.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic pointers
      }
      setPbMsg(`Routing [${src.label}] — drop onto any pulsing ring below.`, 'normal');
      refreshPb();
    });
    btn.addEventListener('click', () => {
      pbSelSrc = src.id;
      setPbMsg(`Selected [${src.label}] — click a matching target input below.`, 'normal');
      refreshPb();
    });

    (src.owner === 'human' ? pbHumanJacksEl : pbAiJacksEl).appendChild(btn);
    pbJackDom[src.id] = btn;
  }

  // Mount 5 Stage Bays & 6 Target Jacks
  FOUNDER_STAGES.forEach((st, idx) => {
    const bay = document.createElement('div');
    bay.className = 'stage-bay';
    bay.dataset.stageIdx = String(idx);
    bay.addEventListener('click', () => {
      pbFocusStage = idx;
      refreshPb();
    });
    bay.addEventListener('mouseenter', () => {
      pbHoverStage = idx;
      if (!pbHoverId) {
        renderStageHoverLcd(idx);
      }
    });
    bay.addEventListener('mouseleave', () => {
      if (pbHoverStage === idx) pbHoverStage = null;
      if (!pbHoverId) renderLcd(pbBaseMsg.badge, pbBaseMsg.tone, pbBaseMsg.text);
    });

    const hd = document.createElement('div');
    hd.className = 'stage-nameplate';
    hd.textContent = `${st.num} · ${st.name}`;

    const row = document.createElement('div');
    row.className = 'stage-targets-row';

    for (const t of PATCH_TARGETS.filter((item) => item.stageIdx === idx)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jack-unit ring-${t.ring}`;
      btn.dataset.targetId = t.id;

      const tag = document.createElement('span');
      tag.className = 'unplug-tag';
      tag.textContent = '× UNPLUG';

      const sock = document.createElement('span');
      sock.className = 'jack-socket';

      const lbl = document.createElement('span');
      lbl.className = 'jack-lbl';
      lbl.textContent = t.label;

      btn.append(tag, sock, lbl);
      btn.addEventListener('mouseenter', () => inspectJack(t, t.id));
      btn.addEventListener('focus', () => inspectJack(t, t.id));
      btn.addEventListener('mouseleave', clearInspect);
      btn.addEventListener('blur', clearInspect);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        pbFocusStage = idx;
        if (pbSelSrc) {
          attemptPbPatch(pbSelSrc, t.id);
        } else if (pbConn[t.id]) {
          const old = PATCH_SOURCES.find((s) => s.id === pbConn[t.id]);
          delete pbConn[t.id];
          setPbMsg(
            `Unplugged [${old?.label ?? 'cable'}] from ${st.name} — drag or click a matching source above to re-patch.`,
            'normal',
          );
          refreshPb();
        } else {
          const needed =
            t.ring === 'gate'
              ? 'red Mk1 Eyeball'
              : t.ring === 'human'
                ? 'blue Arthur'
                : 'gold Phi';
          setPbMsg(`Open input: match a ${needed} source jack above.`, 'normal');
          refreshPb();
        }
      });

      row.appendChild(btn);
      pbJackDom[t.id] = btn;
    }

    bay.append(hd, row);
    pbTargetsEl.appendChild(bay);
    pbBayEls.push(bay);
  });

  pbBoard.addEventListener('pointermove', (e) => {
    if (!pbDrag) return;
    const rect = pbBoard.getBoundingClientRect();
    pbDrag.x = e.clientX - rect.left;
    pbDrag.y = e.clientY - rect.top;
    drawPbCables();
  });

  const finishPbDrag = (e: PointerEvent): void => {
    if (!pbDrag) return;
    const sid = pbDrag.sourceId;
    pbDrag = null;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const tBtn = hit?.closest<HTMLElement>('[data-target-id]');
    if (tBtn?.dataset.targetId) {
      attemptPbPatch(sid, tBtn.dataset.targetId);
    } else {
      drawPbCables();
    }
  };

  pbBoard.addEventListener('pointerup', finishPbDrag);
  pbBoard.addEventListener('pointercancel', () => {
    pbDrag = null;
    drawPbCables();
  });

  document.getElementById('pb-unplug')?.addEventListener('click', () => {
    pbConn = {};
    pbSelSrc = null;
    pbGuided = true;
    setPbMsg(
      'Rewire mode! Drag or click each glowing amber plug from top to bottom to connect Arthur & Phi into the 5 stages.',
      'normal',
    );
    refreshPb();
  });

  document.getElementById('pb-auto')?.addEventListener('click', () => {
    pbConn = { ...CANONICAL_PATCH };
    pbSelSrc = null;
    pbGuided = false;
    setPbMsg(
      'All 6 cables restored! Hover over any plug to see what it does, or click a stage to inspect the balance.',
      'win',
    );
    refreshPb();
  });

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      if (pbBoard.offsetWidth > 0) drawPbCables();
    }).observe(pbBoard);
  }

  refreshPb();

  return {
    redrawCables: drawPbCables,
    renderLedDrift: renderLedLadder,
  };
}
