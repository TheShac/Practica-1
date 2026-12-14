# Backend Node/Express + TypeScript

# ── Build ────────────────────────────────────────────────────────────────
FROM node:22-slim AS build
WORKDIR /app
RUN npm install -g pnpm@11

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY tsconfig.json ./
COPY src ./src
RUN pnpm build

# ── Runtime ──────────────────────────────────────────────────────────────
FROM node:22-slim
WORKDIR /app
RUN npm install -g pnpm@11

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY --from=build /app/dist ./dist

ENV NODE_ENV=production
ENV TZ=America/Santiago
EXPOSE 4000

CMD ["node", "dist/server.js"]
