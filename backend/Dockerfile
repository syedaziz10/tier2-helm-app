# Upgrade to Node 22 and patch OS packages
FROM node:22-alpine
WORKDIR /app
RUN apk update && apk upgrade --no-cache
RUN npm install express pg
COPY . .
EXPOSE 5000
CMD ["node", "app.js"]
