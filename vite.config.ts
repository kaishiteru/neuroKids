import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The build is one self-contained index.html, so it can be hosted anywhere
// (or opened straight from a file) without a server.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
});
