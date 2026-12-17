import type { StudioTheme } from '#src/registry.ts';

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 3;
export const ZOOM_STEP = 1.2;

export const BOARD_HEADER_HEIGHT = 36;
export const BOARD_GAP_X = 48;
export const BOARD_GAP_Y = 56;
export const SECTION_HEADER_HEIGHT = 44;
export const SECTION_GAP_Y = 88;
export const CANVAS_PADDING = 120;
export const MAX_SECTION_ROW_WIDTH = 2800;

export type StudioPrefs = {
  studioTheme: StudioTheme;
  debug: boolean;
  sidebarOpen: boolean;
  globalThemeId: string;
};

export const loadPrefs = (
  storageKey: string,
  defaults: StudioTheme,
  defaultDebug: boolean,
): StudioPrefs => {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const defaultSidebarOpen = !isMobile;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return {
        studioTheme: defaults,
        debug: defaultDebug,
        sidebarOpen: defaultSidebarOpen,
        globalThemeId: '',
      };
    }
    const parsed = JSON.parse(raw) as Partial<StudioPrefs>;
    let sidebarOpen = defaultSidebarOpen;
    if (isMobile) {
      sidebarOpen = false;
    } else if (typeof parsed.sidebarOpen === 'boolean') {
      sidebarOpen = parsed.sidebarOpen;
    }
    return {
      studioTheme:
        parsed.studioTheme === 'dark' ||
        parsed.studioTheme === 'light' ||
        parsed.studioTheme === 'system'
          ? parsed.studioTheme
          : defaults,
      debug: typeof parsed.debug === 'boolean' ? parsed.debug : defaultDebug,
      sidebarOpen,
      globalThemeId: typeof parsed.globalThemeId === 'string' ? parsed.globalThemeId : '',
    };
  } catch {
    return {
      studioTheme: defaults,
      debug: defaultDebug,
      sidebarOpen: defaultSidebarOpen,
      globalThemeId: '',
    };
  }
};

export const savePrefs = (storageKey: string, prefs: StudioPrefs): void => {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private mode errors
  }
};
