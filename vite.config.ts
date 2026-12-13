import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Subdomain document root (https://shalomprint.printsahaj.com/)
  base: '/',
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    // Temporary preview tunnels (trycloudflare / localtunnel) — not a custom domain
    allowedHosts: true,
  },
  build: {
    // Ensure public/.htaccess, robots.txt, sitemap.xml land in dist root
    assetsDir: 'assets',
  },
})
