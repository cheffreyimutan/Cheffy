import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Bundle SSR dependencies so the prerender step does not need a
  // separate Node resolution pass (or a headless browser) on Render.
  ssr: {
    noExternal: true,
  },
})
