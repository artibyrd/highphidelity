import { COVER_PRESSINGS } from '../data/pressings';
import { initFoundersRoom } from './founders-controller';
import { initHorizonSky } from './horizon-sky-controller';
import { initJournalRoom } from './journal-controller';
import { renderGenreAlbumArt } from './pressing-art';
import { createPressingDeck, formatPressingCounter } from './pressings';
import { initReleasesRoom } from './releases-controller';
import {
  ROOMS,
  getTurnDirection,
  isRoomId,
  resolveInitialShellView,
  resolveRoomShortcut,
  type RoomId,
} from './studio-shell';
import {
  THEME_STORAGE_KEY,
  computeNextPolarityToggle,
  formatPolarityToggleMeta,
  readStoredScheme,
  resolveInitialPolarity,
  writeStoredScheme,
  type Polarity,
} from './theme';
import { initValuesRoom } from './values-controller';

export interface StudioShellHandle {
  getActiveRoom: () => RoomId;
  isStudioOpen: () => boolean;
  selectRoom: (room: RoomId, shouldSync?: boolean, instant?: boolean) => void;
  onRoomChange: (listener: (room: RoomId) => void) => void;
  onPolarityChange: (listener: (polarity: Polarity) => void) => void;
}

function isEditableTarget(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export function bootStudioShell(): StudioShellHandle | null {
  const studioAppEl = document.getElementById('studio-app');
  const workspaceEl = document.getElementById('workspace');
  if (!studioAppEl || !workspaceEl) return null;
  const studioApp: HTMLElement = studioAppEl;
  const workspace: HTMLElement = workspaceEl;

  const prefersReducedMotion = (): boolean =>
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const colorSchemeQuery = window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  const roomPanels: Record<RoomId, HTMLElement> = {} as Record<RoomId, HTMLElement>;
  for (const r of ROOMS) {
    const panel = document.querySelector<HTMLElement>(`[data-room-panel="${r}"]`);
    if (panel) roomPanels[r] = panel;
  }

  const spineBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.spine-btn'));
  const roomListeners: Array<(room: RoomId) => void> = [];
  const polarityListeners: Array<(polarity: Polarity) => void> = [];

  let activeRoom: RoomId = 'releases';
  let isOpen = false;
  let turnTimer: ReturnType<typeof setTimeout> | null = null;

  function syncUrlParam(key: string, value: string): void {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set(key, value);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API restrictions
    }
  }

  function clearTurnClasses(): void {
    for (const r of ROOMS) {
      roomPanels[r]?.classList.remove(
        'is-turning',
        'turn-out-fwd',
        'turn-in-fwd',
        'turn-out-back',
        'turn-in-back',
      );
    }
  }

  function notifyRoomChange(room: RoomId): void {
    for (const fn of roomListeners) {
      fn(room);
    }
  }

  function selectRoom(nextRoom: RoomId, shouldSync = true, instant = false): void {
    const prevRoom = activeRoom;

    for (const btn of spineBtns) {
      btn.setAttribute('aria-selected', String(btn.dataset.room === nextRoom));
    }

    const dir = getTurnDirection(prevRoom, nextRoom);
    if (instant || prefersReducedMotion() || dir === 'none') {
      if (turnTimer !== null) {
        clearTimeout(turnTimer);
        turnTimer = null;
      }
      clearTurnClasses();
      for (const r of ROOMS) {
        roomPanels[r]?.classList.toggle('is-active', r === nextRoom);
      }
      activeRoom = nextRoom;
      workspace.scrollTop = 0;
      notifyRoomChange(nextRoom);
      if (shouldSync) syncUrlParam('view', nextRoom);
      return;
    }

    if (turnTimer !== null) {
      clearTimeout(turnTimer);
      turnTimer = null;
    }
    clearTurnClasses();

    const forward = dir === 'forward';
    const outEl = roomPanels[prevRoom];
    const inEl = roomPanels[nextRoom];

    for (const r of ROOMS) {
      roomPanels[r]?.classList.remove('is-active');
    }
    outEl?.classList.add('is-turning', forward ? 'turn-out-fwd' : 'turn-out-back');
    inEl?.classList.add('is-active', 'is-turning', forward ? 'turn-in-fwd' : 'turn-in-back');

    activeRoom = nextRoom;
    workspace.scrollTop = 0;
    notifyRoomChange(nextRoom);

    turnTimer = setTimeout(() => {
      outEl?.classList.remove('is-turning', 'turn-out-fwd', 'turn-out-back');
      inEl?.classList.remove('is-turning', 'turn-in-fwd', 'turn-in-back');
      turnTimer = null;
      notifyRoomChange(activeRoom);
    }, 530);

    if (shouldSync) syncUrlParam('view', nextRoom);
  }

  function openStudio(room: RoomId, shouldSync = true): void {
    activeRoom = room;
    isOpen = true;
    studioApp.classList.add('is-open');
    selectRoom(room, shouldSync, true);
  }

  function closeStudio(): void {
    isOpen = false;
    studioApp.classList.remove('is-open');
    syncUrlParam('view', 'cover');
  }

  document.getElementById('gatefold-open-btn')?.addEventListener('click', () => {
    openStudio(activeRoom, true);
  });
  document.getElementById('spine-close-btn')?.addEventListener('click', closeStudio);

  for (const btn of spineBtns) {
    btn.addEventListener('click', () => {
      const target = btn.dataset.room ?? 'releases';
      selectRoom(isRoomId(target) ? target : 'releases', true, false);
    });
  }

  // --- 8 Musical-Genre Homepage Pressings (Full-Album Swap) ---
  const sleeveWrapEl = document.getElementById('album-sleeve-wrap');
  const jacketBtnEl = document.getElementById('gatefold-open-btn');
  const jacketArtImg = document.getElementById('jacket-art-img') as HTMLImageElement | null;
  const jacketArtSvg = document.getElementById('jacket-art-svg') as SVGSVGElement | null;
  const coverCatEl = document.getElementById('cover-cat-code');
  const coverRpmEl = document.getElementById('cover-rpm-code');
  const coverGenrePillEl = document.getElementById('cover-genre-pill');
  const coverTaglineEl = document.getElementById('cover-tagline');
  const coverIntroEl = document.getElementById('cover-intro');
  const coverRemixBtn = document.getElementById('cover-remix-btn');
  const coverRemixIdx = document.getElementById('cover-remix-idx');
  const homeLpLabelEl = document.getElementById('home-lp-label');

  let pressingCovers: Record<string, string> = {};
  const pressingCoversEl = document.getElementById('pressing-covers-data');
  if (pressingCoversEl?.textContent) {
    try {
      pressingCovers = JSON.parse(pressingCoversEl.textContent) as Record<string, string>;
    } catch {
      pressingCovers = {};
    }
  }

  const pressingDeck = createPressingDeck(
    COVER_PRESSINGS.length,
    Math.random,
    window.location.search,
  );
  let isSwappingPressing = false;

  function applyPressingDom(idx: number): void {
    const item = COVER_PRESSINGS[idx] ?? COVER_PRESSINGS[0];
    jacketBtnEl?.setAttribute('data-genre', item.genre);
    const rasterSrc = pressingCovers[item.genre] ?? item.artSrc;
    if (rasterSrc && jacketArtImg) {
      jacketArtImg.src = rasterSrc;
      jacketArtImg.style.display = 'block';
      if (jacketArtSvg) jacketArtSvg.style.display = 'none';
    } else if (jacketArtSvg) {
      if (jacketArtImg) jacketArtImg.style.display = 'none';
      jacketArtSvg.style.display = 'block';
      renderGenreAlbumArt(jacketArtSvg, item.genre);
    }
    if (coverCatEl) coverCatEl.textContent = `HIGH PHIDELITY LLC · CAT. ${item.cat}`;
    if (coverRpmEl) coverRpmEl.textContent = item.rpm;
    if (coverGenrePillEl) coverGenrePillEl.textContent = item.genreLabel;
    homeLpLabelEl?.setAttribute('fill', item.labelColor);

    if (coverTaglineEl) {
      coverTaglineEl.replaceChildren();
      for (const line of item.lines) {
        coverTaglineEl.appendChild(document.createTextNode(line));
        coverTaglineEl.appendChild(document.createElement('br'));
      }
      const accentSpan = document.createElement('span');
      accentSpan.textContent = item.accent;
      coverTaglineEl.appendChild(accentSpan);
    }

    if (coverIntroEl) coverIntroEl.textContent = item.intro;
    if (coverRemixIdx) {
      coverRemixIdx.textContent = formatPressingCounter(idx, COVER_PRESSINGS.length);
    }
  }

  function swapEntireAlbum(nextIdx: number): void {
    if (isSwappingPressing || !sleeveWrapEl) return;
    if (prefersReducedMotion()) {
      applyPressingDom(nextIdx);
      return;
    }
    isSwappingPressing = true;
    sleeveWrapEl.classList.add('is-ejecting');
    setTimeout(() => {
      applyPressingDom(nextIdx);
      sleeveWrapEl.classList.remove('is-ejecting');
      sleeveWrapEl.classList.add('is-entering-prep');
      void sleeveWrapEl.offsetWidth;
      window.requestAnimationFrame(() => {
        sleeveWrapEl.classList.remove('is-entering-prep');
        setTimeout(() => {
          isSwappingPressing = false;
        }, 380);
      });
    }, 250);
  }

  function nextPressing(): void {
    swapEntireAlbum(pressingDeck.nextIndex());
  }

  coverRemixBtn?.addEventListener('click', nextPressing);
  applyPressingDom(pressingDeck.currentIndex());

  // --- Synchronized Bottom-Left Light / Dark Polarity Toggle ---
  const coverThemeBtn = document.getElementById('cover-theme-btn');
  const coverThemeIco = document.getElementById('cover-theme-ico');
  const coverThemeLbl = document.getElementById('cover-theme-lbl');
  const spineThemeBtn = document.getElementById('spine-theme-btn');
  const spineThemeIco = document.getElementById('spine-theme-ico');
  const spineThemeLbl = document.getElementById('spine-theme-lbl');
  const colorSchemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');

  let polarity: Polarity = resolveInitialPolarity({
    search: window.location.search,
    stored: readStoredScheme(),
    prefersDark: Boolean(colorSchemeQuery?.matches),
  });

  const horizonSky = initHorizonSky(polarity, [
    {
      button: document.getElementById('cover-sky-btn'),
      icon: document.getElementById('cover-sky-ico'),
      label: document.getElementById('cover-sky-lbl'),
    },
    {
      button: document.getElementById('spine-sky-btn'),
      icon: document.getElementById('spine-sky-ico'),
      label: document.getElementById('spine-sky-lbl'),
    },
  ]);

  function applyPolarity(next: Polarity, shouldSyncUrl: boolean): void {
    polarity = next;
    document.documentElement.setAttribute('data-polarity', next);
    horizonSky.setPolarity(next);
    const meta = formatPolarityToggleMeta(next);
    colorSchemeMeta?.setAttribute('content', meta.colorScheme);

    for (const btn of [coverThemeBtn, spineThemeBtn]) {
      btn?.setAttribute('aria-pressed', meta.ariaPressed);
      btn?.setAttribute('aria-label', meta.ariaLabel);
    }
    if (coverThemeIco) coverThemeIco.textContent = meta.icon;
    if (coverThemeLbl) coverThemeLbl.textContent = meta.label;
    if (spineThemeIco) spineThemeIco.textContent = meta.icon;
    if (spineThemeLbl) spineThemeLbl.textContent = meta.label;

    if (shouldSyncUrl) {
      syncUrlParam('mode', next);
    }
    for (const listener of polarityListeners) {
      listener(next);
    }
  }

  function togglePolarity(): void {
    const { nextPolarity, nextStored } = computeNextPolarityToggle(
      polarity,
      Boolean(colorSchemeQuery?.matches),
    );
    writeStoredScheme(nextStored);
    applyPolarity(nextPolarity, true);
  }

  coverThemeBtn?.addEventListener('click', togglePolarity);
  spineThemeBtn?.addEventListener('click', togglePolarity);

  colorSchemeQuery?.addEventListener('change', (e) => {
    if (readStoredScheme() === null && !new URLSearchParams(window.location.search).has('mode')) {
      applyPolarity(e.matches ? 'midnight' : 'cream', false);
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === THEME_STORAGE_KEY) {
      const updated = resolveInitialPolarity({
        search: '',
        stored: readStoredScheme(),
        prefersDark: Boolean(colorSchemeQuery?.matches),
      });
      applyPolarity(updated, false);
    }
  });

  applyPolarity(polarity, false);

  // --- Global Keyboard Shortcuts (1-4 Rooms, M Theme, R Pressing) ---
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isEditableTarget(document.activeElement)) return;

    const lower = e.key.toLowerCase();
    if (lower === 'm') {
      togglePolarity();
      return;
    }
    if (!isOpen && lower === 'r') {
      nextPressing();
      return;
    }
    if (isOpen) {
      const targetRoom = resolveRoomShortcut(e.key);
      if (targetRoom) {
        selectRoom(targetRoom, true, false);
      }
    }
  });

  // --- Initial View Boot (?view=releases|values|founders|journal) ---
  const initialView = resolveInitialShellView(window.location.search);
  if (initialView.isOpen) {
    openStudio(initialView.activeRoom, false);
  }

  return {
    getActiveRoom: () => activeRoom,
    isStudioOpen: () => isOpen,
    selectRoom,
    onRoomChange: (listener) => {
      roomListeners.push(listener);
    },
    onPolarityChange: (listener) => {
      polarityListeners.push(listener);
    },
  };
}

const shellHandle = bootStudioShell();

if (shellHandle) {
  initReleasesRoom();
  const valuesRoom = initValuesRoom();
  const foundersRoom = initFoundersRoom();
  initJournalRoom();

  shellHandle.onRoomChange((room) => {
    if (room === 'founders') {
      window.requestAnimationFrame(() => foundersRoom?.redrawCables());
    }
  });
  shellHandle.onPolarityChange(() => {
    if (shellHandle.getActiveRoom() === 'founders') {
      window.requestAnimationFrame(() => foundersRoom?.redrawCables());
    }
  });

  if (shellHandle.isStudioOpen() && shellHandle.getActiveRoom() === 'founders') {
    window.requestAnimationFrame(() => foundersRoom?.redrawCables());
  }

  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  let phase = 0;
  function tick(): void {
    const prevPhase = phase;
    const isReduced = Boolean(reducedMotionQuery?.matches);
    phase += isReduced ? 0.002 : 0.028;

    if (shellHandle && shellHandle.isStudioOpen()) {
      const room = shellHandle.getActiveRoom();
      if (room === 'values') {
        valuesRoom?.renderFrame(phase);
      } else if (room === 'founders' && !isReduced) {
        // Slow expressive analog fade drift (~2.2s cadence with 1.35s velvety fade)
        if (Math.floor(phase * 0.28) !== Math.floor(prevPhase * 0.28)) {
          foundersRoom?.renderLedDrift(Math.sin(phase * 0.45) * 1.15);
        }
      }
    }
    window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);
}
