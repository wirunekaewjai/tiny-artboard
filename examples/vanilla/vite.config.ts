import { artboard } from 'tiny-artboard';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    artboard({
      route: '/__artboard',
      entry: './artboard/index.ts',
      css: './src/style.css',
      studioTheme: 'dark',
    }),
  ],
});
