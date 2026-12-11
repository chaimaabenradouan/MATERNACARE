import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: ['mks5yfsrpt-46jkmjbaya-uk.a.run.app'],
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: ['mks5yfsrpt-46jkmjbaya-uk.a.run.app'],
  },
})
