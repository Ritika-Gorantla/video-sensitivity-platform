FROM node:22-alpine

WORKDIR /app

RUN apk add --no-cache ffmpeg

COPY package.json package-lock.json ./
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json

RUN npm install

COPY backend ./backend

WORKDIR /app/backend

EXPOSE 4000

CMD ["npm", "run", "start"]
