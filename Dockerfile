FROM node:24-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY prisma ./prisma
COPY tsconfig.json ./
COPY src ./src
COPY web ./web
RUN npm run generate && npm run build
USER node
CMD ["node", "dist/server.js"]
