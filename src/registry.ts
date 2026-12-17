export type StudioTheme = 'dark' | 'light' | 'system';

export type ArtboardViewport = {
  width: number;
  height: number;
  label?: string;
};

export type ArtboardTheme = {
  id: string;
  label: string;
  /** Optional CSS class(es) applied to the iframe document root (e.g. 'dark'). */
  class?: string;
  /** Optional HTML attributes applied to the iframe document root (e.g. { 'data-theme': 'ocean' }). */
  attrs?: Record<string, string>;
};

export type ArtboardRenderContext = {
  theme: ArtboardTheme | null;
  viewport: ArtboardViewport;
  boardId: string;
};

export type ArtboardCleanup = () => void;

export type ArtboardRenderFn = (
  el: HTMLElement,
  ctx: ArtboardRenderContext,
) => void | string | ArtboardCleanup;

export type ArtboardItem = {
  id: string;
  title: string;
  viewport: ArtboardViewport;
  /** Optional theme id from `themes` to use as the default for this specific board. */
  defaultTheme?: string;
  /** Render function that mounts into `el`, returns an HTML string, or returns a cleanup callback. */
  render: ArtboardRenderFn;
};

export type ArtboardSection = {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  boards: ArtboardItem[];
};

export type ArtboardEntryModule = {
  sections?: ArtboardSection[];
  default?: ArtboardSection[];
  themes?: ArtboardTheme[];
};

export const defineArtboards = (sections: ArtboardSection[]): ArtboardSection[] => {
  return sections;
};

export const defineThemes = (themes: ArtboardTheme[]): ArtboardTheme[] => {
  return themes;
};
