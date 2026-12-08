FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/services/bookings-service
COPY services/bookings-service/package*.json ./
RUN apk upgrade --no-cache \
 && npm ci --omit=dev \
 && rm -rf /usr/local/lib/node_modules /opt/yarn-* \
      /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg
COPY services/bookings-service/src ./src
COPY proto /app/proto
USER 1000
EXPOSE 3002
CMD ["node", "src/index.js"]
