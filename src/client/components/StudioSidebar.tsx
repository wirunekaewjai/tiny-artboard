import type { JSX } from '@solidjs/web';

import { For, Show } from '@solidjs/web';

import { useStudio } from '#src/client/StudioContext.tsx';

import { IconBug, IconLayers, IconPanelLeftClose } from './icons.tsx';

export function StudioSidebar(): JSX.Element {
  const studio = useStudio();

  const handleFocusBoard = (boardId: string): void => {
    studio.focusBoard(boardId);
    if (typeof window !== 'undefined' && window.innerWidth < 768 && studio.sidebarOpen()) {
      studio.toggleSidebar();
    }
  };

  return (
    <Show when={studio.sidebarOpen()}>
      <div class="ta-sidebar-backdrop" onClick={studio.toggleSidebar} />
      <aside class="ta-sidebar">
        <div class="ta-sidebar-header">
          <div class="ta-brand">
            <span class="ta-brand-icon">
              <IconLayers size={15} />
            </span>
            <span class="ta-brand-name">{studio.config.title}</span>
          </div>
          <button
            type="button"
            class="ta-icon-btn"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            onClick={studio.toggleSidebar}
          >
            <IconPanelLeftClose size={15} />
          </button>
        </div>

        <div class="ta-sidebar-search">
          <input
            ref={studio.setSearchInputEl}
            type="search"
            class="ta-input"
            placeholder={`Search ${studio.totalBoardCount()} boards... (/)`}
            value={studio.searchQuery()}
            onInput={(e) => {
              return studio.setSearchQuery(e.currentTarget.value);
            }}
          />
        </div>

        <Show when={studio.categories().length > 2}>
          <div class="ta-category-pills">
            <For each={studio.categories()}>
              {(cat) => {
                return (
                  <button
                    type="button"
                    class={['ta-pill', { 'ta-pill-active': studio.selectedCategory() === cat }]}
                    onClick={() => {
                      studio.setSelectedCategory(cat);
                    }}
                  >
                    {cat}
                  </button>
                );
              }}
            </For>
          </div>
        </Show>

        <nav class="ta-sidebar-tree">
          <For each={studio.filteredSections()}>
            {(sec) => {
              return (
                <div class="ta-tree-section">
                  <div class="ta-tree-section-title">{sec.title}</div>
                  <ul class="ta-tree-list">
                    <For each={sec.boards}>
                      {(board) => {
                        return (
                          <li>
                            <button
                              type="button"
                              class="ta-tree-item"
                              onClick={() => {
                                handleFocusBoard(board.id);
                              }}
                            >
                              <span class="ta-tree-item-title">{board.title}</span>
                              <span class="ta-tree-item-size">
                                {board.viewport.width}×{board.viewport.height}
                              </span>
                            </button>
                          </li>
                        );
                      }}
                    </For>
                  </ul>
                </div>
              );
            }}
          </For>

          <Show when={studio.filteredSections().length === 0}>
            <div class="ta-empty-state">No matching artboards</div>
          </Show>
        </nav>

        <div class="ta-sidebar-footer">
          <a class="ta-back-link" href={studio.config.appUrl}>
            ← Back to Live App
          </a>
          <button
            type="button"
            class={['ta-icon-btn', { 'ta-icon-btn-active': studio.debugOpen() }]}
            title="Toggle Debug HUD (D)"
            aria-label="Toggle Debug HUD"
            onClick={studio.toggleDebug}
          >
            <IconBug size={14} />
          </button>
        </div>
      </aside>
    </Show>
  );
}
