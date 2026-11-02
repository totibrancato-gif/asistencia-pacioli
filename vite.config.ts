import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base relativa: la misma compilación funciona en GitHub Pages y dentro de Electron.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
