import type { Accessor, Setter } from 'solid-js';

import { createEffect, createMemo, createSignal, onCleanup, onSettled } from 'solid-js';

import type { ArtboardSection, ArtboardTheme, StudioTheme } from '#src/registry.ts';

import type { CameraState } from './camera.ts';
import type { CanvasLayout, PositionedBoard, PositionedSection } from './layout.ts';

import { clampZoom, fitBoundsCamera, focusBoardCamera, zoomAtPoint } from './camera.ts';
import { loadPrefs, savePrefs, ZOOM_STEP } from './defaults.ts';
import { computeCanvasLayout } from './layout.ts';

export type StudioRuntimeConfig = {
  route: string;
  frameRoute: string;
  studioTheme: StudioTheme;
  storageKey: string;
  appUrl: string;
  defaultDebug: boolean;
  title: string;
};

export type InteractionMode = 'pan' | 'interact';

export type StudioMountOptions = {
  target: HTMLElement | null;
  sections: ArtboardSection[];
  themes: ArtboardTheme[];
  config: StudioRuntimeConfig;
};

const stripStressSuffix = (boardId: string): string => {
  return boardId.replace(/__stress_\d+$/, '');
};

export type StudioStore = {
  config: StudioRuntimeConfig;
  themes: Accessor<ArtboardTheme[]>;
  layout: Accessor<CanvasLayout>;
  camera: Accessor<CameraState>;
  interactionMode: Accessor<InteractionMode>;
  setInteractionMode: Setter<InteractionMode>;
  isPanning: Accessor<boolean>;
  isPanModeActive: Accessor<boolean>;
  sidebarOpen: Accessor<boolean>;
  toggleSidebar: () => void;
  searchQuery: Accessor<string>;
  setSearchQuery: Setter<string>;
  selectedCategory: Accessor<string>;
  setSelectedCategory: Setter<string>;
  studioTheme: Accessor<StudioTheme>;
  resolvedStudioTheme: Accessor<'dark' | 'light'>;
  cycleStudioTheme: () => void;
  globalThemeId: Accessor<string>;
  setGlobalTheme: (themeId: string) => void;
  boardThemes: Accessor<Record<string, string>>;
  setBoardTheme: (boardId: string, themeId: string) => void;
  mountedBoards: Accessor<Record<string, boolean>>;
  mountedCount: Accessor<number>;
  totalBoardCount: Accessor<number>;
  debugOpen: Accessor<boolean>;
  toggleDebug: () => void;
  fps: Accessor<number>;
  stressMultiplier: Accessor<number>;
  setStressMultiplier: (multiplier: number) => void;
  zoomPercent: Accessor<string>;
  canvasTransform: Accessor<string>;
  categories: Accessor<string[]>;
  filteredSections: Accessor<PositionedSection[]>;
  frameSrc: (board: PositionedBoard) => string;
  fitAll: () => void;
  focusBoard: (boardId: string) => void;
  setZoom: (nextZoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  onWheel: (e: WheelEvent) => void;
  onPointerDown: (e: PointerEvent) => void;
  onPointerMove: (e: PointerEvent) => void;
  onPointerUp: (e: PointerEvent) => void;
  setViewportEl: (el: HTMLDivElement) => void;
  setSearchInputEl: (el: HTMLInputElement) => void;
};

export const createStudioStore = (options: StudioMountOptions): StudioStore => {
  const { config } = options;
  const prefs = loadPrefs(config.storageKey, config.studioTheme, config.defaultDebug);

  const [sections, setSections] = createSignal<ArtboardSection[]>(options.sections);
  const [themes, setThemes] = createSignal<ArtboardTheme[]>(options.themes);
  const [stressMultiplier, setStressMultiplierSignal] = createSignal(1);

  const [camera, setCamera] = createSignal<CameraState>({ x: 80, y: 60, zoom: 0.85 });
  const [interactionMode, setInteractionMode] = createSignal<InteractionMode>('pan');
  const [spaceHeld, setSpaceHeld] = createSignal(false);
  const [isPanning, setIsPanning] = createSignal(false);

  const [sidebarOpen, setSidebarOpen] = createSignal(prefs.sidebarOpen);
  const [searchQuery, setSearchQuery] = createSignal('');
  const [selectedCategory, setSelectedCategory] = createSignal('all');

  const [studioTheme, setStudioThemeSignal] = createSignal<StudioTheme>(prefs.studioTheme);
  const [systemPrefersDark, setSystemPrefersDark] = createSignal(
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  const [globalThemeId, setGlobalThemeIdSignal] = createSignal(prefs.globalThemeId);
  const [boardThemes, setBoardThemes] = createSignal<Record<string, string>>({});
  const [mountedBoards, setMountedBoards] = createSignal<Record<string, boolean>>({});

  const [debugOpen, setDebugOpen] = createSignal(prefs.debug);
  const [fps, setFps] = createSignal(0);

  let viewportEl: HTMLDivElement | undefined;
  let searchInputEl: HTMLInputElement | undefined;
  let observer: IntersectionObserver | null = null;
  let rafId = 0;

  let dragStartX = 0;
  let dragStartY = 0;
  let dragCameraX = 0;
  let dragCameraY = 0;
  let activePointerId: number | null = null;

  const layout = createMemo(() => {
    return computeCanvasLayout(sections(), stressMultiplier());
  });

  const resolvedStudioTheme = createMemo<'dark' | 'light'>(() => {
    const t = studioTheme();
    if (t === 'system') {
      return systemPrefersDark() ? 'dark' : 'light';
    }
    return t;
  });

  const isPanModeActive = createMemo(() => {
    return interactionMode() === 'pan' || spaceHeld() || isPanning();
  });

  const zoomPercent = createMemo(() => {
    return `${Math.round(camera().zoom * 100)}%`;
  });

  const canvasTransform = createMemo(() => {
    const c = camera();
    return `translate3d(${c.x}px, ${c.y}px, 0) scale(${c.zoom})`;
  });

  const categories = createMemo(() => {
    const seen = new Set<string>();
    for (const s of sections()) {
      if (s.category) {
        seen.add(s.category);
      }
    }
    return ['all', ...Array.from(seen)];
  });

  const filteredSections = createMemo(() => {
    const query = searchQuery().trim().toLowerCase();
    const cat = selectedCategory();
    return layout()
      .sections.filter((sec) => {
        return cat === 'all' || sec.category === cat;
      })
      .map((sec) => {
        if (!query) {
          return sec;
        }
        const matchingBoards = sec.boards.filter((b) => {
          return (
            b.title.toLowerCase().includes(query) ||
            b.id.toLowerCase().includes(query) ||
            sec.title.toLowerCase().includes(query)
          );
        });
        return { ...sec, boards: matchingBoards };
      })
      .filter((sec) => {
        return sec.boards.length > 0;
      });
  });

  const mountedCount = createMemo(() => {
    const map = mountedBoards();
    let count = 0;
    for (const key of Object.keys(map)) {
      if (map[key]) {
        count += 1;
      }
    }
    return count;
  });

  const totalBoardCount = createMemo(() => {
    return layout().boards.length;
  });

  const persistPrefs = (): void => {
    savePrefs(config.storageKey, {
      studioTheme: studioTheme(),
      debug: debugOpen(),
      sidebarOpen: sidebarOpen(),
      globalThemeId: globalThemeId(),
    });
  };

  const observeBoardSlots = (): void => {
    if (!observer || !viewportEl) {
      return;
    }
    observer.disconnect();
    const slots = viewportEl.querySelectorAll<HTMLElement>('.ta-board-slot');
    for (const slot of slots) {
      observer.observe(slot);
    }
  };

  const getEffectiveThemeId = (boardId: string, defaultTheme?: string): string => {
    return boardThemes()[boardId] || globalThemeId() || defaultTheme || '';
  };

  const frameSrc = (board: PositionedBoard): string => {
    const realId = stripStressSuffix(board.id);
    const themeId = getEffectiveThemeId(board.id, board.defaultTheme);
    const params = new URLSearchParams({ board: realId });
    if (themeId) {
      params.set('theme', themeId);
    }
    return `${config.frameRoute}?${params.toString()}`;
  };

  const postThemeToFrame = (boardId: string, themeId: string): void => {
    const iframe = document.querySelector<HTMLIFrameElement>(
      `iframe[data-frame-board-id="${CSS.escape(boardId)}"]`,
    );
    iframe?.contentWindow?.postMessage(
      { type: 'tiny-artboard:set-theme', themeId },
      window.location.origin,
    );
  };

  const broadcastThemesToFrames = (): void => {
    const mounted = mountedBoards();
    for (const board of layout().boards) {
      if (mounted[board.id]) {
        postThemeToFrame(board.id, getEffectiveThemeId(board.id, board.defaultTheme));
      }
    }
  };

  const setGlobalTheme = (themeId: string): void => {
    setGlobalThemeIdSignal(themeId);
    persistPrefs();
    broadcastThemesToFrames();
  };

  const setBoardTheme = (boardId: string, themeId: string): void => {
    setBoardThemes((prev) => {
      const next = { ...prev };
      if (!themeId) {
        delete next[boardId];
      } else {
        next[boardId] = themeId;
      }
      return next;
    });
    const board = layout().boards.find((b) => {
      return b.id === boardId;
    });
    postThemeToFrame(boardId, getEffectiveThemeId(boardId, board?.defaultTheme));
  };

  const toggleSidebar = (): void => {
    setSidebarOpen((v) => {
      return !v;
    });
    persistPrefs();
  };

  const cycleStudioTheme = (): void => {
    const order: StudioTheme[] = ['dark', 'light', 'system'];
    const idx = order.indexOf(studioTheme());
    setStudioThemeSignal(order[(idx + 1) % order.length]);
    persistPrefs();
  };

  const fitAll = (): void => {
    if (!viewportEl) {
      return;
    }
    const rect = viewportEl.getBoundingClientRect();
    setCamera(fitBoundsCamera(layout().bounds, rect.width, rect.height));
  };

  const focusBoard = (boardId: string): void => {
    const board = layout().boards.find((b) => {
      return b.id === boardId;
    });
    if (!board || !viewportEl) {
      return;
    }
    const rect = viewportEl.getBoundingClientRect();
    setCamera(focusBoardCamera(board, rect.width, rect.height));
  };

  const setZoom = (nextZoom: number): void => {
    if (!viewportEl) {
      setCamera((c) => {
        return { ...c, zoom: clampZoom(nextZoom) };
      });
      return;
    }
    const rect = viewportEl.getBoundingClientRect();
    setCamera((c) => {
      return zoomAtPoint(c, nextZoom, rect.width / 2, rect.height / 2);
    });
  };

  const zoomIn = (): void => {
    setZoom(camera().zoom * ZOOM_STEP);
  };
  const zoomOut = (): void => {
    setZoom(camera().zoom / ZOOM_STEP);
  };

  const toggleDebug = (): void => {
    setDebugOpen((v) => {
      return !v;
    });
    persistPrefs();
  };

  const setStressMultiplier = (multiplier: number): void => {
    setMountedBoards({});
    setStressMultiplierSignal(multiplier);
  };

  const onWheel = (e: WheelEvent): void => {
    if (!viewportEl) {
      return;
    }
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const rect = viewportEl.getBoundingClientRect();
      const pointerX = e.clientX - rect.left;
      const pointerY = e.clientY - rect.top;
      const factor = Math.exp(-e.deltaY * 0.0025);
      setCamera((c) => {
        return zoomAtPoint(c, c.zoom * factor, pointerX, pointerY);
      });
      return;
    }
    e.preventDefault();
    setCamera((c) => {
      return {
        ...c,
        x: c.x - e.deltaX,
        y: c.y - e.deltaY,
      };
    });
  };

  const onPointerDown = (e: PointerEvent): void => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('.ta-debug-hud, button, select, input, a')) {
      return;
    }

    const isMiddle = e.button === 1;
    const isPrimaryInPan = e.button === 0 && (interactionMode() === 'pan' || spaceHeld());
    if (!isMiddle && !isPrimaryInPan) {
      return;
    }

    e.preventDefault();
    activePointerId = e.pointerId;
    setIsPanning(true);
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    const c = camera();
    dragCameraX = c.x;
    dragCameraY = c.y;
    viewportEl?.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (!isPanning() || e.pointerId !== activePointerId) {
      return;
    }
    setCamera((c) => {
      return {
        ...c,
        x: dragCameraX + (e.clientX - dragStartX),
        y: dragCameraY + (e.clientY - dragStartY),
      };
    });
  };

  const onPointerUp = (e: PointerEvent): void => {
    if (e.pointerId !== activePointerId) {
      return;
    }
    setIsPanning(false);
    activePointerId = null;
    if (viewportEl?.hasPointerCapture?.(e.pointerId)) {
      viewportEl.releasePointerCapture(e.pointerId);
    }
  };

  onSettled(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemPrefersDark(media.matches);
    const onMediaChange = (): void => {
      setSystemPrefersDark(media.matches);
    };
    media.addEventListener('change', onMediaChange);

    observer = new IntersectionObserver(
      (entries) => {
        setMountedBoards((prev) => {
          const next = { ...prev };
          for (const entry of entries) {
            const id = (entry.target as HTMLElement).dataset.boardId;
            if (id) {
              next[id] = entry.isIntersecting;
            }
          }
          return next;
        });
      },
      {
        root: viewportEl ?? null,
        rootMargin: '240px',
        threshold: 0,
      },
    );

    const onKeyDown = (e: KeyboardEvent): void => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping) {
        if (e.key === 'Escape') {
          target.blur();
        }
        return;
      }

      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        setSpaceHeld(true);
        return;
      }

      if (e.key === 'h' || e.key === 'H') {
        setInteractionMode('pan');
      } else if (e.key === 'v' || e.key === 'V') {
        setInteractionMode('interact');
      } else if (e.key === 'f' || e.key === 'F' || e.key === '0') {
        fitAll();
      } else if (e.key === '1') {
        setZoom(1);
      } else if (e.key === 'd' || e.key === 'D') {
        toggleDebug();
      } else if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        if (!sidebarOpen()) {
          setSidebarOpen(true);
          persistPrefs();
        }
        queueMicrotask(() => {
          return searchInputEl?.focus();
        });
      } else if (e.key === '=' || e.key === '+') {
        zoomIn();
      } else if (e.key === '-') {
        zoomOut();
      }
    };

    const onKeyUp = (e: KeyboardEvent): void => {
      if (e.code === 'Space') {
        setSpaceHeld(false);
      }
    };

    const onEntryUpdated = (event: Event): void => {
      const detail = (
        event as CustomEvent<{ sections: ArtboardSection[]; themes: ArtboardTheme[] }>
      ).detail;
      if (!detail) {
        return;
      }
      setSections(detail.sections);
      setThemes(detail.themes);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('tiny-artboard:entry-updated', onEntryUpdated);

    fitAll();
    observeBoardSlots();

    onCleanup(() => {
      observer?.disconnect();
      observer = null;
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      media.removeEventListener('change', onMediaChange);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('tiny-artboard:entry-updated', onEntryUpdated);
    });
  });

  createEffect(
    () => {
      return layout();
    },
    () => {
      // Re-observe slots whenever layout changes (HMR or stressMultiplier)
      queueMicrotask(() => {
        return observeBoardSlots();
      });
    },
  );

  createEffect(
    () => {
      return debugOpen();
    },
    (isOpen) => {
      if (!isOpen) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        return;
      }

      let frames = 0;
      let lastTime = performance.now();

      const tick = (now: number): void => {
        if (!debugOpen()) {
          return;
        }
        frames += 1;
        if (now - lastTime >= 500) {
          setFps(Math.round((frames * 1000) / (now - lastTime)));
          frames = 0;
          lastTime = now;
        }
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
      onCleanup(() => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      });
    },
  );

  return {
    config,
    themes,
    layout,
    camera,
    interactionMode,
    setInteractionMode,
    isPanning,
    isPanModeActive,
    sidebarOpen,
    toggleSidebar,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    studioTheme,
    resolvedStudioTheme,
    cycleStudioTheme,
    globalThemeId,
    setGlobalTheme,
    boardThemes,
    setBoardTheme,
    mountedBoards,
    mountedCount,
    totalBoardCount,
    debugOpen,
    toggleDebug,
    fps,
    stressMultiplier,
    setStressMultiplier,
    zoomPercent,
    canvasTransform,
    categories,
    filteredSections,
    frameSrc,
    fitAll,
    focusBoard,
    setZoom,
    zoomIn,
    zoomOut,
    onWheel,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    setViewportEl: (el: HTMLDivElement): void => {
      viewportEl = el;
    },
    setSearchInputEl: (el: HTMLInputElement): void => {
      searchInputEl = el;
    },
  };
};
