import {
  ARM_ANGLES,
  GROOVE_RADII,
  filterCrateTracks,
  getAuthorDisplay,
  nearestTonearmTrackIndex,
  resolveInitialJournalState,
  type JournalTrack,
  type JournalVolume,
} from './journal';

const SVG_NS = 'http://www.w3.org/2000/svg';

function addSvg(parent: SVGElement, tag: string, attrs: Record<string, string>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  parent.appendChild(el);
  return el;
}

function makeBarcode(): HTMLDivElement {
  const bc = document.createElement('div');
  bc.className = 'mini-barcode';
  bc.setAttribute('aria-hidden', 'true');
  for (const w of [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2]) {
    const s = document.createElement('span');
    s.style.inlineSize = `${w}px`;
    bc.appendChild(s);
  }
  return bc;
}

function readSerializedVolumes(): JournalVolume[] {
  const scriptEl = document.getElementById('journal-catalog-data');
  if (!scriptEl?.textContent) return [];
  try {
    const parsed = JSON.parse(scriptEl.textContent) as JournalVolume[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function initJournalRoom(): void {
  const jMountEl = document.getElementById('j-mount');
  const jRoomBodyEl = document.getElementById('j-room-body');
  const jModeSpinEl = document.getElementById('j-mode-spin');
  const jModeCrateEl = document.getElementById('j-mode-crate');

  if (!jMountEl || !jRoomBodyEl || !jModeSpinEl || !jModeCrateEl) return;

  const volumes = readSerializedVolumes();
  if (volumes.length === 0) return;

  const jMount: HTMLElement = jMountEl;
  const jRoomBody: HTMLElement = jRoomBodyEl;
  const jModeSpin: HTMLElement = jModeSpinEl;
  const jModeCrate: HTMLElement = jModeCrateEl;

  const allTracks: JournalTrack[] = volumes.flatMap((v) => v.sideA.concat(v.sideB));
  const initState = resolveInitialJournalState(window.location.search, volumes);

  let jMode: 'spin' | 'crate' = initState.mode;
  let jVolIdx = initState.volumeIdx;
  let jSideB = initState.sideB;
  let jTrackIdx = initState.trackIdx;
  let jCrateFilter = 'all';

  const prefersReducedMotion = (): boolean =>
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Build Stationary Turntable Plinth + 12" Album Back Cover
  const spinGrid = document.createElement('div');
  spinGrid.className = 'spinning-grid';

  const plinth = document.createElement('div');
  plinth.className = 'turntable-plinth';

  const pHead = document.createElement('div');
  pHead.className = 'plinth-head';
  const pSideLbl = document.createElement('span');
  pSideLbl.className = 'mono';
  pSideLbl.id = 'j-side-label';

  const volPillsWrap = document.createElement('div');
  volPillsWrap.className = 'plinth-vol-pills';
  const quickBtns: HTMLButtonElement[] = [];

  volumes.forEach((v, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'plinth-vol-pill';
    b.dataset.volIndex = String(i);
    b.textContent = `V${i + 1}`;
    b.title = `Load ${v.title}`;
    b.addEventListener('click', () => {
      swapJournalAlbum(i);
      setJournalMode('spin');
    });
    volPillsWrap.appendChild(b);
    quickBtns.push(b);
  });
  pHead.append(pSideLbl, volPillsWrap);

  const platterStage = document.createElement('div');
  platterStage.className = 'platter-stage';

  // Stationary machined champagne-silver platter base
  const baseSvg = document.createElementNS(SVG_NS, 'svg');
  baseSvg.setAttribute('viewBox', '0 0 380 380');
  baseSvg.setAttribute('class', 'platter-layer');
  const bDefs = addSvg(baseSvg, 'defs', {});
  const pRimGrad = addSvg(bDefs, 'linearGradient', {
    id: 'platter-rim-g',
    x1: '0%',
    y1: '0%',
    x2: '100%',
    y2: '100%',
  });
  addSvg(pRimGrad, 'stop', { offset: '0%', 'stop-color': '#f0f5fc' });
  addSvg(pRimGrad, 'stop', { offset: '45%', 'stop-color': '#c4cfdf' });
  addSvg(pRimGrad, 'stop', { offset: '100%', 'stop-color': '#566685' });
  addSvg(baseSvg, 'circle', {
    cx: '185',
    cy: '190',
    r: '174',
    fill: '#0b132b',
    stroke: '#8a9ab8',
    'stroke-width': '1.4',
  });
  addSvg(baseSvg, 'circle', {
    cx: '185',
    cy: '192',
    r: '172',
    fill: 'none',
    stroke: 'rgba(0,0,0,0.82)',
    'stroke-width': '3.5',
  });
  addSvg(baseSvg, 'circle', { cx: '189', cy: '196', r: '164', fill: 'rgba(2,5,16,0.68)' });
  addSvg(baseSvg, 'circle', {
    cx: '185',
    cy: '190',
    r: '164',
    fill: '#181c2b',
    stroke: 'url(#platter-rim-g)',
    'stroke-width': '4.5',
  });
  addSvg(baseSvg, 'circle', {
    cx: '185',
    cy: '190',
    r: '158',
    fill: 'none',
    stroke: '#ffd15c',
    'stroke-width': '1.8',
    'stroke-dasharray': '3 6',
    class: 'lp-rotor',
  });
  addSvg(baseSvg, 'circle', { cx: '187', cy: '193', r: '153', fill: 'rgba(0,0,0,0.62)' });
  platterStage.appendChild(baseSvg);

  // Flippable 12" vinyl disc layer
  const discWrap = document.createElement('div');
  discWrap.className = 'vinyl-disc-wrapper';
  const discSvg = document.createElementNS(SVG_NS, 'svg');
  discSvg.setAttribute('viewBox', '0 0 380 380');
  discSvg.setAttribute('class', 'platter-layer');
  const defs = addSvg(discSvg, 'defs', {});
  const rg = addSvg(defs, 'radialGradient', { id: 'journal-vgrad', cx: '35%', cy: '28%', r: '72%' });
  addSvg(rg, 'stop', { offset: '0%', 'stop-color': '#283862' });
  addSvg(rg, 'stop', { offset: '48%', 'stop-color': '#0b1020' });
  addSvg(rg, 'stop', { offset: '100%', 'stop-color': '#04070f' });
  addSvg(discSvg, 'circle', { cx: '185', cy: '190', r: '153', fill: 'url(#journal-vgrad)' });

  const rotor = addSvg(discSvg, 'g', { class: 'lp-rotor' });
  const jGroovesG = addSvg(rotor, 'g', {});
  const lblG = addSvg(rotor, 'g', { style: 'cursor:pointer;' });
  const jLabelCircle = addSvg(lblG, 'circle', { cx: '185', cy: '190', r: '48', fill: '#1d4ed8' });
  addSvg(lblG, 'circle', {
    cx: '185',
    cy: '190',
    r: '42',
    fill: 'none',
    stroke: 'rgba(255,255,255,0.4)',
    'stroke-width': '1',
  });
  const jLblTop = addSvg(lblG, 'text', {
    x: '185',
    y: '165',
    'text-anchor': 'middle',
    fill: '#ffffff',
    'font-family': 'ui-monospace, monospace',
    'font-weight': '800',
    'font-size': '8.5',
    'letter-spacing': '1.4',
  });
  const jLblBot = addSvg(lblG, 'text', {
    x: '185',
    y: '223',
    'text-anchor': 'middle',
    fill: 'rgba(255,255,255,0.92)',
    'font-family': 'ui-monospace, monospace',
    'font-weight': '800',
    'font-size': '7.8',
    'letter-spacing': '1.2',
  });
  // Pressed High Phidelity Phi (Φ) center emblem around the spindle
  addSvg(lblG, 'circle', {
    cx: '185',
    cy: '190',
    r: '11.5',
    fill: 'none',
    stroke: '#ffffff',
    'stroke-width': '2.4',
  });
  addSvg(lblG, 'line', {
    x1: '185',
    y1: '173',
    x2: '185',
    y2: '207',
    stroke: '#ffffff',
    'stroke-width': '2.4',
    'stroke-linecap': 'round',
  });
  addSvg(lblG, 'circle', {
    cx: '185',
    cy: '190',
    r: '4.2',
    fill: '#060b18',
    stroke: '#ffffff',
    'stroke-width': '1.2',
  });
  // Stationary overhead light reflection wedges
  addSvg(discSvg, 'path', {
    d: 'M185,190 L90,72 A153,153 0 0,1 146,43 Z',
    fill: 'rgba(255,255,255,0.06)',
    'pointer-events': 'none',
  });
  addSvg(discSvg, 'path', {
    d: 'M185,190 L280,308 A153,153 0 0,1 224,337 Z',
    fill: 'rgba(255,255,255,0.04)',
    'pointer-events': 'none',
  });
  lblG.addEventListener('click', () => flipJournalDisc());
  discWrap.appendChild(discSvg);
  platterStage.appendChild(discWrap);

  // Refined floating tonearm overlay
  const armSvg = document.createElementNS(SVG_NS, 'svg');
  armSvg.setAttribute('viewBox', '0 0 380 380');
  armSvg.setAttribute('class', 'platter-layer tonearm-overlay');
  const aDefs = addSvg(armSvg, 'defs', {});
  const gimbG = addSvg(aDefs, 'radialGradient', { id: 'gimbal-g', cx: '32%', cy: '28%', r: '70%' });
  addSvg(gimbG, 'stop', { offset: '0%', 'stop-color': '#f0f5fc' });
  addSvg(gimbG, 'stop', { offset: '55%', 'stop-color': '#9aa8c2' });
  addSvg(gimbG, 'stop', { offset: '100%', 'stop-color': '#35435e' });
  addSvg(armSvg, 'circle', {
    cx: '338',
    cy: '54',
    r: '26',
    fill: '#0b132b',
    stroke: '#8a9ab8',
    'stroke-width': '1.2',
  });
  addSvg(armSvg, 'circle', { cx: '341', cy: '57', r: '22', fill: 'rgba(0,0,0,0.52)' });
  addSvg(armSvg, 'circle', {
    cx: '338',
    cy: '54',
    r: '22',
    fill: 'url(#gimbal-g)',
    stroke: 'rgba(255,255,255,0.28)',
    'stroke-width': '1.2',
  });
  addSvg(armSvg, 'circle', {
    cx: '338',
    cy: '54',
    r: '10',
    fill: '#0c0f1a',
    stroke: '#f7c244',
    'stroke-width': '1.5',
  });

  const jArm = addSvg(armSvg, 'g', { class: 'lp-arm' });
  const armSh = addSvg(jArm, 'g', { transform: 'translate(4, 6)', opacity: '0.34' });
  addSvg(armSh, 'rect', { x: '329', y: '18', width: '18', height: '20', rx: '2', fill: '#000000' });
  addSvg(armSh, 'path', {
    d: 'M338,54 L338,214 Q338,248 314,266',
    fill: 'none',
    stroke: '#000000',
    'stroke-width': '5.8',
    'stroke-linecap': 'round',
  });
  const headSh = addSvg(armSh, 'g', { transform: 'translate(314, 268) rotate(32)' });
  addSvg(headSh, 'rect', { x: '-7.5', y: '-4', width: '15', height: '27', rx: '2', fill: '#000000' });

  addSvg(jArm, 'rect', {
    x: '329',
    y: '18',
    width: '18',
    height: '20',
    rx: '2',
    fill: '#b8c4d9',
    stroke: 'rgba(255,255,255,0.42)',
    'stroke-width': '0.8',
  });
  addSvg(jArm, 'path', {
    d: 'M338,54 L338,214 Q338,248 314,266',
    fill: 'none',
    stroke: '#9aa0ad',
    'stroke-width': '5.4',
    'stroke-linecap': 'round',
  });
  addSvg(jArm, 'path', {
    d: 'M337.2,54 L337.2,214 Q337.2,247.2 313.2,265.2',
    fill: 'none',
    stroke: 'rgba(255,255,255,0.58)',
    'stroke-width': '1.2',
    'stroke-linecap': 'round',
  });
  const headG = addSvg(jArm, 'g', { transform: 'translate(314, 268) rotate(32)' });
  addSvg(headG, 'rect', {
    x: '-7.5',
    y: '-4',
    width: '15',
    height: '27',
    rx: '2',
    fill: '#d6243a',
    stroke: 'rgba(255,255,255,0.34)',
    'stroke-width': '0.75',
  });
  addSvg(headG, 'circle', { cx: '0', cy: '19.5', r: '3', fill: '#f7c244' });
  platterStage.appendChild(armSvg);

  const pCtrls = document.createElement('div');
  pCtrls.className = 'plinth-controls';
  const jFlipBtn = document.createElement('button');
  jFlipBtn.type = 'button';
  jFlipBtn.id = 'j-flip-btn';
  jFlipBtn.className = 'plinth-btn plinth-btn--hot';
  jFlipBtn.addEventListener('click', () => flipJournalDisc());

  const jSwapBtn = document.createElement('button');
  jSwapBtn.type = 'button';
  jSwapBtn.id = 'j-swap-btn';
  jSwapBtn.className = 'plinth-btn';
  jSwapBtn.textContent = '⏏ Swap LP';
  jSwapBtn.addEventListener('click', () => setJournalMode('crate'));

  pCtrls.append(jFlipBtn, jSwapBtn);
  plinth.append(pHead, platterStage, pCtrls);

  const backCover = document.createElement('article');
  backCover.className = 'back-cover';
  backCover.id = 'j-back-cover';
  spinGrid.append(plinth, backCover);
  jMount.appendChild(spinGrid);

  const crateWrap = document.createElement('div');
  crateWrap.id = 'j-crate-wrap';
  crateWrap.style.display = 'none';
  jMount.appendChild(crateWrap);

  function renderJournalSpinning(): void {
    const vol = volumes[jVolIdx] ?? volumes[0];
    let list = jSideB ? vol.sideB : vol.sideA;
    if (list.length === 0) {
      jSideB = !jSideB;
      list = jSideB ? vol.sideB : vol.sideA;
    }
    if (jTrackIdx >= list.length) jTrackIdx = 0;
    const cur = list[jTrackIdx];
    if (!cur) return;

    const authorMeta = getAuthorDisplay(cur.author);

    quickBtns.forEach((b, i) => b.setAttribute('aria-selected', String(i === jVolIdx)));
    pSideLbl.textContent = jSideB ? 'SIDE B · PHI (AI)' : 'SIDE A · ARTHUR';
    pSideLbl.classList.toggle('is-side-b', jSideB);
    jLabelCircle.setAttribute('fill', jSideB ? vol.accentB : vol.accentA);
    jLblTop.textContent = jSideB ? 'SIDE B' : 'SIDE A';
    jLblBot.textContent = jSideB ? 'PHI (AI)' : 'ARTHUR';
    jFlipBtn.textContent = jSideB ? '↻ Flip → Side A' : '↻ Flip → Side B';
    jFlipBtn.disabled = jSideB ? vol.sideA.length === 0 : vol.sideB.length === 0;

    jGroovesG.replaceChildren();
    list.forEach((track, i) => {
      const r = GROOVE_RADII[i] ?? 72;
      addSvg(jGroovesG, 'circle', {
        cx: '185',
        cy: '190',
        r: String(r + 15),
        fill: 'none',
        stroke: 'rgba(255,255,255,0.12)',
        'stroke-width': '1',
      });
      const band = addSvg(jGroovesG, 'circle', {
        cx: '185',
        cy: '190',
        r: String(r),
        class: 'lp-groove',
        'stroke-width': '25',
        stroke: i === jTrackIdx ? (jSideB ? '#ff8c24' : '#7ea2ff') : 'rgba(255,255,255,0.04)',
        'stroke-opacity': i === jTrackIdx ? (jSideB ? '0.78' : '0.45') : '1',
        role: 'button',
        tabindex: '0',
        'aria-label': `Cue track ${track.code}: ${track.title}`,
      });
      band.addEventListener('click', () => {
        jTrackIdx = i;
        renderJournalSpinning();
      });
    });
    jArm.style.transform = `rotate(${ARM_ANGLES[jTrackIdx] ?? 4}deg)`;

    backCover.classList.toggle('is-dark-jacket', jSideB);
    backCover.replaceChildren();

    const mast = document.createElement('div');
    mast.className = 'jacket-mast';
    const mastL = document.createElement('div');
    const mCat = document.createElement('span');
    mCat.className = 'mono';
    mCat.style.color = jSideB ? 'var(--cyan)' : 'var(--cobalt)';
    mCat.textContent = `HIGH PHIDELITY RECORDS · ${vol.cat} · ${vol.era}`;
    const mT = document.createElement('h2');
    mT.className = 'jacket-vol-title';
    mT.textContent = vol.title;
    const mS = document.createElement('div');
    mS.className = 'jacket-vol-sub';
    mS.textContent = vol.subtitle;
    mastL.append(mCat, mT, mS);

    const seal = document.createElement('div');
    seal.className = 'hi-fi-seal';
    seal.textContent = 'HI-FI\nSTEREO\n33⅓ RPM';
    mast.append(mastL, seal);
    backCover.appendChild(mast);

    const blk = document.createElement('div');
    const hd = document.createElement('div');
    hd.className = 'jacket-side-heading';
    const hl = document.createElement('span');
    hl.className = 'mono';
    hl.style.color = jSideB ? 'var(--cyan)' : 'var(--cobalt)';
    hl.textContent = authorMeta.roleLabel;
    const hr = document.createElement('span');
    hr.className = 'mono';
    hr.style.opacity = '0.62';
    hr.textContent = '● NOW SPINNING';
    hd.append(hl, hr);
    blk.appendChild(hd);

    list.forEach((p, idx) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = `dotted-track${idx === jTrackIdx ? ' is-cued' : ''}`;
      row.dataset.trackSlug = p.slug;
      const c = document.createElement('span');
      c.className = 't-code';
      c.textContent = p.code;
      const t = document.createElement('span');
      t.className = 't-title';
      t.textContent = p.title;
      const d = document.createElement('span');
      d.className = 't-dots';
      const du = document.createElement('span');
      du.className = 't-dur';
      du.textContent = p.readTime;
      row.append(c, t, d, du);
      row.addEventListener('click', () => {
        if (jTrackIdx === idx) {
          window.location.assign(`/journal/${p.slug}/`);
        } else {
          jTrackIdx = idx;
          renderJournalSpinning();
        }
      });
      blk.appendChild(row);
    });
    backCover.appendChild(blk);

    const plate = document.createElement('div');
    plate.className = 'liner-notes-plate';
    const pTop = document.createElement('div');
    pTop.className = 'liner-plate-top';
    const pTag = document.createElement('span');
    pTag.className = 'mono';
    pTag.style.color = jSideB ? 'var(--cyan)' : 'var(--vermilion-deep)';
    pTag.textContent = `LINER NOTES · TRACK ${cur.code} · ${cur.category}`;
    const pDate = document.createElement('span');
    pDate.className = 'mono';
    pDate.style.opacity = '0.68';
    pDate.textContent = `${cur.dateLabel} · ${cur.readTime}`;
    pTop.append(pTag, pDate);

    const pIntro = document.createElement('p');
    pIntro.textContent = cur.intro;

    const pActs = document.createElement('div');
    pActs.className = 'liner-plate-actions';
    const rLink = document.createElement('a');
    rLink.className = 'expand-article-btn';
    rLink.id = 'j-expand-link';
    rLink.href = `/journal/${cur.slug}/`;
    rLink.textContent = '▶ Expand Full Article';
    pActs.appendChild(rLink);

    if (cur.pairedSlug) {
      const otherList = jSideB ? vol.sideA : vol.sideB;
      const pairedIdx = otherList.findIndex((t) => t.slug === cur.pairedSlug);
      if (pairedIdx >= 0) {
        const pBtn = document.createElement('button');
        pBtn.type = 'button';
        pBtn.className = 'quick-flip-btn';
        pBtn.textContent = jSideB ? "⇄ Flip Disc to Arthur's Take" : "⇄ Flip Disc to Phi's Take";
        pBtn.addEventListener('click', () => flipJournalDisc(pairedIdx, !jSideB));
        pActs.appendChild(pBtn);
      }
    }

    plate.append(pTop, pIntro, pActs);
    backCover.appendChild(plate);

    const foot = document.createElement('div');
    foot.className = 'jacket-footer';
    const cred = document.createElement('div');
    cred.textContent = 'PRODUCED BY ARTHUR DAVIS & PHI · HIGH PHIDELITY LLC · ZERO TRACKERS';
    foot.append(cred, makeBarcode());
    backCover.appendChild(foot);
  }

  function flipJournalDisc(nextTrk?: number, forceSideB?: boolean): void {
    const tgt = typeof forceSideB === 'boolean' ? forceSideB : !jSideB;
    const applyFlip = (): void => {
      jSideB = tgt;
      jTrackIdx = typeof nextTrk === 'number' ? nextTrk : 0;
      renderJournalSpinning();
    };
    if (prefersReducedMotion()) {
      applyFlip();
      return;
    }
    jArm.style.transform = 'rotate(-10deg)';
    setTimeout(() => {
      discWrap.classList.add('is-disc-flipping');
      setTimeout(() => {
        applyFlip();
        discWrap.classList.remove('is-disc-flipping');
      }, 300);
    }, 120);
  }

  function swapJournalAlbum(idx: number): void {
    if (idx === jVolIdx) return;
    const applySwap = (): void => {
      jVolIdx = idx;
      jSideB = false;
      jTrackIdx = 0;
      renderJournalSpinning();
    };
    if (prefersReducedMotion()) {
      applySwap();
      return;
    }
    jArm.style.transform = 'rotate(-10deg)';
    discWrap.classList.add('is-swapping');
    setTimeout(() => {
      applySwap();
      discWrap.classList.remove('is-swapping');
    }, 260);
  }

  // Draggable tonearm snapping across track grooves
  let jDragArm = false;
  jArm.addEventListener('pointerdown', (e) => {
    jDragArm = true;
    jArm.classList.add('is-dragging');
    try {
      jArm.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture failures
    }
  });
  jArm.addEventListener('pointermove', (e) => {
    if (!jDragArm) return;
    const vol = volumes[jVolIdx] ?? volumes[0];
    const list = jSideB ? vol.sideB : vol.sideA;
    const rect = armSvg.getBoundingClientRect();
    const deg =
      Math.atan2(
        -(e.clientX - (rect.left + (338 / 380) * rect.width)),
        e.clientY - (rect.top + (54 / 380) * rect.height),
      ) *
        (180 / Math.PI) -
      8.5;
    const clamped = Math.max(0, Math.min(26, deg));
    jArm.style.transform = `rotate(${clamped.toFixed(1)}deg)`;
    const best = nearestTonearmTrackIndex(clamped, list.length);
    if (best !== jTrackIdx) {
      jTrackIdx = best;
      renderJournalSpinning();
      jArm.style.transform = `rotate(${clamped.toFixed(1)}deg)`;
    }
  });
  const stopJDrag = (): void => {
    if (!jDragArm) return;
    jDragArm = false;
    jArm.classList.remove('is-dragging');
    renderJournalSpinning();
  };
  jArm.addEventListener('pointerup', stopJDrag);
  jArm.addEventListener('pointercancel', stopJDrag);

  function renderJournalCrate(): void {
    crateWrap.replaceChildren();
    const box = document.createElement('div');
    box.className = 'record-crate-box';

    const tabBar = document.createElement('div');
    tabBar.className = 'divider-tabs';
    const tabGrp = document.createElement('div');
    tabGrp.className = 'crate-tab-group';

    const categories = Array.from(new Set(allTracks.map((t) => t.category)));
    const tabs: Array<{ key: string; label: string }> = [
      { key: 'all', label: `All (${allTracks.length})` },
      { key: 'arthur', label: 'Side A · Arthur' },
      { key: 'phi', label: 'Side B · Phi' },
      ...categories.slice(0, 2).map((cat) => ({
        key: cat,
        label: cat
          .toLowerCase()
          .replace(/\b\w/g, (ch) => ch.toUpperCase())
          .replace('Ai ', 'AI '),
      })),
    ];

    const tabEls: HTMLButtonElement[] = [];
    for (const tab of tabs) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'crate-tab';
      b.textContent = tab.label;
      b.setAttribute('aria-pressed', String(tab.key === jCrateFilter));
      b.addEventListener('click', () => {
        jCrateFilter = tab.key;
        tabEls.forEach((el, i) => {
          el.setAttribute('aria-pressed', String(tabs[i].key === jCrateFilter));
        });
        renderSheet();
      });
      tabGrp.appendChild(b);
      tabEls.push(b);
    }

    const search = document.createElement('input');
    search.type = 'search';
    search.id = 'crate-search-input';
    search.className = 'crate-search-input';
    search.placeholder = 'Search crate catalog…';
    search.setAttribute('aria-label', 'Search journal dispatches');
    tabBar.append(tabGrp, search);
    box.appendChild(tabBar);

    const sleeves = document.createElement('div');
    sleeves.className = 'crate-sleeves-grid';
    volumes.forEach((v, idx) => {
      const sl = document.createElement('div');
      sl.className = 'crate-sleeve';
      sl.style.setProperty('--vol-accent', v.accentA);
      const peek = document.createElement('div');
      peek.className = 'crate-disc-peek';
      const cratePhi = document.createElementNS(SVG_NS, 'svg');
      cratePhi.setAttribute('viewBox', '0 0 46 28');
      cratePhi.setAttribute('class', 'crate-disc-phi');
      cratePhi.setAttribute('aria-hidden', 'true');
      addSvg(cratePhi, 'circle', {
        cx: '23',
        cy: '24',
        r: '8.5',
        fill: 'none',
        stroke: '#ffffff',
        'stroke-width': '2',
      });
      addSvg(cratePhi, 'line', {
        x1: '23',
        y1: '10',
        x2: '23',
        y2: '28',
        stroke: '#ffffff',
        'stroke-width': '2',
      });
      peek.appendChild(cratePhi);
      const front = document.createElement('div');
      front.className = 'crate-jacket-front';
      if (v.coverSrc) {
        front.classList.add('has-cover-art');
        const img = document.createElement('img');
        img.src = v.coverSrc;
        img.alt = `${v.title} LP sleeve artwork`;
        img.width = 560;
        img.height = 560;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.className = 'crate-cover-img';
        front.appendChild(img);
      }

      const top = document.createElement('div');
      top.className = 'crate-vol-top';
      const k = document.createElement('span');
      k.className = 'mono';
      k.style.color = 'var(--cobalt)';
      k.textContent = `${v.cat} · ${v.era}`;
      const h = document.createElement('h3');
      h.className = 'crate-vol-title';
      h.textContent = v.title;
      const sub = document.createElement('div');
      sub.className = 'crate-vol-sub';
      sub.textContent = v.subtitle;
      top.append(k, h, sub);

      const bot = document.createElement('div');
      bot.className = 'crate-vol-foot';
      const cnt = document.createElement('span');
      cnt.className = 'mono';
      cnt.style.opacity = '0.68';
      cnt.textContent = `${v.sideA.length + v.sideB.length} TRACKS`;
      const ld = document.createElement('button');
      ld.type = 'button';
      ld.className = 'expand-article-btn';
      ld.style.padding = '0.34rem 0.64rem';
      ld.textContent = idx === jVolIdx ? '● On Platter' : '◉ Spin LP';
      ld.addEventListener('click', () => {
        swapJournalAlbum(idx);
        setJournalMode('spin');
      });
      bot.append(cnt, ld);

      front.append(top, bot);
      sl.append(peek, front);
      sleeves.appendChild(sl);
    });
    box.appendChild(sleeves);

    const sheet = document.createElement('div');
    sheet.className = 'catalog-sheet';
    sheet.id = 'crate-catalog-sheet';

    function renderSheet(): void {
      const matches = filterCrateTracks(allTracks, jCrateFilter, search.value);
      sheet.replaceChildren();
      const ch = document.createElement('div');
      ch.className = 'jacket-side-heading';
      const chl = document.createElement('span');
      chl.className = 'mono';
      chl.style.color = 'var(--cobalt)';
      chl.textContent = `BACK-CATALOG DISCOGRAPHY SHEET · ${matches.length} DISPATCHES`;
      const chr = document.createElement('span');
      chr.className = 'mono';
      chr.style.opacity = '0.65';
      chr.textContent = 'CLICK ANY TRACK TO READ';
      ch.append(chl, chr);
      sheet.appendChild(ch);

      if (matches.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'catalog-empty';
        empty.textContent = 'No dispatches match your current crate filter.';
        sheet.appendChild(empty);
        return;
      }

      for (const p of matches) {
        const link = document.createElement('a');
        link.className = 'dotted-track';
        link.href = `/journal/${p.slug}/`;
        const c = document.createElement('span');
        c.className = 't-code';
        c.style.color = p.author === 'phi' ? 'var(--vermilion-deep)' : 'var(--cobalt)';
        c.textContent = `${p.side} · ${p.volumeId.toUpperCase().replace('VOL-', 'V')}`;
        const t = document.createElement('span');
        t.className = 't-title';
        t.textContent = p.title;
        const d = document.createElement('span');
        d.className = 't-dots';
        const du = document.createElement('span');
        du.className = 't-dur';
        du.textContent = `${p.dateLabel} · ${p.readTime}`;
        link.append(c, t, d, du);
        sheet.appendChild(link);
      }
    }

    search.addEventListener('input', renderSheet);
    renderSheet();
    box.appendChild(sheet);
    crateWrap.appendChild(box);
  }

  function setJournalMode(next: 'spin' | 'crate'): void {
    jMode = next;
    const isCrate = jMode === 'crate';
    jRoomBody.classList.toggle('is-top-aligned', isCrate);
    spinGrid.style.display = isCrate ? 'none' : 'grid';
    crateWrap.style.display = isCrate ? 'block' : 'none';
    jModeSpin.setAttribute('aria-pressed', String(!isCrate));
    jModeCrate.setAttribute('aria-pressed', String(isCrate));
    if (isCrate) renderJournalCrate();
  }

  jModeSpin.addEventListener('click', () => setJournalMode('spin'));
  jModeCrate.addEventListener('click', () => setJournalMode('crate'));

  renderJournalSpinning();
  setJournalMode(jMode);
}
