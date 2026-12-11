# Same Node major version as the deploy pipeline
FROM node:22-alpine

RUN npm install --global pnpm@12.26.0

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

EXPOSE 3000

CMD ["sh", "-c", "node app/db/demo-data.js && node server.js"]
