import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import sitemap from './sitemap.js'

// https://vite.dev/config/
export default defineConfig({
  base: '/', 
  plugins: [react(), sitemap()],
  optimizeDeps: {
    exclude: ['@ffmpeg/ffmpeg'],
  },
})
