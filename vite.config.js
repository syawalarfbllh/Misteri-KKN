import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // Penting untuk mobile hybrid (Capacitor/Cordova) agar aset path relatif
  assetsInclude: ['**/*.m4a', '**/*.mp3'],
  server: {
    host: '0.0.0.0',
    port: 3000,
    open: false
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true
  }
});

