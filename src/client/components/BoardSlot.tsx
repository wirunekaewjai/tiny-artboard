import type { JSX } from '@solidjs/web';

import { For, Show } from '@solidjs/web';

import type { PositionedBoard } from '#src/client/layout.ts';

import { useStudio } from '#src/client/StudioContext.tsx';

import { IconChevronDown } from './icons.tsx';

export function BoardSlot(props: { board: PositionedBoard }): JSX.Element {
  const studio = useStudio();
  const isMounted = (): boolean => {
    return Boolean(studio.mountedBoards()[props.board.id]);
  };

  const dimsLabel = (): string => {
    const vp = props.board.viewport;
    return vp.label ? `${vp.label} · ${vp.width}×${vp.height}` : `${vp.width}×${vp.height}`;
  };

  return (
    <div
      class="ta-board-slot"
      data-board-id={props.board.id}
      style={{
        left: `${props.board.x}px`,
        top: `${props.board.y}px`,
        width: `${props.board.width}px`,
        height: `${props.board.totalHeight}px`,
      }}
    >
      <div class="ta-board-header">
        <div class="ta-board-header-left">
          <span class="ta-board-title">{props.board.title}</span>
          <span class="ta-board-dims">{dimsLabel()}</span>
        </div>

        <Show when={studio.themes().length > 0}>
          <span class="ta-select-box">
            <select
              class="ta-board-theme-select"
              aria-label="Board theme"
              value={studio.boardThemes()[props.board.id] ?? ''}
              onChange={(e) => {
                return studio.setBoardTheme(props.board.id, e.currentTarget.value);
              }}
            >
              <option value="">Inherit</option>
              <For each={studio.themes()}>
                {(theme) => {
                  return <option value={theme.id}>{theme.label}</option>;
                }}
              </For>
            </select>
            <IconChevronDown size={11} class="ta-select-chevron" />
          </span>
        </Show>
      </div>

      <div
        class="ta-board-surface"
        style={{
          width: `${props.board.width}px`,
          height: `${props.board.height}px`,
        }}
      >
        <Show when={isMounted()} fallback={<div class="ta-board-placeholder">Virtualizing…</div>}>
          <iframe
            class="ta-board-iframe"
            data-frame-board-id={props.board.id}
            src={studio.frameSrc(props.board)}
            title={props.board.title}
          />
        </Show>
      </div>
    </div>
  );
}
