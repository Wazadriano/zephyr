# Multi-stage build : Astro static site served by Caddy (fronte par Traefik).
# Mantra #37 (Rasoir d'Ockham) - une seule image finale minimale.

# --- Stage 1 : Build Astro ---
FROM node:20-alpine AS builder

# SITE_URL est injecte par docker-compose (args.SITE_URL) et lu par astro.config.mjs
# pour generer les URLs canonical / sitemap / og:url correctes.
ARG SITE_URL=http://localhost
ENV SITE_URL=${SITE_URL}

# Identifiants traceurs tiers (opt-in cookies). Prefixe PUBLIC_ = expose cote client.
# Laisses vides en dev, les scripts correspondants sont simplement ignores.
ARG PUBLIC_GA4_ID=
ARG PUBLIC_META_PIXEL_ID=
ARG PUBLIC_LINKEDIN_PARTNER_ID=
ENV PUBLIC_GA4_ID=${PUBLIC_GA4_ID}
ENV PUBLIC_META_PIXEL_ID=${PUBLIC_META_PIXEL_ID}
ENV PUBLIC_LINKEDIN_PARTNER_ID=${PUBLIC_LINKEDIN_PARTNER_ID}

WORKDIR /app

# Cache layer des dependances
COPY package.json package-lock.json* ./
RUN npm ci || npm install

# Copie sources et build
COPY . .
RUN npm run build

# --- Stage 2 : Caddy serveur statique ---
FROM caddy:2-alpine

COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=builder /app/dist /srv

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1
