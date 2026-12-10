# Upgrade to Node 22 (current LTS) and patch OS packages
FROM node:22-alpine
WORKDIR /app
RUN apk update && apk upgrade --no-cache
RUN npm install express
COPY . .
EXPOSE 3000
CMD ["node", "app.js"]
