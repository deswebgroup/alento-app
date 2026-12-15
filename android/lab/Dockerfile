FROM node:22-alpine
WORKDIR /app
COPY --chown=node:node index.html lab.js lab.css server.mjs assetlinks.json ./
USER node
EXPOSE 8080
CMD ["node", "/app/server.mjs"]
