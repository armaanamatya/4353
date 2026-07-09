import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// QueueSmart front-end dev/build config.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
})
