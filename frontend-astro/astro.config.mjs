import { defineConfig } from 'astro/config';

// RGPD-first: zero JS shipped by default, static output.
// Site is built to dist/ et servi par Caddy (fronte par Traefik) en Docker.
// `site` est injecte au build via SITE_URL (voir Dockerfile ARG SITE_URL).
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost',
  output: 'static',
  build: {
    assets: 'assets',
    inlineStylesheets: 'auto',
  },
  server: {
    port: 4321,
    host: true,
  },
  compressHTML: true,
  devToolbar: {
    enabled: false,
  },
});
