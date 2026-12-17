import type { CanvasBounds, PositionedBoard } from './layout.ts';

import { MAX_ZOOM, MIN_ZOOM } from './defaults.ts';

export type CameraState = {
  x: number;
  y: number;
  zoom: number;
};

export const clampZoom = (zoom: number): number => {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
};

export const zoomAtPoint = (
  camera: CameraState,
  nextZoomRaw: number,
  screenX: number,
  screenY: number,
): CameraState => {
  const nextZoom = clampZoom(nextZoomRaw);
  const ratio = nextZoom / camera.zoom;
  return {
    x: screenX - (screenX - camera.x) * ratio,
    y: screenY - (screenY - camera.y) * ratio,
    zoom: nextZoom,
  };
};

export const fitBoundsCamera = (
  bounds: CanvasBounds,
  viewportWidth: number,
  viewportHeight: number,
  padding = 48,
): CameraState => {
  if (viewportWidth <= 0 || viewportHeight <= 0 || bounds.width <= 0 || bounds.height <= 0) {
    return { x: 0, y: 0, zoom: 1 };
  }

  const availW = Math.max(100, viewportWidth - padding * 2);
  const availH = Math.max(100, viewportHeight - padding * 2);
  const zoom = clampZoom(Math.min(availW / bounds.width, availH / bounds.height, 1));

  const x = (viewportWidth - bounds.width * zoom) / 2 - bounds.minX * zoom;
  const y = (viewportHeight - bounds.height * zoom) / 2 - bounds.minY * zoom;

  return { x, y, zoom };
};

export const focusBoardCamera = (
  board: PositionedBoard,
  viewportWidth: number,
  viewportHeight: number,
  padding = 64,
): CameraState => {
  const availW = Math.max(100, viewportWidth - padding * 2);
  const availH = Math.max(100, viewportHeight - padding * 2);
  const zoom = clampZoom(Math.min(availW / board.width, availH / board.totalHeight, 1));

  const x = (viewportWidth - board.width * zoom) / 2 - board.x * zoom;
  const y = (viewportHeight - board.totalHeight * zoom) / 2 - board.y * zoom;

  return { x, y, zoom };
};
