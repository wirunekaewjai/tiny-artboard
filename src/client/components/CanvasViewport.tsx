import type { JSX } from '@solidjs/web';

import { For, Show } from '@solidjs/web';

import { useStudio } from '#src/client/StudioContext.tsx';

import { BoardSlot } from './BoardSlot.tsx';
import { DebugHud } from './DebugHud.tsx';

export function CanvasViewport(): JSX.Element {
  const studio = useStudio();

  return (
    <div
      ref={studio.setViewportEl}
      class={[
        'ta-viewport',
        {
          'ta-mode-pan': studio.isPanModeActive(),
          'ta-is-panning': studio.isPanning(),
        },
      ]}
      onWheel={studio.onWheel}
      onPointerDown={studio.onPointerDown}
      onPointerMove={studio.onPointerMove}
      onPointerUp={studio.onPointerUp}
      onPointerCancel={studio.onPointerUp}
    >
      <div class="ta-canvas" style={{ transform: studio.canvasTransform() }}>
        <For each={studio.layout().sections}>
          {(sec) => {
            return (
              <div class="ta-section-label" style={{ left: `${sec.x}px`, top: `${sec.y}px` }}>
                <span class="ta-section-title">{sec.title}</span>
                <Show when={sec.subtitle}>
                  <span class="ta-section-sub">{sec.subtitle}</span>
                </Show>
              </div>
            );
          }}
        </For>

        <For each={studio.layout().boards}>
          {(board) => {
            return <BoardSlot board={board} />;
          }}
        </For>
      </div>

      <DebugHud />
    </div>
  );
}
