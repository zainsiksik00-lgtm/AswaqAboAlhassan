FROM node:24-slim
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build
ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/data/store.sqlite
EXPOSE 3000
VOLUME /data
CMD ["node","server.js","--production"]
