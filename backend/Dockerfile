# Zephyr Studio — backend Express
# Image minimale alpine, user non-root, healthcheck integre.

FROM node:20-alpine

# wget est deja dans alpine, curl non — on garde wget pour les healthchecks.
# dumb-init permet un forwarding correct des signaux (SIGTERM, SIGINT).
RUN apk add --no-cache dumb-init

WORKDIR /app

# Cache layer deps
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev 2>/dev/null || npm install --omit=dev

COPY server.js .

# User non-root fourni par l'image node (UID 1000)
RUN chown -R node:node /app
USER node

ENV NODE_ENV=production \
    PORT=3000

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:3000/api/health || exit 1

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
