import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Province + surround path data is intentionally large for offline 1:1 map fidelity.
    chunkSizeWarningLimit: 2000,
  },
})
