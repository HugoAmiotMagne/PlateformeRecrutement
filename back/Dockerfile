# Construit depuis la racine du projet (voir docker-compose.yml) car le back
# a besoin du package partagé ../shared.

# --- Étape 1 : compilation TypeScript ---
FROM node:22-alpine AS build
WORKDIR /app
COPY shared/package*.json shared/tsconfig.json ./shared/
COPY shared/src ./shared/src
RUN cd shared && npm ci && npm run build
COPY back/package*.json ./back/
RUN cd back && npm ci
COPY back/tsconfig.json ./back/
COPY back/src ./back/src
RUN cd back && npm run build

# --- Étape 2 : image finale légère ---
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/shared/package.json ./shared/
COPY --from=build /app/shared/dist ./shared/dist
COPY back/package*.json ./back/
RUN cd back && npm ci --omit=dev
COPY --from=build /app/back/dist ./back/dist
WORKDIR /app/back
EXPOSE 4000
CMD ["node", "dist/index.js"]
