import { describe, expect, it } from 'vite-plus/test';

import { clampZoom, fitBoundsCamera, focusBoardCamera, zoomAtPoint } from './camera.ts';
import { MAX_ZOOM, MIN_ZOOM } from './defaults.ts';

describe('camera', () => {
  it('clamps zoom to MIN_ZOOM and MAX_ZOOM', () => {
    expect(clampZoom(0.01)).toBe(MIN_ZOOM);
    expect(clampZoom(99)).toBe(MAX_ZOOM);
    expect(clampZoom(1.25)).toBe(1.25);
  });

  it('zooms around the given screen point without shifting that point', () => {
    const cam = { x: 100, y: 50, zoom: 1 };
    const next = zoomAtPoint(cam, 2, 300, 250);
    expect(next.zoom).toBe(2);
    // World point at (300, 250) was (200, 200); after zoom=2, screen = x + 200*2 = 300 => x = -100
    expect(next.x).toBe(-100);
    expect(next.y).toBe(-150);
  });

  it('fits bounds inside viewport', () => {
    const cam = fitBoundsCamera(
      { minX: 0, minY: 0, maxX: 2000, maxY: 1000, width: 2000, height: 1000 },
      1000,
      800,
      50,
    );
    expect(cam.zoom).toBeGreaterThan(0);
    expect(cam.zoom).toBeLessThanOrEqual(1);
  });

  it('focuses a specific board centered in the viewport', () => {
    const cam = focusBoardCamera(
      {
        id: 'b1',
        sectionId: 's1',
        title: 'B1',
        viewport: { width: 400, height: 300 },
        x: 500,
        y: 400,
        width: 400,
        height: 300,
        totalHeight: 336,
      },
      1200,
      800,
    );
    expect(cam.zoom).toBe(1);
    expect(cam.x).toBe(-100);
  });
});
