import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Plugin } from 'vite';

import nunjucks from 'nunjucks';

import type { StudioTheme } from '#src/registry.ts';

export type ArtboardPluginOptions = {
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

const VIRTUAL_STUDIO_ID = 'virtual:tiny-artboard-studio';
const RESOLVED_VIRTUAL_STUDIO_ID = `\0${VIRTUAL_STUDIO_ID}`;

const VIRTUAL_FRAME_ID = 'virtual:tiny-artboard-frame';
const RESOLVED_VIRTUAL_FRAME_ID = `\0${VIRTUAL_FRAME_ID}`;

const isTsSource = import.meta.url.endsWith('.ts');

const STUDIO_ENTRY = fileURLToPath(
  new URL(isTsSource ? './client/studio.tsx' : './studio.js', import.meta.url),
).replaceAll('\\', '/');

const STUDIO_CSS_PATH = fileURLToPath(
  new URL(isTsSource ? './client/studio.css' : './style.css', import.meta.url),
);

const FRAME_ENTRY = fileURLToPath(
  new URL(isTsSource ? './frame/frame.tsx' : './frame.js', import.meta.url),
).replaceAll('\\', '/');

const TEMPLATES_DIR = fileURLToPath(new URL('./templates', import.meta.url));

const templateEnv = nunjucks.configure(TEMPLATES_DIR, {
  autoescape: true,
  noCache: isTsSource,
});

const toFsImport = (filePath: string): string => {
  const normalized = filePath.replaceAll('\\', '/');
  return normalized.startsWith('/') ? `/@fs${normalized}` : `/@fs/${normalized}`;
};

export const artboard = (options: ArtboardPluginOptions = {}): Plugin => {
  const route = (options.route ?? '/__artboard').replace(/\/+$/, '') || '/__artboard';
  const frameRoute = `${route}/frame`;
  const studioCssRoute = `${route}/studio.css`;
  const entryPath = options.entry ?? './artboard/index.ts';
  const title = options.title ?? 'Tiny Artboard — Dev UI Studio';
  const studioTheme: StudioTheme = options.studioTheme ?? 'dark';
  const storageKey = options.storageKey ?? 'tiny-artboard-prefs-v1';
  const appUrl = options.appUrl ?? '/';
  const defaultDebug = Boolean(options.debug);

  let root = process.cwd();

  const createStudioHtml = (): string => {
    return templateEnv.render('studio.html.njk', {
      title,
      studioCssRoute,
      virtualStudioId: VIRTUAL_STUDIO_ID,
    });
  };

  const createFrameHtml = (): string => {
    return templateEnv.render('frame.html.njk', {
      virtualFrameId: VIRTUAL_FRAME_ID,
    });
  };

  const resolveUserEntryImport = (): string => {
    const resolvedEntry = path.resolve(root, entryPath);
    return toFsImport(resolvedEntry);
  };

  const resolveCssImports = (): string[] => {
    let cssList: string[] = [];
    if (Array.isArray(options.css)) {
      cssList = options.css;
    } else if (options.css) {
      cssList = [options.css];
    }
    return cssList.map((cssPath) => {
      const resolvedCss = path.resolve(root, cssPath);
      return toFsImport(resolvedCss);
    });
  };

  return {
    name: 'tiny-artboard',
    apply: (_config, env): boolean => {
      return env.command === 'serve' && !process.env.VITEST;
    },

    configResolved(config): void {
      root = config.root;
    },

    resolveId(id): string | null {
      if (id === VIRTUAL_STUDIO_ID) {
        return RESOLVED_VIRTUAL_STUDIO_ID;
      }
      if (id === VIRTUAL_FRAME_ID) {
        return RESOLVED_VIRTUAL_FRAME_ID;
      }
      return null;
    },

    load(id): string | null {
      if (id === RESOLVED_VIRTUAL_STUDIO_ID) {
        return templateEnv.render('virtual-studio.js.njk', {
          studioEntryImport: toFsImport(STUDIO_ENTRY),
          entryImport: resolveUserEntryImport(),
          configJson: JSON.stringify({
            route,
            frameRoute,
            studioTheme,
            storageKey,
            appUrl,
            defaultDebug,
            title,
          }),
        });
      }

      if (id === RESOLVED_VIRTUAL_FRAME_ID) {
        return templateEnv.render('virtual-frame.js.njk', {
          cssImports: resolveCssImports(),
          frameEntryImport: toFsImport(FRAME_ENTRY),
          entryImport: resolveUserEntryImport(),
        });
      }

      return null;
    },

    configureServer(server): void {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url ?? '/';
        const pathname = rawUrl.split('?')[0];

        if (pathname === studioCssRoute) {
          if (!existsSync(STUDIO_CSS_PATH)) {
            res.statusCode = 404;
            res.end('/* studio.css not found */');
            return;
          }
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/css; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(readFileSync(STUDIO_CSS_PATH, 'utf-8'));
          return;
        }

        if (pathname === frameRoute || pathname === `${frameRoute}/`) {
          const transformed = await server.transformIndexHtml(rawUrl, createFrameHtml());
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(transformed);
          return;
        }

        if (pathname === route || pathname === `${route}/`) {
          const transformed = await server.transformIndexHtml(rawUrl, createStudioHtml());
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(transformed);
          return;
        }

        next();
      });
    },
  };
};
