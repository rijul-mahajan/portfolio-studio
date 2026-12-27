import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative base so the build works from any sub-path, including GitHub Pages.
  base: './',
  plugins: [react()],
  // Exported sites embed font files by URL, so they must stay real files.
  build: { assetsInlineLimit: 0 },
})
