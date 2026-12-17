import type { ArtboardItem, ArtboardSection } from '#src/registry.ts';

import {
  BOARD_GAP_X,
  BOARD_GAP_Y,
  BOARD_HEADER_HEIGHT,
  CANVAS_PADDING,
  MAX_SECTION_ROW_WIDTH,
  SECTION_GAP_Y,
  SECTION_HEADER_HEIGHT,
} from './defaults.ts';

export type PositionedBoard = {
  id: string;
  sectionId: string;
  title: string;
  viewport: ArtboardItem['viewport'];
  defaultTheme?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  totalHeight: number;
};

export type PositionedSection = {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  x: number;
  y: number;
  width: number;
  height: number;
  boards: PositionedBoard[];
};

export type CanvasBounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
};

export type CanvasLayout = {
  sections: PositionedSection[];
  boards: PositionedBoard[];
  bounds: CanvasBounds;
};

export const computeCanvasLayout = (
  sections: ArtboardSection[],
  stressMultiplier = 1,
): CanvasLayout => {
  const expandedSections: ArtboardSection[] = [];
  for (let copy = 0; copy < Math.max(1, stressMultiplier); copy++) {
    for (const section of sections) {
      if (copy === 0) {
        expandedSections.push(section);
      } else {
        expandedSections.push({
          ...section,
          id: `${section.id}__stress_${copy}`,
          title: `${section.title} (Copy ${copy + 1})`,
          boards: section.boards.map((b) => {
            return {
              ...b,
              id: `${b.id}__stress_${copy}`,
              title: `${b.title} #${copy + 1}`,
            };
          }),
        });
      }
    }
  }

  const positionedSections: PositionedSection[] = [];
  const allBoards: PositionedBoard[] = [];

  let cursorY = CANVAS_PADDING;
  let maxRight = CANVAS_PADDING;

  for (const section of expandedSections) {
    const sectionX = CANVAS_PADDING;
    const sectionY = cursorY;

    let rowX = sectionX;
    let rowY = sectionY + SECTION_HEADER_HEIGHT;
    let rowMaxHeight = 0;
    let sectionMaxRight = sectionX;

    const sectionBoards: PositionedBoard[] = [];

    for (const board of section.boards) {
      const boardWidth = board.viewport.width;
      const boardHeight = board.viewport.height;
      const totalHeight = boardHeight + BOARD_HEADER_HEIGHT;

      if (rowX > sectionX && rowX + boardWidth - sectionX > MAX_SECTION_ROW_WIDTH) {
        rowX = sectionX;
        rowY += rowMaxHeight + BOARD_GAP_Y;
        rowMaxHeight = 0;
      }

      const positioned: PositionedBoard = {
        id: board.id,
        sectionId: section.id,
        title: board.title,
        viewport: board.viewport,
        defaultTheme: board.defaultTheme,
        x: rowX,
        y: rowY,
        width: boardWidth,
        height: boardHeight,
        totalHeight,
      };

      sectionBoards.push(positioned);
      allBoards.push(positioned);

      rowX += boardWidth + BOARD_GAP_X;
      rowMaxHeight = Math.max(rowMaxHeight, totalHeight);
      sectionMaxRight = Math.max(sectionMaxRight, positioned.x + boardWidth);
    }

    const sectionBottom =
      sectionBoards.length > 0 ? rowY + rowMaxHeight : sectionY + SECTION_HEADER_HEIGHT;

    positionedSections.push({
      id: section.id,
      title: section.title,
      subtitle: section.subtitle,
      category: section.category,
      x: sectionX,
      y: sectionY,
      width: Math.max(320, sectionMaxRight - sectionX),
      height: sectionBottom - sectionY,
      boards: sectionBoards,
    });

    maxRight = Math.max(maxRight, sectionMaxRight);
    cursorY = sectionBottom + SECTION_GAP_Y;
  }

  const maxBottom = Math.max(CANVAS_PADDING + 400, cursorY - SECTION_GAP_Y + CANVAS_PADDING);

  return {
    sections: positionedSections,
    boards: allBoards,
    bounds: {
      minX: 0,
      minY: 0,
      maxX: maxRight + CANVAS_PADDING,
      maxY: maxBottom,
      width: maxRight + CANVAS_PADDING,
      height: maxBottom,
    },
  };
};
