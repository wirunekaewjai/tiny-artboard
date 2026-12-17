import './studio.css';

import { render } from '@solidjs/web';

import type { StudioMountOptions } from './studio-store.ts';

import { StudioShell } from './components/StudioShell.tsx';

export type { StudioMountOptions, StudioRuntimeConfig } from './studio-store.ts';

export const mountStudio = (options: StudioMountOptions): void => {
  const { target } = options;
  if (!target) {
    return;
  }

  render(() => {
    return <StudioShell options={options} />;
  }, target);
};
