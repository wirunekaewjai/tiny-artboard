import { describe, expect, it } from 'vite-plus/test';

import { artboard } from './plugin.ts';

describe('artboard plugin', () => {
  it('only applies during vite serve outside vitest', () => {
    const plugin = artboard();
    const apply = plugin.apply as (config: unknown, env: { command: string }) => boolean;
    const prevVitest = process.env.VITEST;
    try {
      delete process.env.VITEST;
      expect(apply({}, { command: 'serve' })).toBe(true);
      expect(apply({}, { command: 'build' })).toBe(false);
    } finally {
      if (prevVitest !== undefined) {
        process.env.VITEST = prevVitest;
      }
    }
  });

  it('resolves and loads studio and frame virtual modules', () => {
    const plugin = artboard({ entry: './artboard/index.ts', css: './src/style.css' });
    const resolveId = plugin.resolveId as (id: string) => string | null;
    const load = plugin.load as (id: string) => string | null;

    const studioId = resolveId('virtual:tiny-artboard-studio');
    const frameId = resolveId('virtual:tiny-artboard-frame');

    expect(studioId).toBe('\0virtual:tiny-artboard-studio');
    expect(frameId).toBe('\0virtual:tiny-artboard-frame');

    const studioCode = load(studioId!);
    const frameCode = load(frameId!);

    expect(studioCode).toContain('mountStudio');
    expect(studioCode).toContain('tiny-artboard:entry-updated');
    expect(frameCode).toContain('mountFrame');
    expect(frameCode).toContain('style.css');
  });
});
