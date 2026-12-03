FROM node:18-alpine AS base
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev
COPY src ./src
COPY public ./public
EXPOSE 3000
ENV ENABLE_PDF=true
ENV ENABLE_OCR=false
CMD ["node", "src/server.js"]


