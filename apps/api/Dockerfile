FROM node:24.24.0-bookworm-slim AS build
WORKDIR /workspace

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
RUN npm install --global "pnpm@$(node -p "require('./package.json').packageManager.split('@')[1]")"

COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/config/package.json packages/config/tsconfig.json packages/config/
COPY packages/api-client/package.json packages/api-client/package.json
RUN pnpm --filter @exam-ranking/api... install --frozen-lockfile

COPY apps/api/tsconfig*.json apps/api/
COPY apps/api/src apps/api/src
RUN pnpm --filter @exam-ranking/api build \
    && pnpm --filter @exam-ranking/api --prod deploy /prod/api

FROM node:24.24.0-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
COPY --from=build --chown=node:node /prod/api/ ./
USER node
EXPOSE 8080
CMD ["node", "dist/main.js"]
