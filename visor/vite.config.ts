import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react')) return 'vendor-react';
          if (id.includes('node_modules/@capacitor') || id.includes('capacitor-voice-recorder')) {
            return 'vendor-capacitor';
          }
          if (id.includes('src/generated/curriculum.json')) return 'curriculum-data';
        },
      },
    },
  },
  server: {
    port: 4173,
  },
});
