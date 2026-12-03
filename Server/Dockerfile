# Backend Node/Express (Practica-1 / Server)
FROM node:22-slim

WORKDIR /app

# pnpm (el proyecto pide pnpm ^11 en package.json)
RUN npm install -g pnpm@11

# Dependencias primero para aprovechar la cache de Docker
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

# Codigo fuente
COPY src ./src

ENV NODE_ENV=production
ENV TZ=America/Santiago
EXPOSE 4000

CMD ["node", "src/server.js"]
