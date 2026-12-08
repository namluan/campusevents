FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/services/notification-service
COPY services/notification-service/package*.json ./
RUN apk upgrade --no-cache \
 && npm ci --omit=dev \
 && rm -rf /usr/local/lib/node_modules /opt/yarn-* \
      /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg
COPY services/notification-service/src ./src
USER 1000
EXPOSE 3003
CMD ["node", "src/index.js"]
