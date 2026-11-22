import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function devCspPlugin() {
  return {
    name: 'hirakanjee-dev-csp',
    apply: 'serve',
    transformIndexHtml(html) {
      return html.replace(
        /<meta\b(?:[^>"']|"[^"]*"|'[^']*')*?http-equiv\s*=\s*["']Content-Security-Policy["'](?:[^>"']|"[^"]*"|'[^']*')*?>[ \t]*\r?\n?/gi,
        ''
      );
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    ...(command === 'serve' ? [devCspPlugin()] : []),
  ],
  server: {
    port: 5173,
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