import { Plugin } from "vite";
import { ArtboardCleanup, ArtboardEntryModule, ArtboardItem, ArtboardRenderContext, ArtboardRenderFn, ArtboardSection, ArtboardTheme, ArtboardViewport, StudioTheme } from "./registry.mjs";
type ArtboardPluginOptions = {
  /**
   * URL path where the dev-only Artboard studio is mounted.
   * @default '/__artboard'
   */
  route?: string;
  /**
   * Path to the consumer's entry module (e.g. `./artboard/index.ts`)
   * that exports `sections` (and optionally `themes`).
   * @default './artboard/index.ts'
   */
  entry?: string;
  /**
   * Optional path (or array of paths) to the consumer's stylesheet(s) so components rendered
   * inside artboard iframes receive the app's styles.
   */
  css?: string | string[];
  /**
   * Page title shown in the browser tab.
   * @default 'Tiny Artboard — Dev UI Studio'
   */
  title?: string;
  /**
   * Default UI theme for the Artboard Studio chrome itself (sidebar, toolbar, canvas).
   * Separate from your app's own themes.
   * @default 'dark'
   */
  studioTheme?: StudioTheme;
  /**
   * localStorage key prefix for persisted Studio UI preferences.
   * @default 'tiny-artboard-prefs-v1'
   */
  storageKey?: string;
  /**
   * Back-to-app URL shown in the Studio sidebar footer.
   * @default '/'
   */
  appUrl?: string;
  /**
   * Whether debug & performance tools (Stress Test, mounted iframe counter,
   * FPS meter) are visible by default.
   * @default false
   */
  debug?: boolean;
};
export declare const artboard: (options?: ArtboardPluginOptions) => Plugin;
export type { ArtboardCleanup, ArtboardEntryModule, ArtboardItem, ArtboardPluginOptions, ArtboardRenderContext, ArtboardRenderFn, ArtboardSection, ArtboardTheme, ArtboardViewport, StudioTheme };