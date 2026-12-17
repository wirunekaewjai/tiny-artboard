import { createContext, useContext } from 'solid-js';

import type { StudioStore } from './studio-store.ts';

export const StudioContext = createContext<StudioStore>();

export const useStudio = (): StudioStore => {
  const store = useContext(StudioContext);
  if (!store) {
    throw new Error('useStudio must be used inside StudioContext.Provider');
  }
  return store;
};
