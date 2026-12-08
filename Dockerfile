# TRACE frontend (Next.js). Build context: the repository root.
# 1) build the game in http mode (it talks to the API through Traefik at /api)
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY scripts/copy-sqljs.mjs scripts/
RUN npm ci --no-audit --no-fund
COPY . .
ARG TRACE_API_URL=/api
ENV NEXT_PUBLIC_TRACE_API_URL=$TRACE_API_URL NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# 2) a small runtime image with only the built server and its files
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY scripts/consul-register.mjs ./consul-register.mjs
EXPOSE 3000
CMD ["sh", "-c", "node consul-register.mjs & exec node server.js"]
