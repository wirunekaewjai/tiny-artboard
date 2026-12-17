import type { JSX } from '@solidjs/web';

import type { StudioMountOptions } from '#src/client/studio-store.ts';

import { createStudioStore } from '#src/client/studio-store.ts';
import { StudioContext } from '#src/client/StudioContext.tsx';

import { CanvasViewport } from './CanvasViewport.tsx';
import { StudioSidebar } from './StudioSidebar.tsx';
import { StudioTopbar } from './StudioTopbar.tsx';

export function StudioShell(props: { options: StudioMountOptions }): JSX.Element {
  const store = createStudioStore(props.options);

  return (
    <StudioContext value={store}>
      <div class="ta-shell" data-studio-theme={store.resolvedStudioTheme()}>
        <StudioSidebar />
        <main class="ta-main">
          <CanvasViewport />
          <StudioTopbar />
        </main>
      </div>
    </StudioContext>
  );
}
