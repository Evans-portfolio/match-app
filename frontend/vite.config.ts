import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // Load .env from project root
  envDir: path.resolve(__dirname, '..'),
  
  server: {
    port: parseInt(process.env.VITE_PORT || process.env.FRONTEND_PORT || '5173'),
    host: process.env.FRONTEND_HOST || 'localhost',
  },
})
