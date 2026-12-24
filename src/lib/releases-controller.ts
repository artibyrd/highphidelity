import { RELEASES, RELEASE_FILTER_TAGS, type StudioRelease } from '../data/releases';
import { computeJukeboxSlots, filterReleases, stepJukeboxIndex } from './jukebox';

const SVG_NS = 'http://www.w3.org/2000/svg';

function addSvg(parent: SVGElement, tag: string, attrs: Record<string, string>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  parent.appendChild(el);
  return el;
}

function buildProjectCoverNode(
  p: StudioRelease,
  coverSrc?: string,
  showPlate = false,
): HTMLElement | SVGSVGElement {
  const src = coverSrc ?? p.coverSrc;
  if (src) {
    const style = showPlate ? (p.sleeveStyle ?? 'default') : 'thumb';
    const wrap = document.createElement('div');
    wrap.className = `peek-cover-art peek-cover-art--${style}`;

    const img = document.createElement('img');
    img.src = src;
    img.alt = `${p.name} album cover`;
    img.width = 640;
    img.height = 640;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.className = 'peek-cover-img';
    wrap.appendChild(img);

    if (showPlate) {
      if (style === 'ecm') {
        const overlay = document.createElement('div');
        overlay.className = 'sleeve-overlay sleeve-overlay--ecm';

        const title = document.createElement('div');
        title.className = 'sleeve-ecm-title';
        title.textContent = p.name;

        const foot = document.createElement('div');
        foot.className = 'sleeve-ecm-foot mono';
        const catSpan = document.createElement('span');
        catSpan.textContent = `HP-${p.num}`;
        const subSpan = document.createElement('span');
        subSpan.textContent = p.sleeveSub ?? p.tags.join(' · ');
        foot.append(catSpan, subSpan);

        overlay.append(title, foot);
        wrap.appendChild(overlay);
      } else if (style === 'krautrock') {
        const overlay = document.createElement('div');
        overlay.className = 'sleeve-overlay sleeve-overlay--krautrock';

        const band = document.createElement('div');
        band.className = 'sleeve-kr-band';

        const top = document.createElement('div');
        top.className = 'sleeve-kr-top mono';
        const catSpan = document.createElement('span');
        catSpan.textContent = `CAT. HP-${p.num}`;
        const subSpan = document.createElement('span');
        subSpan.textContent = p.sleeveSub ?? p.tags[0] ?? '';
        top.append(catSpan, subSpan);

        const title = document.createElement('div');
        title.className = 'sleeve-kr-title';
        title.textContent = p.name;
        band.append(top, title);

        const foot = document.createElement('div');
        foot.className = 'sleeve-kr-foot mono';
        const fLeft = document.createElement('span');
        fLeft.textContent = 'VERIFIED PROOF';
        const fRight = document.createElement('span');
        fRight.textContent = 'CREDENCE.RUN';
        foot.append(fLeft, fRight);

        overlay.append(band, foot);
        wrap.appendChild(overlay);
      } else if (style === 'vangelis') {
        const overlay = document.createElement('div');
        overlay.className = 'sleeve-overlay sleeve-overlay--vangelis';

        const top = document.createElement('div');
        top.className = 'sleeve-vg-top';
        const words = p.name.split(' ');
        const title = document.createElement('div');
        title.className = 'sleeve-vg-title';
        title.textContent = words[0] ?? p.name;
        const rule = document.createElement('div');
        rule.className = 'sleeve-vg-rule';
        const sub = document.createElement('div');
        sub.className = 'sleeve-vg-sub';
        sub.textContent = words.slice(1).join(' ') || (p.tags[0] ?? '');
        top.append(title, rule, sub);

        const foot = document.createElement('div');
        foot.className = 'sleeve-vg-foot mono';
        const fLeft = document.createElement('span');
        fLeft.textContent = `HP-${p.num}`;
        const fRight = document.createElement('span');
        fRight.textContent = p.sleeveSub ?? p.tags[0] ?? '';
        foot.append(fLeft, fRight);

        overlay.append(top, foot);
        wrap.appendChild(overlay);
      } else if (style === 'doom') {
        const overlay = document.createElement('div');
        overlay.className = 'sleeve-overlay sleeve-overlay--doom';

        const top = document.createElement('div');
        top.className = 'sleeve-dm-top';
        const title = document.createElement('div');
        title.className = 'sleeve-dm-title';
        title.textContent = p.name;
        const sub = document.createElement('div');
        sub.className = 'sleeve-dm-sub mono';
        sub.textContent = p.sleeveSub ?? p.tags[0] ?? '';
        top.append(title, sub);

        const foot = document.createElement('div');
        foot.className = 'sleeve-dm-foot mono';
        const fLeft = document.createElement('span');
        fLeft.textContent = `HP-${p.num}`;
        const fRight = document.createElement('span');
        fRight.textContent = 'POWERCORD.ROCKS';
        foot.append(fLeft, fRight);

        overlay.append(top, foot);
        wrap.appendChild(overlay);
      } else if (style === 'chiptune') {
        const overlay = document.createElement('div');
        overlay.className = 'sleeve-overlay sleeve-overlay--chiptune';

        const top = document.createElement('div');
        top.className = 'sleeve-ch-top';
        const title = document.createElement('div');
        title.className = 'sleeve-ch-title';
        title.textContent = p.name;
        const sub = document.createElement('div');
        sub.className = 'sleeve-ch-sub mono';
        sub.textContent = p.sleeveSub ?? p.tags[0] ?? '';
        top.append(title, sub);

        const foot = document.createElement('div');
        foot.className = 'sleeve-ch-foot mono';
        const fLeft = document.createElement('span');
        fLeft.textContent = `HP-${p.num}`;
        const fRight = document.createElement('span');
        fRight.textContent = 'WEB.BADGES.WORLD';
        foot.append(fLeft, fRight);

        overlay.append(top, foot);
        wrap.appendChild(overlay);
      } else if (style === 'droste') {
        const overlay = document.createElement('div');
        overlay.className = 'sleeve-overlay sleeve-overlay--droste';

        const top = document.createElement('div');
        top.className = 'sleeve-dr-top';
        const title = document.createElement('div');
        title.className = 'sleeve-dr-title';
        title.textContent = 'High Phidelity';
        const sub = document.createElement('div');
        sub.className = 'sleeve-dr-sub mono';
        sub.textContent = p.sleeveSub ?? p.tags.join(' · ');
        top.append(title, sub);

        const foot = document.createElement('div');
        foot.className = 'sleeve-dr-foot mono';
        const fLeft = document.createElement('span');
        fLeft.textContent = `HP-${p.num}`;
        const fRight = document.createElement('span');
        fRight.textContent = p.name.toUpperCase();
        foot.append(fLeft, fRight);

        overlay.append(top, foot);
        wrap.appendChild(overlay);
      } else {
        const plate = document.createElement('div');
        plate.className = 'peek-cover-plate';
        const cat = document.createElement('span');
        cat.className = 'mono';
        cat.style.color = p.acc;
        cat.textContent = `CAT. HP-${p.num} // ${p.tags[0] ?? ''}`;
        const name = document.createElement('div');
        name.className = 'peek-cover-name';
        name.textContent = p.name;
        plate.append(cat, name);
        wrap.appendChild(plate);
      }
    }

    return wrap;
  }

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 240 240');
  svg.style.inlineSize = '100%';
  svg.style.blockSize = '100%';
  addSvg(svg, 'rect', { width: '240', height: '240', fill: '#0b132b' });
  addSvg(svg, 'rect', { width: '240', height: '8', fill: p.acc });

  if (p.id === 'trycycle') {
    const rings: ReadonlyArray<[string, string, string]> = [
      ['#38bdf8', '66 280', '0'],
      ['#818cf8', '54 292', '-72'],
      ['#ff295b', '48 298', '-132'],
      ['#fbbf24', '58 288', '-186'],
      ['#34d399', '56 290', '-250'],
    ];
    for (const [c, da, off] of rings) {
      addSvg(svg, 'circle', {
        cx: '120',
        cy: '112',
        r: '54',
        fill: 'none',
        stroke: c,
        'stroke-width': '16',
        'stroke-dasharray': da,
        'stroke-dashoffset': off,
      });
    }
  } else if (p.id === 'credence') {
    addSvg(svg, 'polygon', {
      points: '120,38 182,70 182,134 120,174 58,134 58,70',
      fill: p.acc,
      'fill-opacity': '0.18',
      stroke: p.acc,
      'stroke-width': '4',
    });
    addSvg(svg, 'path', {
      d: 'M92 108 L112 128 L152 86',
      fill: 'none',
      stroke: '#ffffff',
      'stroke-width': '7',
      'stroke-linecap': 'round',
    });
  } else if (p.id === 'agy') {
    addSvg(svg, 'ellipse', {
      cx: '120',
      cy: '110',
      rx: '76',
      ry: '32',
      transform: 'rotate(-26 120 110)',
      fill: 'none',
      stroke: p.acc2,
      'stroke-width': '4',
    });
    addSvg(svg, 'rect', {
      x: '88',
      y: '78',
      width: '64',
      height: '64',
      fill: p.acc,
      'fill-opacity': '0.35',
      stroke: '#ffffff',
      'stroke-width': '4',
    });
  } else if (p.id === 'powercord') {
    [46, 88, 62, 108, 74, 52].forEach((h, i) => {
      addSvg(svg, 'rect', {
        x: String(42 + i * 28),
        y: String(152 - h),
        width: '18',
        height: String(h),
        fill: i % 2 === 0 ? p.acc : p.acc2,
      });
    });
  } else if (p.id === 'badges') {
    const cols = ['#ff295b', '#3b82f6', '#fbbf24', '#00d4f5', '#34d399', '#a855f7'];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        const col = cols[(r * 2 + c) % cols.length];
        addSvg(svg, 'rect', {
          x: String(30 + c * 94),
          y: String(44 + r * 30),
          width: '84',
          height: '19',
          fill: '#080c18',
          stroke: col,
          'stroke-width': '2.5',
        });
        addSvg(svg, 'rect', {
          x: String(33 + c * 94),
          y: String(47 + r * 30),
          width: '22',
          height: '13',
          fill: col,
        });
      }
    }
  } else {
    [152, 112, 72, 36].forEach((sz, idx) => {
      addSvg(svg, 'rect', {
        x: String(120 - sz / 2),
        y: String(110 - sz / 2),
        width: String(sz),
        height: String(sz),
        fill: 'none',
        stroke: idx % 2 === 0 ? p.acc : p.acc2,
        'stroke-width': '3.5',
      });
    });
  }

  const catTxt = addSvg(svg, 'text', {
    x: '18',
    y: '204',
    'font-family': 'monospace',
    'font-size': '11',
    'font-weight': 'bold',
    fill: p.acc,
  });
  catTxt.textContent = `CAT. HP-${p.num} // ${(p.tags[0] ?? '').toUpperCase()}`;

  const titleTxt = addSvg(svg, 'text', {
    x: '18',
    y: '226',
    'font-family': 'sans-serif',
    'font-size': '16',
    'font-weight': '900',
    fill: '#ffffff',
  });
  titleTxt.textContent = p.name;

  return svg;
}

export function initReleasesRoom(): void {
  const jukeTrack = document.getElementById('juke-track');
  const jukeInfo = document.getElementById('juke-info');
  const relFeaturedView = document.getElementById('rel-featured-view');
  const relAllView = document.getElementById('rel-all-view');
  const jukeStepCtrls = document.getElementById('juke-step-ctrls');
  const relModeFeat = document.getElementById('rel-mode-featured');
  const relModeAll = document.getElementById('rel-mode-all');
  const relFiltersEl = document.getElementById('rel-filters');
  const relAllGrid = document.getElementById('rel-all-grid');
  const relRoomBody = document.getElementById('rel-room-body');

  if (
    !jukeTrack ||
    !jukeInfo ||
    !relFeaturedView ||
    !relAllView ||
    !jukeStepCtrls ||
    !relModeFeat ||
    !relModeAll ||
    !relFiltersEl ||
    !relAllGrid ||
    !relRoomBody
  ) {
    return;
  }

  const infoDeck = jukeInfo;
  const allGrid = relAllGrid;
  const featuredView = relFeaturedView;
  const allView = relAllView;
  const stepCtrls = jukeStepCtrls;
  const modeFeatBtn = relModeFeat;
  const modeAllBtn = relModeAll;
  const roomBody = relRoomBody;

  let releaseCovers: Record<string, string> = {};
  const releaseCoversEl = document.getElementById('release-covers-data');
  if (releaseCoversEl?.textContent) {
    try {
      releaseCovers = JSON.parse(releaseCoversEl.textContent) as Record<string, string>;
    } catch {
      releaseCovers = {};
    }
  }

  let jukeIdx = 0;
  let relFilter = 'all';
  const jukeSlotEls: HTMLDivElement[] = [];

  // Mount all 6 album covers ONCE so CSS glides smoothly in 3D on selection
  RELEASES.forEach((p, idx) => {
    const slot = document.createElement('div');
    slot.className = 'peek-slot';
    slot.style.setProperty('--p-acc', p.acc);
    slot.dataset.releaseId = p.id;

    const vinyl = document.createElement('div');
    vinyl.className = 'peek-vinyl';
    const phiSvg = document.createElementNS(SVG_NS, 'svg');
    phiSvg.setAttribute('width', '54');
    phiSvg.setAttribute('height', '54');
    phiSvg.setAttribute('viewBox', '0 0 46 46');
    phiSvg.setAttribute('class', 'vinyl-spin');
    addSvg(phiSvg, 'circle', {
      cx: '23',
      cy: '23',
      r: '10',
      fill: 'none',
      stroke: '#ffffff',
      'stroke-width': '2.4',
    });
    addSvg(phiSvg, 'line', {
      x1: '23',
      y1: '7',
      x2: '23',
      y2: '39',
      stroke: '#ffffff',
      'stroke-width': '2.4',
    });
    vinyl.appendChild(phiSvg);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'peek-cover-btn';
    btn.setAttribute('aria-label', `Select ${p.name}`);
    btn.appendChild(buildProjectCoverNode(p, releaseCovers[p.id], true));
    btn.addEventListener('click', () => {
      jukeIdx = idx;
      renderJukebox();
    });

    slot.append(vinyl, btn);
    jukeTrack.appendChild(slot);
    jukeSlotEls.push(slot);
  });

  function renderJukebox(): void {
    const layouts = computeJukeboxSlots(RELEASES.length, jukeIdx);
    layouts.forEach((layout, idx) => {
      const slot = jukeSlotEls[idx];
      slot.classList.toggle('is-center', layout.isCenter);
      slot.style.transform = `translate(-50%, -50%) translateX(${layout.tx}px) translateZ(${layout.tz}px) rotateY(${layout.ry}deg) scale(${layout.scale})`;
      slot.style.zIndex = String(layout.zIndex);
      slot.style.opacity = String(layout.opacity);
      slot.style.pointerEvents = layout.interactive ? 'auto' : 'none';
    });

    const cur = RELEASES[jukeIdx];
    infoDeck.replaceChildren();

    const left = document.createElement('div');
    const metaRow = document.createElement('div');
    metaRow.className = 'info-meta-row';

    const kicker = document.createElement('span');
    kicker.className = 'mono';
    kicker.style.color = 'var(--cobalt)';
    kicker.textContent = `RELEASE ${cur.num} OF 0${RELEASES.length}`;

    const tagList = document.createElement('div');
    tagList.className = 'rel-tag-list';
    for (const tag of cur.tags) {
      const pill = document.createElement('span');
      pill.className = `mono rel-tag-pill${tag === 'Live' ? ' rel-tag-pill--live' : ''}`;
      pill.textContent = tag;
      tagList.appendChild(pill);
    }
    metaRow.append(kicker, tagList);

    const h2 = document.createElement('h2');
    h2.className = 'info-title';
    h2.textContent = cur.name;

    const desc = document.createElement('p');
    desc.className = 'info-desc';
    desc.textContent = cur.desc;
    left.append(metaRow, h2, desc);

    const row = document.createElement('div');
    row.className = 'btn-row';

    const a1 = document.createElement('a');
    a1.className = 'btn-primary';
    a1.href = cur.liveUrl;
    a1.target = '_blank';
    a1.rel = 'noopener noreferrer';
    a1.textContent = cur.liveLabel;

    const a2 = document.createElement('a');
    a2.className = 'btn-ghost';
    a2.href = cur.repoUrl;
    a2.target = '_blank';
    a2.rel = 'noopener noreferrer';
    a2.textContent = cur.repoLabel;

    row.append(a1, a2);
    infoDeck.append(left, row);
  }

  function renderAllReleasesGrid(): void {
    allGrid.replaceChildren();
    const list = filterReleases(RELEASES, relFilter);

    for (const p of list) {
      const idx = RELEASES.indexOf(p);
      const card = document.createElement('article');
      card.className = 'rel-catalog-card';
      card.dataset.releaseCard = p.id;

      const top = document.createElement('div');
      top.className = 'rel-card-top';

      const thumb = document.createElement('div');
      thumb.className = 'rel-card-thumb';
      thumb.appendChild(buildProjectCoverNode(p, releaseCovers[p.id], false));

      const meta = document.createElement('div');
      const kicker = document.createElement('span');
      kicker.className = 'mono rel-card-kicker';
      kicker.textContent = `CAT. HP-${p.num}`;

      const title = document.createElement('h3');
      title.className = 'rel-card-title';
      title.textContent = p.name;

      const tagsEl = document.createElement('div');
      tagsEl.className = 'rel-tag-list rel-tag-list--card';
      for (const tag of p.tags) {
        const pill = document.createElement('span');
        pill.className = `mono rel-tag-pill${tag === 'Live' ? ' rel-tag-pill--live' : ''}`;
        pill.textContent = tag;
        tagsEl.appendChild(pill);
      }

      meta.append(kicker, title, tagsEl);
      top.append(thumb, meta);

      const desc = document.createElement('p');
      desc.className = 'rel-card-desc';
      desc.textContent = p.desc;

      const foot = document.createElement('div');
      foot.className = 'rel-card-foot';

      const links = document.createElement('div');
      links.className = 'rel-card-links';

      const l1 = document.createElement('a');
      l1.className = 'btn-ghost rel-card-link';
      l1.href = p.liveUrl;
      l1.target = '_blank';
      l1.rel = 'noopener noreferrer';
      l1.textContent = 'Live ↗';

      const l2 = document.createElement('a');
      l2.className = 'btn-ghost rel-card-link';
      l2.href = p.repoUrl;
      l2.target = '_blank';
      l2.rel = 'noopener noreferrer';
      l2.textContent = 'GitHub';
      links.append(l1, l2);

      const spinBtn = document.createElement('button');
      spinBtn.type = 'button';
      spinBtn.className = 'rel-filter-btn rel-spotlight-btn';
      spinBtn.textContent = '◉ Spotlight';
      spinBtn.addEventListener('click', () => {
        jukeIdx = idx;
        renderJukebox();
        setRelMode('featured');
      });

      foot.append(links, spinBtn);
      card.append(top, desc, foot);
      allGrid.appendChild(card);
    }
  }

  function setRelMode(mode: 'featured' | 'all'): void {
    const isAll = mode === 'all';
    roomBody.classList.toggle('is-top-aligned', isAll);
    featuredView.style.display = isAll ? 'none' : 'flex';
    allView.style.display = isAll ? 'block' : 'none';
    stepCtrls.style.display = isAll ? 'none' : 'flex';
    modeFeatBtn.setAttribute('aria-pressed', String(!isAll));
    modeAllBtn.setAttribute('aria-pressed', String(isAll));
    if (isAll) renderAllReleasesGrid();
  }

  const relFilterBtns: HTMLButtonElement[] = [];
  for (const tag of RELEASE_FILTER_TAGS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rel-filter-btn';
    btn.textContent = tag === 'all' ? `All (${RELEASES.length})` : tag;
    btn.setAttribute('aria-pressed', String(tag === 'all'));
    btn.addEventListener('click', () => {
      relFilter = tag;
      relFilterBtns.forEach((el, i) => {
        el.setAttribute('aria-pressed', String(RELEASE_FILTER_TAGS[i] === relFilter));
      });
      renderAllReleasesGrid();
    });
    relFiltersEl.appendChild(btn);
    relFilterBtns.push(btn);
  }

  document.getElementById('juke-prev')?.addEventListener('click', () => {
    jukeIdx = stepJukeboxIndex(jukeIdx, -1, RELEASES.length);
    renderJukebox();
  });
  document.getElementById('juke-next')?.addEventListener('click', () => {
    jukeIdx = stepJukeboxIndex(jukeIdx, 1, RELEASES.length);
    renderJukebox();
  });
  modeFeatBtn.addEventListener('click', () => setRelMode('featured'));
  modeAllBtn.addEventListener('click', () => setRelMode('all'));

  renderJukebox();
}
