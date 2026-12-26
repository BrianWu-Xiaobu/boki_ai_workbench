FROM node:24-bookworm-slim
ENV NODE_ENV=production PLAYWRIGHT_BROWSERS_PATH=/opt/browsers TZ=Asia/Shanghai
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-fund --no-audit \
 && ./node_modules/.bin/playwright install --with-deps chromium --only-shell \
 && apt-get update && apt-get install -y --no-install-recommends fonts-noto-cjk \
 && chmod -R a+rX /opt/browsers && rm -rf /var/lib/apt/lists/*
COPY . .
USER node
RUN node --check cloud/server.cjs && node -e "require('node:sqlite');require('@napi-rs/canvas')"
CMD ["node","cloud/server.cjs"]
