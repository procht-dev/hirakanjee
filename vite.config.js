import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(() => ({
  plugins: [react()],
  clearScreen: false,
  envPrefix: ['VITE_', 'TAURI_ENV_'],
  server: {
    port: 5173,
    strictPort: true,
    watch: {
      ignored: ['**/src-tauri/**'],
    },
  },
  build: {
    outDir: 'dist-renderer',
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      input: 'index.html',
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
              return 'vendor-react';
            }
            if (id.includes('react-icons')) {
              return 'vendor-icons';
            }
            return 'vendor-other';
          }
          if (id.includes('src/data/kanjiAllData') || id.includes('src\\data\\kanjiAllData')) {
            return 'data-kanji-all';
          }
          if (
            id.includes('src/data/hiraganaStrokeData') ||
            id.includes('src\\data\\hiraganaStrokeData') ||
            id.includes('src/data/katakanaStrokeData') ||
            id.includes('src\\data\\katakanaStrokeData')
          ) {
            return 'data-stroke-order';
          }
          if (id.includes('src/data/n5/listening') || id.includes('src\\data\\n5\\listening')) {
            return 'data-listening-drills';
          }
          if (id.includes('src/data/n5') || id.includes('src\\data\\n5')) {
            return 'data-n5-curriculum';
          }
          if (id.includes('src/data/n4') || id.includes('src\\data\\n4')) {
            return 'data-n4-curriculum';
          }
          if (id.includes('src/data/n3') || id.includes('src\\data\\n3')) {
            return 'data-n3-curriculum';
          }
        },
      },
    },
  },
  base: './',
}));
