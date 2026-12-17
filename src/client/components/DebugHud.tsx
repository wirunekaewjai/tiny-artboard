import type { JSX } from '@solidjs/web';

import { For, Show } from '@solidjs/web';

import { useStudio } from '#src/client/StudioContext.tsx';

export function DebugHud(): JSX.Element {
  const studio = useStudio();

  return (
    <Show when={studio.debugOpen()}>
      <div class="ta-debug-hud">
        <div class="ta-debug-row">
          <span>FPS</span>
          <strong>{studio.fps()}</strong>
        </div>
        <div class="ta-debug-row">
          <span>Mounted</span>
          <strong>
            {studio.mountedCount()} / {studio.totalBoardCount()}
          </strong>
        </div>
        <div class="ta-debug-row">
          <span>Mode</span>
          <strong>{studio.interactionMode()}</strong>
        </div>
        <div class="ta-debug-stress">
          <span>Stress</span>
          <div class="ta-debug-stress-btns">
            <For each={[1, 2, 4]}>
              {(mult) => {
                return (
                  <button
                    type="button"
                    class={[
                      'ta-mini-btn',
                      { 'ta-mini-btn-active': studio.stressMultiplier() === mult },
                    ]}
                    onClick={() => {
                      studio.setStressMultiplier(mult);
                    }}
                  >
                    {mult}x
                  </button>
                );
              }}
            </For>
          </div>
        </div>
      </div>
    </Show>
  );
}
