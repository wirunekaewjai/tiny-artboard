import type { JSX } from '@solidjs/web';

import { For, Match, Show, Switch } from '@solidjs/web';

import { useStudio } from '#src/client/StudioContext.tsx';

import {
  IconBug,
  IconChevronDown,
  IconHand,
  IconMaximize,
  IconMonitor,
  IconMoon,
  IconMousePointer,
  IconPanelLeftOpen,
  IconSun,
  IconZoomIn,
  IconZoomOut,
} from './icons.tsx';

export function StudioTopbar(): JSX.Element {
  const studio = useStudio();

  return (
    <div class="ta-topbar">
      <div class="ta-topbar-left">
        <Show when={!studio.sidebarOpen()}>
          <button
            type="button"
            class="ta-pill-group ta-icon-pad"
            title="Open sidebar"
            aria-label="Open Sidebar"
            onClick={studio.toggleSidebar}
          >
            <IconPanelLeftOpen size={16} />
          </button>
        </Show>

        <div class="ta-pill-group" role="group" aria-label="Canvas mode">
          <button
            type="button"
            class={['ta-tool-btn', { 'ta-tool-active': studio.interactionMode() === 'interact' }]}
            title="Interact with UI components (V)"
            aria-label="Interact"
            onClick={() => {
              return studio.setInteractionMode('interact');
            }}
          >
            <IconMousePointer size={14} />
            Interact
          </button>
          <button
            type="button"
            class={['ta-tool-btn', { 'ta-tool-active': studio.interactionMode() === 'pan' }]}
            title="Pan Canvas (H or hold Space)"
            aria-label="Pan"
            onClick={() => {
              return studio.setInteractionMode('pan');
            }}
          >
            <IconHand size={14} />
            Pan
          </button>
        </div>
      </div>

      <div class="ta-pill-group ta-topbar-right">
        <Show when={studio.themes().length > 0}>
          <span class="ta-select-box">
            <select
              class="ta-select"
              aria-label="Global app theme"
              value={studio.globalThemeId()}
              onChange={(e) => {
                return studio.setGlobalTheme(e.currentTarget.value);
              }}
            >
              <option value="">Board Default</option>
              <For each={studio.themes()}>
                {(theme) => {
                  return <option value={theme.id}>{theme.label}</option>;
                }}
              </For>
            </select>
            <IconChevronDown size={13} class="ta-select-chevron" />
          </span>
          <div class="ta-divider" />
        </Show>

        <button
          type="button"
          class={['ta-icon-btn', { 'ta-tool-debug': studio.debugOpen() }]}
          title="Toggle Debug & Performance Tools (D)"
          aria-label="Toggle debug tools"
          onClick={studio.toggleDebug}
        >
          <IconBug size={14} />
        </button>

        <button
          type="button"
          class="ta-icon-btn"
          title={`Studio Theme: ${studio.studioTheme()}`}
          aria-label="Toggle studio theme"
          onClick={studio.cycleStudioTheme}
        >
          <Switch fallback={<IconMonitor size={14} />}>
            <Match when={studio.studioTheme() === 'dark'}>
              <IconMoon size={14} class="ta-icon-moon" />
            </Match>
            <Match when={studio.studioTheme() === 'light'}>
              <IconSun size={14} class="ta-icon-sun" />
            </Match>
          </Switch>
        </button>

        <div class="ta-divider" />

        <button
          type="button"
          class="ta-icon-btn"
          title="Zoom out (-)"
          aria-label="Zoom Out"
          onClick={studio.zoomOut}
        >
          <IconZoomOut size={14} />
        </button>
        <button
          type="button"
          class="ta-zoom-val"
          title="Reset to 100% (1)"
          onClick={() => {
            return studio.setZoom(1);
          }}
        >
          {studio.zoomPercent()}
        </button>
        <button
          type="button"
          class="ta-icon-btn"
          title="Zoom in (+)"
          aria-label="Zoom In"
          onClick={studio.zoomIn}
        >
          <IconZoomIn size={14} />
        </button>
        <button
          type="button"
          class="ta-icon-btn"
          title="Fit all boards (F)"
          aria-label="Fit All"
          onClick={studio.fitAll}
        >
          <IconMaximize size={14} />
        </button>
      </div>
    </div>
  );
}
