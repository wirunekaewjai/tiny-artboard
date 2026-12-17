import type { JSX } from '@solidjs/web';

import { render, Show } from '@solidjs/web';
import { createEffect, createMemo, createSignal, onCleanup, onSettled } from 'solid-js';

import type { ArtboardItem, ArtboardSection, ArtboardTheme } from '#src/registry.ts';

export type MountFrameOptions = {
  target: HTMLElement | null;
  sections: ArtboardSection[];
  themes: ArtboardTheme[];
};

const findBoard = (sections: ArtboardSection[], boardId: string): ArtboardItem | null => {
  for (const section of sections) {
    for (const board of section.boards) {
      if (board.id === boardId) {
        return board;
      }
    }
  }
  return null;
};

const applyThemeToDocument = (
  prevTheme: ArtboardTheme | null,
  nextTheme: ArtboardTheme | null,
): void => {
  const root = document.documentElement;

  if (prevTheme?.class) {
    for (const cls of prevTheme.class.split(/\s+/).filter(Boolean)) {
      root.classList.remove(cls);
    }
  }
  if (prevTheme?.attrs) {
    for (const key of Object.keys(prevTheme.attrs)) {
      root.removeAttribute(key);
    }
  }

  if (nextTheme?.class) {
    for (const cls of nextTheme.class.split(/\s+/).filter(Boolean)) {
      root.classList.add(cls);
    }
  }
  if (nextTheme?.attrs) {
    for (const [key, val] of Object.entries(nextTheme.attrs)) {
      root.setAttribute(key, val);
    }
  }
};

function FrameHost(props: {
  initialSections: ArtboardSection[];
  initialThemes: ArtboardTheme[];
}): JSX.Element {
  const params = new URLSearchParams(window.location.search);
  const boardId = params.get('board') ?? '';

  const [sections, setSections] = createSignal(props.initialSections);
  const [themes, setThemes] = createSignal(props.initialThemes);
  const [themeId, setThemeId] = createSignal(params.get('theme') ?? '');

  const [hostEl, setHostEl] = createSignal<HTMLDivElement | null>(null);
  let appliedTheme: ArtboardTheme | null = null;

  const currentBoard = createMemo(() => {
    return findBoard(sections(), boardId);
  });

  const currentTheme = createMemo(() => {
    const board = currentBoard();
    const list = themes();
    const targetId = themeId() || board?.defaultTheme || '';
    if (!targetId) {
      return list[0] ?? null;
    }
    return (
      list.find((t) => {
        return t.id === targetId;
      }) ??
      list[0] ??
      null
    );
  });

  onSettled(() => {
    const onMessage = (event: MessageEvent): void => {
      if (event.source !== window.parent) {
        return;
      }
      const data = event.data as { type?: string; themeId?: string } | null;
      if (!data || typeof data !== 'object') {
        return;
      }
      if (data.type === 'tiny-artboard:set-theme') {
        setThemeId(data.themeId ?? '');
      }
    };

    const onFrameUpdated = (event: Event): void => {
      const customEvent = event as CustomEvent<{
        sections: ArtboardSection[];
        themes: ArtboardTheme[];
      }>;
      if (customEvent.detail) {
        setSections(customEvent.detail.sections);
        setThemes(customEvent.detail.themes);
      }
    };

    window.addEventListener('message', onMessage);
    window.addEventListener('tiny-artboard:frame-updated', onFrameUpdated);

    onCleanup(() => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('tiny-artboard:frame-updated', onFrameUpdated);
    });
  });

  createEffect(
    () => {
      return { el: hostEl(), board: currentBoard(), theme: currentTheme() };
    },
    ({ el, board, theme }) => {
      if (!el || !board) {
        return;
      }

      el.replaceChildren();
      applyThemeToDocument(appliedTheme, theme);
      appliedTheme = theme;

      const result = board.render(el, {
        theme,
        viewport: board.viewport,
        boardId: board.id,
      });

      if (typeof result === 'string') {
        el.innerHTML = result;
      } else if (typeof result === 'function') {
        onCleanup(() => {
          return result();
        });
      }
    },
  );

  return (
    <Show
      when={currentBoard()}
      fallback={
        <div
          style={{
            padding: '16px',
            'font-family': 'system-ui, sans-serif',
            'font-size': '13px',
            color: '#ef4444',
          }}
        >
          Board &quot;{boardId}&quot; not found.
        </div>
      }
    >
      <div
        ref={(el) => {
          return setHostEl(el);
        }}
        style={{ width: '100%', height: '100%', position: 'relative' }}
      />
    </Show>
  );
}

export const mountFrame = (options: MountFrameOptions): void => {
  const { target, sections, themes } = options;
  if (!target) {
    return;
  }

  render(() => {
    return <FrameHost initialSections={sections} initialThemes={themes} />;
  }, target);
};
