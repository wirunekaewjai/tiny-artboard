import { describe, expect, it } from 'vite-plus/test';

import type { ArtboardSection } from '#src/registry.ts';

import { computeCanvasLayout } from './layout.ts';

const sampleSections: ArtboardSection[] = [
  {
    id: 'sec-1',
    title: 'Section 1',
    category: 'atoms',
    boards: [
      {
        id: 'b-1',
        title: 'Board 1',
        viewport: { width: 400, height: 200 },
        render: (): string => {
          return '<div>1</div>';
        },
      },
      {
        id: 'b-2',
        title: 'Board 2',
        viewport: { width: 500, height: 300 },
        render: (): string => {
          return '<div>2</div>';
        },
      },
    ],
  },
];

describe('computeCanvasLayout', () => {
  it('positions sections and boards side-by-side', () => {
    const layout = computeCanvasLayout(sampleSections);
    expect(layout.sections).toHaveLength(1);
    expect(layout.boards).toHaveLength(2);
    expect(layout.boards[0].x).toBeLessThan(layout.boards[1].x);
    expect(layout.boards[0].y).toBe(layout.boards[1].y);
    expect(layout.bounds.width).toBeGreaterThan(900);
  });

  it('duplicates boards when stressMultiplier > 1', () => {
    const layout = computeCanvasLayout(sampleSections, 3);
    expect(layout.sections).toHaveLength(3);
    expect(layout.boards).toHaveLength(6);
    expect(layout.boards[2].id).toBe('b-1__stress_1');
  });
});
