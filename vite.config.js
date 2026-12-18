import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' keeps asset paths relative, so the built site works from any
// folder (GitHub Pages project URL, Netlify, or opening dist/ locally).
export default defineConfig({
  base: './',
  plugins: [react()],
});
