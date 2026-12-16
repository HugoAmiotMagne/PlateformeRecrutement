# Construit depuis la racine du projet (voir docker-compose.yml) car le front
# a besoin du package partagé ../shared.

# --- Étape 1 : package partagé + dépendances ---
FROM node:22-alpine AS deps
WORKDIR /app
COPY shared/package*.json shared/tsconfig.json ./shared/
COPY shared/src ./shared/src
RUN cd shared && npm ci && npm run build
COPY front/package*.json ./front/
RUN cd front && npm ci

# --- Étape 2 : build Next.js ---
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/shared ./shared
COPY --from=deps /app/front/node_modules ./front/node_modules
COPY front ./front
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN cd front && npm run build

# --- Étape 3 : image finale (mode standalone) ---
# La racine de Next étant /app, le serveur se retrouve dans standalone/front/.
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/front/.next/standalone ./
COPY --from=build /app/front/public ./front/public
COPY --from=build /app/front/.next/static ./front/.next/static
EXPOSE 3000
CMD ["node", "front/server.js"]
