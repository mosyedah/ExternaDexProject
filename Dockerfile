FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

ENV NODE_ENV=production
RUN npm prune --omit=dev

CMD ["node", "dist/index.js"]
